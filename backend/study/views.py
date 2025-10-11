"""REST views for EstudoDEV platform."""
from __future__ import annotations

from pathlib import Path
from datetime import timedelta

import pandas as pd
from django.conf import settings
from django.db.models import Sum
from django.http import FileResponse
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from fpdf import FPDF
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from . import models, serializers

EXPORT_DIR = Path(getattr(settings, "EXPORT_STORAGE_DIR", settings.BASE_DIR / "exports"))
EXPORT_DIR.mkdir(exist_ok=True)


class BaseUserViewSet(viewsets.ModelViewSet):
    """Base viewset filtering queryset by authenticated user when model has user field."""

    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):  # type: ignore[override]
        queryset = super().get_queryset()
        if hasattr(queryset.model, "user"):
            return queryset.filter(user=self.request.user)
        return queryset


class DisciplineViewSet(viewsets.ModelViewSet):
    queryset = models.Discipline.objects.all()
    serializer_class = serializers.DisciplineSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["name"]
    search_fields = ["name"]


class TopicViewSet(viewsets.ModelViewSet):
    queryset = models.Topic.objects.select_related("discipline", "parent")
    serializer_class = serializers.TopicSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["discipline", "is_completed"]
    search_fields = ["name"]


class StudySessionViewSet(BaseUserViewSet):
    queryset = models.StudySession.objects.select_related("discipline", "topic", "user")
    serializer_class = serializers.StudySessionSerializer
    filterset_fields = ["discipline", "topic", "session_type"]
    ordering_fields = ["started_at", "duration_minutes"]


class SimulationViewSet(BaseUserViewSet):
    queryset = models.Simulation.objects.select_related("discipline", "user")
    serializer_class = serializers.SimulationSerializer
    filterset_fields = ["discipline"]


class ErrorEntryViewSet(BaseUserViewSet):
    queryset = models.ErrorEntry.objects.select_related("discipline", "topic", "user")
    serializer_class = serializers.ErrorEntrySerializer
    filterset_fields = ["discipline", "topic", "priority"]
    search_fields = ["question_reference", "summary"]


class RevisionViewSet(BaseUserViewSet):
    queryset = models.Revision.objects.select_related("discipline", "topic", "user")
    serializer_class = serializers.RevisionSerializer
    filterset_fields = ["discipline", "topic", "status"]
    ordering_fields = ["scheduled_for"]

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        revision = self.get_object()
        revision.mark_completed()
        return Response(self.get_serializer(revision).data)


class FlashcardViewSet(BaseUserViewSet):
    queryset = models.Flashcard.objects.select_related("discipline", "topic", "user")
    serializer_class = serializers.FlashcardSerializer
    filterset_fields = ["discipline", "topic", "is_starred"]
    search_fields = ["front", "back"]

    @action(detail=True, methods=["post"])
    def review(self, request, pk=None):
        flashcard = self.get_object()
        success = request.data.get("success", True)
        flashcard.register_review(bool(success))
        return Response(self.get_serializer(flashcard).data)


class ProfileAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = models.UserProfile.objects.get_or_create(user=request.user)
        serializer = serializers.UserProfileSerializer(profile)
        return Response(serializer.data)

    def put(self, request):
        profile, _ = models.UserProfile.objects.get_or_create(user=request.user)
        serializer = serializers.UserProfileSerializer(profile, data=request.data, partial=False)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request):
        profile, _ = models.UserProfile.objects.get_or_create(user=request.user)
        serializer = serializers.UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class DashboardAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        today = timezone.now().date()
        week_start = today - timedelta(days=today.weekday())
        sessions = user.study_sessions.filter(started_at__date__gte=week_start)
        total_minutes = sessions.aggregate(total=Sum("duration_minutes")).get("total") or 0
        total_sessions = sessions.count()
        pomodoro_rounds = sessions.aggregate(total=Sum("pomodoro_rounds")).get("total") or 0
        revisions = user.revisions
        pending = revisions.filter(status="pending", scheduled_for__gte=today).count()
        completed = revisions.filter(status="completed", scheduled_for__gte=week_start).count()
        next_revisions = revisions.filter(status="pending", scheduled_for__gte=today).order_by("scheduled_for")[:5]
        recent_sessions = user.study_sessions.order_by("-started_at")[:5]

        serializer = serializers.DashboardSerializer(
            {
                "total_minutes_week": total_minutes,
                "total_sessions": total_sessions,
                "pomodoro_rounds": pomodoro_rounds,
                "revision_pending": pending,
                "revision_completed": completed,
                "next_revisions": next_revisions,
                "recent_sessions": recent_sessions,
            }
        )
        return Response(serializer.data)


class ExportHistoryCSVAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        params = serializers.HistoryExportSerializer(data=request.query_params)
        params.is_valid(raise_exception=True)
        user = request.user
        qs = user.study_sessions.all()
        start_date = params.validated_data.get("start_date")
        end_date = params.validated_data.get("end_date")
        if start_date:
            qs = qs.filter(started_at__date__gte=start_date)
        if end_date:
            qs = qs.filter(started_at__date__lte=end_date)
        data = [
            {
                "disciplina": session.discipline.name if session.discipline else "",
                "tipo": session.session_type,
                "duracao_min": session.duration_minutes,
                "inicio": session.started_at.isoformat(),
                "fim": session.completed_at.isoformat() if session.completed_at else "",
                "observacoes": session.notes,
            }
            for session in qs
        ]
        df = pd.DataFrame(data)
        file_path = EXPORT_DIR / f"history_{request.user.id}.csv"
        df.to_csv(file_path, index=False)
        return FileResponse(open(file_path, "rb"), as_attachment=True, filename=file_path.name)


class ExportHistoryPDFAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        params = serializers.HistoryExportSerializer(data=request.query_params)
        params.is_valid(raise_exception=True)
        qs = request.user.study_sessions.order_by("-started_at")[:100]
        pdf = FPDF()
        pdf.set_auto_page_break(auto=True, margin=15)
        pdf.add_page()
        pdf.set_font("Helvetica", "B", 16)
        pdf.cell(0, 10, "Histórico de Estudos", ln=True)
        pdf.set_font("Helvetica", size=12)
        for session in qs:
            pdf.multi_cell(
                0,
                8,
                f"{session.started_at:%d/%m/%Y %H:%M} - {session.session_type} - {session.duration_minutes} min",
            )
        file_path = EXPORT_DIR / f"history_{request.user.id}.pdf"
        pdf.output(str(file_path))
        return FileResponse(open(file_path, "rb"), as_attachment=True, filename=file_path.name)
