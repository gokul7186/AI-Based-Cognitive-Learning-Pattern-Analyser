"""
Test ML Model Predictions
Demonstrates the trained model's classification capabilities
"""

import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from behavioral_analysis.ml_model import get_classifier
from behavioral_analysis.models import LearningPattern
from pathlib import Path

print("="*70)
print("🧪 ML MODEL PREDICTION TEST")
print("="*70)

# Get classifier
classifier = get_classifier()

# Check if model is trained
model_path = Path(__file__).parent / 'behavioral_analysis' / 'trained_model.pkl'
if model_path.exists():
    print(f"✅ Trained model found: {model_path}")
    classifier.load_model(model_path)
    print(f"✅ Model loaded successfully")
else:
    print(f"⚠️  No pre-trained model found")
    print(f"   Training on database data...")
    
    # Try to train from database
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
        print(f"✅ Model trained on {len(training_data)} database samples")
    else:
        print(f"❌ Not enough data in database")
        print(f"   Please run: python train_ml_model.py")
        exit(1)

print(f"\n📊 Testing Model Predictions:")
print(f"-" * 70)

# Test different student profiles
test_students = [
    {
        'name': 'Fast & Accurate Student',
        'time': 10.5,
        'retries': 0.1,
        'accuracy': 95.0,
        'expected': 'QUICK'
    },
    {
        'name': 'Careful & Methodical Student',
        'time': 28.5,
        'retries': 1.3,
        'accuracy': 82.0,
        'expected': 'METHODICAL'
    },
    {
        'name': 'Struggling Student',
        'time': 52.0,
        'retries': 4.5,
        'accuracy': 35.0,
        'expected': 'STRUGGLING'
    },
    {
        'name': 'Visual Learner',
        'time': 36.0,
        'retries': 2.3,
        'accuracy': 67.0,
        'expected': 'VISUAL'
    },
    {
        'name': 'Above Average Student',
        'time': 18.5,
        'retries': 0.6,
        'accuracy': 88.0,
        'expected': 'QUICK or METHODICAL'
    },
    {
        'name': 'Below Average Student',
        'time': 45.0,
        'retries': 3.2,
        'accuracy': 48.0,
        'expected': 'STRUGGLING'
    }
]

correct_predictions = 0
total_tests = len(test_students)

for i, student in enumerate(test_students, 1):
    print(f"\nTest {i}: {student['name']}")
    print(f"  Input Metrics:")
    print(f"    • Response Time: {student['time']}s")
    print(f"    • Retry Count: {student['retries']}")
    print(f"    • Accuracy: {student['accuracy']}%")
    
    # Make prediction
    prediction = classifier.predict_pattern(
        student['time'],
        student['retries'],
        student['accuracy']
    )
    
    # Get insights
    insights = classifier.get_cluster_insights(
        student['time'],
        student['retries'],
        student['accuracy']
    )
    
    print(f"  Prediction:")
    print(f"    • Pattern: {prediction}")
    print(f"    • Expected: {student['expected']}")
    print(f"    • Method: {insights['method']}")
    if 'confidence' in insights:
        print(f"    • Confidence: {insights['confidence']*100:.1f}%")
    print(f"    • Match: {'✅' if prediction in student['expected'] else '⚠️'}")
    
    if prediction in student['expected']:
        correct_predictions += 1

# Summary
print(f"\n" + "="*70)
print(f"📊 TEST SUMMARY")
print(f"="*70)
print(f"Total Tests: {total_tests}")
print(f"Correct Predictions: {correct_predictions}")
print(f"Accuracy: {(correct_predictions/total_tests)*100:.1f}%")

# Show learned patterns from database
print(f"\n📚 Learned Patterns in Database:")
print(f"-" * 70)

patterns = LearningPattern.objects.all()[:10]  # Show first 10
if patterns:
    for pattern in patterns:
        print(f"\n{pattern.student_name}:")
        print(f"  Pattern: {pattern.pattern_type}")
        print(f"  Avg Time: {pattern.avg_response_time:.1f}s")
        print(f"  Avg Retries: {pattern.avg_retry_count:.1f}")
        print(f"  Accuracy: {pattern.accuracy_rate:.1f}%")
else:
    print("No patterns in database yet. Run train_ml_model.py first.")

print(f"\n" + "="*70)
print(f"✅ Testing Complete!")
print(f"="*70)
