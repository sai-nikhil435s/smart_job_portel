from rest_framework import serializers
from .models import JobPosting


class JobPostingSerializer(serializers.ModelSerializer):
    employer_username = serializers.CharField(source="employer.username", read_only=True)

    class Meta:
        model = JobPosting
        fields = [
            "id", "employer", "employer_username", "title", "description",
            "company_name", "location", "job_type", "skills_required",
            "salary_min", "salary_max", "is_active", "application_deadline",
            "posted_at", "updated_at",
        ]
        read_only_fields = ["id", "employer", "posted_at", "updated_at"]