from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from assessments.models import Assessment
from assessments.serializers import AssessmentAttemptSubmissionSerializer
from learning_content.models import LearningContent
from learners.models import LearnerProfile
from progress_tracking.models import (
    AssessmentAttempt,
    AttemptAnswer,
    LearnerProgress,
)
from progress_tracking.serializers import LearnerProgressSerializer


def get_learner(user):
    if user.role != "student":
        raise PermissionDenied("Progress is only available to student accounts.")
    try:
        return user.learner_profile
    except LearnerProfile.DoesNotExist as error:
        raise PermissionDenied("This account does not have a learner profile.") from error


class LearnerProgressListView(generics.ListAPIView):
    serializer_class = LearnerProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        learner = get_learner(self.request.user)
        return LearnerProgress.objects.filter(learner=learner).select_related("content")


class AssessmentAttemptCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        learner = get_learner(request.user)
        serializer = AssessmentAttemptSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.validated_data

        content = get_object_or_404(
            LearningContent,
            pk=submission["content_id"],
            is_published=True,
            grade_level=learner.grade_level,
        )
        try:
            assessment = content.assessment
        except Assessment.DoesNotExist as error:
            raise ValidationError({"content_id": "This lesson has no assessment."}) from error

        questions = list(assessment.questions.prefetch_related("choices"))
        answers = submission["answers"]
        submitted_question_ids = {answer["question_id"] for answer in answers}
        question_map = {question.pk: question for question in questions}
        if not questions:
            raise ValidationError({"content_id": "This assessment has no questions yet."})
        if submitted_question_ids != set(question_map):
            raise ValidationError({"answers": "Submit one answer for every assessment question."})

        checked_answers = []
        correct_count = 0
        for answer in answers:
            question = question_map.get(answer["question_id"])
            if question is None:
                raise ValidationError({"answers": "An answer references a question in another lesson."})
            selected_choice = next(
                (choice for choice in question.choices.all() if choice.pk == answer["choice_id"]),
                None,
            )
            if selected_choice is None:
                raise ValidationError({"answers": "An answer choice does not belong to its question."})
            is_correct = selected_choice.is_correct
            correct_count += int(is_correct)
            checked_answers.append((question, selected_choice, is_correct))

        total_questions = len(questions)
        score = round(correct_count * 100 / total_questions)
        attempt = AssessmentAttempt.objects.create(
            learner=learner,
            content=content,
            score=score,
            correct_answers=correct_count,
            total_questions=total_questions,
            time_spent_seconds=submission["duration_seconds"],
        )
        AttemptAnswer.objects.bulk_create(
            [
                AttemptAnswer(
                    attempt=attempt,
                    question=question,
                    selected_choice=choice,
                    is_correct=is_correct,
                )
                for question, choice, is_correct in checked_answers
            ]
        )
        progress, _ = LearnerProgress.objects.get_or_create(
            learner=learner,
            content=content,
        )
        progress.completed = True
        progress.best_score = max(progress.best_score, score)
        progress.latest_correct_answers = correct_count
        progress.total_questions = total_questions
        progress.attempts += 1
        progress.time_spent_seconds += submission["duration_seconds"]
        progress.completed_at = timezone.now()
        progress.save()

        return Response(
            {
                "correct_answers": correct_count,
                "total_questions": total_questions,
                "score": score,
                "progress": LearnerProgressSerializer(progress).data,
            },
            status=status.HTTP_201_CREATED,
        )
