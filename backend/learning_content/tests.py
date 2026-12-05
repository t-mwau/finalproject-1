from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from assessments.models import Assessment, AssessmentQuestion, AnswerChoice
from learning_content.models import LearningContent
from learners.models import LearnerProfile
from reading_exercises.models import ReadingExercise

User = get_user_model()


class LearningContentApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="student",
            password="MangoGarden!42",
            role="student",
        )
        LearnerProfile.objects.create(user=self.user, grade_level=4)
        self.client = APIClient()
        self.client.force_authenticate(self.user)

        self.lesson = LearningContent.objects.create(
            subject="READING",
            title="A garden story",
            summary="Read about a seed.",
            body="A seed grew.",
            grade_level=4,
            duration_minutes=8,
            is_published=True,
        )
        ReadingExercise.objects.create(
            content=self.lesson,
            vocabulary_word="seed",
            vocabulary_definition="A plant's beginning.",
        )
        assessment = Assessment.objects.create(content=self.lesson)
        question = AssessmentQuestion.objects.create(
            assessment=assessment,
            prompt="What grew?",
        )
        AnswerChoice.objects.create(question=question, text="A seed", is_correct=True)
        AnswerChoice.objects.create(question=question, text="A shoe", is_correct=False)

        LearningContent.objects.create(
            subject="SCIENCE",
            title="Unpublished lesson",
            summary="Not ready.",
            body="Hidden.",
            grade_level=4,
            is_published=False,
        )
        LearningContent.objects.create(
            subject="SCIENCE",
            title="Another grade",
            summary="For a different class.",
            body="Not for this learner.",
            grade_level=5,
            is_published=True,
        )

    def test_student_sees_only_published_content_for_their_grade(self):
        response = self.client.get("/api/learning-content/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([lesson["title"] for lesson in response.data], ["A garden story"])
        lesson = response.data[0]
        self.assertEqual(lesson["body"], "A seed grew.")
        self.assertEqual(lesson["reading_exercise"]["vocabulary_word"], "seed")
        self.assertEqual(
            lesson["assessment"]["questions"][0]["choices"][0]["text"],
            "A seed",
        )
        self.assertNotIn("is_correct", lesson["assessment"]["questions"][0]["choices"][0])

    def test_content_requires_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/learning-content/")

        self.assertEqual(response.status_code, 403)
