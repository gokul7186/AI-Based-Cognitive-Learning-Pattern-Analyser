from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import PerformanceMetric
from .serializers import PerformanceMetricSerializer
from django.db.models import Sum, Avg


class PerformanceMetricViewSet(viewsets.ModelViewSet):
    queryset = PerformanceMetric.objects.all()
    serializer_class = PerformanceMetricSerializer
    
    @action(detail=False, methods=['get'])
    def student_progress(self, request):
        """Get performance progress for a student"""
        student_name = request.query_params.get('student_name')
        
        if not student_name:
            return Response({'error': 'student_name required'}, status=400)
        
        metrics = PerformanceMetric.objects.filter(student_name=student_name).order_by('date')
        
        if not metrics.exists():
            return Response({'error': 'No performance data found'}, status=404)
        
        progress_data = []
        for metric in metrics:
            progress_data.append({
                'date': metric.date,
                'accuracy': metric.accuracy,
                'questions_attempted': metric.questions_attempted,
                'time_spent': metric.total_time_spent
            })
        
        return Response({
            'student_name': student_name,
            'progress': progress_data,
            'total_questions': metrics.aggregate(Sum('questions_attempted'))['questions_attempted__sum'],
            'avg_accuracy': sum([m.accuracy for m in metrics]) / len(metrics)
        })
