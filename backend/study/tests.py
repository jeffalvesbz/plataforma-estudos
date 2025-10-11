"""Basic tests for EstudoDEV app."""
from __future__ import annotations

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone

from . import models


class StudyModelsTestCase(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="tester", password="123456")
        self.discipline = models.Discipline.objects.create(name="Direito Constitucional")
        self.topic = models.Topic.objects.create(discipline=self.discipline, name="Controle de Constitucionalidade")

    def test_create_study_session_schedules_revisions(self):
        profile = self.user.profile
        profile.preferred_intervals = [2]
        profile.save()
        session = models.StudySession.objects.create(
            user=self.user,
            discipline=self.discipline,
            topic=self.topic,
            session_type="focus",
            duration_minutes=50,
        )
        revisions = models.schedule_revisions_for_session(session)
        self.assertEqual(len(revisions), 1)
        self.assertEqual(revisions[0].user, self.user)

    def test_error_entry_suggests_revision(self):
        entry = models.ErrorEntry.objects.create(
            user=self.user,
            discipline=self.discipline,
            question_reference="FCC 2020",
            details="Erro em questão de controle de constitucionalidade",
        )
        models.suggest_revision_date(entry)
        self.assertIsNotNone(entry.scheduled_revision)
        self.assertGreaterEqual(entry.scheduled_revision, timezone.now().date())
