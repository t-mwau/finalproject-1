from django.contrib import admin

from progress_tracking.models import AssessmentAttempt, AttemptAnswer, LearnerProgress


class AttemptAnswerInline(admin.TabularInline):
    model = AttemptAnswer
    extra = 0
    readonly_fields = ("question", "selected_choice", "is_correct")
    can_delete = False


@admin.register(LearnerProgress)
class LearnerProgressAdmin(admin.ModelAdmin):
    list_display = ("learner", "content", "completed", "best_score", "attempts", "updated_at")
    list_filter = ("completed", "content__subject")
    search_fields = ("learner__user__username", "content__title")
    readonly_fields = (
        "learner",
        "content",
        "completed",
        "best_score",
        "latest_correct_answers",
        "total_questions",
        "attempts",
        "time_spent_seconds",
        "completed_at",
        "updated_at",
    )


@admin.register(AssessmentAttempt)
class AssessmentAttemptAdmin(admin.ModelAdmin):
    list_display = ("learner", "content", "score", "created_at")
    list_filter = ("content__subject",)
    search_fields = ("learner__user__username", "content__title")
    readonly_fields = ("learner", "content", "score", "correct_answers", "total_questions", "time_spent_seconds", "created_at")
    inlines = [AttemptAnswerInline]
