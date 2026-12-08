/**
 * Internationalization (i18n) module for KerjaMatch Lite
 * Supports English (en) and Bahasa Malaysia (bm)
 */

const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.history': 'History',
    'nav.results': 'Results',
    'nav.resume': 'My Resume',
    'language.label': 'BM',

    // Home view
    'home.title': 'Check Your Job Suitability',
    'home.subtitle': 'Upload your resume and a job advertisement to see how well you match.',
    'home.resume.title': 'Your Resume',
    'home.resume.placeholder': 'Upload PDF or DOCX resume',
    'home.resume.hint': 'Maximum 5 MiB',
    'home.job.title': 'Job Advertisement',
    'home.job.tab.image': 'Upload Image',
    'home.job.tab.text': 'Paste Text',
    'home.job.image.placeholder': 'Upload screenshot or photo of job ad',
    'home.job.image.hint': 'JPEG, PNG, or WebP (max 3 MiB)',
    'home.job.text.placeholder': 'Paste job description here...',
    'home.check': 'Check Suitability',
    'home.check.submitting': 'Analyzing...',

    // Privacy notice
    'privacy.title': 'Your Privacy',
    'privacy.processing': 'Your resume and job information will be sent to Google Gemini for AI analysis.',

    // Resume view
    'resume.title': 'My Resume',
    'resume.empty.title': 'No Resume Saved',
    'resume.empty.description': 'Upload your resume on the Home page to save it for multiple job assessments.',
    'resume.replace': 'Replace Resume',
    'resume.delete': 'Delete Resume',
    'resume.preview': 'Preview Resume Content',
    'resume.viewText': 'View Resume Content',
    'resume.filename': 'Filename:',
    'resume.type': 'Type:',
    'resume.uploaded': 'Uploaded:',
    'resume.characters': 'Characters:',
    'resume.remove': 'Remove',

    // Job image
    'job.image.remove': 'Remove',

    // Status messages
    'status.processing': 'Processing...',
    'status.success': 'Success!',
    'status.error': 'Error',

    // Results view
    'results.title': 'Assessment Results',
    'results.assessAnother': 'Assess Another Job',
    'results.score': 'Suitability Score',
    'results.scoreExplanation': 'This score measures how well your qualifications match the job requirements. It is not a prediction of whether you will receive a job offer.',
    'results.jobTitle': 'Job Title',
    'results.company': 'Company',
    'results.location': 'Location',
    'results.salary': 'Salary',
    'results.requirements': 'Job Requirements',
    'results.mandatory': 'Mandatory',
    'results.preferred': 'Preferred',
    'results.meets': 'Meets Requirements',
    'results.partial': 'Partially Meets',
    'results.notMet': 'Does Not Meet',
    'results.unverified': 'Insufficient Information',
    'results.evidence': 'Evidence',
    'results.explanation': 'Explanation',
    'results.strengths': 'Strengths',
    'results.gaps': 'Gaps',
    'results.recommendations': 'Recommendations',
    'results.mandatoryWarnings': 'Mandatory Requirements Not Met',
    'results.unverifiedWarnings': 'Insufficient Information for Mandatory Requirements',
    'results.noScore': 'Unable to calculate score',
    'results.noScoreExplanation': 'No assessable requirements were identified.',

    // History view
    'history.title': 'Assessment History',
    'history.empty.title': 'No Assessments Yet',
    'history.empty.description': 'Your assessed job opportunities will appear here.',
    'history.sort': 'Sort by:',
    'history.sort.scoreDesc': 'Highest Score',
    'history.sort.scoreAsc': 'Lowest Score',
    'history.sort.dateDesc': 'Most Recent',
    'history.sort.dateAsc': 'Oldest',
    'history.clearAll': 'Clear All',
    'history.company': 'Company',
    'history.location': 'Location',
    'history.salary': 'Salary',
    'history.date': 'Date',
    'history.viewResults': 'View Results',
    'history.delete': 'Delete',
    'history.noScore': 'No Score',
    'history.unknownJob': 'Unknown Job',
    'history.hasWarnings': 'Has warnings',
    'history.oldResumeWarning': '⚠️ This assessment was performed using a previous version of your resume.',
    'history.confirmDelete': 'Are you sure you want to delete this assessment?',
    'history.confirmClearAll': 'Are you sure you want to delete all assessment history? This cannot be undone.',

    // Error messages
    'error.network': 'Network error. Please check your connection and try again.',
    'error.timeout': 'Request timed out. Please try again.',
    'error.quota': 'Service quota exceeded. Please try again later.',
    'error.server': 'Server error. Please try again later.',
    'error.unknown': 'An unexpected error occurred. Please try again.',
    'error.invalidInput': 'Invalid input. Please check your data and try again.',
    'error.assessmentNotFound': 'Assessment not found. It may have been deleted.',
    'error.loadAssessmentFailed': 'Failed to load assessment. Please try again.',
    'error.deleteAssessmentFailed': 'Failed to delete assessment. Please try again.',
    'error.clearHistoryFailed': 'Failed to clear history. Please try again.',

    // Footer
    'footer.text': 'KerjaMatch Lite'
  },

  bm: {
    // Navigation
    'nav.home': 'Utama',
    'nav.history': 'Rekod',
    'nav.results': 'Hasil',
    'nav.resume': 'Resume Saya',
    'language.label': 'EN',

    // Home view
    'home.title': 'Adakah Kerja Ini Sesuai untuk Anda?',
    'home.subtitle': 'Muat naik resume dan iklan jawatan kosong untuk mengetahui sama ada kerja tersebut sesuai dengan anda.',
    'home.resume.title': 'Resume Anda',
    'home.resume.placeholder': 'Muat naik resume PDF atau DOCX',
    'home.resume.hint': 'Maksimum 5 MiB',
    'home.job.title': 'Iklan Jawatan',
    'home.job.tab.image': 'Muat Naik Gambar',
    'home.job.tab.text': 'Salin & Tampal',
    'home.job.image.placeholder': 'Muat naik gambar atau screenshot iklan jawatan kosong',
    'home.job.image.hint': 'JPEG, PNG, atau WebP (maks 3 MiB)',
    'home.job.text.placeholder': 'Tampal huraian jawatan di sini...',
    'home.check': 'Semak Kesesuaian Kerja',
    'home.check.submitting': 'Menganalisis...',

    // Privacy notice
    'privacy.title': 'Privasi Anda',
    'privacy.processing': 'Maklumat dalam resume dan iklan kerja anda akan dihantar kepada Google Gemini untuk dianalisis menggunakan AI.',

    // Resume view
    'resume.title': 'Resume Saya',
    'resume.empty.title': 'Tiada Resume Disimpan',
    'resume.empty.description': 'Muat naik resume anda di halaman Utama untuk menyimpannya bagi beberapa penilaian kerja.',
    'resume.replace': 'Ganti Resume',
    'resume.delete': 'Padam Resume',
    'resume.preview': 'Lihat Kandungan Resume',
    'resume.viewText': 'Lihat Kandungan Resume',
    'resume.filename': 'Nama fail:',
    'resume.type': 'Jenis:',
    'resume.uploaded': 'Dimuat naik:',
    'resume.characters': 'Aksara:',
    'resume.remove': 'Buang',

    // Job image
    'job.image.remove': 'Buang',

    // Status messages
    'status.processing': 'Memproses...',
    'status.success': 'Berjaya!',
    'status.error': 'Ralat',

    // Results view
    'results.title': 'Hasil Penilaian',
    'results.assessAnother': 'Nilai Kerja Lain',
    'results.score': 'Skor Kesesuaian',
    'results.scoreExplanation': 'Skor ini mengukur sejauh mana kelayakan anda memenuhi syarat jawatan. Ia bukan ramalan sama ada anda akan menerima tawaran kerja.',
    'results.jobTitle': 'Jawatan',
    'results.company': 'Syarikat',
    'results.location': 'Lokasi',
    'results.salary': 'Gaji',
    'results.requirements': 'Syarat Jawatan',
    'results.mandatory': 'Syarat Wajib',
    'results.preferred': 'Tambahan',
    'results.meets': 'Memenuhi Syarat',
    'results.partial': 'Memenuhi Sebahagian',
    'results.notMet': 'Tidak Memenuhi Syarat',
    'results.unverified': 'Maklumat Tidak Mencukupi',
    'results.evidence': 'Bukti',
    'results.explanation': 'Penjelasan',
    'results.strengths': 'Kekuatan',
    'results.gaps': 'Kekurangan',
    'results.recommendations': 'Cadangan',
    'results.mandatoryWarnings': 'Syarat Wajib Tidak Dipenuhi',
    'results.unverifiedWarnings': 'Maklumat Tidak Mencukupi untuk Syarat Wajib',
    'results.noScore': 'Tidak dapat mengira skor',
    'results.noScoreExplanation': 'Tiada syarat yang dapat dinilai dikenal pasti.',

    // History view
    'history.title': 'Rekod Penilaian',
    'history.empty.title': 'Tiada Penilaian Tersimpan',
    'history.empty.description': 'Penilaian kerja anda akan dipaparkan di sini.',
    'history.sort': 'Susun mengikut:',
    'history.sort.scoreDesc': 'Skor Tertinggi',
    'history.sort.scoreAsc': 'Skor Terendah',
    'history.sort.dateDesc': 'Terbaharu',
    'history.sort.dateAsc': 'Paling Lama',
    'history.clearAll': 'Padam Semua',
    'history.company': 'Syarikat',
    'history.location': 'Lokasi',
    'history.salary': 'Gaji',
    'history.date': 'Tarikh',
    'history.viewResults': 'Lihat Hasil',
    'history.delete': 'Padam',
    'history.noScore': 'Tiada Skor',
    'history.unknownJob': 'Jawatan Tidak Diketahui',
    'history.hasWarnings': 'Terdapat amaran',
    'history.oldResumeWarning': '⚠️ Penilaian ini dilakukan menggunakan versi resume yang lama.',
    'history.confirmDelete': 'Adakah anda pasti mahu memadam penilaian ini?',
    'history.confirmClearAll': 'Adakah anda pasti mahu memadam semua rekod penilaian? Tindakan ini tidak boleh dibatalkan.',

    // Error messages
    'error.network': 'Ralat rangkaian. Sila semak sambungan anda dan cuba lagi.',
    'error.timeout': 'Permintaan tamat masa. Sila cuba lagi.',
    'error.quota': 'Kuota perkhidmatan melebihi. Sila cuba lagi nanti.',
    'error.server': 'Ralat pelayan. Sila cuba lagi nanti.',
    'error.unknown': 'Ralat tidak dijangka berlaku. Sila cuba lagi.',
    'error.invalidInput': 'Input tidak sah. Sila semak data anda dan cuba lagi.',
    'error.assessmentNotFound': 'Penilaian tidak dijumpai. Ia mungkin telah dipadam.',
    'error.loadAssessmentFailed': 'Gagal memuatkan penilaian. Sila cuba lagi.',
    'error.deleteAssessmentFailed': 'Gagal memadam penilaian. Sila cuba lagi.',
    'error.clearHistoryFailed': 'Gagal memadam rekod. Sila cuba lagi.',

    // Footer
    'footer.text': 'KerjaMatch Lite'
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

  // Update all elements with data-i18n-title attribute
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    el.title = t(key);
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
