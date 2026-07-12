from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import JobPosting
from .serializers import JobPostingSerializer
from .permissions import IsEmployerOrReadOnly


class JobPostingViewSet(viewsets.ModelViewSet):
    """
    /api/jobs/            GET (list, filterable/searchable), POST (employer only)
    /api/jobs/{id}/        GET, PUT, PATCH, DELETE (owner employer only for writes)
    """
    queryset = JobPosting.objects.filter(is_active=True)
    serializer_class = JobPostingSerializer
    permission_classes = [IsEmployerOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "company_name", "location", "skills_required"]
    ordering_fields = ["posted_at", "salary_min"]

    def get_queryset(self):
        # Employers viewing "my postings" also see their inactive ones
        qs = JobPosting.objects.all()
        mine = self.request.query_params.get("mine")
        if mine and self.request.user.is_authenticated:
            return qs.filter(employer=self.request.user)
        return qs.filter(is_active=True)

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)
