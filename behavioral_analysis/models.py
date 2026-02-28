from django.db import models
from django.contrib.auth.models import User


class StudentBehavior(models.Model):
    """Track student behavior during learning activities"""
    student_name = models.CharField(max_length=100)
    question_id = models.IntegerField()
    response_time = models.FloatField(help_text="Time in seconds")
    retry_count = models.IntegerField(default=0)
    is_correct = models.BooleanField(default=False)
    mistake_type = models.CharField(max_length=100, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.student_name} - Q{self.question_id}"


class DistractionEvent(models.Model):
    """Track student distraction events during learning"""
    DISTRACTION_TYPES = [
        ('TAB_SWITCH', 'Tab Switch'),
        ('WINDOW_BLUR', 'Window Lost Focus'),
        ('INACTIVITY', 'Extended Inactivity'),
        ('EXCESSIVE_TIME', 'Excessive Response Time'),
    ]
    
    student_name = models.CharField(max_length=100)
    question_id = models.IntegerField()
    distraction_type = models.CharField(max_length=20, choices=DISTRACTION_TYPES)
    duration = models.FloatField(help_text="Duration in seconds")
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.student_name} - {self.get_distraction_type_display()} - Q{self.question_id}"


class LearningPattern(models.Model):
    """Store classified learning patterns"""
    PATTERN_CHOICES = [
        ('VISUAL', 'Visual Learner'),
        ('AUDITORY', 'Auditory Learner'),
        ('KINESTHETIC', 'Kinesthetic Learner'),
        ('QUICK', 'Quick Learner'),
        ('METHODICAL', 'Methodical Learner'),
        ('STRUGGLING', 'Needs Support'),
    ]
    
    student_name = models.CharField(max_length=100, unique=True)
    pattern_type = models.CharField(max_length=20, choices=PATTERN_CHOICES)
    avg_response_time = models.FloatField()
    avg_retry_count = models.FloatField()
    accuracy_rate = models.FloatField()
    last_updated = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.student_name} - {self.pattern_type}"
