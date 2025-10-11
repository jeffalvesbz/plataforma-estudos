"""Serializers for EstudoDEV REST API."""
from __future__ import annotations

from django.contrib.auth import get_user_model
from rest_framework import serializers

from . import models

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email")


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = models.UserProfile
        fields = (
            "id",
            "user",
            "display_name",
            "theme",
            "weekly_goal_minutes",
            "notify_revisions",
            "notify_pomodoro",
            "pomodoro_duration",
            "short_break_duration",
            "long_break_duration",
            "auto_schedule_revisions",
            "preferred_intervals",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")


class DisciplineSerializer(serializers.ModelSerializer):
    progress = serializers.SerializerMethodField()

    class Meta:
        model = models.Discipline
        fields = (
            "id",
            "name",
            "description",
            "color",
            "goal_minutes_per_week",
            "progress",
            "created_at",
            "updated_at",
        )

    def get_progress(self, obj: models.Discipline) -> float:
        topics = obj.topics.all()
        if not topics:
            return 0.0
        return float(sum(topic.progress for topic in topics) / topics.count())


class TopicSerializer(serializers.ModelSerializer):
    discipline_name = serializers.CharField(source="discipline.name", read_only=True)

    class Meta:
        model = models.Topic
        fields = (
            "id",
            "discipline",
            "discipline_name",
            "parent",
            "name",
            "is_completed",
            "progress",
            "created_at",
            "updated_at",
        )


class StudySessionSerializer(serializers.ModelSerializer):
    discipline_name = serializers.CharField(source="discipline.name", read_only=True)
    topic_name = serializers.CharField(source="topic.name", read_only=True)

    class Meta:
        model = models.StudySession
        fields = (
            "id",
            "user",
            "discipline",
            "discipline_name",
            "topic",
            "topic_name",
            "session_type",
            "duration_minutes",
            "started_at",
            "completed_at",
            "notes",
            "pomodoro_rounds",
            "interruptions",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("user", "created_at", "updated_at")

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data.pop("user", None)
        session = models.StudySession.objects.create(user=user, **validated_data)
        profile = getattr(user, "profile", None)
        if profile and profile.auto_schedule_revisions and session.session_type != "simulation":
            models.schedule_revisions_for_session(session)
        return session


class SimulationSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Simulation
        fields = (
            "id",
            "user",
            "title",
            "date",
            "score",
            "total_questions",
            "correct_answers",
            "incorrect_answers",
            "discipline",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("user", "created_at", "updated_at")

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data.pop("user", None)
        return models.Simulation.objects.create(user=user, **validated_data)


class ErrorEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = models.ErrorEntry
        fields = (
            "id",
            "user",
            "discipline",
            "topic",
            "question_reference",
            "summary",
            "details",
            "priority",
            "scheduled_revision",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("user", "scheduled_revision", "created_at", "updated_at")

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data.pop("user", None)
        entry = models.ErrorEntry.objects.create(user=user, **validated_data)
        models.suggest_revision_date(entry)
        return entry

    def update(self, instance, validated_data):
        entry = super().update(instance, validated_data)
        models.suggest_revision_date(entry)
        return entry


class RevisionSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Revision
        fields = (
            "id",
            "user",
            "discipline",
            "topic",
            "scheduled_for",
            "completed_at",
            "status",
            "source_session",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("user", "created_at", "updated_at")

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data.pop("user", None)
        return models.Revision.objects.create(user=user, **validated_data)


class FlashcardSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Flashcard
        fields = (
            "id",
            "user",
            "discipline",
            "topic",
            "front",
            "back",
            "is_starred",
            "times_reviewed",
            "last_reviewed_at",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("user", "times_reviewed", "last_reviewed_at", "created_at", "updated_at")

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data.pop("user", None)
        return models.Flashcard.objects.create(user=user, **validated_data)


class DashboardSerializer(serializers.Serializer):
    total_minutes_week = serializers.IntegerField()
    total_sessions = serializers.IntegerField()
    pomodoro_rounds = serializers.IntegerField()
    revision_pending = serializers.IntegerField()
    revision_completed = serializers.IntegerField()
    next_revisions = RevisionSerializer(many=True)
    recent_sessions = StudySessionSerializer(many=True)


class HistoryExportSerializer(serializers.Serializer):
    start_date = serializers.DateField(required=False)
    end_date = serializers.DateField(required=False)
    format = serializers.ChoiceField(choices=[("csv", "CSV"), ("pdf", "PDF")], required=False)
