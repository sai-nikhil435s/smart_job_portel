from rest_framework import generics, permissions
from .models import CandidateProfile, EmployerProfile
from .serializers import CandidateProfileSerializer, EmployerProfileSerializer


class CandidateProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH the logged-in candidate's own profile (incl. resume upload)."""
    serializer_class = CandidateProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = CandidateProfile.objects.get_or_create(user=self.request.user)
        return profile


class EmployerProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH the logged-in employer's own company profile."""
    serializer_class = EmployerProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = EmployerProfile.objects.get_or_create(user=self.request.user)
        return profile
