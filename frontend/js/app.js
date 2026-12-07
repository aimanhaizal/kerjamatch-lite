/**
 * Main application module for KerjaMatch Lite
 * Coordinates all UI interactions and data flow
 */

import { initI18n, setLanguage, getLanguage, t } from './i18n.js';
import { initRouter, navigateTo } from './router.js';
import { checkHealth, testConnectivity, submitAssessment } from './api.js';
import { parseResume, configurePDFWorker, areLibrariesLoaded } from './resumeParser.js';
import { initDB, saveResume, loadResume, deleteResume, isStorageAvailable } from './storage.js';
import { processJobImage, createImagePreview, revokeImagePreview, validateImageFile } from './imageProcessor.js';
import { renderResults } from './resultsRenderer.js';

// Application state
const state = {
  resume: null, // { text, filename, fileType, fileSize, extractedAt }
  jobImage: null, // { data, mimeType, filename, originalSize, processedSize, width, height }
  jobText: '', // Plain text job description
  activeJobTab: 'image', // 'image' or 'text'
  storageAvailable: false,
  isSubmitting: false // Prevent duplicate submissions
};

// Constants
const MAX_JOB_TEXT_LENGTH = 15000;

/**
 * Initialize the application
 */
async function initApp() {
  console.log('Initializing KerjaMatch Lite...');

  // Initialize modules
  initI18n();
  initRouter();
  configurePDFWorker();

  // Check storage availability
  state.storageAvailable = await isStorageAvailable();
  if (!state.storageAvailable) {
    console.warn('IndexedDB storage not available. Resume will not be persisted.');
  }

  // Try to load saved resume
  if (state.storageAvailable) {
    try {
      const savedResume = await loadResume();
      if (savedResume) {
        state.resume = savedResume;
        updateResumeUI();
        console.log('Loaded saved resume:', savedResume.filename);
      }
    } catch (error) {
      console.error('Failed to load saved resume:', error);
    }
  }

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

  // Resume upload
  const resumeUploadArea = document.getElementById('resume-upload-area');
  const resumeFileInput = document.getElementById('resume-file-input');
  if (resumeUploadArea && resumeFileInput) {
    resumeUploadArea.addEventListener('click', () => resumeFileInput.click());
    resumeFileInput.addEventListener('change', handleResumeUpload);
  }

  // Resume remove button
  const resumeRemoveBtn = document.getElementById('resume-remove-btn');
  if (resumeRemoveBtn) {
    resumeRemoveBtn.addEventListener('click', handleResumeRemove);
  }

  // Job image upload
  const jobImageUploadArea = document.getElementById('job-image-upload-area');
  const jobImageFileInput = document.getElementById('job-image-file-input');
  if (jobImageUploadArea && jobImageFileInput) {
    jobImageUploadArea.addEventListener('click', () => jobImageFileInput.click());
    jobImageFileInput.addEventListener('change', handleJobImageUpload);
  }

  // Job image remove button
  const jobImageRemoveBtn = document.getElementById('job-image-remove-btn');
  if (jobImageRemoveBtn) {
    jobImageRemoveBtn.addEventListener('click', handleJobImageRemove);
  }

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

  // Resume view buttons
  const replaceResumeBtn = document.getElementById('replace-resume-btn');
  if (replaceResumeBtn) {
    replaceResumeBtn.addEventListener('click', () => {
      navigateTo('home');
      document.getElementById('resume-file-input')?.click();
    });
  }

  const deleteResumeBtn = document.getElementById('delete-resume-btn');
  if (deleteResumeBtn) {
    deleteResumeBtn.addEventListener('click', handleDeleteResume);
  }

  // Assess another job button
  const assessAnotherBtn = document.getElementById('assess-another-btn');
  if (assessAnotherBtn) {
    assessAnotherBtn.addEventListener('click', () => {
      // Clear job inputs but keep resume
      state.jobImage = null;
      state.jobText = '';
      
      // Reset job image UI
      const jobImageUploadArea = document.getElementById('job-image-upload-area');
      const jobImagePreviewContainer = document.getElementById('job-image-preview-container');
      const jobImageStatus = document.getElementById('job-image-status');
      const jobImageFileInput = document.getElementById('job-image-file-input');
      
      if (jobImageUploadArea) jobImageUploadArea.style.display = 'block';
      if (jobImagePreviewContainer) jobImagePreviewContainer.style.display = 'none';
      if (jobImageStatus) jobImageStatus.style.display = 'none';
      if (jobImageFileInput) jobImageFileInput.value = '';
      
      // Reset job text UI
      const jobTextInput = document.getElementById('job-text-input');
      const jobTextCount = document.getElementById('job-text-count');
      if (jobTextInput) jobTextInput.value = '';
      if (jobTextCount) jobTextCount.textContent = '0';
      
      // Navigate to home
      navigateTo('home');
      updateCheckButtonState();
    });
  }

  // Router navigation callback
  import('./router.js').then(router => {
    router.onNavigate((viewName) => {
      if (viewName === 'resume') {
        updateResumeView();
      }
    });
  });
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

  state.activeJobTab = tabName;
  updateCheckButtonState();
}

/**
 * Handle resume file upload
 */
async function handleResumeUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById('resume-status');
  const previewContainer = document.getElementById('resume-preview-container');
  
  // Show processing status
  showStatus(statusEl, 'processing', t('status.processing'));

  try {
    // Check if libraries are loaded
    if (!areLibrariesLoaded()) {
      throw new Error('Document parsing libraries not loaded. Please refresh the page.');
    }

    // Parse the resume
    const result = await parseResume(file);
    
    // Save to state
    state.resume = result;

    // Save to storage if available
    if (state.storageAvailable) {
      try {
        await saveResume(result);
        console.log('Resume saved to IndexedDB');
      } catch (error) {
        console.error('Failed to save resume to storage:', error);
      }
    }

    // Update UI
    showStatus(statusEl, 'success', t('status.success'));
    updateResumeUI();
    
    // Clear file input
    e.target.value = '';

  } catch (error) {
    console.error('Resume parsing error:', error);
    showStatus(statusEl, 'error', error.message);
    
    // Hide preview on error
    if (previewContainer) {
      previewContainer.style.display = 'none';
    }
  }
}

/**
 * Handle resume remove
 */
async function handleResumeRemove() {
  state.resume = null;

  // Remove from storage
  if (state.storageAvailable) {
    try {
      await deleteResume();
      console.log('Resume removed from IndexedDB');
    } catch (error) {
      console.error('Failed to remove resume from storage:', error);
    }
  }

  // Update UI
  updateResumeUI();
  
  // Reset file input
  const fileInput = document.getElementById('resume-file-input');
  if (fileInput) {
    fileInput.value = '';
  }

  // Hide status
  const statusEl = document.getElementById('resume-status');
  if (statusEl) {
    statusEl.style.display = 'none';
  }
}

/**
 * Handle job image upload
 */
async function handleJobImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById('job-image-status');
  const previewContainer = document.getElementById('job-image-preview-container');
  const previewImg = document.getElementById('job-image-preview');
  
  // Validate file
  const validation = validateImageFile(file);
  if (!validation.valid) {
    showStatus(statusEl, 'error', validation.error);
    e.target.value = '';
    return;
  }

  // Show processing status
  showStatus(statusEl, 'processing', t('status.processing'));

  try {
    // Create preview URL
    const previewUrl = createImagePreview(file);
    
    // Process image
    const result = await processJobImage(file);
    
    // Save to state
    state.jobImage = result;
    state.jobImage.previewUrl = previewUrl;

    // Update UI
    if (previewImg) {
      previewImg.src = previewUrl;
    }
    
    const filenameEl = document.getElementById('job-image-filename');
    if (filenameEl) {
      filenameEl.textContent = result.filename;
    }

    if (previewContainer) {
      previewContainer.style.display = 'block';
    }

    showStatus(statusEl, 'success', t('status.success'));
    updateCheckButtonState();
    
    // Clear file input
    e.target.value = '';

  } catch (error) {
    console.error('Image processing error:', error);
    showStatus(statusEl, 'error', error.message);
    
    // Hide preview on error
    if (previewContainer) {
      previewContainer.style.display = 'none';
    }
  }
}

/**
 * Handle job image remove
 */
function handleJobImageRemove() {
  // Revoke preview URL
  if (state.jobImage?.previewUrl) {
    revokeImagePreview(state.jobImage.previewUrl);
  }

  state.jobImage = null;

  // Update UI
  const previewContainer = document.getElementById('job-image-preview-container');
  if (previewContainer) {
    previewContainer.style.display = 'none';
  }

  // Reset file input
  const fileInput = document.getElementById('job-image-file-input');
  if (fileInput) {
    fileInput.value = '';
  }

  // Hide status
  const statusEl = document.getElementById('job-image-status');
  if (statusEl) {
    statusEl.style.display = 'none';
  }

  updateCheckButtonState();
}

/**
 * Handle job text input
 */
function handleJobTextInput(e) {
  const text = e.target.value;
  
  // Enforce character limit
  if (text.length > MAX_JOB_TEXT_LENGTH) {
    e.target.value = text.substring(0, MAX_JOB_TEXT_LENGTH);
  }

  state.jobText = e.target.value;

  // Update character count
  const countEl = document.getElementById('job-text-count');
  if (countEl) {
    countEl.textContent = state.jobText.length;
  }

  updateCheckButtonState();
}

/**
 * Handle check suitability button click
 */
async function handleCheckSuitability() {
  // Prevent duplicate submissions
  if (state.isSubmitting) {
    return;
  }

  // Validate inputs
  if (!state.resume || !state.resume.text) {
    alert(t('error.invalidInput'));
    return;
  }

  const hasJobInput = state.activeJobTab === 'image' ? state.jobImage : state.jobText.trim();
  if (!hasJobInput) {
    alert(t('error.invalidInput'));
    return;
  }

  // Set submitting state
  state.isSubmitting = true;
  const checkBtn = document.getElementById('check-suitability-btn');
  const originalText = checkBtn.querySelector('[data-i18n]').textContent;
  checkBtn.querySelector('[data-i18n]').textContent = t('home.check.submitting');
  checkBtn.disabled = true;

  try {
    // Prepare assessment payload
    const payload = {
      resumeText: state.resume.text,
      language: getLanguage()
    };

    if (state.activeJobTab === 'image' && state.jobImage) {
      payload.jobImage = {
        mimeType: state.jobImage.mimeType,
        data: state.jobImage.data
      };
    } else if (state.activeJobTab === 'text' && state.jobText.trim()) {
      payload.jobText = state.jobText.trim();
    }

    // Submit assessment
    const result = await submitAssessment(payload);

    // Render results
    renderResults(result);

    // Navigate to results view
    navigateTo('results');

  } catch (error) {
    console.error('Assessment submission failed:', error);
    
    // Show error message
    let errorMessage = t('error.unknown');
    
    if (error.status === 400) {
      // Show backend validation error if available
      errorMessage = error.message || t('error.invalidInput');
    } else if (error.status === 429) {
      errorMessage = t('error.quota');
    } else if (error.status >= 500) {
      errorMessage = t('error.server');
    } else if (error.message.includes('timeout') || error.message.includes('Timeout')) {
      errorMessage = t('error.timeout');
    } else if (error.message.includes('network') || error.message.includes('Network')) {
      errorMessage = t('error.network');
    }
    
    alert(errorMessage);
  } finally {
    // Reset submitting state
    state.isSubmitting = false;
    checkBtn.querySelector('[data-i18n]').textContent = originalText;
    updateCheckButtonState();
  }
}

/**
 * Handle delete resume from My Resume view
 */
async function handleDeleteResume() {
  if (!confirm('Are you sure you want to delete your saved resume?')) {
    return;
  }

  await handleResumeRemove();
  updateResumeView();
}

/**
 * Update resume UI on Home view
 */
function updateResumeUI() {
  const uploadArea = document.getElementById('resume-upload-area');
  const previewContainer = document.getElementById('resume-preview-container');
  const filenameEl = document.getElementById('resume-filename');
  const textPreview = document.getElementById('resume-text-preview');

  if (state.resume) {
    // Hide upload area, show preview
    if (uploadArea) uploadArea.style.display = 'none';
    if (previewContainer) previewContainer.style.display = 'block';
    
    // Update filename
    if (filenameEl) {
      filenameEl.textContent = state.resume.filename;
    }
    
    // Update text preview
    if (textPreview) {
      textPreview.textContent = state.resume.text;
    }
  } else {
    // Show upload area, hide preview
    if (uploadArea) uploadArea.style.display = 'block';
    if (previewContainer) previewContainer.style.display = 'none';
  }

  updateCheckButtonState();
}

/**
 * Update My Resume view
 */
function updateResumeView() {
  const emptyState = document.getElementById('resume-empty-state');
  const details = document.getElementById('resume-details');
  const actions = document.getElementById('resume-actions');

  if (state.resume) {
    // Hide empty state, show details and actions
    if (emptyState) emptyState.style.display = 'none';
    if (details) details.style.display = 'block';
    if (actions) actions.style.display = 'flex';

    // Update details
    const filenameEl = document.getElementById('resume-detail-filename');
    const typeEl = document.getElementById('resume-detail-type');
    const timestampEl = document.getElementById('resume-detail-timestamp');
    const charsEl = document.getElementById('resume-detail-chars');
    const textEl = document.getElementById('resume-detail-text');

    if (filenameEl) filenameEl.textContent = state.resume.filename;
    if (typeEl) typeEl.textContent = state.resume.fileType.toUpperCase();
    if (timestampEl) timestampEl.textContent = new Date(state.resume.timestamp).toLocaleString();
    if (charsEl) charsEl.textContent = state.resume.text.length.toLocaleString();
    if (textEl) textEl.textContent = state.resume.text;
  } else {
    // Show empty state, hide details and actions
    if (emptyState) emptyState.style.display = 'block';
    if (details) details.style.display = 'none';
    if (actions) actions.style.display = 'none';
  }
}

/**
 * Update check button state
 */
function updateCheckButtonState() {
  const checkBtn = document.getElementById('check-suitability-btn');
  if (!checkBtn) return;

  // Button is enabled if resume is uploaded AND (job image is uploaded OR job text is entered)
  const hasResume = state.resume !== null;
  const hasJobImage = state.jobImage !== null;
  const hasJobText = state.jobText.trim().length > 0;
  const hasJobInput = state.activeJobTab === 'image' ? hasJobImage : hasJobText;

  checkBtn.disabled = !(hasResume && hasJobInput);
}

/**
 * Show status message
 */
function showStatus(element, type, message) {
  if (!element) return;

  element.className = `status-message status-${type}`;
  element.textContent = message;
  element.style.display = 'block';

  // Auto-hide success messages after 3 seconds
  if (type === 'success') {
    setTimeout(() => {
      element.style.display = 'none';
    }, 3000);
  }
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
