/**
 * API client for KerjaMatch Lite backend
 * Communicates with the Cloudflare Worker at the configured backend URL
 */

const BACKEND_URL = 'https://kerjamatch-lite.aiman-hafiy.workers.dev';

/**
 * Check backend health
 * @returns {Promise<Object>} Health status object
 */
export async function checkHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/health`);
    
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Health check error:', error);
    throw error;
  }
}

/**
 * Submit a job suitability assessment
 * @param {Object} params - Assessment parameters
 * @param {string} params.resumeText - Resume text content
 * @param {string} [params.jobText] - Job description text
 * @param {Object} [params.jobImage] - Job image { mimeType, data (base64) }
 * @param {string} [params.language] - Response language ('en' or 'bm')
 * @returns {Promise<Object>} Assessment result
 */
export async function submitAssessment({ resumeText, jobText, jobImage, language }) {
  try {
    const payload = {
      resumeText,
      language: language || 'en'
    };

    if (jobText) {
      payload.jobText = jobText;
    }

    if (jobImage) {
      payload.jobImage = jobImage;
    }

    const response = await fetch(`${BACKEND_URL}/api/assess`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.error || `Assessment failed: ${response.status}`);
      error.status = response.status;
      error.data = errorData;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error('Assessment submission error:', error);
    throw error;
  }
}

/**
 * Test API connectivity with invalid input
 * This verifies the browser can communicate with the backend without invoking Gemini
 * @returns {Promise<boolean>} True if connectivity test passed
 */
export async function testConnectivity() {
  try {
    // Send deliberately invalid request (missing required fields)
    const response = await fetch(`${BACKEND_URL}/api/assess`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        resumeText: 'test'
        // Missing jobText or jobImage - should return 400
      })
    });

    // We expect a 400 error, which confirms connectivity
    if (response.status === 400) {
      console.log('✓ Backend connectivity test passed');
      return true;
    } else {
      console.warn('Unexpected response status:', response.status);
      return false;
    }
  } catch (error) {
    console.error('Connectivity test failed:', error);
    return false;
  }
}
