from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    RegisterView,
    VerifyEmailView,
    CheckEmailView,
    EmailLoginView,
    ResumeMatchView,
    ResumeMatchHistoryView,
    ResumeMatchDetailView,
    ForgotPasswordView,
    ResetPasswordView,
    SavedJobViewSet,
    ProfileView,
    ChangePasswordView,
)


# =====================================================
# API ROUTER
# =====================================================

router = DefaultRouter()

router.register(
    "saved-jobs",
    SavedJobViewSet,
    basename="saved-job",
)


urlpatterns = [

    # =================================================
    # ROUTER URLS
    # =================================================
    path("", include(router.urls)),

    path(
        "",
        include(router.urls),
    ),


    # =================================================
    # AUTHENTICATION
    # =================================================

    path(
        "auth/register/",
        RegisterView.as_view(),
        name="register",
    ),

    path(
        "auth/login/",
        EmailLoginView.as_view(),
        name="login",
    ),

    path(
        "auth/check-email/",
        CheckEmailView.as_view(),
        name="check-email",
    ),

    path(
        "auth/forgot-password/",
        ForgotPasswordView.as_view(),
        name="forgot-password",
    ),

    path(
        "auth/reset-password/<uid>/<token>/",
        ResetPasswordView.as_view(),
        name="reset-password",
    ),

    path(
        "auth/verify-email/<uid>/<token>/",
        VerifyEmailView.as_view(),
        name="verify-email",
    ),


    # =================================================
    # RESUME ANALYZER
    # =================================================

    path(
        "match/",
        ResumeMatchView.as_view(),
        name="resume-match",
    ),
    


    # =================================================
    # HISTORY
    # =================================================

    path(
        "history/",
        ResumeMatchHistoryView.as_view(),
        name="resume-history",
    ),

    path(
        "history/<int:pk>/",
        ResumeMatchHistoryView.as_view(),
        name="resume-history-delete",
    ),

    path(
        "history/<int:pk>/details/",
        ResumeMatchDetailView.as_view(),
        name="resume-match-details",
    ),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("profile/change-password/", ChangePasswordView.as_view(), name="change-password"),
]