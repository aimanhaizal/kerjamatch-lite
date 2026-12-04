/**
 * Input validation for the /api/assess endpoint.
 */

const MAX_RESUME_CHARS = 30000;
const MAX_JOB_TEXT_CHARS = 15000;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB decoded
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_LANGUAGES = new Set(['en', 'bm']);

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

  if (!img.mimeType || !ALLOWED_IMAGE_MIME.has(img.mimeType)) {
    return { valid: false, error: 'jobImage.mimeType must be image/jpeg, image/png, or image/webp' };
  }

  // Check decoded size (base64 expands by ~4/3)
  const estimatedBytes = Math.ceil((img.data.length * 3) / 4);
  if (estimatedBytes > MAX_IMAGE_BYTES) {
    return { valid: false, error: `jobImage exceeds maximum decoded size of ${MAX_IMAGE_BYTES / (1024 * 1024)} MB` };
  }

  // Validate base64 characters
  if (!/^[A-Za-z0-9+/=]+$/.test(img.data)) {
    return { valid: false, error: 'jobImage.data contains invalid base64 characters' };
  }

  return { valid: true };
}
