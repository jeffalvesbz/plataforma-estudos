"""Admin registrations for EstudoDEV models."""
from __future__ import annotations

from django.contrib import admin

from . import models


@admin.register(models.Discipline)
class DisciplineAdmin(admin.ModelAdmin):
    list_display = ("name", "goal_minutes_per_week", "color")
    search_fields = ("name",)


class TopicInline(admin.TabularInline):
    model = models.Topic
    extra = 1


@admin.register(models.Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ("name", "discipline", "is_completed", "progress")
    list_filter = ("discipline", "is_completed")
    search_fields = ("name", "discipline__name")


@admin.register(models.StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ("user", "discipline", "session_type", "duration_minutes", "started_at")
    list_filter = ("session_type", "discipline")
    search_fields = ("user__username", "discipline__name")


@admin.register(models.Simulation)
class SimulationAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "score", "date")
    list_filter = ("discipline",)
    search_fields = ("title", "user__username")


@admin.register(models.ErrorEntry)
class ErrorEntryAdmin(admin.ModelAdmin):
    list_display = ("question_reference", "discipline", "priority", "scheduled_revision")
    list_filter = ("priority", "discipline")
    search_fields = ("question_reference", "discipline__name")


@admin.register(models.Revision)
class RevisionAdmin(admin.ModelAdmin):
    list_display = ("discipline", "scheduled_for", "status", "user")
    list_filter = ("status", "discipline")
    search_fields = ("discipline__name", "user__username")


@admin.register(models.Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ("front", "discipline", "times_reviewed", "is_starred")
    list_filter = ("discipline", "is_starred")
    search_fields = ("front", "back")


@admin.register(models.UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "theme", "weekly_goal_minutes", "notify_revisions")
    search_fields = ("user__username",)
