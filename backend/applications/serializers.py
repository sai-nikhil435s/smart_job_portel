from rest_framework import serializers
from .models import JobApplication
from jobs.serializers import JobPostingSerializer


class JobApplicationSerializer(serializers.ModelSerializer):
    job_detail = JobPostingSerializer(source="job", read_only=True)
    candidate_username = serializers.CharField(source="candidate.username", read_only=True)
    candidate_email = serializers.CharField(source="candidate.email", read_only=True)
    candidate_resume = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = [
            "id", "job", "job_detail", "candidate", "candidate_username",
            "candidate_email", "candidate_resume", "cover_letter", "status",
            "applied_at", "updated_at",
        ]
        read_only_fields = ["id", "job", "candidate", "status", "applied_at", "updated_at"]

    def get_candidate_resume(self, obj):
        profile = getattr(obj.candidate, "candidate_profile", None)
        if profile and profile.resume:
            request = self.context.get("request")
            url = profile.resume.url
            return request.build_absolute_uri(url) if request else url
        return None


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):
    """Used by employers to move an application through the pipeline."""
    class Meta:
        model = JobApplication
        fields = ["status"]