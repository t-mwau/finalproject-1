from django.db import models


class Assessment(models.Model):
    content = models.OneToOneField(
        "learning_content.LearningContent",
        on_delete=models.CASCADE,
        related_name="assessment",
    )
    instructions = models.CharField(max_length=280, blank=True)

    def __str__(self):
        return f"Assessment: {self.content.title}"


class AssessmentQuestion(models.Model):
    assessment = models.ForeignKey(
        Assessment,
        on_delete=models.CASCADE,
        related_name="questions",
    )
    prompt = models.CharField(max_length=500)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return self.prompt


class AnswerChoice(models.Model):
    question = models.ForeignKey(
        AssessmentQuestion,
        on_delete=models.CASCADE,
        related_name="choices",
    )
    text = models.CharField(max_length=280)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_correct = models.BooleanField(default=False)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return self.text
