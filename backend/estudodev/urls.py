"""URL configuration for EstudoDEV project."""
from __future__ import annotations

from django.contrib import admin
from django.urls import include, path
from rest_framework import routers
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from study import views as study_views

router = routers.DefaultRouter()
router.register(r"disciplines", study_views.DisciplineViewSet)
router.register(r"topics", study_views.TopicViewSet)
router.register(r"study_sessions", study_views.StudySessionViewSet)
router.register(r"simulations", study_views.SimulationViewSet)
router.register(r"errors", study_views.ErrorEntryViewSet)
router.register(r"revisions", study_views.RevisionViewSet)
router.register(r"flashcards", study_views.FlashcardViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/profile/", study_views.ProfileAPIView.as_view(), name="profile"),
    path("api/dashboard/", study_views.DashboardAPIView.as_view(), name="dashboard"),
    path("api/history/export/csv/", study_views.ExportHistoryCSVAPIView.as_view(), name="history-export-csv"),
    path("api/history/export/pdf/", study_views.ExportHistoryPDFAPIView.as_view(), name="history-export-pdf"),
    path("api/", include(router.urls)),
]
