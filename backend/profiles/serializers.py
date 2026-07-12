from rest_framework import serializers
from .models import CandidateProfile, EmployerProfile


class CandidateProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = CandidateProfile
        fields = [
            "id", "username", "email", "full_name", "phone",
            "location", "bio", "skills", "resume",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class EmployerProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = EmployerProfile
        fields = [
            "id", "username", "email", "company_name",
            "company_website", "company_description", "location",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
