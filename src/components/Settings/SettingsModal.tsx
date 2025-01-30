import React from 'react';
import { X, Sliders } from 'lucide-react';
import type { Settings } from '../../types';
import { AVAILABLE_MODELS } from '../../lib/openai';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Configurações</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              API
            </label>
            <div className="flex items-center space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  value="groq"
                  checked={!settings.useOpenAI}
                  onChange={(e) => onSettingsChange({ ...settings, useOpenAI: false })}
                  className="form-radio"
                />
                <span className="ml-2">Groq</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  value="openai"
                  checked={settings.useOpenAI}
                  onChange={(e) => onSettingsChange({ ...settings, useOpenAI: true })}
                  className="form-radio"
                />
                <span className="ml-2">OpenAI</span>
              </label>
            </div>
          </div>

          {settings.useOpenAI ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Modelo OpenAI
              </label>
              <select
                value={settings.openAIModel}
                onChange={(e) => onSettingsChange({ ...settings, openAIModel: e.target.value })}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {AVAILABLE_MODELS.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Modelo
              </label>
              <select
                value={settings.model}
                onChange={(e) =>
                  onSettingsChange({ ...settings, model: e.target.value })
                }
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="llama-3.3-70b-versatile">Llama 3.3 70B</option>
                <option value="mixtral-8x7b-32768">Mixtral 8x7B 32K</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Temperatura: {settings.temperature}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  temperature: parseFloat(e.target.value),
                })
              }
              className="w-full accent-blue-600 dark:accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Tokens Máximos: {settings.maxTokens}
            </label>
            <input
              type="range"
              min="256"
              max="4096"
              step="256"
              value={settings.maxTokens}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  maxTokens: parseInt(e.target.value),
                })
              }
              className="w-full accent-blue-600 dark:accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Janela de Contexto: {settings.contextWindow} blocos
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={settings.contextWindow}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  contextWindow: parseInt(e.target.value),
                })
              }
              className="w-full accent-blue-600 dark:accent-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}