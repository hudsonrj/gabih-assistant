import React, { useState, useEffect } from 'react';
import { Upload, File, Trash2, RefreshCw } from 'lucide-react';
import type { VectorStore } from '../../lib/vectorStores';
import type { VectorStoreFile } from '../../types';
import {
  listVectorStores,
  listVectorStoreFiles,
  addFileToVectorStore,
  deleteVectorStoreFile,
  updateVectorStore
} from '../../lib/vectorStores';
import { openai } from '../../lib/openai';

interface VectorStoreManagerProps {
  assistantId: string;
  vectorStoreId?: string;
}

export function VectorStoreManager({ assistantId, vectorStoreId }: VectorStoreManagerProps) {
  const [files, setFiles] = useState<VectorStoreFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (vectorStoreId) {
      console.log('Vector Store ID:', vectorStoreId);
      loadFiles();
    }
  }, [vectorStoreId]);

  const loadFiles = async () => {
    if (!vectorStoreId) {
      console.log('Vector Store ID não fornecido');
      return;
    }
    
    try {
      setIsLoading(true);
      setUploadError(null);
      const vectorFiles = await listVectorStoreFiles(vectorStoreId);
      setFiles(vectorFiles);
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error);
      setUploadError('Falha ao carregar arquivos. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || !vectorStoreId) {
      console.log('Arquivo ou Vector Store ID não fornecido');
      return;
    }

    try {
      setIsLoading(true);
      setUploadError(null);

      for (const file of Array.from(fileList)) {
        if (file.size > 20 * 1024 * 1024) {
          throw new Error('Arquivo muito grande. Limite de 20MB.');
        }

        console.log('Fazendo upload do arquivo:', file.name);
        const uploadedFile = await addFileToVectorStore(vectorStoreId, file);
        setFiles(prev => [...prev, uploadedFile]);
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      setUploadError(error instanceof Error ? error.message : 'Falha ao fazer upload do arquivo');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!vectorStoreId) return;

    try {
      setIsLoading(true);
      // Deletar arquivo do vector store
      await openai.beta.vectorStores.files.del(vectorStoreId, fileId);
      // Deletar arquivo da OpenAI
      await openai.files.del(fileId);
      
      setFiles(prev => prev.filter(f => f.id !== fileId));
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      setUploadError('Falha ao deletar arquivo');
    } finally {
      setIsLoading(false);
    }
  };

  if (!vectorStoreId) {
    return (
      <div className="p-4 text-center text-gray-500 dark:text-gray-400">
        Vector Store não configurado para este assistente
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Vector Store ID: {vectorStoreId}
          </p>
        </div>
        <label className="cursor-pointer flex items-center gap-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            accept=".pdf,.txt,.doc,.docx"
          />
          <Upload className="w-4 h-4" />
          Adicionar Arquivos
        </label>

        <button
          onClick={loadFiles}
          disabled={isLoading}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          title="Atualizar lista"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {uploadError && (
        <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg dark:text-red-400 dark:bg-red-900/50">
          {uploadError}
        </div>
      )}

      <div className="space-y-2">
        {files.map(file => (
          <div
            key={file.id}
            className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
          >
            <div className="flex items-center gap-3">
              <File className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {file.filename}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {(file.bytes / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDeleteFile(file.id)}
              className="p-2 text-gray-400 hover:text-red-500"
              title="Remover arquivo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {files.length === 0 && !isLoading && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Nenhum arquivo adicionado
          </div>
        )}
      </div>
    </div>
  );
} 