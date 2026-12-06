/**
 * Resume Parser Module
 * Handles PDF and DOCX file parsing in the browser
 */

// Constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MiB
const MAX_TEXT_LENGTH = 30000; // 30,000 characters
const SUPPORTED_TYPES = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
};

/**
 * Parse a resume file (PDF or DOCX)
 * @param {File} file - The file to parse
 * @returns {Promise<Object>} Parsed result with text and metadata
 */
export async function parseResume(file) {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large. Maximum size is ${Math.round(MAX_FILE_SIZE / 1024 / 1024)} MiB.`);
  }

  // Validate file type
  const fileType = SUPPORTED_TYPES[file.type];
  if (!fileType) {
    throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
  }

  // Parse based on file type
  let text;
  if (fileType === 'pdf') {
    text = await parsePDF(file);
  } else if (fileType === 'docx') {
    text = await parseDOCX(file);
  }

  // Validate extracted text
  if (!text || text.trim().length === 0) {
    throw new Error('No text could be extracted from this file. The file may be empty, corrupted, or contain only images.');
  }

  // Check for scanned PDF (very short text relative to file size)
  if (fileType === 'pdf' && text.trim().length < 50 && file.size > 50000) {
    throw new Error('This PDF appears to be a scanned image. Scanned PDFs are not currently supported. Please upload a text-based PDF or DOCX file.');
  }

  // Check text length
  if (text.length > MAX_TEXT_LENGTH) {
    throw new Error(`Extracted text is too long (${text.length} characters). Maximum is ${MAX_TEXT_LENGTH} characters.`);
  }

  return {
    text: text.trim(),
    filename: file.name,
    fileType: fileType,
    fileSize: file.size,
    extractedAt: new Date().toISOString()
  };
}

/**
 * Parse PDF file using PDF.js
 * @param {File} file - PDF file
 * @returns {Promise<string>} Extracted text
 */
async function parsePDF(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async function() {
      try {
        const typedArray = new Uint8Array(this.result);
        
        // Load PDF with security hardening (disable isEvalSupported to mitigate CVE-2024-4367)
        const loadingTask = pdfjsLib.getDocument({ 
          data: typedArray,
          isEvalSupported: false
        });
        const pdf = await loadingTask.promise;
        
        // Extract text from all pages
        let fullText = '';
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Extract text items with position information
          const items = textContent.items;
          let lastY = null;
          let pageText = '';
          
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const text = item.str;
            const transform = item.transform;
            const y = transform[5]; // Y position
            
            // Add line break if Y position changes significantly
            if (lastY !== null && Math.abs(y - lastY) > 5) {
              pageText += '\n';
            } else if (lastY !== null && pageText.length > 0 && !pageText.endsWith('\n')) {
              pageText += ' ';
            }
            
            pageText += text;
            lastY = y;
          }
          
          // Add page separator
          if (pageNum > 1) {
            fullText += '\n\n--- Page ' + pageNum + ' ---\n\n';
          }
          fullText += pageText;
        }
        
        resolve(fullText);
      } catch (error) {
        if (error.name === 'PasswordException') {
          reject(new Error('This PDF is password-protected. Please upload an unlocked PDF.'));
        } else if (error.message && error.message.includes('Invalid PDF')) {
          reject(new Error('This file appears to be corrupted or not a valid PDF.'));
        } else {
          reject(new Error('Failed to parse PDF: ' + (error.message || 'Unknown error')));
        }
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file.'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parse DOCX file using Mammoth.js
 * @param {File} file - DOCX file
 * @returns {Promise<string>} Extracted text
 */
async function parseDOCX(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async function() {
      try {
        const arrayBuffer = this.result;
        
        // Extract text using Mammoth
        const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
        const text = result.value;
        
        // Check for warnings
        if (result.messages && result.messages.length > 0) {
          console.warn('Mammoth warnings:', result.messages);
        }
        
        resolve(text);
      } catch (error) {
        if (error.message && error.message.includes('corrupt')) {
          reject(new Error('This file appears to be corrupted.'));
        } else {
          reject(new Error('Failed to parse DOCX: ' + (error.message || 'Unknown error')));
        }
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file.'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Check if PDF.js and Mammoth.js are loaded
 * @returns {boolean} True if both libraries are available
 */
export function areLibrariesLoaded() {
  return typeof pdfjsLib !== 'undefined' && typeof mammoth !== 'undefined';
}

/**
 * Configure PDF.js worker
 */
export function configurePDFWorker() {
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'libs/pdf.worker.min.js';
  }
}
