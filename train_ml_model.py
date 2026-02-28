"""
ML Model Training Script
Trains the K-Means clustering model on the dataset
"""

import os
import django
import pandas as pd
import numpy as np
from pathlib import Path

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from behavioral_analysis.ml_model import get_classifier
from behavioral_analysis.models import LearningPattern, StudentBehavior

print("="*70)
print("🤖 ML MODEL TRAINING - K-Means Clustering")
print("="*70)

# Load dataset
dataset_path = Path(__file__).parent / 'ml_dataset.csv'

if not dataset_path.exists():
    print(f"❌ Error: Dataset not found at {dataset_path}")
    print("Please ensure ml_dataset.csv exists in the project root.")
    exit(1)

print(f"\n📊 Loading dataset from: {dataset_path}")
df = pd.read_csv(dataset_path)

print(f"✅ Loaded {len(df)} training samples")
print(f"\nDataset Statistics:")
print(f"  • Total Students: {len(df)}")
print(f"  • Avg Response Time: {df['avg_response_time'].mean():.2f}s")
print(f"  • Avg Retry Count: {df['avg_retry_count'].mean():.2f}")
print(f"  • Avg Accuracy: {df['accuracy_rate'].mean():.2f}%")

print(f"\nPattern Distribution:")
pattern_counts = df['pattern_type'].value_counts()
for pattern, count in pattern_counts.items():
    print(f"  • {pattern}: {count} students ({count/len(df)*100:.1f}%)")

# Import data into database (optional but recommended)
print(f"\n💾 Importing data into database...")
imported_count = 0
for _, row in df.iterrows():
    # Create StudentBehavior entries
    StudentBehavior.objects.create(
        student_name=row['student_name'],
        question_id=np.random.randint(1, 16),  # Random question from quiz
        response_time=row['avg_response_time'],
        is_correct=np.random.random() < (row['accuracy_rate'] / 100),
        retry_count=int(row['avg_retry_count'])
    )
    
    # Create or update LearningPattern
    LearningPattern.objects.update_or_create(
        student_name=row['student_name'],
        defaults={
            'pattern_type': row['pattern_type'],
            'avg_response_time': row['avg_response_time'],
            'avg_retry_count': row['avg_retry_count'],
            'accuracy_rate': row['accuracy_rate']
        }
    )
    imported_count += 1

print(f"✅ Imported {imported_count} records into database")

# Prepare training data
print(f"\n🔧 Preparing training data for K-Means...")
training_data = [
    {
        'avg_time': row['avg_response_time'],
        'avg_retries': row['avg_retry_count'],
        'accuracy': row['accuracy_rate']
    }
    for _, row in df.iterrows()
]

# Get classifier and train
print(f"\n🤖 Training K-Means Clustering Model...")
print(f"  • Algorithm: K-Means")
print(f"  • Number of Clusters: 4")
print(f"  • Features: [response_time, retry_count, accuracy]")

classifier = get_classifier()
success = classifier.train(training_data)

if success:
    print(f"✅ Model training successful!")
    
    # Save trained model
    model_path = Path(__file__).parent / 'behavioral_analysis' / 'trained_model.pkl'
    classifier.save_model(model_path)
    print(f"💾 Model saved to: {model_path}")
    
    # Test predictions on sample data
    print(f"\n🧪 Testing model predictions...")
    print(f"-" * 70)
    
    test_cases = [
        ("Quick Learner Test", 12.0, 0.2, 92.0),
        ("Methodical Learner Test", 28.0, 1.5, 78.0),
        ("Struggling Learner Test", 50.0, 4.0, 38.0),
        ("Visual Learner Test", 35.0, 2.2, 68.0),
    ]
    
    for name, time_val, retries, acc in test_cases:
        pattern = classifier.predict_pattern(time_val, retries, acc)
        insights = classifier.get_cluster_insights(time_val, retries, acc)
        
        print(f"\n{name}:")
        print(f"  Input: Time={time_val}s, Retries={retries}, Accuracy={acc}%")
        print(f"  Predicted Pattern: {pattern}")
        print(f"  Method: {insights['method']}")
        print(f"  Confidence: {insights.get('confidence', 0)*100:.1f}%")
    
    print(f"\n" + "="*70)
    print(f"✅ TRAINING COMPLETE!")
    print(f"="*70)
    print(f"\nNext Steps:")
    print(f"  1. Run: python manage.py runserver")
    print(f"  2. Access: http://127.0.0.1:8000/")
    print(f"  3. Take a quiz and check analytics")
    print(f"  4. ML model will now provide predictions!")
    
else:
    print(f"❌ Training failed - not enough data")
    print(f"   Minimum required: 4 samples")
    print(f"   Current samples: {len(training_data)}")

print()
