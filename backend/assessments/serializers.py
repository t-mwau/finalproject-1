from rest_framework import serializers

from assessments.models import Assessment, AssessmentQuestion, AnswerChoice


class AnswerChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnswerChoice
        fields = ["id", "text"]


class AssessmentQuestionSerializer(serializers.ModelSerializer):
    choices = AnswerChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = AssessmentQuestion
        fields = ["id", "prompt", "choices"]


class AssessmentSerializer(serializers.ModelSerializer):
    questions = AssessmentQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Assessment
        fields = ["id", "instructions", "questions"]


class SubmittedAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    choice_id = serializers.IntegerField()


class AssessmentAttemptSubmissionSerializer(serializers.Serializer):
    content_id = serializers.IntegerField()
    duration_seconds = serializers.IntegerField(min_value=0, default=0)
    answers = SubmittedAnswerSerializer(many=True)

    def validate_answers(self, value):
        question_ids = [answer["question_id"] for answer in value]
        if len(question_ids) != len(set(question_ids)):
            raise serializers.ValidationError("Each question can only be answered once.")
        return value
