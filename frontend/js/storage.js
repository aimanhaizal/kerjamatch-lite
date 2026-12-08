/**
 * IndexedDB Storage Module
 * Handles persistent storage of resume and assessment data
 */

const DB_NAME = 'KerjaMatchLiteDB';
const DB_VERSION = 2; // Incremented for assessment history
const RESUME_STORE = 'resumes';
const ASSESSMENT_STORE = 'assessments';

let db = null;

/**
 * Initialize IndexedDB connection
 * @returns {Promise<IDBDatabase>} Database connection
 */
export async function initDB() {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Failed to open database. Storage may be unavailable.'));
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      const oldVersion = event.oldVersion;

      console.log(`Upgrading IndexedDB from version ${oldVersion} to ${DB_VERSION}`);

      // Create resume store (version 1+)
      if (!database.objectStoreNames.contains(RESUME_STORE)) {
        const resumeStore = database.createObjectStore(RESUME_STORE, { keyPath: 'id' });
        resumeStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // Create assessment store (version 1+)
      if (!database.objectStoreNames.contains(ASSESSMENT_STORE)) {
        const assessmentStore = database.createObjectStore(ASSESSMENT_STORE, { keyPath: 'id' });
        assessmentStore.createIndex('timestamp', 'timestamp', { unique: false });
        assessmentStore.createIndex('score', 'suitability_score', { unique: false });
      }

      // Version 2: Add additional indexes for sorting
      if (oldVersion < 2) {
        const assessmentStore = event.target.transaction.objectStore(ASSESSMENT_STORE);
        // Index already created above, but ensure it exists for upgrades
        if (!assessmentStore.indexNames.contains('score')) {
          assessmentStore.createIndex('score', 'suitability_score', { unique: false });
        }
      }
    };
  });
}

/**
 * Save resume to IndexedDB
 * @param {Object} resumeData - Resume data to save
 * @returns {Promise<string>} Resume ID
 */
export async function saveResume(resumeData) {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESUME_STORE], 'readwrite');
    const store = transaction.objectStore(RESUME_STORE);

    const resume = {
      id: 'active', // Single active resume
      text: resumeData.text,
      filename: resumeData.filename,
      fileType: resumeData.fileType,
      fileSize: resumeData.fileSize,
      timestamp: new Date().toISOString(),
      extractedAt: resumeData.extractedAt
    };

    const request = store.put(resume);

    request.onerror = () => {
      reject(new Error('Failed to save resume.'));
    };

    request.onsuccess = () => {
      resolve(resume.id);
    };

    transaction.onerror = () => {
      reject(new Error('Failed to save resume.'));
    };
  });
}

/**
 * Load active resume from IndexedDB
 * @returns {Promise<Object|null>} Resume data or null if not found
 */
export async function loadResume() {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESUME_STORE], 'readonly');
    const store = transaction.objectStore(RESUME_STORE);
    const request = store.get('active');

    request.onerror = () => {
      reject(new Error('Failed to load resume.'));
    };

    request.onsuccess = () => {
      resolve(request.result || null);
    };
  });
}

/**
 * Delete active resume from IndexedDB
 * @returns {Promise<void>}
 */
export async function deleteResume() {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESUME_STORE], 'readwrite');
    const store = transaction.objectStore(RESUME_STORE);
    const request = store.delete('active');

    request.onerror = () => {
      reject(new Error('Failed to delete resume.'));
    };

    request.onsuccess = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(new Error('Failed to delete resume.'));
    };
  });
}

/**
 * Check if storage is available
 * @returns {Promise<boolean>} True if storage is available
 */
export async function isStorageAvailable() {
  try {
    await initDB();
    return true;
  } catch (error) {
    console.warn('Storage not available:', error);
    return false;
  }
}

/**
 * Save assessment to IndexedDB
 * @param {Object} assessmentData - Assessment data to save
 * @param {string} resumeId - ID of the resume used for this assessment
 * @returns {Promise<string>} Assessment ID
 */
export async function saveAssessment(assessmentData, resumeId) {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([ASSESSMENT_STORE], 'readwrite');
    const store = transaction.objectStore(ASSESSMENT_STORE);

    const assessment = {
      id: assessmentData.id || `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      job_title: assessmentData.job_title || null,
      company_name: assessmentData.company_name || null,
      location: assessmentData.location || null,
      salary: assessmentData.salary || null,
      suitability_score: assessmentData.suitability_score,
      score_explanation: assessmentData.score_explanation || '',
      requirements: assessmentData.requirements || [],
      strengths: assessmentData.strengths || [],
      gaps: assessmentData.gaps || [],
      recommendations: assessmentData.recommendations || [],
      unmet_mandatory: assessmentData.unmet_mandatory || [],
      unverified_mandatory: assessmentData.unverified_mandatory || [],
      partial_mandatory: assessmentData.partial_mandatory || [],
      language: assessmentData.language || 'en',
      job_input_type: assessmentData.job_input_type || 'text', // 'text' or 'image'
      resume_id: resumeId,
      resume_version: assessmentData.resume_version || null
    };

    const request = store.put(assessment);

    request.onerror = () => {
      reject(new Error('Failed to save assessment.'));
    };

    request.onsuccess = () => {
      resolve(assessment.id);
    };

    transaction.onerror = () => {
      reject(new Error('Failed to save assessment.'));
    };
  });
}

/**
 * Load all assessments from IndexedDB
 * @returns {Promise<Array>} Array of assessment objects
 */
export async function loadAssessments() {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([ASSESSMENT_STORE], 'readonly');
    const store = transaction.objectStore(ASSESSMENT_STORE);
    const request = store.getAll();

    request.onerror = () => {
      reject(new Error('Failed to load assessments.'));
    };

    request.onsuccess = () => {
      resolve(request.result || []);
    };
  });
}

/**
 * Load a single assessment by ID
 * @param {string} assessmentId - Assessment ID
 * @returns {Promise<Object|null>} Assessment data or null if not found
 */
export async function loadAssessment(assessmentId) {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([ASSESSMENT_STORE], 'readonly');
    const store = transaction.objectStore(ASSESSMENT_STORE);
    const request = store.get(assessmentId);

    request.onerror = () => {
      reject(new Error('Failed to load assessment.'));
    };

    request.onsuccess = () => {
      resolve(request.result || null);
    };
  });
}

/**
 * Delete a single assessment from IndexedDB
 * @param {string} assessmentId - Assessment ID to delete
 * @returns {Promise<void>}
 */
export async function deleteAssessment(assessmentId) {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([ASSESSMENT_STORE], 'readwrite');
    const store = transaction.objectStore(ASSESSMENT_STORE);
    const request = store.delete(assessmentId);

    request.onerror = () => {
      reject(new Error('Failed to delete assessment.'));
    };

    request.onsuccess = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(new Error('Failed to delete assessment.'));
    };
  });
}

/**
 * Clear all assessments from IndexedDB
 * @returns {Promise<void>}
 */
export async function clearAssessments() {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([ASSESSMENT_STORE], 'readwrite');
    const store = transaction.objectStore(ASSESSMENT_STORE);
    const request = store.clear();

    request.onerror = () => {
      reject(new Error('Failed to clear assessments.'));
    };

    request.onsuccess = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(new Error('Failed to clear assessments.'));
    };
  });
}

/**
 * Clear all data from IndexedDB (for debugging/testing)
 * @returns {Promise<void>}
 */
export async function clearAllData() {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([RESUME_STORE, ASSESSMENT_STORE], 'readwrite');

    transaction.objectStore(RESUME_STORE).clear();
    transaction.objectStore(ASSESSMENT_STORE).clear();

    transaction.onerror = () => {
      reject(new Error('Failed to clear data.'));
    };

    transaction.onsuccess = () => {
      resolve();
    };
  });
}
