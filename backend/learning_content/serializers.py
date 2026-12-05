from rest_framework import serializers

from assessments.models import Assessment
from assessments.serializers import AssessmentSerializer
from learning_content.models import LearningContent
from reading_exercises.models import ReadingExercise
from reading_exercises.serializers import ReadingExerciseSerializer


class LearningContentSerializer(serializers.ModelSerializer):
    reading_exercise = serializers.SerializerMethodField()
    assessment = serializers.SerializerMethodField()

    class Meta:
        model = LearningContent
        fields = [
            "id",
            "subject",
            "title",
            "summary",
            "body",
            "grade_level",
            "duration_minutes",
            "reading_exercise",
            "assessment",
        ]

    def get_reading_exercise(self, instance):
        try:
            exercise = instance.reading_exercise
        except ReadingExercise.DoesNotExist:
            return None
        return ReadingExerciseSerializer(exercise).data

    def get_assessment(self, instance):
        try:
            assessment = instance.assessment
        except Assessment.DoesNotExist:
            return None
        return AssessmentSerializer(assessment).data
