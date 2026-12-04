/**
 * Strict validation of Gemini assessment responses.
 */

const VALID_IMPORTANCE = new Set(['mandatory', 'preferred']);
const VALID_STATUS = new Set(['meets', 'partial', 'not_met', 'unverified']);

/**
 * Validate Gemini assessment response structure.
 *
 * @param {any} data - Parsed Gemini response
 * @returns {{ valid: boolean, error?: string, data?: Object }}
 */
export function validateGeminiResponse(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, error: 'Gemini response is not an object' };
  }

  // Validate nullable job metadata fields
  const jobTitle = validateNullableString(data.job_title, 'job_title');
  if (!jobTitle.valid) return jobTitle;

  const companyName = validateNullableString(data.company_name, 'company_name');
  if (!companyName.valid) return companyName;

  const location = validateNullableString(data.location, 'location');
  if (!location.valid) return location;

  const salary = validateNullableString(data.salary, 'salary');
  if (!salary.valid) return salary;

  // Validate requirements array
  if (!Array.isArray(data.requirements)) {
    return { valid: false, error: 'Gemini response missing requirements array' };
  }

  const validatedRequirements = [];
  for (let i = 0; i < data.requirements.length; i++) {
    const req = data.requirements[i];
    const reqValidation = validateRequirement(req, i);
    if (!reqValidation.valid) return reqValidation;
    validatedRequirements.push(reqValidation.data);
  }

  // Validate string arrays
  const strengths = validateStringArray(data.strengths, 'strengths');
  if (!strengths.valid) return strengths;

  const gaps = validateStringArray(data.gaps, 'gaps');
  if (!gaps.valid) return gaps;

  const recommendations = validateStringArray(data.recommendations, 'recommendations');
  if (!recommendations.valid) return recommendations;

  return {
    valid: true,
    data: {
      job_title: data.job_title || null,
      company_name: data.company_name || null,
      location: data.location || null,
      salary: data.salary || null,
      requirements: validatedRequirements,
      strengths: data.strengths || [],
      gaps: data.gaps || [],
      recommendations: data.recommendations || [],
    },
  };
}

function validateNullableString(value, fieldName) {
  if (value === null || value === undefined) {
    return { valid: true };
  }
  if (typeof value !== 'string') {
    return { valid: false, error: `${fieldName} must be a string or null` };
  }
  return { valid: true };
}

function validateRequirement(req, index) {
  if (!req || typeof req !== 'object' || Array.isArray(req)) {
    return { valid: false, error: `Requirement at index ${index} is not an object` };
  }

  // Required string fields
  if (typeof req.description !== 'string' || req.description.length === 0) {
    return { valid: false, error: `Requirement ${index} missing or invalid description` };
  }

  if (typeof req.evidence !== 'string') {
    return { valid: false, error: `Requirement ${index} missing or invalid evidence` };
  }

  if (typeof req.explanation !== 'string' || req.explanation.length === 0) {
    return { valid: false, error: `Requirement ${index} missing or invalid explanation` };
  }

  // Enum fields
  if (!VALID_IMPORTANCE.has(req.importance)) {
    return { valid: false, error: `Requirement ${index} has invalid importance: ${req.importance}` };
  }

  if (!VALID_STATUS.has(req.status)) {
    return { valid: false, error: `Requirement ${index} has invalid status: ${req.status}` };
  }

  return {
    valid: true,
    data: {
      description: req.description,
      importance: req.importance,
      status: req.status,
      evidence: req.evidence,
      explanation: req.explanation,
    },
  };
}

function validateStringArray(value, fieldName) {
  if (value === undefined || value === null) {
    return { valid: true };
  }

  if (!Array.isArray(value)) {
    return { valid: false, error: `${fieldName} must be an array` };
  }

  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') {
      return { valid: false, error: `${fieldName}[${i}] must be a string` };
    }
  }

  return { valid: true };
}
