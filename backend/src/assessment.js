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
 * Localized explanation templates.
 */
const EXPLANATIONS = {
  en: {
    noRequirements: 'No assessable requirements were identified. A suitability score cannot be calculated.',
    withRequirements: (count, total, earned) =>
      `Based on ${count} requirement(s): ${total} total weighted points, ${earned} earned.`,
  },
  bm: {
    noRequirements: 'Tiada syarat jawatan yang dapat dikenal pasti. Skor kesesuaian tidak dapat dikira.',
    withRequirements: (count, total, earned) =>
      `Anda memperoleh ${earned} daripada ${total} mata berdasarkan ${count} syarat jawatan ini.`,
  },
};

/**
 * Calculate suitability from validated Gemini assessment data.
 *
 * @param {Object} validatedData - Validated assessment from Gemini
 * @param {string} language - "en" or "bm"
 * @returns {Object} Full assessment result with score
 */
export function calculateSuitability(validatedData, language = 'en') {
  const requirements = validatedData.requirements || [];
  const templates = EXPLANATIONS[language] || EXPLANATIONS.en;

  let totalWeight = 0;
  let earnedWeight = 0;
  const unmetMandatory = [];
  const unverifiedMandatory = [];
  const partialMandatory = [];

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
      } else if (req.status === 'partial') {
        partialMandatory.push(req.description);
      }
    }
  }

  let suitabilityScore = null;
  let scoreExplanation = '';

  if (totalWeight === 0) {
    scoreExplanation = templates.noRequirements;
  } else {
    suitabilityScore = Math.round((earnedWeight / totalWeight) * 100);
    scoreExplanation = templates.withRequirements(requirements.length, totalWeight, earnedWeight);
  }

  return {
    job_title: validatedData.job_title || null,
    company_name: validatedData.company_name || null,
    location: validatedData.location || null,
    salary: validatedData.salary || null,
    requirements: requirements,
    suitability_score: suitabilityScore,
    score_explanation: scoreExplanation,
    unmet_mandatory: unmetMandatory,
    unverified_mandatory: unverifiedMandatory,
    partial_mandatory: partialMandatory,
    strengths: validatedData.strengths || [],
    gaps: validatedData.gaps || [],
    recommendations: validatedData.recommendations || [],
  };
}
