from rest_framework import permissions


class IsEmployerOrReadOnly(permissions.BasePermission):
    """Anyone authenticated can view job postings. Only employers can create.
    Only the employer who owns a posting can edit/delete it."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.role == "employer")

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.employer_id == request.user.id
