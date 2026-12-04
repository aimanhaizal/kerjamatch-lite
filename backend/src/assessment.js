/**
 * Deterministic suitability score calculation.
 *
 * Scoring rules:
 * - Mandatory requirement weight: 2
 * - Preferred requirement weight: 1
 * - Meets multiplier: 1
 * - Partial multiplier: 0.5
 * - Not met multiplier: 0
 * - Unverified multiplier: 0
 *
 * suitability_score = round(sum(weight * multiplier) / sum(weight) * 100)
 *
 * If no assessable requirements, score is null with an explanation.
 */

const IMPORTANCE_WEIGHT = {
  mandatory: 2,
  preferred: 1,
};

const STATUS_MULTIPLIER = {
  meets: 1,
  partial: 0.5,
  not_met: 0,
  unverified: 0,
};

/**
 * Calculate suitability from Gemini assessment data.
 *
 * @param {Object} geminiData - Parsed assessment from Gemini
 * @returns {Object} Full assessment result with score
 */
export function calculateSuitability(geminiData) {
  const requirements = geminiData.requirements || [];

  let totalWeight = 0;
  let earnedWeight = 0;
  const unmetMandatory = [];
  const unverifiedMandatory = [];

  for (const req of requirements) {
    const weight = IMPORTANCE_WEIGHT[req.importance];
    if (weight === undefined) continue;

    const multiplier = STATUS_MULTIPLIER[req.status];
    if (multiplier === undefined) continue;

    totalWeight += weight;
    earnedWeight += weight * multiplier;

    if (req.importance === 'mandatory') {
      if (req.status === 'not_met') {
        unmetMandatory.push(req.description);
      } else if (req.status === 'unverified') {
        unverifiedMandatory.push(req.description);
      }
    }
  }

  let suitabilityScore = null;
  let scoreExplanation = '';

  if (totalWeight === 0) {
    scoreExplanation = 'No assessable requirements were identified. A suitability score cannot be calculated.';
  } else {
    suitabilityScore = Math.round((earnedWeight / totalWeight) * 100);
    scoreExplanation = `Based on ${requirements.length} requirement(s): ${totalWeight} total weighted points, ${earnedWeight} earned.`;
  }

  return {
    job_title: geminiData.job_title || null,
    company_name: geminiData.company_name || null,
    location: geminiData.location || null,
    salary: geminiData.salary || null,
    requirements: requirements,
    suitability_score: suitabilityScore,
    score_explanation: scoreExplanation,
    unmet_mandatory: unmetMandatory,
    unverified_mandatory: unverifiedMandatory,
    strengths: geminiData.strengths || [],
    gaps: geminiData.gaps || [],
    recommendations: geminiData.recommendations || [],
  };
}
