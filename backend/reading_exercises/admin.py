from django.contrib import admin

from reading_exercises.models import ReadingExercise


@admin.register(ReadingExercise)
class ReadingExerciseAdmin(admin.ModelAdmin):
    list_display = ("content", "vocabulary_word")
    search_fields = ("content__title", "vocabulary_word")
