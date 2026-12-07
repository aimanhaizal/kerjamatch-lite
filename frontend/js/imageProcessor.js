/**
 * Image Processing Module
 * Handles job advertisement image processing and validation
 */

const MAX_IMAGE_SIZE = 3 * 1024 * 1024; // 3 MiB decoded size
const MAX_DIMENSION = 2048; // Max width/height for resizing
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Process an image file for job advertisement
 * @param {File} file - Image file
 * @returns {Promise<Object>} Processed image data
 */
export async function processJobImage(file) {
  // Validate file type
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Unsupported image format. Please upload JPEG, PNG, or WebP images.');
  }

  // Validate file size
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Image too large. Maximum size is ${Math.round(MAX_IMAGE_SIZE / 1024 / 1024)} MiB.`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const imageData = e.target.result;
        
        // Create image element to get dimensions
        const img = new Image();
        img.onload = async () => {
          try {
            // Check if resizing is needed
            let processedData;
            let processedType = file.type;
            
            if (img.width > MAX_DIMENSION || img.height > MAX_DIMENSION) {
              // Resize image
              const resizedBlob = await resizeImage(img, MAX_DIMENSION);
              processedData = await blobToBase64(resizedBlob);
              processedType = resizedBlob.type;
            } else {
              // No resizing needed - strip data URL prefix to get pure base64
              processedData = imageData.split(',')[1];
            }

            // Validate decoded size
            const decodedSize = Math.ceil((processedData.length * 3) / 4);
            if (decodedSize > MAX_IMAGE_SIZE) {
              throw new Error(`Image too large after processing. Please use a smaller image.`);
            }

            resolve({
              data: processedData,
              mimeType: processedType,
              filename: file.name,
              originalSize: file.size,
              processedSize: decodedSize,
              width: img.width,
              height: img.height,
              timestamp: new Date().toISOString()
            });
          } catch (error) {
            reject(error);
          }
        };

        img.onerror = () => {
          reject(new Error('Failed to load image. The file may be corrupted.'));
        };

        img.src = imageData;
      } catch (error) {
        reject(new Error('Failed to process image: ' + error.message));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read image file.'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Resize an image to fit within max dimension
 * @param {HTMLImageElement} img - Image element
 * @param {number} maxDim - Maximum dimension (width or height)
 * @returns {Promise<Blob>} Resized image as blob
 */
function resizeImage(img, maxDim) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Calculate new dimensions
    let newWidth = img.width;
    let newHeight = img.height;

    if (newWidth > newHeight) {
      if (newWidth > maxDim) {
        newHeight = Math.round((newHeight * maxDim) / newWidth);
        newWidth = maxDim;
      }
    } else {
      if (newHeight > maxDim) {
        newWidth = Math.round((newWidth * maxDim) / newHeight);
        newHeight = maxDim;
      }
    }

    canvas.width = newWidth;
    canvas.height = newHeight;

    // Draw resized image
    ctx.drawImage(img, 0, 0, newWidth, newHeight);

    // Convert to blob (use JPEG for better compression if original was JPEG)
    const outputType = img.src.includes('image/jpeg') ? 'image/jpeg' : 'image/png';
    const quality = outputType === 'image/jpeg' ? 0.85 : undefined;

    canvas.toBlob((blob) => {
      resolve(blob);
    }, outputType, quality);
  });
}

/**
 * Convert blob to base64 string
 * @param {Blob} blob - Image blob
 * @returns {Promise<string>} Base64 encoded string
 */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Failed to convert image to base64.'));
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Create preview URL for image
 * @param {File} file - Image file
 * @returns {Promise<string>} Object URL for preview
 */
export function createImagePreview(file) {
  return URL.createObjectURL(file);
}

/**
 * Revoke object URL to free memory
 * @param {string} url - Object URL to revoke
 */
export function revokeImagePreview(url) {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Validate image file
 * @param {File} file - Image file
 * @returns {Object} Validation result
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    return { 
      valid: false, 
      error: 'Unsupported image format. Please upload JPEG, PNG, or WebP images.' 
    };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return { 
      valid: false, 
      error: `Image too large. Maximum size is ${Math.round(MAX_IMAGE_SIZE / 1024 / 1024)} MiB.` 
    };
  }

  return { valid: true };
}
