import pymupdf
import uuid
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import status, viewsets
from .models import ResumeMatch, SavedJob
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated
)
from .serializers import SavedJobSerializer
from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer
)
from django.core.mail import send_mail
from django.core.exceptions import ValidationError
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import (
    TokenObtainPairView
)

from rest_framework_simplejwt.exceptions import (
    AuthenticationFailed
)

from django.contrib.auth.password_validation import (
    validate_password
)

from .models import ResumeMatch
from .utils import extract_text_from_pdf
from .nlp_engine import analyze_resume
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
)

MAX_FILE_SIZE = 5 * 1024 * 1024


# =========================================================
# REGISTER
# =========================================================

class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        full_name = request.data.get(
            "full_name",
            ""
        ).strip()

        email = request.data.get(
            "email",
            ""
        ).strip().lower()

        password = request.data.get(
            "password",
            ""
        )

        confirm_password = request.data.get(
            "confirm_password",
            ""
        )

        # -----------------------------
        # VALIDATION
        # -----------------------------

        if not full_name:
            return Response(
                {"error": "Full name is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not email:
            return Response(
                {"error": "Email address is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not password:
            return Response(
                {"error": "Password is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if password != confirm_password:
            return Response(
                {"error": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(
            email__iexact=email
        ).exists():

            return Response(
                {
                    "error":
                    "An account with this email already exists."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            validate_password(password)

        except ValidationError as e:

            return Response(
                {
                    "error":
                    " ".join(e.messages)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -----------------------------
        # CREATE USER
        # -----------------------------

        user = User.objects.create_user(
            username=uuid.uuid4().hex,
            email=email,
            password=password,
            first_name=full_name
        )

        # IMPORTANT:
        # User cannot login until email
        # verification is completed.

        user.is_active = False
        user.save(
            update_fields=["is_active"]
        )

        # -----------------------------
        # CREATE VERIFICATION TOKEN
        # -----------------------------

        token_generator = PasswordResetTokenGenerator()

        token = token_generator.make_token(
            user
        )

        uid = urlsafe_base64_encode(
            force_bytes(user.pk)
        )

        verification_link = (
            f"http://localhost:5173/"
            f"verify-email/{uid}/{token}"
        )

        # -----------------------------
        # SEND EMAIL
        # -----------------------------

        send_mail(
            "Verify your ResumeMatch AI account",
            (
                f"Hi {full_name},\n\n"
                "Welcome to ResumeMatch AI!\n\n"
                "Please verify your email address "
                "by opening the link below:\n\n"
                f"{verification_link}\n\n"
                "Once verified, you can sign in "
                "to your account.\n\n"
                "Regards,\n"
                "ResumeMatch AI"
            ),
            None,
            [email],
            fail_silently=False
        )

        return Response(
            {
                "message":
                "Account created successfully. "
                "Please check your email to verify your account."
            },
            status=status.HTTP_201_CREATED
        )
class VerifyEmailView(APIView):

    permission_classes = [AllowAny]

    def get(self, request, uid, token):

        try:
            user_id = force_str(
                urlsafe_base64_decode(uid)
            )

            user = User.objects.get(
                pk=user_id
            )

        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist
        ):

            return Response(
                {
                    "error":
                    "Invalid verification link."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        token_generator = PasswordResetTokenGenerator()

        if not token_generator.check_token(
            user,
            token
        ):

            return Response(
                {
                    "error":
                    "This verification link is invalid or expired."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.is_active:

            return Response(
                {
                    "message":
                    "Your email is already verified."
                }
            )

        user.is_active = True

        user.save(
            update_fields=["is_active"]
        )

        return Response(
            {
                "message":
                "Email verified successfully. "
                "You can now sign in."
            }
        )
class CheckEmailView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response(
                {
                    "error": "Email is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        exists = User.objects.filter(
            email__iexact=email
        ).exists()

        return Response({
            "exists": exists
        })
# =========================================================
# EMAIL LOGIN
# =========================================================

class EmailLoginSerializer(
    TokenObtainPairSerializer
):

    username_field = "email"

    def validate(self, attrs):

        email = attrs.get(
            "email"
        )

        password = attrs.get(
            "password"
        )

        # ---------------------------------------------
        # Find user by email
        # ---------------------------------------------

        user = User.objects.filter(
            email__iexact=email
        ).first()

        if user is None:

            raise AuthenticationFailed(
                "No account found with this email."
            )

        # ---------------------------------------------
        # Check active account
        # ---------------------------------------------

        if not user.is_active:

            raise AuthenticationFailed(
                "This account is inactive."
            )

        # ---------------------------------------------
        # Authenticate
        # ---------------------------------------------

        authenticated_user = authenticate(
            username=user.username,
            password=password
        )

        if authenticated_user is None:

            raise AuthenticationFailed(
                "Incorrect password."
            )

        # ---------------------------------------------
        # Generate JWT
        # ---------------------------------------------

        refresh = self.get_token(
            authenticated_user
        )

        return {
            "refresh": str(refresh),
            "access": str(
                refresh.access_token
            ),
            "user": {
                "id": user.id,
                "full_name": user.first_name,
                "email": user.email
            }
        }


class EmailLoginView(
    TokenObtainPairView
):

    serializer_class = EmailLoginSerializer


# =========================================================
# RESUME MATCH / ANALYZE
# =========================================================

class ResumeMatchView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        resume_file = request.FILES.get(
            "resume"
        )

        job_description = request.data.get(
            "job_description",
            ""
        ).strip()

        # ---------------------------------------------
        # File validation
        # ---------------------------------------------

        if not resume_file:

            return Response(
                {
                    "error":
                        "Please upload your resume PDF."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if not resume_file.name.lower().endswith(
            ".pdf"
        ):

            return Response(
                {
                    "error":
                        "Only PDF files are supported."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if resume_file.size == 0:

            return Response(
                {
                    "error":
                        "The uploaded PDF is empty."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if resume_file.size > MAX_FILE_SIZE:

            return Response(
                {
                    "error":
                        "PDF file size must be less than 5 MB."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ---------------------------------------------
        # Job description validation
        # ---------------------------------------------

        if not job_description:

            return Response(
                {
                    "error":
                        "Please provide a job description."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(job_description) < 20:

            return Response(
                {
                    "error":
                        (
                            "Job description must contain "
                            "at least 20 characters."
                        )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ---------------------------------------------
        # PDF validation
        # ---------------------------------------------

        try:

            resume_file.seek(0)

            pdf_bytes = resume_file.read()

            document = pymupdf.open(
                stream=pdf_bytes,
                filetype="pdf"
            )

            if document.page_count == 0:

                document.close()

                return Response(
                    {
                        "error":
                            "The PDF does not contain "
                            "any pages."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            document.close()

            resume_file.seek(0)

        except Exception:

            return Response(
                {
                    "error":
                        (
                            "The uploaded file is "
                            "not a valid PDF."
                        )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ---------------------------------------------
        # Resume processing
        # ---------------------------------------------

        try:

            resume_text = extract_text_from_pdf(
                resume_file
            )

            if (
                not resume_text
                or not resume_text.strip()
            ):

                return Response(
                    {
                        "error":
                            (
                                "Could not extract "
                                "readable text from "
                                "this PDF."
                            )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            result = analyze_resume(
                resume_text,
                job_description
            )

            # -----------------------------------------
            # Save analysis
            # -----------------------------------------

            resume_match = ResumeMatch.objects.create(
                user=request.user,
                resume_file=resume_file,
                job_description=job_description,
                match_score=result["match_score"],
                matching_skills=result[
                    "matching_skills"
                ],
                missing_skills=result[
                    "missing_skills"
                ],
                suggestions=result[
                    "suggestions"
                ],
            )

            return Response(
                {
                    "message":
                        "Resume analyzed successfully.",

                    "id":
                        resume_match.id,

                    "match_score":
                        result["match_score"],

                    "skill_score":
                        result["skill_score"],

                    "similarity_score":
                        result["similarity_score"],

                    "resume_skills":
                        result["resume_skills"],

                    "job_skills":
                        result["job_skills"],

                    "matching_skills":
                        result["matching_skills"],

                    "missing_skills":
                        result["missing_skills"],

                    "suggestions":
                        result["suggestions"],
                }
            )

        except Exception as e:

            return Response(
                {
                    "error":
                        (
                            f"Failed to analyze "
                            f"resume: {str(e)}"
                        )
                },
                status=(
                    status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            )


# =========================================================
# RESUME MATCH HISTORY
# =========================================================

class ResumeMatchHistoryView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        matches = ResumeMatch.objects.filter(
            user=request.user
        ).order_by(
            "-created_at"
        )

        history = []

        for match in matches:

            history.append(
                {
                    "id": match.id,

                    "resume_name":
                        (
                            match.resume_file.name
                            .split("/")[-1]
                        ),

                    "match_score":
                        match.match_score,

                    "matching_skills":
                        match.matching_skills,

                    "missing_skills":
                        match.missing_skills,

                    "created_at":
                        match.created_at,
                }
            )

        return Response(history)

    def delete(self, request, pk):

        try:

            match = ResumeMatch.objects.get(
                pk=pk,
                user=request.user
            )

        except ResumeMatch.DoesNotExist:

            return Response(
                {
                    "error":
                        "Analysis not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        match.delete()

        return Response(
            {
                "message":
                    "Analysis deleted successfully."
            },
            status=status.HTTP_204_NO_CONTENT
        )


# =========================================================
# RESUME MATCH DETAILS
# =========================================================

class ResumeMatchDetailView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request, pk):

        try:

            match = ResumeMatch.objects.get(
                pk=pk,
                user=request.user
            )

        except ResumeMatch.DoesNotExist:

            return Response(
                {
                    "error":
                        "Analysis not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(
            {
                "id":
                    match.id,

                "resume_name":
                    (
                        match.resume_file.name
                        .split("/")[-1]
                    ),

                "job_description":
                    match.job_description,

                "match_score":
                    match.match_score,

                "matching_skills":
                    match.matching_skills,

                "missing_skills":
                    match.missing_skills,

                "suggestions":
                    match.suggestions,

                "created_at":
                    match.created_at,
            }
        )
class ForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get(
            "email",
            ""
        ).strip().lower()

        if not email:
            return Response(
                {
                    "error":
                    "Email address is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(
            email__iexact=email
        ).first()

        # Do not reveal whether an account exists.
        if not user:

            return Response(
                {
                    "message":
                    "If an account exists for this email, "
                    "a password reset link has been sent."
                },
                status=status.HTTP_200_OK
            )

        # --------------------------------
        # CREATE SECURE RESET TOKEN
        # --------------------------------

        token_generator = PasswordResetTokenGenerator()

        token = token_generator.make_token(
            user
        )

        uid = urlsafe_base64_encode(
            force_bytes(user.pk)
        )

        reset_link = (
            f"http://localhost:5173/"
            f"reset-password/{uid}/{token}"
        )

        # --------------------------------
        # SEND REAL EMAIL
        # --------------------------------

        send_mail(
            "Reset your ResumeMatch AI password",

            (
                f"Hi {user.first_name or 'there'},\n\n"

                "We received a request to reset "
                "your ResumeMatch AI password.\n\n"

                "Click the link below to create "
                "a new password:\n\n"

                f"{reset_link}\n\n"

                "If you did not request a password reset, "
                "you can safely ignore this email.\n\n"

                "This link is valid only for a limited "
                "period and can only be used securely "
                "with your account.\n\n"

                "Regards,\n"
                "ResumeMatch AI"
            ),

            None,

            [user.email],

            fail_silently=False
        )

        # IMPORTANT:
        # Never return reset_link to frontend.

        return Response(
            {
                "message":
                "If an account exists for this email, "
                "a password reset link has been sent."
            },
            status=status.HTTP_200_OK
        )


class ResetPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request, uid, token):

        password = request.data.get(
            "password",
            ""
        )

        confirm_password = request.data.get(
            "confirm_password",
            ""
        )

        if not password:
            return Response(
                {"error": "Password is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if password != confirm_password:
            return Response(
                {"error": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(password) < 8:
            return Response(
                {
                    "error":
                    "Password must contain at least 8 characters."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user_id = force_str(
                urlsafe_base64_decode(uid)
            )

            user = User.objects.get(
                pk=user_id
            )

        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist
        ):
            return Response(
                {"error": "Invalid or expired reset link."},
                status=status.HTTP_400_BAD_REQUEST
            )

        token_generator = PasswordResetTokenGenerator()

        if not token_generator.check_token(
            user,
            token
        ):
            return Response(
                {"error": "Invalid or expired reset link."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(password)
        user.save()

        return Response({
            "message":
            "Password reset successfully. You can now sign in."
        })
class SavedJobViewSet(viewsets.ModelViewSet):
    serializer_class = SavedJobSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedJob.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
# =========================================================
# PROFILE
# =========================================================

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework.permissions import IsAuthenticated


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "full_name": user.first_name,
            "email": user.email,
        })

    def patch(self, request):
        user = request.user

        full_name = request.data.get("full_name")

        if full_name is not None:
            full_name = full_name.strip()

            if not full_name:
                return Response(
                    {"error": "Full name cannot be empty."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            user.first_name = full_name

        user.save()

        return Response({
            "message": "Profile updated successfully.",
            "full_name": user.first_name,
            "email": user.email,
        })


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not current_password or not new_password or not confirm_password:
            return Response(
                {"error": "All password fields are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.check_password(current_password):
            return Response(
                {"error": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(new_password) < 8:
            return Response(
                {"error": "New password must be at least 8 characters."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if new_password != confirm_password:
            return Response(
                {"error": "New passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        return Response({
            "message": "Password changed successfully."
        })