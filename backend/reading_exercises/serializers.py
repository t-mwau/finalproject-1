from rest_framework import serializers

from reading_exercises.models import ReadingExercise


class ReadingExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReadingExercise
        fields = [
            "vocabulary_word",
            "vocabulary_definition",
            "vocabulary_example",
            "focus_tips",
        ]
