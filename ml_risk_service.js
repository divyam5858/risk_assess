/**
 * ML Risk Service - Interfaces with Python ML model for risk assessment
 * Handles business logic for risk prediction and data validation
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const logger = require('../utils/logger');

class MLRiskService {
    constructor() {
        this.pythonScriptPath = path.join(__dirname, '../ml/risk_assessment_ml.py');
        this.modelsPath = path.join(__dirname, '../ml/models');
        this.isModelReady = false;
        this.initializeService();
    }

    async initializeService() {
        try {
            // Check if Python script exists
            await fs.access(this.pythonScriptPath);
            
            // Initialize ML model (train if models don't exist)
            await this.ensureModelExists();
            
            this.isModelReady = true;
            logger.info('ML Risk Service initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize ML Risk Service:', error);
            this.isModelReady = false;
        }
    }

    async ensureModelExists() {
        try {
            // Check if models directory exists
            await fs.access(this.modelsPath);
            logger.info('ML models found, service ready');
        } catch (error) {
            logger.info('ML models not found, training new model...');
            await this.trainModel();
        }
    }

    async trainModel() {
        return new Promise((resolve, reject) => {
            const pythonProcess = spawn('python3', [this.pythonScriptPath], {
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let output = '';
            let errorOutput = '';

            pythonProcess.stdout.on('data', (data) => {
                output += data.toString();
                console.log(`ML Training: ${data.toString().trim()}`);
            });

            pythonProcess.stderr.on('data', (data) => {
                errorOutput += data.toString();
                console.error(`ML Training Error: ${data.toString().trim()}`);
            });

            pythonProcess.on('close', (code) => {
                if (code === 0) {
                    logger.info('ML model trained successfully');
                    resolve(output);
                } else {
                    logger.error('ML model training failed', { code, error: errorOutput });
                    reject(new Error(`Python process exited with code ${code}: ${errorOutput}`));
                }
            });

            pythonProcess.on('error', (error) => {
                logger.error('Failed to start Python process:', error);
                reject(error);
            });
        });
    }

    validateQuestionnaireData(data) {
        const errors = [];

        // Required fields validation
        const requiredFields = ['age', 'gender'];
        requiredFields.forEach(field => {
            if (!data[field]) {
                errors.push(`${field} is required`);
            }
        });

        // Age validation
        const age = parseInt(data.age);
        if (isNaN(age) || age < 18 || age > 120) {
            errors.push('Age must be between 18 and 120');
        }

        // Gender validation
        const validGenders = ['male', 'female', 'other'];
        if (!validGenders.includes(data.gender?.toLowerCase())) {
            errors.push('Gender must be male, female, or other');
        }

        // Scale validations (1-5)
        const scaleFields = [
            'physical_activity', 'diet_quality', 'sleep_quality',
            'memory_concerns', 'attention_problems', 'language_difficulties', 
            'executive_function', 'daily_activities', 'work_social_function', 
            'financial_management'
        ];

        scaleFields.forEach(field => {
            if (data[field]) {
                const value = parseInt(data[field]);
                if (isNaN(value) || value < 1 || value > 5) {
                    errors.push(`${field} must be between 1 and 5`);
                }
            }
        });

        // Yes/No field validations
        const yesNoFields = [
            'family_history_ad', 'family_history_pd', 'family_history_dementia',
            'hypertension', 'diabetes', 'cardiovascular', 'depression'
        ];

        yesNoFields.forEach(field => {
            if (data[field] && !['yes', 'no', 'unknown'].includes(data[field].toLowerCase())) {
                errors.push(`${field} must be yes, no, or unknown`);
            }
        });

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    async predictRisk(questionnaireData) {
        if (!this.isModelReady) {
            throw new Error('ML service is not ready. Please try again in a moment.');
        }

        // Validate input data
        const validation = this.validateQuestionnaireData(questionnaireData);
        if (!validation.isValid) {
            throw new Error(`Invalid questionnaire data: ${validation.errors.join(', ')}`);
        }

        try {
            // Prepare data for Python script
            const inputData = JSON.stringify(questionnaireData);
            
            return new Promise((resolve, reject) => {
                const pythonProcess = spawn('python3', ['-c', this.getPythonPredictionScript()], {
                    stdio: ['pipe', 'pipe', 'pipe']
                });

                let output = '';
                let errorOutput = '';

                // Send input data to Python process
                pythonProcess.stdin.write(inputData);
                pythonProcess.stdin.end();

                pythonProcess.stdout.on('data', (data) => {
                    output += data.toString();
                });

                pythonProcess.stderr.on('data', (data) => {
                    errorOutput += data.toString();
                });

                pythonProcess.on('close', (code) => {
                    if (code === 0) {
                        try {
                            const result = JSON.parse(output.trim());
                            logger.info('Risk prediction completed successfully');
                            resolve(this.formatRiskResult(result, questionnaireData));
                        } catch (parseError) {
                            logger.error('Failed to parse ML prediction result:', parseError);
                            reject(new Error('Invalid response from ML model'));
                        }
                    } else {
                        logger.error('ML prediction failed:', { code, error: errorOutput });
                        reject(new Error(`ML prediction failed: ${errorOutput}`));
                    }
                });

                pythonProcess.on('error', (error) => {
                    logger.error('Failed to start Python prediction process:', error);
                    reject(error);
                });
            });

        } catch (error) {
            logger.error('Risk prediction error:', error);
            throw new Error('Failed to generate risk assessment');
        }
    }

    getPythonPredictionScript() {
        return `
import sys
import json
import os
sys.path.append('${path.dirname(this.pythonScriptPath)}')

try:
    from risk_assessment_ml import NeuroRiskAssessment
    
    # Read input data
    input_data = json.loads(sys.stdin.read())
    
    # Initialize and load model
    risk_model = NeuroRiskAssessment()
    
    # Try to load existing model, if it fails, train new one
    if not risk_model.load_model('${this.modelsPath}'):
        risk_model.train_model()
        risk_model.save_model('${this.modelsPath}')
    
    # Make prediction
    result = risk_model.predict_risk(input_data)
    
    # Output result as JSON
    print(json.dumps(result))
    
except Exception as e:
    print(json.dumps({"error": str(e)}), file=sys.stderr)
    sys.exit(1)
`;
    }

    formatRiskResult(mlResult, questionnaireData) {
        if (mlResult.error) {
            throw new Error(mlResult.error);
        }

        // Add additional metadata and formatting
        return {
            success: true,
            timestamp: new Date().toISOString(),
            userId: questionnaireData.userId || null,
            assessment: {
                overall_risk: mlResult.overall_risk,
                confidence: Math.round(mlResult.confidence * 100),
                risk_probabilities: {
                    low: Math.round(mlResult.risk_probabilities.low * 100),
                    moderate: Math.round(mlResult.risk_probabilities.moderate * 100),
                    high: Math.round(mlResult.risk_probabilities.high * 100)
                },
                risk_color: this.getRiskColor(mlResult.overall_risk),
                risk_factors: mlResult.risk_factors,
                recommendations: mlResult.recommendations,
                next_steps: this.generateNextSteps(mlResult.overall_risk)
            },
            questionnaire_summary: this.summarizeQuestionnaire(questionnaireData)
        };
    }

    getRiskColor(riskLevel) {
        const colorMap = {
            'Low': '#4CAF50',      // Green
            'Moderate': '#FF9800', // Orange
            'High': '#F44336'      // Red
        };
        return colorMap[riskLevel] || '#9E9E9E';
    }

    generateNextSteps(riskLevel) {
        const nextSteps = {
            'Low': [
                'Continue with regular health check-ups',
                'Maintain healthy lifestyle habits',
                'Consider annual cognitive screening after age 65'
            ],
            'Moderate': [
                'Consult with your primary care physician',
                'Consider cognitive testing within 6 months',
                'Focus on modifiable risk factors',
                'Schedule follow-up assessment in 6-12 months'
            ],
            'High': [
                'Urgent consultation with a neurologist recommended',
                'Comprehensive cognitive evaluation needed',
                'Consider advanced testing (MRI, PET scan, CSF biomarkers)',
                'Implement all recommended lifestyle modifications immediately'
            ]
        };

        return nextSteps[riskLevel] || [];
    }

    summarizeQuestionnaire(data) {
        return {
            age: data.age,
            gender: data.gender,
            family_history: {
                alzheimers: data.family_history_ad || 'not specified',
                parkinsons: data.family_history_pd || 'not specified',
                dementia: data.family_history_dementia || 'not specified'
            },
            lifestyle_score: this.calculateLifestyleScore(data),
            medical_conditions: this.summarizeMedicalConditions(data),
            cognitive_concerns: this.summarizeCognitiveSymptoms(data)
        };
    }

    calculateLifestyleScore(data) {
        const factors = [
            parseInt(data.physical_activity || 3),
            parseInt(data.diet_quality || 3),
            parseInt(data.sleep_quality || 3)
        ];
        
        const smokeAdjustment = data.smoking_status === 'current' ? -1 : 0;
        const avgScore = factors.reduce((a, b) => a + b, 0) / factors.length + smokeAdjustment;
        
        return Math.max(1, Math.min(5, Math.round(avgScore)));
    }

    summarizeMedicalConditions(data) {
        const conditions = [];
        if (data.hypertension === 'yes') conditions.push('Hypertension');
        if (data.diabetes === 'yes') conditions.push('Diabetes');
        if (data.cardiovascular === 'yes') conditions.push('Cardiovascular Disease');
        if (data.depression === 'yes') conditions.push('Depression');
        
        return conditions.length > 0 ? conditions : ['None reported'];
    }

    summarizeCognitiveSymptoms(data) {
        const symptoms = [];
        if (parseInt(data.memory_concerns || 1) > 3) symptoms.push('Memory concerns');
        if (parseInt(data.attention_problems || 1) > 3) symptoms.push('Attention difficulties');
        if (parseInt(data.language_difficulties || 1) > 3) symptoms.push('Language problems');
        if (parseInt(data.executive_function || 1) > 3) symptoms.push('Executive function issues');
        
        return symptoms.length > 0 ? symptoms : ['No significant concerns'];
    }

    // Stub method for generating synthetic risk (fallback if ML fails)
    generateSyntheticRisk(questionnaireData) {
        logger.warn('Using synthetic risk calculation as fallback');

        let riskScore = 0;
        
        // Age factor
        const age = parseInt(questionnaireData.age);
        if (age > 65) riskScore += 0.3;
        else if (age > 50) riskScore += 0.1;

        // Family history
        if (questionnaireData.family_history_ad === 'yes') riskScore += 0.4;
        if (questionnaireData.family_history_pd === 'yes') riskScore += 0.3;
        if (questionnaireData.family_history_dementia === 'yes') riskScore += 0.2;

        // Lifestyle factors
        const physicalActivity = parseInt(questionnaireData.physical_activity || 3);
        if (physicalActivity < 3) riskScore += 0.1;

        // Medical conditions
        if (questionnaireData.hypertension === 'yes') riskScore += 0.1;
        if (questionnaireData.diabetes === 'yes') riskScore += 0.1;
        if (questionnaireData.cardiovascular === 'yes') riskScore += 0.15;

        // Determine risk level
        let riskLevel = 'Low';
        if (riskScore > 0.3 && riskScore < 0.7) riskLevel = 'Moderate';
        else if (riskScore >= 0.7) riskLevel = 'High';

        return this.formatRiskResult({
            overall_risk: riskLevel,
            confidence: 0.75,
            risk_probabilities: {
                low: riskScore < 0.3 ? 0.8 : 0.2,
                moderate: riskScore >= 0.3 && riskScore < 0.7 ? 0.7 : 0.15,
                high: riskScore >= 0.7 ? 0.8 : 0.05
            },
            risk_factors: {
                age: age > 65 ? `Age ${age} increases risk` : null,
                family_history: questionnaireData.family_history_ad === 'yes' ? 'Family history of Alzheimer\'s' : null
            },
            recommendations: [
                'Consult with healthcare provider',
                'Maintain healthy lifestyle',
                'Regular cognitive monitoring'
            ]
        }, questionnaireData);
    }
}

module.exports = new MLRiskService();