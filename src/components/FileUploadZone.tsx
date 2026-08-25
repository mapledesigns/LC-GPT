import React, { useRef, useState } from 'react';
import { 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  Camera, 
  AlertCircle,
  Plus
} from 'lucide-react';
import { FileAttachment } from '../types';

interface FileUploadZoneProps {
  onFilesSelected: (files: FileAttachment[]) => void;
  maxFiles?: number;
  accept?: string;
  compact?: boolean;
  label?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  onFilesSelected,
  maxFiles = 5,
  accept = 'image/*,application/pdf',
  compact = false,
  label = 'Upload Leaving Cert Question / Handwritten Working (PNG, JPG, PDF)'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const processFiles = async (fileList: FileList | File[]) => {
    setErrorMessage(null);
    const filesArray = Array.from(fileList);
    const newAttachments: FileAttachment[] = [];

    for (const file of filesArray) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMessage(`File "${file.name}" exceeds the 15MB size limit.`);
        continue;
      }

      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      if (!isImage && !isPdf) {
        setErrorMessage(`File "${file.name}" is not a supported format. Please upload an image or PDF.`);
        continue;
      }

      try {
        const dataUrl = await readFileAsDataURL(file);
        newAttachments.push({
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: file.name,
          type: isPdf ? 'pdf' : 'image',
          mimeType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
          size: file.size,
          dataUrl
        });
      } catch (err) {
        console.error('Error reading file:', err);
        setErrorMessage(`Could not read file "${file.name}".`);
      }
    }

    if (newAttachments.length > 0) {
      onFilesSelected(newAttachments);
    }
  };

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      // Reset input value so same file can be selected again
      e.target.value = '';
    }
  };

  if (compact) {
    return (
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple
          onChange={handleInputChange}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleInputChange}
          className="hidden"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/80 flex items-center gap-1.5 text-xs font-medium"
            title="Attach Image or PDF"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Attach</span>
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/80 flex items-center gap-1.5 text-xs font-medium"
            title="Take photo of handwritten math"
          >
            <Camera className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Snap</span>
          </button>
        </div>

        {errorMessage && (
          <div className="flex items-center gap-1 mt-1.5 text-[11px] text-rose-400">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple
        onChange={handleInputChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative p-5 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
          isDragging
            ? 'border-emerald-500 bg-emerald-950/20'
            : 'border-slate-700/80 hover:border-slate-600 bg-slate-900/50 hover:bg-slate-900/80'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center space-y-2.5">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-800 border border-slate-700">
            <ImageIcon className="w-5 h-5 text-emerald-400" />
            <FileText className="w-5 h-5 text-rose-400" />
            <Camera className="w-5 h-5 text-sky-400" />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-200">{label}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Drag & drop photos of your copybook or SEC exam paper, or click to browse
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-colors flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Browse Files</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                cameraInputRef.current?.click();
              }}
              className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 text-sky-300 border border-sky-500/30 text-xs font-medium transition-colors flex items-center gap-1"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Take Photo</span>
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-1.5 text-xs text-rose-400 p-2 rounded-xl bg-rose-950/30 border border-rose-900/50">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
