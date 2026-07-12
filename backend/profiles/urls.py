from django.urls import path
from .views import CandidateProfileView, EmployerProfileView

urlpatterns = [
    path("candidate/me/", CandidateProfileView.as_view(), name="candidate-profile"),
    path("employer/me/", EmployerProfileView.as_view(), name="employer-profile"),
]
