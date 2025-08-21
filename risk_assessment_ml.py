#!/usr/bin/env python3
"""
NeuroSense Risk Assessment ML Model
Comprehensive risk prediction for Alzheimer's, Parkinson's, and related dementias
"""

import os
import json
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score
import joblib
import warnings
warnings.filterwarnings('ignore')

class NeuroRiskAssessment:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.feature_names = []
        self.risk_thresholds = {
            'low': 0.3,
            'moderate': 0.7,
            'high': 1.0
        }
        
    def create_synthetic_data(self, n_samples=1000):
        """Create synthetic training data for demonstration"""
        np.random.seed(42)
        
        # Demographics
        age = np.random.normal(65, 15, n_samples)
        age = np.clip(age, 18, 95)
        gender = np.random.choice([0, 1], n_samples)  # 0=Female, 1=Male
        education = np.random.choice([0, 1, 2, 3], n_samples)  # 0=<12yrs, 1=12yrs, 2=college, 3=grad
        
        # Family History (most important risk factor)
        family_history_ad = np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
        family_history_pd = np.random.choice([0, 1], n_samples, p=[0.8, 0.2])
        family_history_dementia = np.random.choice([0, 1], n_samples, p=[0.6, 0.4])
        
        # Lifestyle factors
        physical_activity = np.random.randint(1, 6, n_samples)
        smoking_status = np.random.choice([0, 1, 2], n_samples, p=[0.5, 0.3, 0.2])  # 0=never, 1=former, 2=current
        alcohol_consumption = np.random.choice([0, 1, 2, 3], n_samples)
        diet_quality = np.random.randint(1, 6, n_samples)
        sleep_quality = np.random.randint(1, 6, n_samples)
        
        # Medical history
        hypertension = np.random.choice([0, 1], n_samples, p=[0.6, 0.4])
        diabetes = np.random.choice([0, 1], n_samples, p=[0.8, 0.2])
        cardiovascular = np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
        depression = np.random.choice([0, 1], n_samples, p=[0.8, 0.2])
        
        # Cognitive symptoms (self-reported)
        memory_concerns = np.random.randint(1, 6, n_samples)
        attention_problems = np.random.randint(1, 6, n_samples)
        language_difficulties = np.random.randint(1, 6, n_samples)
        executive_function = np.random.randint(1, 6, n_samples)
        
        # Functional assessment
        daily_activities = np.random.randint(1, 6, n_samples)
        work_social_function = np.random.randint(1, 6, n_samples)
        driving_ability = np.random.choice([0, 1, 2], n_samples)  # 0=no concerns, 1=some concerns, 2=major concerns
        financial_management = np.random.randint(1, 6, n_samples)
        
        # Create feature matrix
        X = np.column_stack([
            age, gender, education,
            family_history_ad, family_history_pd, family_history_dementia,
            physical_activity, smoking_status, alcohol_consumption, diet_quality, sleep_quality,
            hypertension, diabetes, cardiovascular, depression,
            memory_concerns, attention_problems, language_difficulties, executive_function,
            daily_activities, work_social_function, driving_ability, financial_management
        ])
        
        self.feature_names = [
            'age', 'gender', 'education',
            'family_history_ad', 'family_history_pd', 'family_history_dementia',
            'physical_activity', 'smoking_status', 'alcohol_consumption', 'diet_quality', 'sleep_quality',
            'hypertension', 'diabetes', 'cardiovascular', 'depression',
            'memory_concerns', 'attention_problems', 'language_difficulties', 'executive_function',
            'daily_activities', 'work_social_function', 'driving_ability', 'financial_management'
        ]
        
        # Generate risk labels based on realistic factors
        risk_score = (
            (age - 40) * 0.02 +  # Age factor
            family_history_ad * 0.3 + family_history_pd * 0.25 + family_history_dementia * 0.2 +  # Family history
            (6 - physical_activity) * 0.05 +  # Lower activity = higher risk
            smoking_status * 0.1 +  # Smoking increases risk
            (6 - diet_quality) * 0.03 +  # Poor diet increases risk
            (6 - sleep_quality) * 0.03 +  # Poor sleep increases risk
            hypertension * 0.1 + diabetes * 0.1 + cardiovascular * 0.15 + depression * 0.1 +  # Medical conditions
            memory_concerns * 0.05 + attention_problems * 0.03 + language_difficulties * 0.04 + executive_function * 0.04 +  # Cognitive symptoms
            (6 - daily_activities) * 0.05 + (6 - work_social_function) * 0.04 + driving_ability * 0.03 + (6 - financial_management) * 0.04  # Functional decline
        )
        
        # Normalize and create labels
        risk_score = np.clip(risk_score / np.max(risk_score), 0, 1)
        y = np.where(risk_score < 0.3, 0, np.where(risk_score < 0.7, 1, 2))  # 0=low, 1=moderate, 2=high risk
        
        return X, y, risk_score
    
    def train_model(self):
        """Train the risk assessment model"""
        print("🧠 Training NeuroSense Risk Assessment Model...")
        
        # Generate synthetic data
        X, y, risk_scores = self.create_synthetic_data(2000)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
        
        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)
        
        # Train Random Forest model
        model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42
        )
        
        model.fit(X_train_scaled, y_train)
        
        # Evaluate model
        y_pred = model.predict(X_test_scaled)
        y_pred_proba = model.predict_proba(X_test_scaled)
        
        print("📊 Model Performance:")
        print(classification_report(y_test, y_pred, target_names=['Low Risk', 'Moderate Risk', 'High Risk']))
        
        # Calculate AUC for each class (one-vs-rest)
        for i in range(len(np.unique(y))):
            y_test_binary = (y_test == i).astype(int)
            if len(np.unique(y_test_binary)) > 1:  # Only calculate AUC if both classes present
                auc = roc_auc_score(y_test_binary, y_pred_proba[:, i])
                risk_levels = ['Low', 'Moderate', 'High']
                print(f"AUC-ROC {risk_levels[i]} Risk: {auc:.3f}")
        
        # Store model and scaler
        self.models['general_risk'] = model
        self.scalers['general_risk'] = scaler
        
        # Print feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_names,
            'importance': model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\n🎯 Top 10 Most Important Risk Factors:")
        print(feature_importance.head(10).to_string(index=False))
        
        return model, scaler
    
    def preprocess_questionnaire_data(self, questionnaire_data):
        """Convert questionnaire responses to feature vector"""
        try:
            # Initialize feature vector
            features = np.zeros(len(self.feature_names))
            
            # Demographics
            features[0] = float(questionnaire_data.get('age', 50))
            features[1] = 1 if questionnaire_data.get('gender', 'female').lower() == 'male' else 0
            
            # Education mapping
            education_map = {'high_school': 0, 'some_college': 1, 'bachelors': 2, 'graduate': 3}
            features[2] = education_map.get(questionnaire_data.get('education', 'high_school'), 0)
            
            # Family history
            features[3] = 1 if questionnaire_data.get('family_history_ad', 'no') == 'yes' else 0
            features[4] = 1 if questionnaire_data.get('family_history_pd', 'no') == 'yes' else 0
            features[5] = 1 if questionnaire_data.get('family_history_dementia', 'no') == 'yes' else 0
            
            # Lifestyle factors
            features[6] = int(questionnaire_data.get('physical_activity', 3))
            
            smoking_map = {'never': 0, 'former': 1, 'current': 2}
            features[7] = smoking_map.get(questionnaire_data.get('smoking_status', 'never'), 0)
            
            alcohol_map = {'none': 0, 'light': 1, 'moderate': 2, 'heavy': 3}
            features[8] = alcohol_map.get(questionnaire_data.get('alcohol_consumption', 'none'), 0)
            
            features[9] = int(questionnaire_data.get('diet_quality', 3))
            features[10] = int(questionnaire_data.get('sleep_quality', 3))
            
            # Medical history
            features[11] = 1 if questionnaire_data.get('hypertension', 'no') == 'yes' else 0
            features[12] = 1 if questionnaire_data.get('diabetes', 'no') == 'yes' else 0
            features[13] = 1 if questionnaire_data.get('cardiovascular', 'no') == 'yes' else 0
            features[14] = 1 if questionnaire_data.get('depression', 'no') == 'yes' else 0
            
            # Cognitive symptoms
            features[15] = int(questionnaire_data.get('memory_concerns', 1))
            features[16] = int(questionnaire_data.get('attention_problems', 1))
            features[17] = int(questionnaire_data.get('language_difficulties', 1))
            features[18] = int(questionnaire_data.get('executive_function', 1))
            
            # Functional assessment
            features[19] = int(questionnaire_data.get('daily_activities', 5))
            features[20] = int(questionnaire_data.get('work_social_function', 5))
            
            driving_map = {'no_concerns': 0, 'some_concerns': 1, 'major_concerns': 2}
            features[21] = driving_map.get(questionnaire_data.get('driving_ability', 'no_concerns'), 0)
            
            features[22] = int(questionnaire_data.get('financial_management', 5))
            
            return features.reshape(1, -1)
            
        except Exception as e:
            print(f"❌ Error preprocessing data: {str(e)}")
            return None
    
    def predict_risk(self, questionnaire_data):
        """Make risk prediction from questionnaire data"""
        try:
            # Preprocess input
            features = self.preprocess_questionnaire_data(questionnaire_data)
            if features is None:
                return None
            
            # Scale features
            if 'general_risk' not in self.scalers:
                raise ValueError("Model not trained. Call train_model() first.")
            
            features_scaled = self.scalers['general_risk'].transform(features)
            
            # Make prediction
            model = self.models['general_risk']
            risk_class = model.predict(features_scaled)[0]
            risk_probabilities = model.predict_proba(features_scaled)[0]
            
            # Convert to interpretable results
            risk_levels = ['Low', 'Moderate', 'High']
            risk_level = risk_levels[risk_class]
            confidence = float(max(risk_probabilities))
            
            # Generate detailed risk breakdown
            risk_breakdown = {
                'overall_risk': risk_level,
                'confidence': confidence,
                'risk_probabilities': {
                    'low': float(risk_probabilities[0]),
                    'moderate': float(risk_probabilities[1]),
                    'high': float(risk_probabilities[2])
                },
                'risk_factors': self._analyze_risk_factors(questionnaire_data),
                'recommendations': self._generate_recommendations(risk_level, questionnaire_data)
            }
            
            return risk_breakdown
            
        except Exception as e:
            print(f"❌ Error making prediction: {str(e)}")
            return None
    
    def _analyze_risk_factors(self, data):
        """Analyze individual risk factors"""
        risk_factors = {}
        
        # Age factor
        age = int(data.get('age', 50))
        if age > 65:
            risk_factors['age'] = f"Age {age} increases risk (risk increases significantly after 65)"
        
        # Family history
        if data.get('family_history_ad') == 'yes':
            risk_factors['family_history'] = "Family history of Alzheimer's significantly increases risk"
        elif data.get('family_history_pd') == 'yes':
            risk_factors['family_history'] = "Family history of Parkinson's increases risk"
        elif data.get('family_history_dementia') == 'yes':
            risk_factors['family_history'] = "Family history of dementia increases risk"
        
        # Lifestyle factors
        if int(data.get('physical_activity', 3)) < 3:
            risk_factors['physical_activity'] = "Low physical activity increases risk"
        
        if data.get('smoking_status') == 'current':
            risk_factors['smoking'] = "Current smoking significantly increases risk"
        
        # Medical conditions
        medical_conditions = []
        if data.get('hypertension') == 'yes':
            medical_conditions.append('hypertension')
        if data.get('diabetes') == 'yes':
            medical_conditions.append('diabetes')
        if data.get('cardiovascular') == 'yes':
            medical_conditions.append('cardiovascular disease')
        
        if medical_conditions:
            risk_factors['medical_conditions'] = f"Presence of {', '.join(medical_conditions)} increases risk"
        
        return risk_factors
    
    def _generate_recommendations(self, risk_level, data):
        """Generate personalized recommendations"""
        recommendations = []
        
        if risk_level in ['Moderate', 'High']:
            recommendations.append("Consult with a neurologist for comprehensive evaluation")
            recommendations.append("Consider cognitive testing (MMSE, MoCA) if not done recently")
        
        # Lifestyle recommendations
        if int(data.get('physical_activity', 3)) < 4:
            recommendations.append("Increase physical activity - aim for 150 minutes of moderate exercise weekly")
        
        if data.get('smoking_status') == 'current':
            recommendations.append("Smoking cessation is crucial for brain health")
        
        if int(data.get('diet_quality', 3)) < 4:
            recommendations.append("Adopt Mediterranean diet rich in omega-3 fatty acids")
        
        if int(data.get('sleep_quality', 3)) < 3:
            recommendations.append("Improve sleep hygiene - aim for 7-8 hours of quality sleep")
        
        # Medical management
        if data.get('hypertension') == 'yes':
            recommendations.append("Ensure optimal blood pressure control")
        
        if data.get('diabetes') == 'yes':
            recommendations.append("Maintain good glycemic control")
        
        recommendations.append("Regular follow-up assessments to monitor changes over time")
        
        return recommendations
    
    def save_model(self, model_dir='models'):
        """Save trained model and scaler"""
        os.makedirs(model_dir, exist_ok=True)
        
        for name, model in self.models.items():
            joblib.dump(model, os.path.join(model_dir, f'{name}_model.joblib'))
        
        for name, scaler in self.scalers.items():
            joblib.dump(scaler, os.path.join(model_dir, f'{name}_scaler.joblib'))
        
        # Save feature names
        with open(os.path.join(model_dir, 'feature_names.json'), 'w') as f:
            json.dump(self.feature_names, f)
        
        print(f"✅ Models saved to {model_dir}/")
    
    def load_model(self, model_dir='models'):
        """Load trained model and scaler"""
        try:
            # Load models
            for model_file in os.listdir(model_dir):
                if model_file.endswith('_model.joblib'):
                    name = model_file.replace('_model.joblib', '')
                    self.models[name] = joblib.load(os.path.join(model_dir, model_file))
            
            # Load scalers
            for scaler_file in os.listdir(model_dir):
                if scaler_file.endswith('_scaler.joblib'):
                    name = scaler_file.replace('_scaler.joblib', '')
                    self.scalers[name] = joblib.load(os.path.join(model_dir, scaler_file))
            
            # Load feature names
            with open(os.path.join(model_dir, 'feature_names.json'), 'r') as f:
                self.feature_names = json.load(f)
            
            print(f"✅ Models loaded from {model_dir}/")
            return True
            
        except Exception as e:
            print(f"❌ Error loading models: {str(e)}")
            return False

def main():
    """Test the risk assessment model"""
    print("🧠 NeuroSense Risk Assessment ML Model")
    print("=" * 50)
    
    # Initialize model
    risk_model = NeuroRiskAssessment()
    
    # Train model
    risk_model.train_model()
    
    # Save model
    risk_model.save_model()
    
    # Test prediction with sample data
    sample_questionnaire = {
        'age': 72,
        'gender': 'male',
        'education': 'bachelors',
        'family_history_ad': 'yes',
        'family_history_pd': 'no',
        'family_history_dementia': 'yes',
        'physical_activity': 2,
        'smoking_status': 'former',
        'alcohol_consumption': 'light',
        'diet_quality': 3,
        'sleep_quality': 2,
        'hypertension': 'yes',
        'diabetes': 'no',
        'cardiovascular': 'yes',
        'depression': 'no',
        'memory_concerns': 4,
        'attention_problems': 3,
        'language_difficulties': 2,
        'executive_function': 3,
        'daily_activities': 4,
        'work_social_function': 3,
        'driving_ability': 'some_concerns',
        'financial_management': 4
    }
    
    print("\n🧪 Testing with sample questionnaire...")
    result = risk_model.predict_risk(sample_questionnaire)
    
    if result:
        print(f"\n📋 Risk Assessment Results:")
        print(f"Overall Risk Level: {result['overall_risk']}")
        print(f"Confidence: {result['confidence']:.2f}")
        print(f"Risk Probabilities: {result['risk_probabilities']}")
        print(f"\n🎯 Key Risk Factors:")
        for factor, description in result['risk_factors'].items():
            print(f"  • {factor}: {description}")
        print(f"\n💡 Recommendations:")
        for rec in result['recommendations']:
            print(f"  • {rec}")
    
    print("\n✅ Model implementation complete!")

if __name__ == "__main__":
    main()