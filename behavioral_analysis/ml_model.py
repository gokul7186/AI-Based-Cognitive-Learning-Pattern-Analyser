"""
K-Means Clustering Model for Learning Pattern Analysis
Uses machine learning to classify student learning patterns
"""

import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import joblib
import os
from pathlib import Path


class LearningPatternClassifier:
    """ML-based classifier using K-means clustering"""
    
    def __init__(self, n_clusters=4):
        self.n_clusters = n_clusters
        self.kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        self.scaler = StandardScaler()
        self.is_trained = False
        
        # Pattern mapping based on cluster characteristics
        self.pattern_mapping = {
            0: 'QUICK',        # High accuracy, low time
            1: 'METHODICAL',   # High accuracy, moderate time
            2: 'STRUGGLING',   # Low accuracy, high retries
            3: 'VISUAL'        # Moderate accuracy, moderate time
        }
        
    def prepare_features(self, avg_time, avg_retries, accuracy):
        """
        Prepare feature vector for clustering
        
        Features:
        - Average response time (normalized)
        - Average retry count
        - Accuracy rate (0-100)
        """
        features = np.array([[avg_time, avg_retries, accuracy]])
        return features
    
    def train(self, training_data):
        """
        Train the K-means model with existing data
        
        Args:
            training_data: list of dicts with keys: avg_time, avg_retries, accuracy
        """
        if len(training_data) < self.n_clusters:
            # Not enough data, use rule-based fallback
            return False
        
        X = np.array([
            [d['avg_time'], d['avg_retries'], d['accuracy']]
            for d in training_data
        ])
        
        # Normalize features
        X_scaled = self.scaler.fit_transform(X)
        
        # Fit K-means
        self.kmeans.fit(X_scaled)
        self.is_trained = True
        
        return True
    
    def predict_pattern(self, avg_time, avg_retries, accuracy):
        """
        Predict learning pattern using K-means clustering
        
        Returns:
            str: Pattern type (QUICK, METHODICAL, STRUGGLING, VISUAL)
        """
        
        # If model not trained, use rule-based classification
        if not self.is_trained:
            return self._rule_based_classification(avg_time, avg_retries, accuracy)
        
        # Prepare and scale features
        features = self.prepare_features(avg_time, avg_retries, accuracy)
        features_scaled = self.scaler.transform(features)
        
        # Predict cluster
        cluster = self.kmeans.predict(features_scaled)[0]
        
        # Map cluster to pattern based on characteristics
        pattern = self._map_cluster_to_pattern(cluster, avg_time, avg_retries, accuracy)
        
        return pattern
    
    def _map_cluster_to_pattern(self, cluster, avg_time, avg_retries, accuracy):
        """
        Map cluster number to learning pattern based on characteristics
        """
        # Analyze cluster center characteristics
        cluster_center = self.kmeans.cluster_centers_[cluster]
        
        # Use feature values to determine pattern
        if accuracy > 80 and avg_time < 30:
            return 'QUICK'
        elif accuracy > 70 and avg_retries < 2:
            return 'METHODICAL'
        elif accuracy < 50 or avg_retries > 3:
            return 'STRUGGLING'
        else:
            return 'VISUAL'
    
    def _rule_based_classification(self, avg_time, avg_retries, accuracy):
        """
        Fallback rule-based classification when ML model isn't trained
        Enhanced version with more sophisticated rules
        """
        # Score-based classification
        speed_score = 1 if avg_time < 20 else (2 if avg_time < 40 else 3)
        accuracy_score = 1 if accuracy > 80 else (2 if accuracy > 60 else 3)
        retry_score = 1 if avg_retries < 1.5 else (2 if avg_retries < 3 else 3)
        
        # Quick Learner: High accuracy + Fast speed
        if accuracy > 80 and avg_time < 30 and avg_retries < 2:
            return 'QUICK'
        
        # Methodical Learner: Good accuracy + Careful approach
        elif accuracy > 70 and avg_retries < 2.5:
            return 'METHODICAL'
        
        # Struggling: Low accuracy or many retries
        elif accuracy < 50 or avg_retries > 3:
            return 'STRUGGLING'
        
        # Visual Learner: Moderate performance
        else:
            return 'VISUAL'
    
    def get_cluster_insights(self, avg_time, avg_retries, accuracy):
        """
        Get insights about the predicted cluster
        
        Returns:
            dict: Insights and recommendations
        """
        if not self.is_trained:
            return {
                'method': 'rule-based',
                'confidence': 'medium',
                'note': 'Using rule-based classification. More data needed for ML prediction.'
            }
        
        features = self.prepare_features(avg_time, avg_retries, accuracy)
        features_scaled = self.scaler.transform(features)
        
        # Get cluster and distance to center
        cluster = self.kmeans.predict(features_scaled)[0]
        distances = self.kmeans.transform(features_scaled)[0]
        confidence = 1 - (distances[cluster] / np.sum(distances))
        
        return {
            'method': 'kmeans-clustering',
            'cluster': int(cluster),
            'confidence': float(confidence),
            'note': f'ML-based prediction with {confidence*100:.1f}% confidence'
        }
    
    def save_model(self, filepath):
        """Save trained model to disk"""
        model_data = {
            'kmeans': self.kmeans,
            'scaler': self.scaler,
            'is_trained': self.is_trained,
            'pattern_mapping': self.pattern_mapping
        }
        joblib.dump(model_data, filepath)
    
    def load_model(self, filepath):
        """Load trained model from disk"""
        if os.path.exists(filepath):
            model_data = joblib.load(filepath)
            self.kmeans = model_data['kmeans']
            self.scaler = model_data['scaler']
            self.is_trained = model_data['is_trained']
            self.pattern_mapping = model_data['pattern_mapping']
            return True
        return False


# Singleton instance
_classifier_instance = None

def get_classifier():
    """Get or create classifier instance"""
    global _classifier_instance
    if _classifier_instance is None:
        _classifier_instance = LearningPatternClassifier(n_clusters=4)
        # Try to load pre-trained model
        model_path = Path(__file__).parent / 'trained_model.pkl'
        _classifier_instance.load_model(model_path)
    return _classifier_instance
