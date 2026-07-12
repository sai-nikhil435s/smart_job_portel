from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404

from .models import JobApplication
from .serializers import JobApplicationSerializer, ApplicationStatusUpdateSerializer
from .permissions import IsCandidate, IsOwnerCandidateOrJobEmployer
from jobs.models import JobPosting


class MyApplicationsListView(generics.ListAPIView):
    """Candidate: list of jobs I've applied to.
    Employer: list of applications received across all my job postings."""
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "employer":
            return JobApplication.objects.filter(job__employer=user)
        return JobApplication.objects.filter(candidate=user)


class ApplyToJobView(generics.CreateAPIView):
    """Candidate applies to a specific job: POST /api/applications/apply/<job_id>/"""
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated, IsCandidate]

    def perform_create(self, serializer):
        job = get_object_or_404(JobPosting, pk=self.kwargs["job_id"], is_active=True)
        if JobApplication.objects.filter(job=job, candidate=self.request.user).exists():
            raise ValidationError("You have already applied to this job.")
        serializer.save(candidate=self.request.user, job=job)


class ApplicationDetailView(generics.RetrieveUpdateAPIView):
    """GET: candidate or job's employer can view.
    PATCH: only the employer can update `status` (e.g. shortlist/reject/hire)."""
    queryset = JobApplication.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsOwnerCandidateOrJobEmployer]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ApplicationStatusUpdateSerializer
        return JobApplicationSerializer
