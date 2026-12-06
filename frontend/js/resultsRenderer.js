/**
 * Results Renderer Module
 * Handles rendering of assessment results to the results view
 */

import { t, getLanguage } from './i18n.js';

/**
 * Render assessment results to the results view
 * @param {Object} assessment - Assessment result from API
 */
export function renderResults(assessment) {
  const resultsContent = document.getElementById('results-content');
  if (!resultsContent) {
    console.error('Results content element not found');
    return;
  }

  // Clear previous results
  resultsContent.innerHTML = '';

  // Render score section
  renderScoreSection(resultsContent, assessment);

  // Render job info section
  renderJobInfoSection(resultsContent, assessment);

  // Render warnings if any
  renderWarnings(resultsContent, assessment);

  // Render requirements breakdown
  renderRequirementsSection(resultsContent, assessment);

  // Render strengths, gaps, recommendations
  renderAdditionalSections(resultsContent, assessment);

  // Add score explanation
  renderScoreExplanation(resultsContent, assessment);
}

/**
 * Render the score section with visual indicator
 */
function renderScoreSection(container, assessment) {
  const scoreSection = document.createElement('div');
  scoreSection.className = 'results-score-section';

  const score = assessment.suitability_score;
  const scoreLabel = t('results.score');

  let scoreDisplay, scoreClass;
  if (score === null) {
    scoreDisplay = t('results.noScore');
    scoreClass = 'score-null';
  } else {
    scoreDisplay = `${score}%`;
    scoreClass = getScoreClass(score);
  }

  scoreSection.innerHTML = `
    <div class="score-label">${scoreLabel}</div>
    <div class="score-value ${scoreClass}">${scoreDisplay}</div>
    ${score !== null ? renderScoreBar(score) : ''}
  `;

  container.appendChild(scoreSection);
}

/**
 * Get CSS class based on score value
 */
function getScoreClass(score) {
  if (score >= 75) return 'score-high';
  if (score >= 50) return 'score-medium';
  return 'score-low';
}

/**
 * Render visual score bar
 */
function renderScoreBar(score) {
  return `
    <div class="score-bar-container">
      <div class="score-bar" style="width: ${score}%"></div>
    </div>
  `;
}

/**
 * Render job information section
 */
function renderJobInfoSection(container, assessment) {
  const jobInfo = [];

  if (assessment.job_title) {
    jobInfo.push(`<div class="job-info-item"><span class="job-info-label">${t('results.jobTitle')}:</span> <span class="job-info-value">${escapeHtml(assessment.job_title)}</span></div>`);
  }

  if (assessment.company_name) {
    jobInfo.push(`<div class="job-info-item"><span class="job-info-label">${t('results.company')}:</span> <span class="job-info-value">${escapeHtml(assessment.company_name)}</span></div>`);
  }

  if (assessment.location) {
    jobInfo.push(`<div class="job-info-item"><span class="job-info-label">${t('results.location')}:</span> <span class="job-info-value">${escapeHtml(assessment.location)}</span></div>`);
  }

  if (assessment.salary) {
    jobInfo.push(`<div class="job-info-item"><span class="job-info-label">${t('results.salary')}:</span> <span class="job-info-value">${escapeHtml(assessment.salary)}</span></div>`);
  }

  if (jobInfo.length > 0) {
    const jobInfoSection = document.createElement('div');
    jobInfoSection.className = 'results-job-info';
    jobInfoSection.innerHTML = jobInfo.join('');
    container.appendChild(jobInfoSection);
  }
}

/**
 * Render warning sections for unmet/unverified mandatory requirements
 */
function renderWarnings(container, assessment) {
  // Unmet mandatory warnings
  if (assessment.unmet_mandatory && assessment.unmet_mandatory.length > 0) {
    const warningSection = document.createElement('div');
    warningSection.className = 'results-warning warning-unmet';
    warningSection.innerHTML = `
      <div class="warning-title">⚠️ ${t('results.mandatoryWarnings')}</div>
      <ul class="warning-list">
        ${assessment.unmet_mandatory.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    `;
    container.appendChild(warningSection);
  }

  // Unverified mandatory warnings
  if (assessment.unverified_mandatory && assessment.unverified_mandatory.length > 0) {
    const warningSection = document.createElement('div');
    warningSection.className = 'results-warning warning-unverified';
    warningSection.innerHTML = `
      <div class="warning-title">⚠️ ${t('results.unverifiedWarnings')}</div>
      <ul class="warning-list">
        ${assessment.unverified_mandatory.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    `;
    container.appendChild(warningSection);
  }
}

/**
 * Render requirements breakdown section
 */
function renderRequirementsSection(container, assessment) {
  if (!assessment.requirements || assessment.requirements.length === 0) {
    return;
  }

  const requirementsSection = document.createElement('div');
  requirementsSection.className = 'results-requirements';

  const title = document.createElement('h3');
  title.className = 'requirements-title';
  title.textContent = t('results.requirements');
  requirementsSection.appendChild(title);

  const requirementsList = document.createElement('div');
  requirementsList.className = 'requirements-list';

  assessment.requirements.forEach(req => {
    const reqItem = renderRequirementItem(req);
    requirementsList.appendChild(reqItem);
  });

  requirementsSection.appendChild(requirementsList);
  container.appendChild(requirementsSection);
}

/**
 * Render individual requirement item
 */
function renderRequirementItem(requirement) {
  const reqItem = document.createElement('div');
  reqItem.className = `requirement-item status-${requirement.status}`;

  const statusLabel = getStatusLabel(requirement.status);
  const importanceLabel = requirement.importance === 'mandatory' ? t('results.mandatory') : t('results.preferred');

  reqItem.innerHTML = `
    <div class="requirement-header">
      <span class="requirement-status-badge">${statusLabel}</span>
      <span class="requirement-importance">${importanceLabel}</span>
    </div>
    <div class="requirement-description">${escapeHtml(requirement.description)}</div>
    ${requirement.evidence ? `<div class="requirement-evidence"><span class="evidence-label">${t('results.evidence')}:</span> ${escapeHtml(requirement.evidence)}</div>` : ''}
    ${requirement.explanation ? `<div class="requirement-explanation"><span class="explanation-label">${t('results.explanation')}:</span> ${escapeHtml(requirement.explanation)}</div>` : ''}
  `;

  return reqItem;
}

/**
 * Get localized status label
 */
function getStatusLabel(status) {
  const statusMap = {
    'meets': t('results.meets'),
    'partial': t('results.partial'),
    'not_met': t('results.notMet'),
    'unverified': t('results.unverified')
  };
  return statusMap[status] || status;
}

/**
 * Render strengths, gaps, and recommendations sections
 */
function renderAdditionalSections(container, assessment) {
  // Strengths
  if (assessment.strengths && assessment.strengths.length > 0) {
    const strengthsSection = document.createElement('div');
    strengthsSection.className = 'results-section results-strengths';
    strengthsSection.innerHTML = `
      <h3>${t('results.strengths')}</h3>
      <ul class="list-items">
        ${assessment.strengths.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    `;
    container.appendChild(strengthsSection);
  }

  // Gaps
  if (assessment.gaps && assessment.gaps.length > 0) {
    const gapsSection = document.createElement('div');
    gapsSection.className = 'results-section results-gaps';
    gapsSection.innerHTML = `
      <h3>${t('results.gaps')}</h3>
      <ul class="list-items">
        ${assessment.gaps.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    `;
    container.appendChild(gapsSection);
  }

  // Recommendations
  if (assessment.recommendations && assessment.recommendations.length > 0) {
    const recommendationsSection = document.createElement('div');
    recommendationsSection.className = 'results-section results-recommendations';
    recommendationsSection.innerHTML = `
      <h3>${t('results.recommendations')}</h3>
      <ul class="list-items">
        ${assessment.recommendations.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    `;
    container.appendChild(recommendationsSection);
  }
}

/**
 * Render score explanation
 */
function renderScoreExplanation(container, assessment) {
  const explanationSection = document.createElement('div');
  explanationSection.className = 'results-explanation';

  let explanationText;
  if (assessment.suitability_score === null) {
    explanationText = t('results.noScoreExplanation');
  } else {
    explanationText = assessment.score_explanation || t('results.scoreExplanation');
  }

  explanationSection.innerHTML = `
    <div class="explanation-icon">ℹ️</div>
    <div class="explanation-text">${escapeHtml(explanationText)}</div>
  `;

  container.appendChild(explanationSection);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
