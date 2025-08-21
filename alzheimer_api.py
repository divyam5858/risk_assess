
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import logging
from alzheimer_ml_backend import AlzheimerPredictor
import traceback

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global model instance
predictor = AlzheimerPredictor()
MODEL_PATH = 'alzheimer_model.pkl'

# Load model if it exists
if os.path.exists(MODEL_PATH):
    try:
        predictor.load_model(MODEL_PATH)
        logger.info("Model loaded successfully")
    except Exception as e:
        logger.error(f"Error loading model: {e}")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_trained': predictor.is_trained,
        'timestamp': pd.Timestamp.now().isoformat()
    })

@app.route('/train', methods=['POST'])
def train_model():
    """Train the model with uploaded data"""
    try:
        # Check if request contains file
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        # Read CSV data
        df = pd.read_csv(file)

        # Validate required columns
        required_columns = ['Group', 'M/F', 'Age', 'EDUC', 'MMSE', 'CDR', 'eTIV', 'nWBV', 'ASF']
        missing_columns = [col for col in required_columns if col not in df.columns]

        if missing_columns:
            return jsonify({
                'error': f'Missing required columns: {missing_columns}'
            }), 400

        # Train model
        results = predictor.train(df)

        # Save model
        predictor.save_model(MODEL_PATH)

        return jsonify({
            'message': 'Model trained successfully',
            'results': results
        })

    except Exception as e:
        logger.error(f"Error in training: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict', methods=['POST'])
def predict():
    """Make prediction for a single patient"""
    try:
        if not predictor.is_trained:
            return jsonify({'error': 'Model not trained yet'}), 400

        # Get JSON data
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No data provided'}), 400

        # Convert to DataFrame
        df = pd.DataFrame([data])

        # Make prediction
        predictions = predictor.predict(df)

        return jsonify({
            'prediction': predictions[0],
            'input_data': data
        })

    except Exception as e:
        logger.error(f"Error in prediction: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/predict_batch', methods=['POST'])
def predict_batch():
    """Make predictions for multiple patients"""
    try:
        if not predictor.is_trained:
            return jsonify({'error': 'Model not trained yet'}), 400

        # Check if request contains file
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        # Read CSV data
        df = pd.read_csv(file)

        # Make predictions
        predictions = predictor.predict(df)

        # Add predictions to original data
        results = []
        for i, (_, row) in enumerate(df.iterrows()):
            result = {
                'input_data': row.to_dict(),
                'prediction': predictions[i]
            }
            results.append(result)

        return jsonify({
            'predictions': results,
            'total_predictions': len(results)
        })

    except Exception as e:
        logger.error(f"Error in batch prediction: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.route('/model_info', methods=['GET'])
def model_info():
    """Get information about the trained model"""
    try:
        if not predictor.is_trained:
            return jsonify({'error': 'Model not trained yet'}), 400

        info = {
            'model_type': 'XGBoost Classifier',
            'feature_names': predictor.feature_names,
            'classes': predictor.label_encoder.classes_.tolist() if predictor.label_encoder.classes_ is not None else None,
            'is_trained': predictor.is_trained
        }

        return jsonify(info)

    except Exception as e:
        logger.error(f"Error getting model info: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
