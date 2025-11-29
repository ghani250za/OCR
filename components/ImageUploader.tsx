import React, { useRef, useState } from 'react';
import { ImageFile } from '../types';

interface ImageUploaderProps {
  onImagesChange: (images: ImageFile[]) => void;
  selectedImages: ImageFile[];
  disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImagesChange, selectedImages, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
    // إعادة تعيين القيمة للسماح باختيار نفس الملفات مرة أخرى إذا لزم الأمر
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFiles = (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (validFiles.length === 0) {
      if (files.length > 0) alert('يرجى تحميل ملفات صور فقط');
      return;
    }

    const newImages: ImageFile[] = [];
    let processedCount = 0;

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        newImages.push({
          file,
          preview: result,
          base64: result,
          mimeType: file.type
        });
        processedCount++;
        
        // عندما تنتهي معالجة جميع الصور، قم بتحديث الحالة
        if (processedCount === validFiles.length) {
          onImagesChange([...selectedImages, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    if (disabled) return;
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  return (
    <div className="w-full space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        multiple
        className="hidden"
      />
      
      {/* Dropzone Area */}
      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300
          ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="p-3 bg-primary-100 text-primary-600 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-lg font-medium text-slate-700">
              {selectedImages.length > 0 ? "اضغط لإضافة المزيد من الصور" : "اضغط لرفع الصور أو اسحبها هنا"}
            </p>
            <p className="text-sm text-slate-500">JPG, PNG, WEBP (يمكنك اختيار أكثر من صورة)</p>
          </div>
        </div>
      </div>

      {/* Grid of Selected Images */}
      {selectedImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-fadeIn">
          {selectedImages.map((img, index) => (
            <div key={index} className="relative group rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white aspect-square">
              <img 
                src={img.preview} 
                alt={`Selected ${index + 1}`} 
                className="w-full h-full object-cover" 
              />
              {!disabled && (
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button
                    onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                    className="absolute top-2 left-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition-transform hover:scale-110"
                    title="حذف الصورة"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs font-bold px-2 py-1 rounded">
                {index + 1}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;