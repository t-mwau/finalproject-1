from django.conf import settings
from django.db import models


class LearnerProfile(models.Model):
    GRADE_CHOICES = [(grade, f"Grade {grade}") for grade in range(1, 9)]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="learner_profile",
    )
    grade_level = models.PositiveSmallIntegerField(choices=GRADE_CHOICES)
    school_name = models.CharField(max_length=150, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} — Grade {self.grade_level}"
