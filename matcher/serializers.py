from rest_framework import serializers

from .models import SavedJob


class SavedJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedJob
        fields = [
            "id",
            "company",
            "job_title",
            "location",
            "job_url",
            "job_description",
            "notes",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]
from rest_framework import serializers
from .models import SavedJob


