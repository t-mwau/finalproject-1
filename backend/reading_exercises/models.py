from django.db import models


class ReadingExercise(models.Model):
    content = models.OneToOneField(
        "learning_content.LearningContent",
        on_delete=models.CASCADE,
        related_name="reading_exercise",
    )
    vocabulary_word = models.CharField(max_length=80, blank=True)
    vocabulary_definition = models.CharField(max_length=280, blank=True)
    vocabulary_example = models.CharField(max_length=280, blank=True)
    focus_tips = models.JSONField(default=list, blank=True)

    def __str__(self):
        return f"Reading exercise: {self.content.title}"
