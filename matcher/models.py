from django.db import models
from django.contrib.auth.models import User


class ResumeMatch(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="resume_matches"
    )

    resume_file = models.FileField(
        upload_to="resumes/"
    )

    job_description = models.TextField()

    match_score = models.FloatField(
        default=0
    )

    matching_skills = models.JSONField(
        default=list
    )

    missing_skills = models.JSONField(
        default=list
    )

    suggestions = models.JSONField(
        default=list
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        if self.user:
            return (
                f"{self.user.email} - "
                f"Resume Match - "
                f"{self.match_score}%"
            )

        return f"Resume Match - {self.match_score}%"
class SavedJob(models.Model):
    STATUS_CHOICES = [
        ("saved", "Saved"),
        ("applied", "Applied"),
        ("interview", "Interview"),
        ("rejected", "Rejected"),
        ("offer", "Offer"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="saved_jobs"
    )

    company = models.CharField(max_length=200)
    job_title = models.CharField(max_length=200)
    location = models.CharField(max_length=200, blank=True)
    job_url = models.URLField(blank=True)
    job_description = models.TextField()
    notes = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="saved"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.job_title} - {self.company}"