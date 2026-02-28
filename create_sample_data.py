import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from behavioral_analysis.models import StudentBehavior, LearningPattern
from performance_tracking.models import PerformanceMetric
from analytics_reports.models import Recommendation
from datetime import datetime, timedelta

print("Creating sample data in MySQL database...\n")

# Create sample users
print("Creating users...")
user1, created = User.objects.get_or_create(
    username='john_doe',
    defaults={'email': 'john@example.com', 'first_name': 'John', 'last_name': 'Doe'}
)
if created:
    user1.set_password('password123')
    user1.save()
    print(f"  ✓ Created user: {user1.username}")

user2, created = User.objects.get_or_create(
    username='jane_smith',
    defaults={'email': 'jane@example.com', 'first_name': 'Jane', 'last_name': 'Smith'}
)
if created:
    user2.set_password('password123')
    user2.save()
    print(f"  ✓ Created user: {user2.username}")

# Create student behaviors (quiz responses)
print("\nCreating student behavior data...")
behaviors = [
    {'student_name': 'John Doe', 'question_id': 1, 'response_time': 15.5, 'is_correct': True, 'retry_count': 0},
    {'student_name': 'John Doe', 'question_id': 2, 'response_time': 22.3, 'is_correct': False, 'retry_count': 1},
    {'student_name': 'John Doe', 'question_id': 3, 'response_time': 18.7, 'is_correct': True, 'retry_count': 0},
    {'student_name': 'Jane Smith', 'question_id': 1, 'response_time': 12.1, 'is_correct': True, 'retry_count': 0},
    {'student_name': 'Jane Smith', 'question_id': 2, 'response_time': 9.8, 'is_correct': True, 'retry_count': 0},
]

for behavior in behaviors:
    StudentBehavior.objects.get_or_create(**behavior)
    print(f"  ✓ Added behavior: {behavior['student_name']} - Q{behavior['question_id']}")

# Create learning patterns
print("\nCreating learning patterns...")
patterns = [
    {
        'student_name': 'John Doe',
        'pattern_type': 'VISUAL',
        'avg_response_time': 18.8,
        'avg_retry_count': 0.33,
        'accuracy_rate': 66.7
    },
    {
        'student_name': 'Jane Smith',
        'pattern_type': 'KINESTHETIC',
        'avg_response_time': 11.0,
        'avg_retry_count': 0.0,
        'accuracy_rate': 100.0
    },
]

for pattern in patterns:
    LearningPattern.objects.get_or_create(
        student_name=pattern['student_name'],
        defaults=pattern
    )
    print(f"  ✓ Created pattern: {pattern['student_name']} - {pattern['pattern_type']}")

# Create performance metrics
print("\nCreating performance metrics...")
metrics = [
    {
        'student_name': 'John Doe',
        'questions_attempted': 5,
        'questions_correct': 3,
        'total_time_spent': 1.57,
        'improvement_score': 15.5
    },
    {
        'student_name': 'Jane Smith',
        'questions_attempted': 5,
        'questions_correct': 5,
        'total_time_spent': 0.92,
        'improvement_score': 25.0
    },
]

for metric in metrics:
    PerformanceMetric.objects.get_or_create(
        student_name=metric['student_name'],
        defaults=metric
    )
    print(f"  ✓ Created metric: {metric['student_name']}")

# Create recommendations
print("\nCreating AI recommendations...")
recommendations = [
    {
        'student_name': 'John Doe',
        'recommendation_text': 'Focus on visual learning materials like diagrams and charts. Practice more to improve response time.',
        'category': 'Study Strategy'
    },
    {
        'student_name': 'Jane Smith',
        'recommendation_text': 'Excellent performance! Try more challenging problems to further enhance your skills.',
        'category': 'Advanced Learning'
    },
]

for rec in recommendations:
    Recommendation.objects.get_or_create(
        student_name=rec['student_name'],
        defaults=rec
    )
    print(f"  ✓ Created recommendation: {rec['student_name']}")

print("\n" + "="*60)
print("✅ Sample data created successfully!")
print("="*60)
print("\nNow check MySQL Workbench - you'll see data in:")
print("  • behavioral_analysis_studentbehavior")
print("  • behavioral_analysis_learningpattern")
print("  • performance_tracking_performancemetric")
print("  • analytics_reports_recommendation")
print("  • auth_user")
print("\nRefresh the table view in MySQL Workbench to see the data!")
