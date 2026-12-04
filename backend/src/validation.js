/**
 * Input validation for the /api/assess endpoint.
 */

const MAX_RESUME_CHARS = 30000;
const MAX_JOB_TEXT_CHARS = 15000;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB decoded
const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MiB total request body
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_LANGUAGES = new Set(['en', 'bm']);

// Image file signatures (magic bytes)
const IMAGE_SIGNATURES = {
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/png': [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  'image/webp': [0x52, 0x49, 0x46, 0x46], // RIFF header, then WEBP at offset 8
};

export function validateAssessmentRequest(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object' };
  }

  // Resume text
  const { resumeText } = body;
  if (typeof resumeText !== 'string' || resumeText.trim().length === 0) {
    return { valid: false, error: 'resumeText is required and must be a non-empty string' };
  }
  if (resumeText.length > MAX_RESUME_CHARS) {
    return { valid: false, error: `resumeText exceeds maximum length of ${MAX_RESUME_CHARS} characters` };
  }

  // Job text or job image (at least one required)
  const { jobText, jobImage } = body;

  // Reject incorrectly typed optional fields
  if (jobText !== undefined && typeof jobText !== 'string') {
    return { valid: false, error: 'jobText must be a string when provided' };
  }
  if (jobImage !== undefined && (typeof jobImage !== 'object' || jobImage === null || Array.isArray(jobImage))) {
    return { valid: false, error: 'jobImage must be an object when provided' };
  }

  const hasJobText = typeof jobText === 'string' && jobText.trim().length > 0;
  const hasJobImage = jobImage && typeof jobImage === 'object';

  if (!hasJobText && !hasJobImage) {
    return { valid: false, error: 'Either jobText or jobImage must be provided' };
  }

  if (hasJobText && jobText.length > MAX_JOB_TEXT_CHARS) {
    return { valid: false, error: `jobText exceeds maximum length of ${MAX_JOB_TEXT_CHARS} characters` };
  }

  if (hasJobImage) {
    const imgValidation = validateImage(jobImage);
    if (!imgValidation.valid) {
      return imgValidation;
    }
  }

  // Language
  const { language } = body;
  if (language !== undefined && typeof language !== 'string') {
    return { valid: false, error: 'language must be a string' };
  }
  if (language !== undefined && !VALID_LANGUAGES.has(language)) {
    return { valid: false, error: 'language must be "en" or "bm"' };
  }

  return {
    valid: true,
    data: {
      resumeText: resumeText.trim(),
      jobText: hasJobText ? jobText.trim() : null,
      jobImage: hasJobImage ? jobImage : null,
      language: language || 'en',
    },
  };
}

function validateImage(img) {
  if (typeof img.data !== 'string' || !img.data) {
    return { valid: false, error: 'jobImage.data must be a base64-encoded string' };
  }

  if (typeof img.mimeType !== 'string') {
    return { valid: false, error: 'jobImage.mimeType must be a string' };
  }

  if (!ALLOWED_IMAGE_MIME.has(img.mimeType)) {
    return { valid: false, error: 'jobImage.mimeType must be image/jpeg, image/png, or image/webp' };
  }

  // Validate base64 characters and padding
  if (!isValidBase64(img.data)) {
    return { valid: false, error: 'jobImage.data contains invalid base64 encoding' };
  }

  // Check decoded size (base64 expands by ~4/3)
  const estimatedBytes = Math.ceil((img.data.length * 3) / 4);
  if (estimatedBytes > MAX_IMAGE_BYTES) {
    return { valid: false, error: `jobImage exceeds maximum decoded size of ${MAX_IMAGE_BYTES / (1024 * 1024)} MB` };
  }

  // Verify image signature matches declared MIME type
  const signatureCheck = verifyImageSignature(img.data, img.mimeType);
  if (!signatureCheck.valid) {
    return signatureCheck;
  }

  return { valid: true };
}

/**
 * Validate base64 encoding including proper padding.
 */
function isValidBase64(str) {
  // Check for valid base64 characters
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(str)) {
    return false;
  }

  // Check padding correctness
  const len = str.length;
  if (len % 4 !== 0) {
    return false;
  }

  // Padding can only be at the end
  const paddingMatch = str.match(/=+$/);
  if (paddingMatch) {
    const paddingLen = paddingMatch[0].length;
    if (paddingLen > 2) {
      return false;
    }
    // Ensure no = in the middle
    const withoutPadding = str.slice(0, len - paddingLen);
    if (withoutPadding.includes('=')) {
      return false;
    }
  }

  return true;
}

/**
 * Verify that decoded image bytes match the declared MIME type signature.
 */
function verifyImageSignature(base64Data, mimeType) {
  try {
    // Decode first few bytes
    const binaryStr = atob(base64Data.slice(0, 32));
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const expectedSig = IMAGE_SIGNATURES[mimeType];
    if (!expectedSig) {
      return { valid: true }; // Unknown type, skip check
    }

    if (mimeType === 'image/webp') {
      // WebP: RIFF....WEBP
      if (bytes.length < 12) {
        return { valid: false, error: 'jobImage data too short for WebP validation' };
      }
      // Check RIFF header
      for (let i = 0; i < 4; i++) {
        if (bytes[i] !== expectedSig[i]) {
          return { valid: false, error: 'jobImage data does not match declared WebP format' };
        }
      }
      // Check WEBP at offset 8
      const webpSig = [0x57, 0x45, 0x42, 0x50]; // "WEBP"
      for (let i = 0; i < 4; i++) {
        if (bytes[8 + i] !== webpSig[i]) {
          return { valid: false, error: 'jobImage data does not match declared WebP format' };
        }
      }
    } else {
      // JPEG or PNG: check signature at start
      if (bytes.length < expectedSig.length) {
        return { valid: false, error: 'jobImage data too short for format validation' };
      }
      for (let i = 0; i < expectedSig.length; i++) {
        if (bytes[i] !== expectedSig[i]) {
          const formatName = mimeType === 'image/jpeg' ? 'JPEG' : 'PNG';
          return { valid: false, error: `jobImage data does not match declared ${formatName} format` };
        }
      }
    }

    return { valid: true };
  } catch {
    return { valid: false, error: 'jobImage data could not be decoded for signature verification' };
  }
}

/**
 * Validate request content type and body size.
 * Returns { valid, error, body } where body is the parsed JSON or null.
 */
export async function validateRequestEnvelope(request) {
  // Check Content-Type
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.includes('application/json')) {
    return { valid: false, error: 'Content-Type must be application/json', status: 400 };
  }

  // Check body size with streaming to avoid loading oversized bodies into memory
  const contentLength = request.headers.get('Content-Length');
  if (contentLength) {
    const size = parseInt(contentLength, 10);
    if (isNaN(size) || size > MAX_BODY_BYTES) {
      return { valid: false, error: `Request body exceeds maximum size of ${MAX_BODY_BYTES / (1024 * 1024)} MiB`, status: 413 };
    }
  }

  // Read body with size limit enforcement
  let bodyText;
  try {
    const reader = request.body.getReader();
    const chunks = [];
    let totalSize = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalSize += value.length;
      if (totalSize > MAX_BODY_BYTES) {
        reader.cancel();
        return { valid: false, error: `Request body exceeds maximum size of ${MAX_BODY_BYTES / (1024 * 1024)} MiB`, status: 413 };
      }

      chunks.push(value);
    }

    // Combine chunks
    const combined = new Uint8Array(totalSize);
    let offset = 0;
    for (const chunk of chunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    bodyText = new TextDecoder().decode(combined);
  } catch {
    return { valid: false, error: 'Failed to read request body', status: 400 };
  }

  // Parse JSON
  let body;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return { valid: false, error: 'Invalid JSON body', status: 400 };
  }

  return { valid: true, body };
}
