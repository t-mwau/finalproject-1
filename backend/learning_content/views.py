from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from learning_content.models import LearningContent
from learning_content.serializers import LearningContentSerializer


class LearningContentListView(generics.ListAPIView):
    serializer_class = LearningContentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = LearningContent.objects.all()
        if not self.request.user.is_staff:
            queryset = queryset.filter(is_published=True)
            if self.request.user.role == "student":
                learner = getattr(self.request.user, "learner_profile", None)
                if learner is None:
                    return queryset.none()
                queryset = queryset.filter(grade_level=learner.grade_level)
        return queryset.select_related(
            "reading_exercise",
            "assessment",
        ).prefetch_related(
            "assessment__questions__choices",
        )


class LearningContentDetailView(generics.RetrieveAPIView):
    serializer_class = LearningContentSerializer
    permission_classes = [IsAuthenticated]
    lookup_url_kwarg = "content_id"

    def get_queryset(self):
        queryset = LearningContent.objects.all()
        if not self.request.user.is_staff:
            queryset = queryset.filter(is_published=True)
            if self.request.user.role == "student":
                learner = getattr(self.request.user, "learner_profile", None)
                if learner is None:
                    return queryset.none()
                queryset = queryset.filter(grade_level=learner.grade_level)
        return queryset.select_related(
            "reading_exercise",
            "assessment",
        ).prefetch_related(
            "assessment__questions__choices",
        )
