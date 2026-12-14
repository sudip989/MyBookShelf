
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import ReadingSessionViewSet, ReadingGoalView

router = DefaultRouter()

router.register(
    "reading-sessions",
    ReadingSessionViewSet,
    basename="reading-session"
)

urlpatterns = [
    path(
        "reading-goal/",
        ReadingGoalView.as_view(),
        name="reading-goal"
    ),
]

urlpatterns += router.urls
