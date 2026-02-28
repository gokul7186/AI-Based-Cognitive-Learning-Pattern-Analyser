from rest_framework import serializers
from .models import StudentBehavior, LearningPattern, DistractionEvent


class StudentBehaviorSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentBehavior
        fields = '__all__'


class LearningPatternSerializer(serializers.ModelSerializer):
    class Meta:
        model = LearningPattern
        fields = '__all__'


class DistractionEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = DistractionEvent
        fields = '__all__'
