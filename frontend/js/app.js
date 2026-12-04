/**
 * Main application module for KerjaMatch Lite
 * Initializes all modules and handles UI interactions
 */

import { initI18n, setLanguage, getLanguage, t } from './i18n.js';
import { initRouter, navigateTo } from './router.js';
import { checkHealth, testConnectivity } from './api.js';

// Application state
let appState = {
  resumeUploaded: false,
  jobImageUploaded: false,
  jobTextEntered: false,
  activeJobTab: 'image'
};

/**
 * Initialize the application
 */
function initApp() {
  console.log('Initializing KerjaMatch Lite...');

  // Initialize modules
  initI18n();
  initRouter();

  // Set up event listeners
  setupEventListeners();

  // Run connectivity test
  runConnectivityTest();

  console.log('KerjaMatch Lite initialized');
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
  // Language toggle
  const langToggle = document.getElementById('language-toggle');
  if (langToggle) {
    langToggle.addEventListener('click', handleLanguageToggle);
  }

  // Tab switching for job input
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', handleTabSwitch);
  });

  // Job text input
  const jobTextInput = document.getElementById('job-text-input');
  if (jobTextInput) {
    jobTextInput.addEventListener('input', handleJobTextInput);
  }

  // Check suitability button
  const checkBtn = document.getElementById('check-suitability-btn');
  if (checkBtn) {
    checkBtn.addEventListener('click', handleCheckSuitability);
  }

  // Upload area clicks (placeholder functionality)
  const resumeUploadArea = document.getElementById('resume-upload-area');
  if (resumeUploadArea) {
    resumeUploadArea.addEventListener('click', handleResumeUploadClick);
  }

  const jobImageUploadArea = document.getElementById('job-image-upload-area');
  if (jobImageUploadArea) {
    jobImageUploadArea.addEventListener('click', handleJobImageUploadClick);
  }
}

/**
 * Handle language toggle
 */
function handleLanguageToggle() {
  const currentLang = getLanguage();
  const newLang = currentLang === 'en' ? 'bm' : 'en';
  
  setLanguage(newLang);
  localStorage.setItem('kerjamatch_language', newLang);
  
  console.log('Language switched to:', newLang);
}

/**
 * Handle tab switching for job input
 */
function handleTabSwitch(e) {
  const tabName = e.target.dataset.tab;
  if (!tabName) return;

  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  e.target.classList.add('active');

  // Update tab content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  const tabContent = document.getElementById(`tab-${tabName}`);
  if (tabContent) {
    tabContent.classList.add('active');
  }

  appState.activeJobTab = tabName;
  updateCheckButtonState();
}

/**
 * Handle job text input
 */
function handleJobTextInput(e) {
  const text = e.target.value.trim();
  appState.jobTextEntered = text.length > 0;
  updateCheckButtonState();
}

/**
 * Handle resume upload click (placeholder)
 */
function handleResumeUploadClick() {
  alert(t('home.resume.hint'));
}

/**
 * Handle job image upload click (placeholder)
 */
function handleJobImageUploadClick() {
  alert(t('home.job.image.hint'));
}

/**
 * Handle check suitability button click
 */
function handleCheckSuitability() {
  // This is a placeholder - full implementation will come in Phase 3B
  alert('Assessment functionality coming soon!');
}

/**
 * Update the state of the check suitability button
 */
function updateCheckButtonState() {
  const checkBtn = document.getElementById('check-suitability-btn');
  if (!checkBtn) return;

  // Button is enabled if resume is uploaded AND (job image is uploaded OR job text is entered)
  const canCheck = appState.resumeUploaded && 
                   (appState.jobImageUploaded || appState.jobTextEntered);
  
  checkBtn.disabled = !canCheck;
}

/**
 * Run backend connectivity test
 */
async function runConnectivityTest() {
  console.log('Running backend connectivity test...');
  
  try {
    // Test health endpoint
    const health = await checkHealth();
    console.log('✓ Backend health check:', health);

    // Test API connectivity with invalid input
    const connectivityOk = await testConnectivity();
    if (connectivityOk) {
      console.log('✓ Backend connectivity verified');
    }
  } catch (error) {
    console.error('✗ Backend connectivity test failed:', error);
  }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
