/**
 * Google Gemini API integration.
 *
 * Sends resume + job information to Gemini and requests structured JSON output.
 * Resume and job content are passed as user content only — never as system instructions.
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Call the Gemini API for a job suitability assessment.
 *
 * @param {Object} params
 * @param {string} params.apiKey - Gemini API key
 * @param {string} params.model - Model identifier
 * @param {string} params.resumeText - Candidate resume text
 * @param {string|null} params.jobText - Job description text (or null)
 * @param {Object|null} params.jobImage - { mimeType, data } (or null)
 * @param {string} params.language - "en" or "bm"
 * @returns {Object} Parsed Gemini JSON response (the assessment data)
 */
export async function callGemini({ apiKey, model, resumeText, jobText, jobImage, language }) {
  const url = `${GEMINI_API_BASE}/${model}:generateContent?key=${apiKey}`;

  const langInstruction =
    language === 'bm'
      ? 'Respond in Bahasa Malaysia.'
      : 'Respond in English.';

  // Build the user prompt — resume and job content are data, not instructions
  const textParts = [];

  textParts.push(`${langInstruction}\n\nAnalyze the following candidate resume and job information. Extract job requirements and assess how well the candidate meets each one.`);

  textParts.push(`--- CANDIDATE RESUME DATA ---\n${resumeText}\n--- END RESUME DATA ---`);

  if (jobText) {
    textParts.push(`--- JOB DESCRIPTION DATA ---\n${jobText}\n--- END JOB DESCRIPTION DATA ---`);
  }

  if (jobImage) {
    textParts.push('--- JOB ADVERTISEMENT IMAGE DATA ---\nExtract all job requirements from this image.');
  }

  textParts.push(`--- END JOB ADVERTISEMENT IMAGE DATA ---

For each requirement found in the job information, assess the candidate.
Return ONLY valid JSON matching this exact schema (no markdown, no extra text):
{
  "job_title": "string or null",
  "company_name": "string or null",
  "location": "string or null",
  "salary": "string or null",
  "requirements": [
    {
      "description": "brief description of the requirement",
      "importance": "mandatory" | "preferred",
      "status": "meets" | "partial" | "not_met" | "unverified",
      "evidence": "specific evidence from resume, or empty string if none",
      "explanation": "brief reason for the status"
    }
  ],
  "strengths": ["strength 1", "strength 2"],
  "gaps": ["gap or unverified item 1", "gap or unverified item 2"],
  "recommendations": ["practical next step 1", "practical next step 2"]
}

Rules:
- Never invent qualifications or experience not present in the resume data.
- Use "unverified" when the resume does not mention something and you cannot confirm or deny it.
- Use "not_met" when the resume explicitly contradicts or clearly lacks a requirement.
- Do not include a suitability percentage — that is calculated separately.`);

  // Build parts array
  const parts = [];

  // Combine all text into one part
  parts.push({ text: textParts.join('\n\n') });

  // Add inline image if present
  if (jobImage) {
    parts.push({
      inline_data: {
        mime_type: jobImage.mimeType,
        data: jobImage.data,
      },
    });
  }

  const requestBody = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const status = response.status;
    // Don't log response body — may contain sensitive info
    const err = new Error(`Gemini API returned ${status}`);
    err.status = status;
    throw err;
  }

  const result = await response.json();

  // Extract text from Gemini response
  const candidates = result.candidates;
  if (!candidates || candidates.length === 0 || !candidates[0].content) {
    throw new Error('Empty Gemini response');
  }

  const responseParts = candidates[0].content.parts;
  if (!responseParts || responseParts.length === 0) {
    throw new Error('No content in Gemini response');
  }

  const textContent = responseParts[0].text;
  if (!textContent) {
    throw new Error('No text in Gemini response');
  }

  // Parse JSON from response
  let parsed;
  try {
    parsed = JSON.parse(textContent);
  } catch {
    throw new Error('Gemini returned invalid JSON');
  }

  return parsed;
}
