import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import ExtractedText from './components/ExtractedText';
import { Spinner } from './components/Spinner';
import { ImageFile } from './types';
import { extractTextFromImage } from './services/geminiService';

const App: React.FC = () => {
  // Change state from single selectedImage to array of selectedImages
  const [selectedImages, setSelectedImages] = useState<ImageFile[]>([]);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("جاري التحليل...");
  const [error, setError] = useState<string | null>(null);

  const handleImagesChange = (images: ImageFile[]) => {
    setSelectedImages(images);
    // Clear results if all images are removed
    if (images.length === 0) {
      setExtractedText("");
      setError(null);
    }
  };

  const handleExtract = async () => {
    if (selectedImages.length === 0) return;

    setIsLoading(true);
    setError(null);
    setExtractedText("");
    
    let combinedText = "";

    try {
      // Process images sequentially
      for (let i = 0; i < selectedImages.length; i++) {
        const image = selectedImages[i];
        
        // Update status for current image
        setStatusMessage(`جاري معالجة الصورة ${i + 1} من ${selectedImages.length}...`);

        const text = await extractTextFromImage(
          image.base64, 
          image.mimeType,
          (status) => {
            // Update detailed status including image number
            setStatusMessage(`صورة ${i + 1}/${selectedImages.length}: ${status}`);
          }
        );

        // Append text with separator if multiple images
        if (selectedImages.length > 1) {
          combinedText += `=== الصورة ${i + 1} ===\n${text}\n\n`;
        } else {
          combinedText += text;
        }

        // Live update of the text area so user sees progress
        setExtractedText(combinedText);
      }
      
      setStatusMessage("تمت المعالجة بنجاح!");

    } catch (err: any) {
      setError(err.message || "حدث خطأ غير متوقع أثناء المعالجة.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImages([]);
    setExtractedText("");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-right" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">قارئ النصوص (OCR)</h1>
              <p className="text-xs text-slate-500 font-medium">عربي، فرنسي</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                 <h2 className="text-lg font-bold text-slate-800">1. رفع الصور</h2>
                 {selectedImages.length > 0 && (
                   <span className="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded-full">
                     {selectedImages.length} صور محددة
                   </span>
                 )}
              </div>
              
              <ImageUploader 
                onImagesChange={handleImagesChange} 
                selectedImages={selectedImages}
                disabled={isLoading}
              />
              
              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleExtract}
                  disabled={selectedImages.length === 0 || isLoading}
                  className={`
                    flex-1 py-3 px-6 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2
                    ${selectedImages.length === 0 || isLoading 
                      ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                      : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'}
                  `}
                >
                  {isLoading ? (
                    <>
                      <Spinner />
                      <span className="text-sm">{statusMessage}</span>
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                      </svg>
                      <span>استخراج النص</span>
                    </>
                  )}
                </button>
                
                {selectedImages.length > 0 && !isLoading && (
                  <button
                    onClick={handleReset}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-colors"
                    title="حذف الكل"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-sm text-blue-800 leading-relaxed">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
                نصائح لأفضل نتيجة:
              </h3>
              <ul className="list-disc list-inside space-y-1 opacity-80">
                <li>يدعم التطبيق اللغات: <strong>العربية والفرنسية</strong>.</li>
                <li>تأكد من أن الصور واضحة والنص مقروء.</li>
                <li>يمكنك رفع عدة صور وسيقوم التطبيق بدمج النصوص.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="h-full min-h-[500px]">
             {error ? (
               <div className="h-full flex items-center justify-center bg-red-50 rounded-2xl border border-red-100 p-8 text-center text-red-600">
                 <div className="space-y-3">
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mx-auto">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                   </svg>
                   <p className="font-medium">{error}</p>
                 </div>
               </div>
             ) : extractedText ? (
                <ExtractedText text={extractedText} />
             ) : (
               <div className="h-full bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-8">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-4 opacity-50">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                 </svg>
                 <p className="text-lg">النص المستخرج سيظهر هنا</p>
               </div>
             )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;