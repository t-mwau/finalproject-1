from django.db import models


class LearningContent(models.Model):
    GRADE_CHOICES = [(grade, f"Grade {grade}") for grade in range(1, 9)]

    subject = models.CharField(max_length=80)
    title = models.CharField(max_length=160)
    summary = models.CharField(max_length=280)
    body = models.TextField()
    grade_level = models.PositiveSmallIntegerField(choices=GRADE_CHOICES)
    duration_minutes = models.PositiveSmallIntegerField(default=5)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "learning lesson"
        verbose_name_plural = "learning lessons"

    def __str__(self):
        return self.title
