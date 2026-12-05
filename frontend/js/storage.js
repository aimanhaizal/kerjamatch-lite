/**
 * IndexedDB Storage Module
 * Handles persistent storage of resume and assessment data
 */

const DB_NAME = 'KerjaMatchLiteDB';
const DB_VERSION = 1;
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

      // Create resume store
      if (!database.objectStoreNames.contains(RESUME_STORE)) {
        const resumeStore = database.createObjectStore(RESUME_STORE, { keyPath: 'id' });
        resumeStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // Create assessment store (for future use)
      if (!database.objectStoreNames.contains(ASSESSMENT_STORE)) {
        const assessmentStore = database.createObjectStore(ASSESSMENT_STORE, { keyPath: 'id' });
        assessmentStore.createIndex('timestamp', 'timestamp', { unique: false });
        assessmentStore.createIndex('score', 'score', { unique: false });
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
