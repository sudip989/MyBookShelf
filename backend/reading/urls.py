
from rest_framework.routers import DefaultRouter
from .views import ReadingSessionViewSet

router = DefaultRouter()
router.register(
    "reading-sessions",
    ReadingSessionViewSet,
    basename="reading-session"
)

urlpatterns = router.urls
