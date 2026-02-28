from django.contrib import admin
from .models import Recommendation


@admin.register(Recommendation)
class RecommendationAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'category', 'priority', 'is_actioned', 'created_at']
    list_filter = ['category', 'priority', 'is_actioned']
    search_fields = ['student_name', 'recommendation_text']
