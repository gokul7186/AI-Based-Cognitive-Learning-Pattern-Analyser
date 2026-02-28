from django.contrib import admin
from .models import PerformanceMetric


@admin.register(PerformanceMetric)
class PerformanceMetricAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'date', 'questions_attempted', 'questions_correct', 'accuracy', 'total_time_spent']
    list_filter = ['date']
    search_fields = ['student_name']
