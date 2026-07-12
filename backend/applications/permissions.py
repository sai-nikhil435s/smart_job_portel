from rest_framework import permissions


class IsCandidate(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "candidate")


class IsOwnerCandidateOrJobEmployer(permissions.BasePermission):
    """Candidate can view/manage their own application.
    Employer can view/update status of applications to their own jobs."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == "candidate":
            return obj.candidate_id == user.id
        if user.role == "employer":
            return obj.job.employer_id == user.id
        return False
