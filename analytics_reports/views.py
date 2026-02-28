from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Recommendation
from .serializers import RecommendationSerializer
from behavioral_analysis.models import LearningPattern


class RecommendationViewSet(viewsets.ModelViewSet):
    queryset = Recommendation.objects.all()
    serializer_class = RecommendationSerializer
    
    @action(detail=False, methods=['post'])
    def generate_recommendations(self, request):
        """Generate personalized recommendations based on learning pattern"""
        student_name = request.data.get('student_name')
        
        if not student_name:
            return Response({'error': 'student_name required'}, status=400)
        
        try:
            pattern = LearningPattern.objects.get(student_name=student_name)
        except LearningPattern.DoesNotExist:
            return Response({'error': 'Learning pattern not found. Complete some activities first.'}, status=404)
        
        # Clear old recommendations
        Recommendation.objects.filter(student_name=student_name).delete()
        
        # Generate recommendations based on pattern
        recommendations = []
        
        if pattern.pattern_type == 'QUICK':
            recommendations.append({
                'text': 'Excellent progress! Try advanced topics to challenge yourself.',
                'category': 'Challenge',
                'priority': 3
            })
            recommendations.append({
                'text': 'Consider helping peers through tutoring to reinforce your knowledge.',
                'category': 'Social Learning',
                'priority': 2
            })
        
        elif pattern.pattern_type == 'STRUGGLING':
            recommendations.append({
                'text': 'Focus on fundamental concepts. Break down problems into smaller steps.',
                'category': 'Foundation',
                'priority': 3
            })
            recommendations.append({
                'text': 'Try video tutorials and visual aids for better understanding.',
                'category': 'Learning Resource',
                'priority': 3
            })
            recommendations.append({
                'text': 'Schedule regular practice sessions with shorter duration.',
                'category': 'Study Plan',
                'priority': 2
            })
        
        elif pattern.pattern_type == 'METHODICAL':
            recommendations.append({
                'text': 'Your systematic approach is great! Try timed exercises to boost speed.',
                'category': 'Speed Improvement',
                'priority': 2
            })
            recommendations.append({
                'text': 'Explore advanced problem-solving techniques.',
                'category': 'Advancement',
                'priority': 1
            })
        
        else:  # VISUAL or others
            recommendations.append({
                'text': 'Use mind maps and diagrams to visualize concepts.',
                'category': 'Visual Learning',
                'priority': 3
            })
            recommendations.append({
                'text': 'Practice with interactive simulations and animations.',
                'category': 'Interactive',
                'priority': 2
            })
        
        # Save recommendations
        for rec in recommendations:
            Recommendation.objects.create(
                student_name=student_name,
                recommendation_text=rec['text'],
                category=rec['category'],
                priority=rec['priority']
            )
        
        return Response({
            'student_name': student_name,
            'pattern_type': pattern.pattern_type,
            'recommendations': recommendations
        })
    
    @action(detail=False, methods=['get'])
    def student_recommendations(self, request):
        """Get all recommendations for a student"""
        student_name = request.query_params.get('student_name')
        
        if not student_name:
            return Response({'error': 'student_name required'}, status=400)
        
        recommendations = Recommendation.objects.filter(student_name=student_name)
        serializer = self.get_serializer(recommendations, many=True)
        
        return Response(serializer.data)
