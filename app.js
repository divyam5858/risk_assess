// Risk Assessment Application JavaScript

// Application data and configuration
const assessmentData = {
  riskFactors: {
    demographic: {
      age: {weight: 0.25, categories: ["<50", "50-59", "60-69", "70-79", "80+"]},
      sex: {weight: 0.1, categories: ["Male", "Female", "Other"]},
      education: {weight: -0.15, categories: ["<12 years", "12-15 years", "16+ years"]}
    },
    medical: {
      diabetes: {weight: 0.12, categories: ["None", "Pre-diabetes", "Type 2", "Type 1"]},
      hypertension: {weight: 0.08, categories: ["No", "Controlled", "Uncontrolled"]},
      depression: {weight: 0.1, categories: ["No", "Mild", "Moderate", "Severe"]},
      headTrauma: {weight: 0.09, categories: ["None", "Mild", "Moderate", "Severe"]},
      sleepDisorders: {weight: 0.11, categories: ["None", "Insomnia", "Sleep Apnea", "RBD"]}
    },
    lifestyle: {
      smoking: {weight: 0.07, categories: ["Never", "Former", "Current Light", "Current Heavy"]},
      alcohol: {weight: -0.05, categories: ["None", "Light", "Moderate", "Heavy"]},
      physicalActivity: {weight: -0.18, categories: ["Sedentary", "Light", "Moderate", "High"]},
      cognitiveActivity: {weight: -0.12, categories: ["Low", "Moderate", "High", "Very High"]},
      socialEngagement: {weight: -0.08, categories: ["Low", "Moderate", "High"]},
      diet: {weight: -0.1, categories: ["Poor", "Average", "Good", "Mediterranean"]}
    },
    symptoms: {
      memoryComplaints: {weight: 0.15, categories: ["None", "Mild", "Moderate", "Severe"]},
      motorSymptoms: {weight: 0.2, categories: ["None", "Mild", "Moderate", "Severe"]},
      moodChanges: {weight: 0.08, categories: ["None", "Mild", "Moderate", "Severe"]},
      functionalDecline: {weight: 0.18, categories: ["None", "Mild", "Moderate", "Severe"]}
    }
  },
  riskThresholds: {
    low: 0.3,
    moderate: 0.6,
    high: 0.8
  },
  recommendations: {
    low: [
      "Maintain current healthy lifestyle habits",
      "Continue regular physical and cognitive activities", 
      "Schedule routine health checkups",
      "Consider annual cognitive screening after age 65"
    ],
    moderate: [
      "Discuss results with healthcare provider",
      "Increase physical activity to 150+ minutes per week",
      "Engage in challenging cognitive activities daily",
      "Address modifiable risk factors (diet, sleep, stress)",
      "Consider more frequent cognitive monitoring"
    ],
    high: [
      "Consult with neurologist or geriatrician promptly",
      "Comprehensive neuropsychological evaluation recommended",
      "Aggressive management of cardiovascular risk factors",
      "Consider participation in prevention studies",
      "Implement comprehensive lifestyle intervention program"
    ]
  }
};

// Application state
let currentResponses = {};
let currentRiskScore = 0;
let currentRiskLevel = 'low';

// Ensure functions are available globally
window.startAssessment = startAssessment;
window.goToPage = goToPage;
window.validateAndProceed = validateAndProceed;
window.skipToResults = skipToResults;
window.restartAssessment = restartAssessment;
window.goToResources = goToResources;
window.printResults = printResults;

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApplication);
} else {
    initializeApplication();
}

function initializeApplication() {
    console.log('Initializing risk assessment application...');
    
    try {
        // Set up initial page state
        showPage('landing-page');
        
        // Add form validation listeners
        addFormValidationListeners();
        
        // Initialize progress tracking
        updateProgress();
        
        // Load any saved data
        loadSavedData();
        
        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Error initializing application:', error);
    }
}

// Navigation functions
function startAssessment() {
    console.log('Starting assessment...');
    try {
        showPage('consent-page');
        updateProgress();
    } catch (error) {
        console.error('Error starting assessment:', error);
    }
}

function goToPage(pageId) {
    console.log('Navigating to page:', pageId);
    try {
        showPage(pageId);
        updateProgress();
    } catch (error) {
        console.error('Error navigating to page:', error);
    }
}

function showPage(pageId) {
    try {
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => {
            page.classList.remove('active');
        });
        
        // Show target page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            window.scrollTo(0, 0);
            console.log('Successfully showed page:', pageId);
        } else {
            console.error('Page not found:', pageId);
        }
    } catch (error) {
        console.error('Error showing page:', error);
    }
}

function updateProgress() {
    try {
        const progressBars = document.querySelectorAll('.progress-fill');
        const currentPage = document.querySelector('.page.active');
        
        if (!currentPage) return;
        
        let progressPercent = 0;
        const pageId = currentPage.id;
        
        switch(pageId) {
            case 'landing-page':
                progressPercent = 0;
                break;
            case 'consent-page':
                progressPercent = 10;
                break;
            case 'medical-page':
                progressPercent = 25;
                break;
            case 'lifestyle-page':
                progressPercent = 45;
                break;
            case 'symptoms-page':
                progressPercent = 65;
                break;
            case 'advanced-page':
                progressPercent = 85;
                break;
            case 'results-page':
                progressPercent = 100;
                break;
        }
        
        progressBars.forEach(bar => {
            if (bar) {
                bar.style.width = progressPercent + '%';
            }
        });
        
        console.log('Progress updated to:', progressPercent + '%');
    } catch (error) {
        console.error('Error updating progress:', error);
    }
}

// Form validation and data collection
function validateAndProceed(currentPageId, nextPageId) {
    console.log('Validating page:', currentPageId, 'proceeding to:', nextPageId);
    
    try {
        if (validateCurrentPage(currentPageId)) {
            collectPageData(currentPageId);
            
            if (nextPageId === 'results-page') {
                calculateAndShowResults();
            } else {
                showPage(nextPageId);
                updateProgress();
            }
        }
    } catch (error) {
        console.error('Error validating and proceeding:', error);
    }
}

function validateCurrentPage(pageId) {
    try {
        const page = document.getElementById(pageId);
        if (!page) {
            console.error('Page not found for validation:', pageId);
            return false;
        }
        
        let isValid = true;
        
        // Clear previous errors
        clearErrors(page);
        
        // Validate required fields
        const requiredFields = page.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!field.value && field.type !== 'radio' && field.type !== 'checkbox') {
                showFieldError(field, 'This field is required');
                isValid = false;
            } else if (field.type === 'checkbox' && !field.checked) {
                showFieldError(field, 'You must accept the terms to continue');
                isValid = false;
            }
        });
        
        // Validate radio button groups
        const radioGroups = getRadioGroups(page);
        radioGroups.forEach(groupName => {
            const groupInputs = page.querySelectorAll(`input[name="${groupName}"]`);
            const isGroupValid = Array.from(groupInputs).some(input => input.checked);
            
            if (!isGroupValid) {
                const questionCard = groupInputs[0].closest('.question-card');
                if (questionCard) {
                    questionCard.classList.add('error');
                    showCardError(questionCard, 'Please select an option');
                    isValid = false;
                }
            }
        });
        
        console.log('Page validation result:', isValid);
        return isValid;
    } catch (error) {
        console.error('Error validating page:', error);
        return false;
    }
}

function getRadioGroups(page) {
    try {
        const radioInputs = page.querySelectorAll('input[type="radio"]');
        const groups = new Set();
        
        radioInputs.forEach(input => {
            if (input.name) {
                groups.add(input.name);
            }
        });
        
        return Array.from(groups);
    } catch (error) {
        console.error('Error getting radio groups:', error);
        return [];
    }
}

function clearErrors(page) {
    try {
        page.querySelectorAll('.error-message').forEach(error => error.remove());
        page.querySelectorAll('.error').forEach(element => element.classList.remove('error'));
    } catch (error) {
        console.error('Error clearing errors:', error);
    }
}

function showFieldError(field, message) {
    try {
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message show';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    } catch (error) {
        console.error('Error showing field error:', error);
    }
}

function showCardError(card, message) {
    try {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message show';
        errorDiv.textContent = message;
        
        card.appendChild(errorDiv);
    } catch (error) {
        console.error('Error showing card error:', error);
    }
}

function collectPageData(pageId) {
    try {
        const page = document.getElementById(pageId);
        if (!page) return;
        
        // Collect form data
        const inputs = page.querySelectorAll('input, select');
        
        inputs.forEach(input => {
            if (input.type === 'radio' && input.checked) {
                currentResponses[input.name] = parseInt(input.value);
            } else if (input.type === 'checkbox' && input.checked) {
                currentResponses[input.name] = true;
            } else if (input.type !== 'radio' && input.type !== 'checkbox' && input.value) {
                currentResponses[input.name] = input.type === 'select-one' ? parseInt(input.value) : input.value;
            }
        });
        
        console.log('Collected data for page:', pageId, currentResponses);
        autoSave();
    } catch (error) {
        console.error('Error collecting page data:', error);
    }
}

// Risk calculation algorithm
function calculateRiskScore() {
    try {
        let totalScore = 0;
        let maxPossibleScore = 0;
        
        // Calculate demographic factors
        Object.keys(assessmentData.riskFactors.demographic).forEach(factor => {
            const factorData = assessmentData.riskFactors.demographic[factor];
            const responseValue = getResponseValue(factor);
            
            if (responseValue !== null) {
                const normalizedValue = responseValue / (factorData.categories.length - 1);
                totalScore += normalizedValue * factorData.weight;
            }
            
            maxPossibleScore += Math.abs(factorData.weight);
        });
        
        // Calculate medical factors
        Object.keys(assessmentData.riskFactors.medical).forEach(factor => {
            const factorData = assessmentData.riskFactors.medical[factor];
            const responseValue = getResponseValue(factor);
            
            if (responseValue !== null) {
                const normalizedValue = responseValue / (factorData.categories.length - 1);
                totalScore += normalizedValue * factorData.weight;
            }
            
            maxPossibleScore += Math.abs(factorData.weight);
        });
        
        // Calculate lifestyle factors
        Object.keys(assessmentData.riskFactors.lifestyle).forEach(factor => {
            const factorData = assessmentData.riskFactors.lifestyle[factor];
            const responseValue = getResponseValue(factor);
            
            if (responseValue !== null) {
                const normalizedValue = responseValue / (factorData.categories.length - 1);
                totalScore += normalizedValue * factorData.weight;
            }
            
            maxPossibleScore += Math.abs(factorData.weight);
        });
        
        // Calculate symptom factors
        Object.keys(assessmentData.riskFactors.symptoms).forEach(factor => {
            const factorData = assessmentData.riskFactors.symptoms[factor];
            const responseValue = getResponseValue(factor);
            
            if (responseValue !== null) {
                const normalizedValue = responseValue / (factorData.categories.length - 1);
                totalScore += normalizedValue * factorData.weight;
            }
            
            maxPossibleScore += Math.abs(factorData.weight);
        });
        
        // Normalize to 0-1 scale and ensure positive
        const normalizedScore = Math.max(0, (totalScore + maxPossibleScore/2) / maxPossibleScore);
        return Math.min(1, normalizedScore);
    } catch (error) {
        console.error('Error calculating risk score:', error);
        return 0.5; // Default to moderate risk if calculation fails
    }
}

function getResponseValue(factorName) {
    // Map form field names to factor names
    const fieldMapping = {
        'age': 'ageRange',
        'diabetes': 'diabetes',
        'hypertension': 'hypertension',
        'depression': 'depression',
        'headTrauma': 'headTrauma',
        'sleepDisorders': 'sleepDisorders',
        'smoking': 'smoking',
        'alcohol': 'alcohol',
        'physicalActivity': 'physicalActivity',
        'cognitiveActivity': 'cognitiveActivity',
        'socialEngagement': 'socialEngagement',
        'diet': 'diet',
        'memoryComplaints': 'memoryComplaints',
        'motorSymptoms': 'motorSymptoms',
        'moodChanges': 'moodChanges',
        'functionalDecline': 'functionalDecline'
    };
    
    const fieldName = fieldMapping[factorName] || factorName;
    return currentResponses[fieldName] !== undefined ? currentResponses[fieldName] : null;
}

function calculateAndShowResults() {
    try {
        // Show loading state
        showLoadingState();
        
        // Simulate processing time for better UX
        setTimeout(() => {
            currentRiskScore = calculateRiskScore();
            currentRiskLevel = determineRiskLevel(currentRiskScore);
            
            showPage('results-page');
            displayResults();
            updateProgress();
        }, 1500);
    } catch (error) {
        console.error('Error calculating and showing results:', error);
    }
}

function showLoadingState() {
    try {
        const resultsPage = document.getElementById('results-page');
        if (resultsPage) {
            resultsPage.innerHTML = `
                <div class="container">
                    <div class="loading">
                        <div class="loading-spinner"></div>
                        <h3>Calculating Your Risk Assessment...</h3>
                        <p>Analyzing your responses using evidence-based algorithms</p>
                    </div>
                </div>
            `;
            showPage('results-page');
        }
    } catch (error) {
        console.error('Error showing loading state:', error);
    }
}

function determineRiskLevel(score) {
    if (score < assessmentData.riskThresholds.low) {
        return 'low';
    } else if (score < assessmentData.riskThresholds.moderate) {
        return 'moderate';
    } else {
        return 'high';
    }
}

function displayResults() {
    try {
        const resultsPage = document.getElementById('results-page');
        if (!resultsPage) return;
        
        resultsPage.innerHTML = `
            <div class="container">
                <div class="progress-header">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 100%"></div>
                    </div>
                    <span class="progress-text">Assessment Complete</span>
                </div>

                <h2>Your Risk Assessment Results</h2>
                
                <div class="results-overview">
                    <div class="risk-meter-container">
                        <h3>Overall Risk Level</h3>
                        <div class="risk-meter">
                            <div class="risk-gauge" id="risk-gauge">
                                <div class="risk-needle" id="risk-needle"></div>
                                <div class="risk-labels">
                                    <span class="low">Low</span>
                                    <span class="moderate">Moderate</span>
                                    <span class="high">High</span>
                                </div>
                            </div>
                            <div class="risk-score" id="risk-score-display">
                                <span class="score-value" id="score-value">${(currentRiskScore * 100).toFixed(1)}</span>
                                <span class="score-label" id="score-label">${currentRiskLevel.charAt(0).toUpperCase() + currentRiskLevel.slice(1)} Risk</span>
                            </div>
                        </div>
                    </div>

                    <div class="risk-breakdown">
                        <h3>Risk Factor Breakdown</h3>
                        <div class="factor-chart" id="factor-chart">
                            ${generateFactorBreakdown()}
                        </div>
                    </div>
                </div>

                <div class="recommendations-section">
                    <h3>Personalized Recommendations</h3>
                    <div class="recommendations-list" id="recommendations-list">
                        ${generateRecommendations()}
                    </div>
                </div>

                <div class="action-items">
                    <h3>Next Steps</h3>
                    <div class="next-steps" id="next-steps">
                        ${generateNextSteps()}
                    </div>
                </div>

                <div class="button-group">
                    <button class="btn btn--outline" onclick="restartAssessment()">Take Again</button>
                    <button class="btn btn--secondary" onclick="printResults()">Save Results</button>
                    <button class="btn btn--primary" onclick="goToResources()">View Resources</button>
                </div>
            </div>
        `;
        
        // Animate the risk needle
        setTimeout(() => {
            animateRiskNeedle();
        }, 500);
    } catch (error) {
        console.error('Error displaying results:', error);
    }
}

function animateRiskNeedle() {
    try {
        const needle = document.getElementById('risk-needle');
        if (needle) {
            const angle = (currentRiskScore * 180) - 90; // -90 to 90 degrees
            needle.style.transform = `translateX(-50%) rotate(${angle}deg)`;
        }
    } catch (error) {
        console.error('Error animating risk needle:', error);
    }
}

function generateFactorBreakdown() {
    try {
        const factors = [
            {name: 'Age & Demographics', value: getFactorContribution('demographic'), category: 'demographic'},
            {name: 'Medical History', value: getFactorContribution('medical'), category: 'medical'},
            {name: 'Lifestyle Factors', value: getFactorContribution('lifestyle'), category: 'lifestyle'},
            {name: 'Current Symptoms', value: getFactorContribution('symptoms'), category: 'symptoms'}
        ];
        
        return factors.map(factor => {
            const valueClass = factor.value > 0 ? 'positive' : factor.value < 0 ? 'negative' : 'neutral';
            const displayValue = factor.value > 0 ? `+${(factor.value * 100).toFixed(1)}%` : `${(factor.value * 100).toFixed(1)}%`;
            
            return `
                <div class="factor-item">
                    <span class="factor-name">${factor.name}</span>
                    <span class="factor-value ${valueClass}">${displayValue}</span>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error generating factor breakdown:', error);
        return '<p>Error loading factor breakdown</p>';
    }
}

function getFactorContribution(category) {
    try {
        let categoryScore = 0;
        let categoryMax = 0;
        
        Object.keys(assessmentData.riskFactors[category]).forEach(factor => {
            const factorData = assessmentData.riskFactors[category][factor];
            const responseValue = getResponseValue(factor);
            
            if (responseValue !== null) {
                const normalizedValue = responseValue / (factorData.categories.length - 1);
                categoryScore += normalizedValue * factorData.weight;
            }
            
            categoryMax += Math.abs(factorData.weight);
        });
        
        return categoryMax > 0 ? categoryScore / categoryMax : 0;
    } catch (error) {
        console.error('Error getting factor contribution:', error);
        return 0;
    }
}

function generateRecommendations() {
    try {
        const recommendations = assessmentData.recommendations[currentRiskLevel];
        
        return recommendations.map(rec => {
            const priorityClass = currentRiskLevel === 'high' ? 'high-priority' : 
                                currentRiskLevel === 'moderate' ? 'moderate-priority' : '';
            
            return `
                <div class="recommendation-item ${priorityClass}">
                    ${rec}
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error generating recommendations:', error);
        return '<p>Error loading recommendations</p>';
    }
}

function generateNextSteps() {
    try {
        const steps = [];
        
        if (currentRiskLevel === 'high') {
            steps.push('Schedule appointment with healthcare provider within 2 weeks');
            steps.push('Request referral to neurologist or geriatrician');
            steps.push('Begin comprehensive lifestyle modifications immediately');
        } else if (currentRiskLevel === 'moderate') {
            steps.push('Discuss results with primary care physician at next visit');
            steps.push('Implement 2-3 risk reduction strategies from recommendations');
            steps.push('Schedule follow-up assessment in 6-12 months');
        } else {
            steps.push('Maintain current healthy lifestyle habits');
            steps.push('Schedule routine health checkups annually');
            steps.push('Reassess risk factors in 2-3 years or if symptoms develop');
        }
        
        return steps.map(step => `
            <div class="action-item">${step}</div>
        `).join('');
    } catch (error) {
        console.error('Error generating next steps:', error);
        return '<p>Error loading next steps</p>';
    }
}

// Utility functions
function skipToResults() {
    try {
        calculateAndShowResults();
    } catch (error) {
        console.error('Error skipping to results:', error);
    }
}

function restartAssessment() {
    try {
        currentResponses = {};
        currentRiskScore = 0;
        currentRiskLevel = 'low';
        
        // Reset all form inputs
        document.querySelectorAll('input, select').forEach(input => {
            if (input.type === 'radio' || input.type === 'checkbox') {
                input.checked = false;
            } else {
                input.value = '';
            }
        });
        
        // Clear errors
        document.querySelectorAll('.error').forEach(element => element.classList.remove('error'));
        document.querySelectorAll('.error-message').forEach(error => error.remove());
        
        showPage('landing-page');
        updateProgress();
        
        // Clear session storage
        sessionStorage.removeItem('riskAssessmentData');
    } catch (error) {
        console.error('Error restarting assessment:', error);
    }
}

function goToResources() {
    try {
        showPage('resources-page');
    } catch (error) {
        console.error('Error going to resources:', error);
    }
}

function printResults() {
    try {
        window.print();
    } catch (error) {
        console.error('Error printing results:', error);
    }
}

// Form validation listeners
function addFormValidationListeners() {
    try {
        // Add real-time validation for required fields
        document.addEventListener('change', function(e) {
            if (e.target.hasAttribute('required')) {
                validateField(e.target);
            }
        });
        
        // Add validation for radio button groups
        document.addEventListener('change', function(e) {
            if (e.target.type === 'radio') {
                const questionCard = e.target.closest('.question-card');
                if (questionCard) {
                    questionCard.classList.remove('error');
                    const errorMessage = questionCard.querySelector('.error-message');
                    if (errorMessage) {
                        errorMessage.remove();
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error adding form validation listeners:', error);
    }
}

function validateField(field) {
    try {
        // Remove previous errors
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        
        // Check if field is valid
        let isValid = true;
        let errorMessage = '';
        
        if (field.hasAttribute('required') && !field.value) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (field.type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
            isValid = false;
            errorMessage = 'You must accept the terms to continue';
        }
        
        if (!isValid) {
            showFieldError(field, errorMessage);
        }
        
        return isValid;
    } catch (error) {
        console.error('Error validating field:', error);
        return true;
    }
}

// Auto-save functionality (session-based)
function autoSave() {
    try {
        sessionStorage.setItem('riskAssessmentData', JSON.stringify(currentResponses));
    } catch (error) {
        console.warn('Could not auto-save assessment data:', error);
    }
}

function loadSavedData() {
    try {
        const savedData = sessionStorage.getItem('riskAssessmentData');
        if (savedData) {
            currentResponses = JSON.parse(savedData);
            restoreFormData();
            console.log('Loaded saved assessment data');
        }
    } catch (error) {
        console.warn('Could not load saved assessment data:', error);
    }
}

function restoreFormData() {
    try {
        Object.keys(currentResponses).forEach(fieldName => {
            const input = document.querySelector(`[name="${fieldName}"]`);
            if (input) {
                if (input.type === 'radio') {
                    const radioButton = document.querySelector(`[name="${fieldName}"][value="${currentResponses[fieldName]}"]`);
                    if (radioButton) {
                        radioButton.checked = true;
                    }
                } else if (input.type === 'checkbox') {
                    input.checked = currentResponses[fieldName];
                } else {
                    input.value = currentResponses[fieldName];
                }
            }
        });
    } catch (error) {
        console.warn('Could not restore form data:', error);
    }
}

// Initialize auto-save on form changes
document.addEventListener('change', function(e) {
    if (e.target.matches('input, select')) {
        setTimeout(autoSave, 100); // Debounce auto-save
    }
});

// Clear session data on window unload
window.addEventListener('beforeunload', function() {
    try {
        sessionStorage.removeItem('riskAssessmentData');
    } catch (error) {
        console.warn('Could not clear session data:', error);
    }
});

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    try {
        if (e.key === 'Enter') {
            const activeElement = document.activeElement;
            
            // If focused on a button, click it
            if (activeElement.tagName === 'BUTTON') {
                activeElement.click();
                e.preventDefault();
            }
            // If focused on a form control in a question card, move to next question
            else if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'SELECT') {
                const currentCard = activeElement.closest('.question-card');
                if (currentCard) {
                    const nextCard = currentCard.nextElementSibling;
                    if (nextCard && nextCard.classList.contains('question-card')) {
                        const nextInput = nextCard.querySelector('input, select');
                        if (nextInput) {
                            nextInput.focus();
                            e.preventDefault();
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error handling keyboard navigation:', error);
    }
});

console.log('Risk assessment application script loaded');