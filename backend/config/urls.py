"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path

from learning_content.views import LearningContentDetailView, LearningContentListView
from progress_tracking.views import AssessmentAttemptCreateView, LearnerProgressListView
from users.views import CurrentUserView, LoginView, LogoutView, RegisterView, csrf_cookie

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/csrf/", csrf_cookie, name="api-csrf"),
    path("api/register/", RegisterView.as_view(), name="api-register"),
    path("api/login/", LoginView.as_view(), name="api-login"),
    path("api/logout/", LogoutView.as_view(), name="api-logout"),
    path("api/me/", CurrentUserView.as_view(), name="api-current-user"),
    path("api/learning-content/", LearningContentListView.as_view(), name="api-learning-content"),
    path(
        "api/learning-content/<int:content_id>/",
        LearningContentDetailView.as_view(),
        name="api-learning-content-detail",
    ),
    path("api/progress/", LearnerProgressListView.as_view(), name="api-progress"),
    path(
        "api/progress/attempts/",
        AssessmentAttemptCreateView.as_view(),
        name="api-progress-attempt",
    ),
]
