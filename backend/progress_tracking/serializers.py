from rest_framework import serializers

from progress_tracking.models import LearnerProgress


class LearnerProgressSerializer(serializers.ModelSerializer):
    content_id = serializers.IntegerField(read_only=True)
    content_title = serializers.CharField(source="content.title", read_only=True)
    subject = serializers.CharField(source="content.subject", read_only=True)
    duration_minutes = serializers.IntegerField(source="content.duration_minutes", read_only=True)

    class Meta:
        model = LearnerProgress
        fields = [
            "content_id",
            "content_title",
            "subject",
            "duration_minutes",
            "completed",
            "best_score",
            "latest_correct_answers",
            "total_questions",
            "attempts",
            "time_spent_seconds",
            "completed_at",
            "updated_at",
        ]
