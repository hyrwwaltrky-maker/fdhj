
import React, { useState, useCallback, useRef } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  currentImage: string | null;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, currentImage, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  }, [onImageUpload]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center">
        <LoadingSpinner />
        <p className="mt-4 text-slate-400">Analyzing your problem...</p>
      </div>
    );
  }

  if (currentImage) {
    return (
      <div className="w-full h-full p-4 flex items-center justify-center">
        <img
          src={`data:image/png;base64,${currentImage}`}
          alt="Math problem"
          className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
        />
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full flex items-center justify-center"
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      <form className="w-full h-full p-4 text-center" onSubmit={(e) => e.preventDefault()}>
        <input ref={inputRef} type="file" className="hidden" accept="image/*" onChange={handleChange} />
        <label
          htmlFor="dropzone-file"
          className={`relative flex flex-col items-center justify-center w-full h-full border-2 border-dashed rounded-lg cursor-pointer transition-colors ${dragActive ? "border-indigo-500 bg-slate-800" : "border-slate-600 hover:border-slate-500 hover:bg-slate-800"}`}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadIcon />
            <p className="mb-2 text-sm text-slate-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-slate-500">PNG, JPG, or WEBP</p>
          </div>
        </label>
      </form>
    </div>
  );
};
