
// This service now uses Tesseract.js for local OCR instead of Gemini AI
// We are keeping the filename to avoid breaking imports in App.tsx

declare const Tesseract: any;

/**
 * Extracts text from a base64 encoded image using Tesseract.js (Local OCR).
 * @param base64Data The image data
 * @param mimeType The mime type (unused in Tesseract direct call but kept for interface consistency)
 * @param onProgress Optional callback to report status updates
 */
export const extractTextFromImage = async (
  base64Data: string, 
  mimeType: string,
  onProgress?: (status: string) => void
): Promise<string> => {
  try {
    // Tesseract.js recognize function
    // We use 'ara+fra' to support Arabic and French
    const result = await Tesseract.recognize(
      base64Data,
      'ara+fra',
      {
        logger: (m: any) => {
          if (onProgress) {
            let statusText = m.status;
            
            // Translate technical statuses to user-friendly Arabic
            if (m.status === 'loading tesseract core') {
              statusText = 'جاري تحميل المحرك الأساسي...';
            } else if (m.status.includes('loading language traineddata')) {
              statusText = 'جاري تحميل ملفات اللغة (عربي، فرنسي)...';
            } else if (m.status.includes('initializing api')) {
              statusText = 'جاري تهيئة النظام...';
            } else if (m.status === 'recognizing text') {
              const percentage = Math.round(m.progress * 100);
              statusText = `جاري استخراج النص... ${percentage}%`;
            }
            
            onProgress(statusText);
          }
        }
      }
    );

    const text = result.data.text;

    if (!text || text.trim().length === 0) {
      return "لم يتم العثور على نص واضح في الصورة.";
    }

    return text;
  } catch (error) {
    console.error("Tesseract OCR Error:", error);
    throw new Error("فشل في استخراج النص. يرجى التأكد من وضوح الصورة واتصالك بالإنترنت لتحميل ملفات اللغة.");
  }
};
