from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PerformanceMetricViewSet

router = DefaultRouter()
router.register(r'metrics', PerformanceMetricViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
