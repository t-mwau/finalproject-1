from django.contrib import admin

from assessments.models import Assessment, AssessmentQuestion, AnswerChoice


class AssessmentQuestionInline(admin.TabularInline):
    model = AssessmentQuestion
    extra = 1
    show_change_link = True


class AnswerChoiceInline(admin.TabularInline):
    model = AnswerChoice
    extra = 3


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ("content",)
    inlines = [AssessmentQuestionInline]


@admin.register(AssessmentQuestion)
class AssessmentQuestionAdmin(admin.ModelAdmin):
    list_display = ("prompt", "assessment", "sort_order")
    list_filter = ("assessment__content__subject",)
    search_fields = ("prompt", "assessment__content__title")
    inlines = [AnswerChoiceInline]


@admin.register(AnswerChoice)
class AnswerChoiceAdmin(admin.ModelAdmin):
    list_display = ("question", "text", "is_correct", "sort_order")
    list_filter = ("is_correct",)
    search_fields = ("question__prompt", "text")
