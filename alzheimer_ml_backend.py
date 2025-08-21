
import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.impute import SimpleImputer
import joblib
import pickle
import logging
from typing import Dict, List, Tuple, Any
import warnings
warnings.filterwarnings('ignore')

class AlzheimerPredictor:
    """
    XGBoost-based Alzheimer's Disease Prediction Model
    """

    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.imputer = SimpleImputer(strategy='mean')
        self.feature_names = None
        self.is_trained = False

        # Setup logging
        logging.basicConfig(level=logging.INFO)
        self.logger = logging.getLogger(__name__)

    def preprocess_data(self, df: pd.DataFrame, is_training: bool = False) -> Tuple[np.ndarray, np.ndarray]:
        """
        Preprocess the input data
        """
        df_processed = df.copy()

        # Handle categorical variables
        if 'M/F' in df_processed.columns:
            df_processed['Gender_M'] = (df_processed['M/F'] == 'M').astype(int)
            df_processed = df_processed.drop('M/F', axis=1)

        # Handle target variable if present
        y = None
        if 'Group' in df_processed.columns:
            if is_training:
                y = self.label_encoder.fit_transform(df_processed['Group'])
            else:
                y = self.label_encoder.transform(df_processed['Group'])
            df_processed = df_processed.drop('Group', axis=1)

        # Store feature names for later use
        if is_training:
            self.feature_names = df_processed.columns.tolist()

        # Handle missing values
        if is_training:
            X = self.imputer.fit_transform(df_processed)
        else:
            X = self.imputer.transform(df_processed)

        # Scale features
        if is_training:
            X = self.scaler.fit_transform(X)
        else:
            X = self.scaler.transform(X)

        return X, y

    def train(self, df: pd.DataFrame, test_size: float = 0.2, random_state: int = 42):
        """
        Train the XGBoost model
        """
        self.logger.info("Starting model training...")

        # Preprocess data
        X, y = self.preprocess_data(df, is_training=True)

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )

        # Define XGBoost parameters
        params = {
            'objective': 'binary:logistic',
            'max_depth': 6,
            'learning_rate': 0.1,
            'n_estimators': 100,
            'subsample': 0.8,
            'colsample_bytree': 0.8,
            'random_state': random_state,
            'eval_metric': 'logloss'
        }

        # Train model
        self.model = xgb.XGBClassifier(**params)
        self.model.fit(X_train, y_train)

        # Evaluate model
        train_pred = self.model.predict(X_train)
        test_pred = self.model.predict(X_test)

        train_accuracy = accuracy_score(y_train, train_pred)
        test_accuracy = accuracy_score(y_test, test_pred)

        self.logger.info(f"Training Accuracy: {train_accuracy:.4f}")
        self.logger.info(f"Test Accuracy: {test_accuracy:.4f}")

        # Cross-validation
        cv_scores = cross_val_score(self.model, X, y, cv=5, scoring='accuracy')
        self.logger.info(f"Cross-validation scores: {cv_scores}")
        self.logger.info(f"Mean CV score: {cv_scores.mean():.4f} (+/- {cv_scores.std() * 2:.4f})")

        self.is_trained = True
        return {
            'train_accuracy': train_accuracy,
            'test_accuracy': test_accuracy,
            'cv_scores': cv_scores.tolist(),
            'feature_importance': dict(zip(self.feature_names, self.model.feature_importances_))
        }

    def predict(self, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Make predictions on new data
        """
        if not self.is_trained:
            raise ValueError("Model must be trained before making predictions")

        X, _ = self.preprocess_data(df, is_training=False)

        # Get predictions and probabilities
        predictions = self.model.predict(X)
        probabilities = self.model.predict_proba(X)

        # Convert back to original labels
        predicted_labels = self.label_encoder.inverse_transform(predictions)

        results = []
        for i, (pred_label, prob) in enumerate(zip(predicted_labels, probabilities)):
            results.append({
                'prediction': pred_label,
                'confidence': float(max(prob)),
                'probabilities': {
                    self.label_encoder.classes_[0]: float(prob[0]),
                    self.label_encoder.classes_[1]: float(prob[1])
                }
            })

        return results

    def save_model(self, filepath: str):
        """
        Save the trained model and preprocessors
        """
        if not self.is_trained:
            raise ValueError("Model must be trained before saving")

        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoder': self.label_encoder,
            'imputer': self.imputer,
            'feature_names': self.feature_names
        }

        with open(filepath, 'wb') as f:
            pickle.dump(model_data, f)

        self.logger.info(f"Model saved to {filepath}")

    def load_model(self, filepath: str):
        """
        Load a trained model and preprocessors
        """
        with open(filepath, 'rb') as f:
            model_data = pickle.load(f)

        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoder = model_data['label_encoder']
        self.imputer = model_data['imputer']
        self.feature_names = model_data['feature_names']
        self.is_trained = True

        self.logger.info(f"Model loaded from {filepath}")

# Example usage and testing
if __name__ == "__main__":
    # Create sample data for testing
    np.random.seed(42)
    sample_data = pd.DataFrame({
        'Group': np.random.choice(['Demented', 'Nondemented'], 100),
        'M/F': np.random.choice(['M', 'F'], 100),
        'Age': np.random.randint(60, 95, 100),
        'EDUC': np.random.randint(8, 20, 100),
        'SES': np.random.randint(1, 5, 100),
        'MMSE': np.random.randint(15, 30, 100),
        'CDR': np.random.choice([0, 0.5, 1], 100),
        'eTIV': np.random.randint(1200, 2000, 100),
        'nWBV': np.random.uniform(0.6, 0.9, 100),
        'ASF': np.random.uniform(0.8, 1.5, 100)
    })

    # Initialize and train model
    predictor = AlzheimerPredictor()
    results = predictor.train(sample_data)

    # Make predictions
    test_sample = sample_data.head(5).drop('Group', axis=1)
    predictions = predictor.predict(test_sample)

    print("Training Results:", results)
    print("Predictions:", predictions)
