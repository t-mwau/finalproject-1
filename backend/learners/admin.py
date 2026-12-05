from django.contrib import admin

from learners.models import LearnerProfile


@admin.register(LearnerProfile)
class LearnerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "grade_level", "school_name", "created_at")
    list_filter = ("grade_level", "school_name")
    search_fields = ("user__username", "user__first_name", "school_name")
