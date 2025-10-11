"""Database models for EstudoDEV platform."""
from __future__ import annotations

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db import models
from django.utils import timezone

User = get_user_model()


class TimeStampedModel(models.Model):
    """Abstract base class with created/updated fields."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Discipline(TimeStampedModel):
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    color = models.CharField(max_length=12, default="#2563eb")
    goal_minutes_per_week = models.PositiveIntegerField(default=300)

    def __str__(self) -> str:
        return self.name


class Topic(TimeStampedModel):
    discipline = models.ForeignKey(Discipline, on_delete=models.CASCADE, related_name="topics")
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="subtopics")
    name = models.CharField(max_length=160)
    is_completed = models.BooleanField(default=False)
    progress = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        ordering = ["discipline__name", "name"]

    def __str__(self) -> str:
        return self.name


class StudySession(TimeStampedModel):
    SESSION_TYPES = [
        ("focus", "Estudo Focado"),
        ("review", "Revisão"),
        ("pomodoro", "Pomodoro"),
        ("simulation", "Simulado"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="study_sessions")
    discipline = models.ForeignKey(Discipline, null=True, blank=True, on_delete=models.SET_NULL, related_name="study_sessions")
    topic = models.ForeignKey(Topic, null=True, blank=True, on_delete=models.SET_NULL, related_name="study_sessions")
    session_type = models.CharField(max_length=32, choices=SESSION_TYPES, default="focus")
    duration_minutes = models.PositiveIntegerField(default=25)
    started_at = models.DateTimeField(default=timezone.now)
    completed_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    pomodoro_rounds = models.PositiveIntegerField(default=0)
    interruptions = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-started_at"]

    def __str__(self) -> str:
        return f"{self.user} - {self.session_type} ({self.duration_minutes}min)"


class Simulation(TimeStampedModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="simulations")
    title = models.CharField(max_length=160)
    date = models.DateField(default=timezone.now)
    score = models.DecimalField(max_digits=5, decimal_places=2)
    total_questions = models.PositiveIntegerField()
    correct_answers = models.PositiveIntegerField()
    incorrect_answers = models.PositiveIntegerField()
    discipline = models.ForeignKey(Discipline, null=True, blank=True, on_delete=models.SET_NULL, related_name="simulations")

    class Meta:
        ordering = ["-date"]

    def __str__(self) -> str:
        return self.title


class ErrorEntry(TimeStampedModel):
    PRIORITY_LEVELS = [
        ("low", "Baixa"),
        ("medium", "Média"),
        ("high", "Alta"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="error_entries")
    discipline = models.ForeignKey(Discipline, null=True, blank=True, on_delete=models.SET_NULL, related_name="error_entries")
    topic = models.ForeignKey(Topic, null=True, blank=True, on_delete=models.SET_NULL, related_name="error_entries")
    question_reference = models.CharField(max_length=255)
    summary = models.CharField(max_length=255, blank=True)
    details = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_LEVELS, default="medium")
    scheduled_revision = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.question_reference


class Revision(TimeStampedModel):
    STATUS = [
        ("pending", "Pendente"),
        ("completed", "Concluída"),
        ("skipped", "Pular"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="revisions")
    discipline = models.ForeignKey(Discipline, null=True, blank=True, on_delete=models.SET_NULL, related_name="revisions")
    topic = models.ForeignKey(Topic, null=True, blank=True, on_delete=models.SET_NULL, related_name="revisions")
    scheduled_for = models.DateField()
    completed_at = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS, default="pending")
    source_session = models.ForeignKey(StudySession, null=True, blank=True, on_delete=models.SET_NULL, related_name="generated_revisions")

    class Meta:
        ordering = ["scheduled_for"]

    def mark_completed(self) -> None:
        self.completed_at = timezone.now().date()
        self.status = "completed"
        self.save(update_fields=["completed_at", "status"])


class Flashcard(TimeStampedModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="flashcards")
    discipline = models.ForeignKey(Discipline, null=True, blank=True, on_delete=models.SET_NULL, related_name="flashcards")
    topic = models.ForeignKey(Topic, null=True, blank=True, on_delete=models.SET_NULL, related_name="flashcards")
    front = models.TextField()
    back = models.TextField()
    is_starred = models.BooleanField(default=False)
    times_reviewed = models.PositiveIntegerField(default=0)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-updated_at"]

    def register_review(self, success: bool) -> None:
        self.times_reviewed += 1
        self.last_reviewed_at = timezone.now()
        if success and self.topic:
            self.topic.progress = min(self.topic.progress + 1, 100)
            self.topic.save(update_fields=["progress"])
        self.save(update_fields=["times_reviewed", "last_reviewed_at"])


class UserProfile(TimeStampedModel):
    THEME_CHOICES = [
        ("system", "Automático"),
        ("light", "Claro"),
        ("dark", "Escuro"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    display_name = models.CharField(max_length=120, blank=True)
    theme = models.CharField(max_length=12, choices=THEME_CHOICES, default="system")
    weekly_goal_minutes = models.PositiveIntegerField(default=600)
    notify_revisions = models.BooleanField(default=True)
    notify_pomodoro = models.BooleanField(default=True)
    pomodoro_duration = models.PositiveIntegerField(default=25)
    short_break_duration = models.PositiveIntegerField(default=5)
    long_break_duration = models.PositiveIntegerField(default=15)
    auto_schedule_revisions = models.BooleanField(default=True)
    preferred_intervals = models.JSONField(default=list, blank=True)

    def __str__(self) -> str:
        return f"Perfil de {self.user}"


def default_revision_intervals() -> list[int]:
    return [2, 7, 15]


def schedule_revisions_for_session(session: StudySession) -> list[Revision]:
    """Create spaced revisions for a study session."""
    intervals = session.user.profile.preferred_intervals or default_revision_intervals()
    revisions: list[Revision] = []
    for days in intervals:
        revision = Revision.objects.create(
            user=session.user,
            discipline=session.discipline,
            topic=session.topic,
            scheduled_for=timezone.now().date() + timedelta(days=days),
            status="pending",
            source_session=session,
        )
        revisions.append(revision)
    return revisions


def suggest_revision_date(error_entry: ErrorEntry) -> None:
    """Update the scheduled revision date based on the error priority."""
    days = {"high": 2, "medium": 7, "low": 15}[error_entry.priority]
    error_entry.scheduled_revision = timezone.now().date() + timedelta(days=days)
    error_entry.save(update_fields=["scheduled_revision"])
