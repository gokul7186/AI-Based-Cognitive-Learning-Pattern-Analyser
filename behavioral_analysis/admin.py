from django.contrib import admin
from .models import StudentBehavior, LearningPattern, DistractionEvent


@admin.register(StudentBehavior)
class StudentBehaviorAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'question_id', 'response_time', 'retry_count', 'is_correct', 'timestamp']
    list_filter = ['is_correct', 'timestamp']
    search_fields = ['student_name']


@admin.register(LearningPattern)
class LearningPatternAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'pattern_type', 'accuracy_rate', 'last_updated']
    list_filter = ['pattern_type']
    search_fields = ['student_name']


@admin.register(DistractionEvent)
class DistractionEventAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'question_id', 'distraction_type', 'duration', 'timestamp']
    list_filter = ['distraction_type', 'timestamp']
    search_fields = ['student_name']
