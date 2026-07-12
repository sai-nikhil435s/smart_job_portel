from django.urls import path
from .views import MyApplicationsListView, ApplyToJobView, ApplicationDetailView

urlpatterns = [
    path("", MyApplicationsListView.as_view(), name="my-applications"),
    path("apply/<int:job_id>/", ApplyToJobView.as_view(), name="apply-to-job"),
    path("<int:pk>/", ApplicationDetailView.as_view(), name="application-detail"),
]
