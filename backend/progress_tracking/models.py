from django.db import models


class LearnerProgress(models.Model):
    learner = models.ForeignKey(
        "learners.LearnerProfile",
        on_delete=models.CASCADE,
        related_name="progress_records",
    )
    content = models.ForeignKey(
        "learning_content.LearningContent",
        on_delete=models.CASCADE,
        related_name="learner_progress",
    )
    completed = models.BooleanField(default=False)
    best_score = models.PositiveSmallIntegerField(default=0)
    latest_correct_answers = models.PositiveSmallIntegerField(default=0)
    total_questions = models.PositiveSmallIntegerField(default=0)
    attempts = models.PositiveSmallIntegerField(default=0)
    time_spent_seconds = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["learner", "content"],
                name="unique_learner_content_progress",
            ),
        ]

    def __str__(self):
        return f"{self.learner} — {self.content.title}"


class AssessmentAttempt(models.Model):
    learner = models.ForeignKey(
        "learners.LearnerProfile",
        on_delete=models.CASCADE,
        related_name="assessment_attempts",
    )
    content = models.ForeignKey(
        "learning_content.LearningContent",
        on_delete=models.CASCADE,
        related_name="assessment_attempts",
    )
    score = models.PositiveSmallIntegerField()
    correct_answers = models.PositiveSmallIntegerField()
    total_questions = models.PositiveSmallIntegerField()
    time_spent_seconds = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.learner} — {self.content.title} ({self.score}%)"


class AttemptAnswer(models.Model):
    attempt = models.ForeignKey(
        AssessmentAttempt,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    question = models.ForeignKey(
        "assessments.AssessmentQuestion",
        on_delete=models.CASCADE,
        related_name="attempt_answers",
    )
    selected_choice = models.ForeignKey(
        "assessments.AnswerChoice",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="attempt_answers",
    )
    is_correct = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"],
                name="unique_attempt_answer_question",
            ),
        ]
