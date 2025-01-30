import React, { useState } from 'react';
import { X, Plus, RefreshCw } from 'lucide-react';
import type { Assistant } from '../../types';
import { VectorStoreManager } from '../VectorStore/VectorStoreManager';
import { createVectorStore, cleanupAllVectorStores } from '../../lib/vectorStores';
import { getStorage } from '../../lib/storage';

interface EditAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  assistant: Assistant | null;
}

export function EditAssistantModal({
  isOpen,
  onClose,
  assistant
}: EditAssistantModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [isCreatingVector, setIsCreatingVector] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const storage = getStorage();

  const handleCreateVectorStore = async () => {
    if (!assistant) return;
    
    try {
      setIsCreatingVector(true);
      setError(null);
      
      const vectorStore = await createVectorStore(assistant.id, assistant.name);
      
      const updatedAssistant = {
        ...assistant,
        vectorStoreId: vectorStore.id
      };
      
      await storage.updateAssistant(updatedAssistant);
      
      // Forçar atualização da página
      window.location.reload();
      
    } catch (error) {
      console.error('Erro ao criar Vector Store:', error);
      setError('Falha ao criar Vector Store. Por favor, tente novamente.');
    } finally {
      setIsCreatingVector(false);
    }
  };

  const handleResetVectorStores = async () => {
    try {
      setIsLoading(true);
      await cleanupAllVectorStores();
      // A função cleanupAllVectorStores já faz o reload
    } catch (error) {
      console.error('Erro ao resetar vector stores:', error);
      setError('Falha ao resetar vector stores');
    } finally {
      setIsLoading(false);
    }
  };

  const renderVectorStoreSection = () => {
    if (!assistant?.vectorStoreId) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Vector Storage
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Crie um Vector Storage para permitir que este assistente processe e consulte documentos
              </p>
            </div>
          </div>

          <div 
            onClick={handleCreateVectorStore}
            className={`p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg 
              ${isCreatingVector ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer'} 
              transition-colors`}
          >
            <div className="text-center">
              <Plus className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Criar Vector Storage
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isCreatingVector 
                  ? 'Criando vector_' + assistant.name.toLowerCase().replace(/\s+/g, '_')
                  : 'Clique para criar um novo Vector Storage para este assistente'
                }
              </p>
              {isCreatingVector && (
                <div className="mt-4 flex items-center justify-center gap-2 text-blue-600">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Criando Vector Storage...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Vector Storage
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Gerencie os arquivos do Vector Storage deste assistente
            </p>
          </div>
          <button
            onClick={handleResetVectorStores}
            className="text-sm text-red-600 hover:text-red-700"
          >
            Resetar Vector Stores
          </button>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                ID do Vector Storage
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {assistant.vectorStoreId}
              </p>
            </div>
          </div>

          <VectorStoreManager
            assistantId={assistant.id}
            vectorStoreId={assistant.vectorStoreId}
          />
        </div>
      </div>
    );
  };

  if (!isOpen || !assistant) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Vector Storage: {assistant.name}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg text-sm">
                {error}
              </div>
            )}
            {renderVectorStoreSection()}
          </div>
        </div>
      </div>
    </div>
  );
}