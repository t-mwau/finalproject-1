from django.contrib import admin

from learning_content.models import LearningContent


@admin.register(LearningContent)
class LearningContentAdmin(admin.ModelAdmin):
    list_display = ("title", "subject", "grade_level", "is_published", "sort_order")
    list_filter = ("subject", "grade_level", "is_published")
    search_fields = ("title", "summary", "body")
    list_editable = ("is_published", "sort_order")
