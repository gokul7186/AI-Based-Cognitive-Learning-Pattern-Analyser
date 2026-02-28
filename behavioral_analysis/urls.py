from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import StudentBehaviorViewSet, LearningPatternViewSet, DistractionEventViewSet

router = DefaultRouter()
router.register(r'behaviors', StudentBehaviorViewSet)
router.register(r'patterns', LearningPatternViewSet)
router.register(r'distractions', DistractionEventViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
