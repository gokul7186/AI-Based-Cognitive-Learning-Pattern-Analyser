from django.db import models


class Recommendation(models.Model):
    """AI-generated personalized recommendations"""
    student_name = models.CharField(max_length=100)
    recommendation_text = models.TextField()
    category = models.CharField(max_length=50)
    priority = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    is_actioned = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-priority', '-created_at']
    
    def __str__(self):
        return f"{self.student_name} - {self.category}"
