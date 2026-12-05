from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from assessments.models import Assessment, AssessmentQuestion, AnswerChoice
from learning_content.models import LearningContent
from learners.models import LearnerProfile
from progress_tracking.models import AssessmentAttempt, AttemptAnswer

User = get_user_model()


class LearnerProgressApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="learner",
            password="MangoGarden!42",
            role="student",
        )
        self.learner = LearnerProfile.objects.create(user=self.user, grade_level=4)
        self.client = APIClient()
        self.client.force_authenticate(self.user)

        self.content = LearningContent.objects.create(
            subject="READING",
            title="A garden story",
            summary="A short story.",
            body="A seed grew.",
            grade_level=4,
            is_published=True,
        )
        assessment = Assessment.objects.create(content=self.content)
        self.question = AssessmentQuestion.objects.create(
            assessment=assessment,
            prompt="What grew?",
        )
        self.correct_choice = AnswerChoice.objects.create(
            question=self.question,
            text="A seed",
            is_correct=True,
        )
        self.incorrect_choice = AnswerChoice.objects.create(
            question=self.question,
            text="A shoe",
            is_correct=False,
        )

    def test_submitted_attempt_is_graded_and_saved_to_learner_progress(self):
        response = self.client.post(
            "/api/progress/attempts/",
            {
                "content_id": self.content.pk,
                "duration_seconds": 92,
                "answers": [
                    {
                        "question_id": self.question.pk,
                        "choice_id": self.correct_choice.pk,
                    }
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["score"], 100)
        self.assertEqual(response.data["progress"]["attempts"], 1)
        self.assertEqual(response.data["progress"]["time_spent_seconds"], 92)
        self.assertEqual(AssessmentAttempt.objects.count(), 1)
        self.assertEqual(AttemptAnswer.objects.get().selected_choice, self.correct_choice)

        progress = self.client.get("/api/progress/")
        self.assertEqual(progress.status_code, 200)
        self.assertEqual(progress.data[0]["content_title"], "A garden story")

    def test_answer_choice_must_belong_to_submitted_question(self):
        other_question = AssessmentQuestion.objects.create(
            assessment=self.content.assessment,
            prompt="Another question?",
            sort_order=1,
        )
        other_choice = AnswerChoice.objects.create(
            question=other_question,
            text="Different question's choice",
        )

        response = self.client.post(
            "/api/progress/attempts/",
            {
                "content_id": self.content.pk,
                "answers": [
                    {
                        "question_id": self.question.pk,
                        "choice_id": other_choice.pk,
                    },
                    {
                        "question_id": other_question.pk,
                        "choice_id": self.correct_choice.pk,
                    },
                ],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(AssessmentAttempt.objects.count(), 0)

    def test_learner_cannot_submit_for_another_grade(self):
        other_grade_content = LearningContent.objects.create(
            subject="READING",
            title="Grade five story",
            summary="A different grade.",
            body="A different seed.",
            grade_level=5,
            is_published=True,
        )
        Assessment.objects.create(content=other_grade_content)

        response = self.client.post(
            "/api/progress/attempts/",
            {
                "content_id": other_grade_content.pk,
                "answers": [],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 404)
