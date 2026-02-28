from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import StudentBehavior, LearningPattern, DistractionEvent
from .serializers import StudentBehaviorSerializer, LearningPatternSerializer, DistractionEventSerializer
from django.db.models import Avg, Count, Sum
from .ml_model import get_classifier


class StudentBehaviorViewSet(viewsets.ModelViewSet):
    queryset = StudentBehavior.objects.all()
    serializer_class = StudentBehaviorSerializer
    
    @action(detail=False, methods=['get'])
    def analyze_student(self, request):
        """
        Analyze student behavior using K-Means Clustering ML Model
        Classifies learning patterns based on behavioral metrics
        """
        student_name = request.query_params.get('student_name')
        
        if not student_name:
            return Response({'error': 'student_name required'}, status=400)
        
        behaviors = StudentBehavior.objects.filter(student_name=student_name)
        
        if not behaviors.exists():
            return Response({'error': 'No data found for student'}, status=404)
        
        # Calculate metrics
        stats = behaviors.aggregate(
            avg_time=Avg('response_time'),
            avg_retries=Avg('retry_count'),
            total_attempts=Count('id')
        )
        
        correct_count = behaviors.filter(is_correct=True).count()
        accuracy = (correct_count / stats['total_attempts']) * 100 if stats['total_attempts'] > 0 else 0
        
        # Use ML K-Means Clustering for pattern classification
        classifier = get_classifier()
        
        # Train model with all student data if enough samples exist
        all_patterns = LearningPattern.objects.all()
        if all_patterns.count() >= 4:
            training_data = [
                {
                    'avg_time': p.avg_response_time,
                    'avg_retries': p.avg_retry_count,
                    'accuracy': p.accuracy_rate
                }
                for p in all_patterns
            ]
            classifier.train(training_data)
        
        # Predict pattern using ML model
        pattern = classifier.predict_pattern(
            stats['avg_time'], 
            stats['avg_retries'], 
            accuracy
        )
        
        # Get ML insights
        insights = classifier.get_cluster_insights(
            stats['avg_time'],
            stats['avg_retries'],
            accuracy
        )
        
        # Save or update pattern
        learning_pattern, created = LearningPattern.objects.update_or_create(
            student_name=student_name,
            defaults={
                'pattern_type': pattern,
                'avg_response_time': stats['avg_time'],
                'avg_retry_count': stats['avg_retries'],
                'accuracy_rate': accuracy
            }
        )
        
        return Response({
            'student_name': student_name,
            'pattern_type': pattern,
            'avg_response_time': round(stats['avg_time'], 2),
            'avg_retry_count': round(stats['avg_retries'], 2),
            'accuracy_rate': round(accuracy, 2),
            'total_attempts': stats['total_attempts'],
            'ml_insights': insights,
            'prediction_method': insights['method']
        })


class LearningPatternViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = LearningPattern.objects.all()
    serializer_class = LearningPatternSerializer


class DistractionEventViewSet(viewsets.ModelViewSet):
    queryset = DistractionEvent.objects.all()
    serializer_class = DistractionEventSerializer
    
    def get_queryset(self):
        queryset = DistractionEvent.objects.all()
        student_name = self.request.query_params.get('student_name')
        if student_name:
            queryset = queryset.filter(student_name=student_name)
        return queryset
    
    @action(detail=False, methods=['get'])
    def analyze_distractions(self, request):
        """
        Analyze distraction patterns for a specific student
        """
        student_name = request.query_params.get('student_name')
        
        if not student_name:
            return Response({'error': 'student_name required'}, status=400)
        
        distractions = DistractionEvent.objects.filter(student_name=student_name)
        
        if not distractions.exists():
            return Response({
                'student_name': student_name,
                'total_distractions': 0,
                'total_distraction_time': 0,
                'distractions_by_type': {},
                'focus_score': 100
            })
        
        # Calculate metrics
        stats = distractions.aggregate(
            total_count=Count('id'),
            total_duration=Sum('duration')
        )
        
        # Count by type
        by_type = {}
        for d_type, d_label in DistractionEvent.DISTRACTION_TYPES:
            count = distractions.filter(distraction_type=d_type).count()
            if count > 0:
                by_type[d_type] = {
                    'label': d_label,
                    'count': count,
                    'total_duration': distractions.filter(distraction_type=d_type).aggregate(Sum('duration'))['duration__sum']
                }
        
        # Calculate focus score (100 = perfect focus)
        # Deduct points based on distractions
        focus_score = max(0, 100 - (stats['total_count'] * 5))
        
        return Response({
            'student_name': student_name,
            'total_distractions': stats['total_count'],
            'total_distraction_time': round(stats['total_duration'], 2),
            'distractions_by_type': by_type,
            'focus_score': focus_score,
            'average_distraction_duration': round(stats['total_duration'] / stats['total_count'], 2)
        })
