import React, { useState } from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  X, 
  Maximize2, 
  Download, 
  ZoomIn, 
  ZoomOut,
  RotateCw,
  Eye
} from 'lucide-react';
import { FileAttachment } from '../types';

interface AttachmentViewerProps {
  attachments: FileAttachment[];
  onRemove?: (id: string) => void;
  readOnly?: boolean;
}

export const AttachmentViewer: React.FC<AttachmentViewerProps> = ({
  attachments,
  onRemove,
  readOnly = false
}) => {
  const [selectedAttachment, setSelectedAttachment] = useState<FileAttachment | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);

  if (!attachments || attachments.length === 0) return null;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const openModal = (att: FileAttachment) => {
    setSelectedAttachment(att);
    setZoom(1);
    setRotation(0);
  };

  const closeModal = () => {
    setSelectedAttachment(null);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2 pt-1 pb-1">
        {attachments.map((att) => {
          const isPdf = att.type === 'pdf' || att.mimeType === 'application/pdf';
          return (
            <div
              key={att.id}
              className="group relative flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 transition-all text-xs shadow-sm max-w-xs"
            >
              {/* Thumbnail or Icon */}
              <div 
                onClick={() => openModal(att)}
                className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer border border-slate-700/50"
              >
                {isPdf ? (
                  <FileText className="w-4 h-4 text-rose-400" />
                ) : (
                  <img
                    src={att.dataUrl}
                    alt={att.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Title & Size */}
              <div 
                onClick={() => openModal(att)}
                className="flex flex-col min-w-0 cursor-pointer text-left"
              >
                <span className="font-medium text-slate-200 truncate max-w-[140px]">
                  {att.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {isPdf ? 'PDF' : 'IMAGE'} • {formatFileSize(att.size)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 ml-auto">
                <button
                  type="button"
                  onClick={() => openModal(att)}
                  className="p-1 rounded text-slate-400 hover:text-emerald-400 transition-colors"
                  title="Preview"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                {!readOnly && onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(att.id)}
                    className="p-1 rounded text-slate-400 hover:text-rose-400 transition-colors"
                    title="Remove attachment"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expanded Modal Viewer */}
      {selectedAttachment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/90">
              <div className="flex items-center gap-2 min-w-0">
                {selectedAttachment.type === 'pdf' ? (
                  <FileText className="w-5 h-5 text-rose-400 shrink-0" />
                ) : (
                  <ImageIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-100 truncate">
                    {selectedAttachment.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {formatFileSize(selectedAttachment.size)} • {selectedAttachment.mimeType}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedAttachment.type === 'image' && (
                  <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 border border-slate-700">
                    <button
                      onClick={() => setZoom(prev => Math.min(prev + 0.25, 3))}
                      className="p-1 text-slate-300 hover:text-white rounded"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setZoom(prev => Math.max(prev - 0.25, 0.5))}
                      className="p-1 text-slate-300 hover:text-white rounded"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setRotation(prev => (prev + 90) % 360)}
                      className="p-1 text-slate-300 hover:text-white rounded"
                      title="Rotate"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <a
                  href={selectedAttachment.dataUrl}
                  download={selectedAttachment.name}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </a>

                <button
                  onClick={closeModal}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-200 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/60 min-h-[300px]">
              {selectedAttachment.type === 'pdf' ? (
                <iframe
                  src={selectedAttachment.dataUrl}
                  title={selectedAttachment.name}
                  className="w-full h-[65vh] rounded-xl border border-slate-800 bg-white"
                />
              ) : (
                <div className="flex items-center justify-center overflow-auto max-h-[70vh] p-2">
                  <img
                    src={selectedAttachment.dataUrl}
                    alt={selectedAttachment.name}
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: 'transform 0.2s ease-out'
                    }}
                    className="max-h-[65vh] max-w-full object-contain rounded-lg shadow-lg"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
