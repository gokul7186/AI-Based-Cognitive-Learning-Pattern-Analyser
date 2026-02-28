from django.db import models


class PerformanceMetric(models.Model):
    """Track student performance over time"""
    student_name = models.CharField(max_length=100)
    date = models.DateField(auto_now_add=True)
    questions_attempted = models.IntegerField(default=0)
    questions_correct = models.IntegerField(default=0)
    total_time_spent = models.FloatField(default=0.0, help_text="Total time in minutes")
    improvement_score = models.FloatField(default=0.0)
    
    class Meta:
        ordering = ['-date']
        unique_together = ['student_name', 'date']
    
    def __str__(self):
        return f"{self.student_name} - {self.date}"
    
    @property
    def accuracy(self):
        if self.questions_attempted > 0:
            return (self.questions_correct / self.questions_attempted) * 100
        return 0
