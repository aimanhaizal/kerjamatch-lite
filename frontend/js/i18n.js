/**
 * Internationalization (i18n) module for KerjaMatch Lite
 * Supports English (en) and Bahasa Malaysia (bm)
 */

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.history': 'History',
    'nav.resume': 'My Resume',
    'language.label': 'BM',

    // Home view
    'home.title': 'Check Your Job Suitability',
    'home.subtitle': 'Upload your resume and a job advertisement to see how well you match.',
    'home.resume.title': 'Your Resume',
    'home.resume.placeholder': 'Upload PDF or DOCX resume',
    'home.resume.hint': 'Coming soon',
    'home.job.title': 'Job Advertisement',
    'home.job.tab.image': 'Upload Image',
    'home.job.tab.text': 'Paste Text',
    'home.job.image.placeholder': 'Upload screenshot or photo of job ad',
    'home.job.image.hint': 'Coming soon',
    'home.job.text.placeholder': 'Paste job description here...',
    'home.check': 'Check Suitability',

    // Privacy notice
    'privacy.title': 'Privacy Notice',
    'privacy.competition': 'This is a competition prototype.',
    'privacy.processing': 'Resume and job information will be processed by an external AI service for assessment.',

    // History view
    'history.title': 'Assessment History',
    'history.empty.title': 'No Assessments Yet',
    'history.empty.description': 'Your assessed job opportunities will appear here.',
    'history.empty.hint': 'Coming soon',
    'history.sort': 'Sort by:',
    'history.sort.date': 'Date',
    'history.sort.score': 'Suitability',

    // Resume view
    'resume.title': 'My Resume',
    'resume.empty.title': 'No Resume Saved',
    'resume.empty.description': 'Upload your resume to use it for multiple job assessments.',
    'resume.empty.hint': 'Coming soon',
    'resume.replace': 'Replace Resume',
    'resume.delete': 'Delete Resume',

    // Footer
    'footer.text': 'KerjaMatch Lite — Competition Prototype'
  },

  bm: {
    // Navigation
    'nav.home': 'Utama',
    'nav.history': 'Sejarah',
    'nav.resume': 'Resume Saya',
    'language.label': 'EN',

    // Home view
    'home.title': 'Semak Kesesuaian Kerja Anda',
    'home.subtitle': 'Muat naik resume dan iklan kerja untuk melihat sejauh mana padanan anda.',
    'home.resume.title': 'Resume Anda',
    'home.resume.placeholder': 'Muat naik resume PDF atau DOCX',
    'home.resume.hint': 'Akan datang',
    'home.job.title': 'Iklan Kerja',
    'home.job.tab.image': 'Muat Naik Imej',
    'home.job.tab.text': 'Tampal Teks',
    'home.job.image.placeholder': 'Muat naik tangkapan skrin atau foto iklan kerja',
    'home.job.image.hint': 'Akan datang',
    'home.job.text.placeholder': 'Tampal huraian kerja di sini...',
    'home.check': 'Semak Kesesuaian',

    // Privacy notice
    'privacy.title': 'Notis Privasi',
    'privacy.competition': 'Ini adalah prototaip pertandingan.',
    'privacy.processing': 'Maklumat resume dan kerja akan diproses oleh perkhidmatan AI luaran untuk penilaian.',

    // History view
    'history.title': 'Sejarah Penilaian',
    'history.empty.title': 'Tiada Penilaian Lagi',
    'history.empty.description': 'Peluang kerja yang dinilai akan muncul di sini.',
    'history.empty.hint': 'Akan datang',
    'history.sort': 'Susun mengikut:',
    'history.sort.date': 'Tarikh',
    'history.sort.score': 'Kesesuaian',

    // Resume view
    'resume.title': 'Resume Saya',
    'resume.empty.title': 'Tiada Resume Disimpan',
    'resume.empty.description': 'Muat naik resume anda untuk digunakan dalam beberapa penilaian kerja.',
    'resume.empty.hint': 'Akan datang',
    'resume.replace': 'Ganti Resume',
    'resume.delete': 'Padam Resume',

    // Footer
    'footer.text': 'KerjaMatch Lite — Prototaip Pertandingan'
  }
};

let currentLanguage = 'en';

/**
 * Get translation for a key
 */
export function t(key) {
  return translations[currentLanguage]?.[key] || translations.en[key] || key;
}

/**
 * Get current language
 */
export function getLanguage() {
  return currentLanguage;
}

/**
 * Set language and update all translated elements
 */
export function setLanguage(lang) {
  if (lang !== 'en' && lang !== 'bm') {
    console.warn('Invalid language:', lang);
    return;
  }

  currentLanguage = lang;
  document.documentElement.lang = lang;
  
  // Update all elements with data-i18n attribute
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  // Update all elements with data-i18n-placeholder attribute
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}

/**
 * Initialize i18n with default language
 */
export function initI18n() {
  // Check for saved language preference
  const savedLang = localStorage.getItem('kerjamatch_language');
  if (savedLang && (savedLang === 'en' || savedLang === 'bm')) {
    setLanguage(savedLang);
  } else {
    setLanguage('en');
  }
}
