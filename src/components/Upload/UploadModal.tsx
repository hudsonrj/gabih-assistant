import React, { useState, useCallback } from 'react';
import { X, Upload, File, AlertCircle } from 'lucide-react';
import type { Document } from '../../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => Promise<void>;
  documents: Document[];
  onDeleteDocument: (documentId: string) => Promise<void>;
}

export function UploadModal({ 
  isOpen, 
  onClose, 
  onUpload, 
  documents,
  onDeleteDocument 
}: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setUploadError(null);
    
    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(
      file => file.type === 'application/pdf' || file.type === 'text/plain'
    );

    if (validFiles.length === 0) {
      setUploadError('Por favor, envie apenas arquivos PDF ou TXT');
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(validFiles);
    } catch (error) {
      setUploadError('Falha ao enviar arquivos. Por favor, tente novamente.');
    } finally {
      setIsUploading(false);
    }
  }, [onUpload]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadError(null);
      setIsUploading(true);
      try {
        await onUpload(Array.from(e.target.files));
        e.target.value = ''; // Reset input
      } catch (error) {
        setUploadError('Falha ao enviar arquivos. Por favor, tente novamente.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Upload de Documentos
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
          >
            <Upload className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500" />
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
              {isUploading ? (
                'Enviando arquivos...'
              ) : (
                <>
                  Arraste e solte seus documentos aqui, ou{' '}
                  <label className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer">
                    procure
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept=".pdf,.txt"
                      onChange={handleFileSelect}
                      disabled={isUploading}
                    />
                  </label>
                </>
              )}
            </p>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              PDF, TXT até 10MB
            </p>
          </div>

          {uploadError && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/50 rounded-lg flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertCircle className="w-5 h-5" />
              <p className="text-sm">{uploadError}</p>
            </div>
          )}

          {documents.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                Documentos Enviados
              </h3>
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <File className="w-5 h-5 text-gray-400 dark:text-gray-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {doc.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {(doc.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      className="p-1 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400"
                      disabled={isUploading}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}