import React, { useState, useRef, useEffect } from 'react';
import { X, Wand2, AlertCircle } from 'lucide-react';
import { SPECIALTIES, type AssistantSpecialty } from '../../types';
import { generateAssistantPrompt } from '../../lib/groq';
import { openai } from '../../lib/openai';

interface CreateAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    specialty: AssistantSpecialty;
    systemPrompt: string;
    model: string;
  }) => Promise<void>;
}

interface Model {
  id: string;
  created: number;
  object: string;
  owned_by: string;
}

export function CreateAssistantModal({
  isOpen,
  onClose,
  onCreate
}: CreateAssistantModalProps) {
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState<AssistantSpecialty>('juridico');
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [showCustomSpecialty, setShowCustomSpecialty] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState("gpt-4-turbo-preview");
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  const validateName = (value: string) => {
    if (!value) {
      setNameError('Nome é obrigatório');
      return false;
    }
    
    // Remove special characters and spaces for validation
    const sanitized = value.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    
    if (sanitized.length < 3) {
      setNameError('Nome deve ter pelo menos 3 caracteres');
      return false;
    }

    if (sanitized.length > 64) {
      setNameError('Nome deve ter no máximo 64 caracteres');
      return false;
    }

    setNameError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !systemPrompt) return;
    if (!validateName(name)) return;

    const finalSpecialty = showCustomSpecialty ? customSpecialty : specialty;
    if (!finalSpecialty) return;

    setIsCreating(true);
    setError(null);

    try {
      await onCreate({
        name,
        specialty: finalSpecialty,
        systemPrompt,
        model: selectedModel
      });
      
      resetForm();
      onClose();
    } catch (error) {
      console.error('Error creating assistant:', error);
      setError('Falha ao criar assistente. Por favor, tente novamente.');
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setName('');
    setSpecialty('juridico');
    setCustomSpecialty('');
    setShowCustomSpecialty(false);
    setSystemPrompt('');
    setNameError(null);
    setError(null);
  };

  const handleGeneratePrompt = async () => {
    const finalSpecialty = showCustomSpecialty ? customSpecialty : specialty;
    if (!finalSpecialty) return;
    
    setIsGeneratingPrompt(true);
    setError(null);

    try {
      const generatedPrompt = await generateAssistantPrompt(finalSpecialty);
      setSystemPrompt(generatedPrompt);
    } catch (error) {
      console.error('Error generating prompt:', error);
      setError('Falha ao gerar prompt. Por favor, tente novamente.');
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadModels();
    }
  }, [isOpen]);

  const loadModels = async () => {
    try {
      setIsLoadingModels(true);
      const response = await openai.models.list();
      const gptModels = response.data.filter(model => 
        model.id.startsWith('gpt-') && !model.id.includes('instruct')
      );
      setModels(gptModels);
    } catch (error) {
      console.error('Erro ao carregar modelos:', error);
      setError('Falha ao carregar modelos. Por favor, tente novamente.');
    } finally {
      setIsLoadingModels(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Criar Novo Assistente</h2>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/50 rounded-lg flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="p-4 bg-blue-50 dark:bg-blue-900/50 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium mb-1">Importante:</p>
                <p>O assistente só começará a interagir após a inclusão de documentos. Você poderá fazer isso na tela de configuração do assistente após sua criação.</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome do Assistente
            </label>
            <div className="space-y-2">
              <div className="flex items-center">
                <span className="text-gray-500 dark:text-gray-400 mr-2">gabih-</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    validateName(e.target.value);
                  }}
                  className={`flex-1 rounded-lg border ${
                    nameError ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                  } px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Nome do assistente"
                  required
                  disabled={isCreating}
                />
              </div>
              {nameError && (
                <p className="text-sm text-red-600 dark:text-red-400">{nameError}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Especialidade
            </label>
            {!showCustomSpecialty ? (
              <div className="flex gap-2">
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value as AssistantSpecialty)}
                  className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={isCreating}
                >
                  {SPECIALTIES.map((specialty) => (
                    <option key={specialty.value} value={specialty.value}>
                      {specialty.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowCustomSpecialty(true)}
                  className="px-3 py-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 border border-blue-600 dark:border-blue-400 rounded-lg flex items-center gap-1"
                  disabled={isCreating}
                >
                  Nova
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSpecialty}
                  onChange={(e) => setCustomSpecialty(e.target.value)}
                  className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Digite a nova especialidade"
                  required
                  disabled={isCreating}
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomSpecialty(false);
                    setCustomSpecialty('');
                  }}
                  className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg"
                  disabled={isCreating}
                >
                  Voltar
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Modelo
              </label>
            </div>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md dark:bg-gray-700 dark:border-gray-600"
              disabled={isLoadingModels}
            >
              {isLoadingModels ? (
                <option>Carregando modelos...</option>
              ) : (
                models.map(model => (
                  <option key={model.id} value={model.id}>
                    {model.id}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Prompt do Sistema
              </label>
              <button
                type="button"
                onClick={handleGeneratePrompt}
                disabled={isGeneratingPrompt || isCreating}
                className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-50"
              >
                <Wand2 className="w-4 h-4" />
                {isGeneratingPrompt ? 'Gerando...' : 'Gerar Prompt'}
              </button>
            </div>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full h-40 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Descreva o comportamento e conhecimentos específicos deste assistente..."
              required
              disabled={isCreating}
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                resetForm();
              }}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
              disabled={isCreating}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isCreating}
            >
              {isCreating ? 'Criando...' : 'Criar Assistente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}