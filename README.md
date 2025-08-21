
# Alzheimer's Disease Prediction System - Setup Instructions

## Overview
This is a complete end-to-end machine learning system for predicting Alzheimer's disease using XGBoost classifier. The system includes:

1. **Backend ML Model** (`alzheimer_ml_backend.py`) - XGBoost-based prediction model
2. **API Service** (`alzheimer_api.py`) - Flask REST API for model serving
3. **Frontend Interface** (`alzheimer_frontend.html`) - Web-based user interface

## Features

### Backend ML Model (`alzheimer_ml_backend.py`)
- XGBoost classifier for binary classification (Demented/Non-demented)
- Automated data preprocessing and feature engineering
- Cross-validation and model evaluation
- Model persistence (save/load functionality)
- Feature importance analysis

### API Service (`alzheimer_api.py`)
- RESTful endpoints for predictions and model management
- Single patient prediction
- Batch prediction for multiple patients
- Model training endpoint
- Health check and model information endpoints
- CORS enabled for frontend communication

### Frontend Interface (`alzheimer_frontend.html`)
- Modern, responsive web interface
- Patient information form for single predictions
- Batch prediction with CSV file upload
- Model training interface
- Real-time prediction results with confidence scores
- Visual prediction results and probability distributions

## Installation

1. **Create virtual environment:**
   ```bash
   python -m venv alzheimer_env
   source alzheimer_env/bin/activate  # On Windows: alzheimer_env\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Usage

### 1. Start the API Server
```bash
python alzheimer_api.py
```
The API will be available at `http://localhost:5000`

### 2. Open the Frontend
Open `alzheimer_frontend.html` in a web browser.

### 3. Train the Model (First Time)
- Go to the "Train Model" tab
- Upload a CSV file with training data (must include 'Group' column)
- Click "Train Model"

### 4. Make Predictions
- Go to the "Single Prediction" tab
- Fill in patient information
- Click "Predict Alzheimer's Risk"

## API Endpoints

### Health Check
- **GET** `/health` - Check API status and model readiness

### Model Training
- **POST** `/train` - Train model with uploaded CSV data

### Predictions
- **POST** `/predict` - Single patient prediction (JSON input)
- **POST** `/predict_batch` - Batch predictions (CSV file upload)

### Model Information
- **GET** `/model_info` - Get current model information

## Data Format

### Required Columns for Training:
- `Group`: Target variable ('Demented' or 'Nondemented')
- `M/F`: Gender ('M' or 'F')
- `Age`: Patient age
- `EDUC`: Years of education
- `SES`: Socioeconomic status (1-5, optional)
- `MMSE`: Mini-Mental State Examination score (0-30)
- `CDR`: Clinical Dementia Rating (0, 0.5, 1, 2)
- `eTIV`: Total intracranial volume
- `nWBV`: Normalized whole brain volume (0-1)
- `ASF`: Atlas scaling factor

### For Predictions:
All columns except 'Group' are required.

## Model Performance

The XGBoost model provides:
- Binary classification (Demented/Non-demented)
- Probability estimates for each class
- Feature importance analysis
- Cross-validation metrics
- Training and test accuracy scores

## Example Usage

### Training with Sample Data:
```python
from alzheimer_ml_backend import AlzheimerPredictor
import pandas as pd

# Load your training data
df = pd.read_csv('training_data.csv')

# Initialize and train
predictor = AlzheimerPredictor()
results = predictor.train(df)

# Save model
predictor.save_model('alzheimer_model.pkl')
```

### Making Predictions:
```python
# Load trained model
predictor = AlzheimerPredictor()
predictor.load_model('alzheimer_model.pkl')

# Create patient data
patient_data = pd.DataFrame({
    'M/F': ['M'],
    'Age': [75],
    'EDUC': [12],
    'SES': [2],
    'MMSE': [23],
    'CDR': [0.5],
    'eTIV': [1678],
    'nWBV': [0.736],
    'ASF': [1.046]
})

# Make prediction
prediction = predictor.predict(patient_data)
print(prediction)
```

## File Structure
```
alzheimer-prediction-system/
├── alzheimer_ml_backend.py    # ML model implementation
├── alzheimer_api.py           # Flask API server
├── alzheimer_frontend.html    # Web interface
├── requirements.txt           # Python dependencies
└── README.md                 # This file
```

## Troubleshooting

1. **"Model not trained" error:**
   - Upload training data via the "Train Model" tab
   - Ensure CSV has required columns

2. **API connection errors:**
   - Make sure Flask server is running on port 5000
   - Check firewall settings

3. **Prediction accuracy concerns:**
   - Ensure training data quality
   - Use more diverse training samples
   - Consider feature engineering

## Technical Details

- **Model**: XGBoost Classifier with binary:logistic objective
- **Preprocessing**: Standard scaling, missing value imputation
- **Validation**: 5-fold cross-validation
- **Metrics**: Accuracy, classification report, confusion matrix
- **Backend**: Flask with CORS support
- **Frontend**: Vanilla HTML/CSS/JavaScript

## License
This system is for educational and research purposes.
