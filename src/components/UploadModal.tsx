import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { X, FileText, Upload } from 'lucide-react';
import { useLanguage } from '../services/i18n';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
}

export function UploadModal({ isOpen, onClose, onUpload }: UploadModalProps) {
  const { t } = useLanguage();
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
    },
    multiple: false,
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-lg bg-surface-container-high rounded-[2rem] p-6 md:p-8 z-[70] border border-outline-variant/20 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-semibold text-white">{t('uploadIntelligence')}</h2>
              <button onClick={onClose} className="text-on-surface-variant hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <div 
              {...getRootProps()} 
              className={`
                relative border-2 border-dashed rounded-[1.5rem] p-12 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer
                ${isDragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-outline-variant/30 hover:border-primary/50'}
              `}
            >
              <input {...getInputProps()} />
              <div className="w-16 h-16 rounded-full bg-surface-bright flex items-center justify-center text-primary mb-6">
                <Upload size={32} />
              </div>
              <p className="text-center text-on-surface-variant font-medium">
                {isDragActive ? t('dropHere') : t('dragDrop')}
              </p>
              <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/40 mt-2">
                PDF, TXT, or Markdown
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-xl border border-outline-variant/10">
                <FileText className="text-secondary" size={20} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-on-surface">{t('selectFromDevice')}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">{t('localStorage')}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
