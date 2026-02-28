from rest_framework import serializers
from .models import PerformanceMetric


class PerformanceMetricSerializer(serializers.ModelSerializer):
    accuracy = serializers.ReadOnlyField()
    
    class Meta:
        model = PerformanceMetric
        fields = '__all__'
