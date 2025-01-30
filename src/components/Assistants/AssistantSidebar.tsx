import React from 'react';
import { Plus, Trash2, Settings } from 'lucide-react';
import type { Assistant } from '../../types';

interface AssistantSidebarProps {
  assistants: Assistant[];
  selectedAssistant: Assistant | null;
  onSelectAssistant: (assistant: Assistant) => void;
  onCreateAssistant: () => void;
  onDeleteAssistant: (assistantId: string) => void;
  onEditAssistant: (assistant: Assistant) => void;
}

export function AssistantSidebar({
  assistants,
  selectedAssistant,
  onSelectAssistant,
  onCreateAssistant,
  onDeleteAssistant,
  onEditAssistant
}: AssistantSidebarProps) {
  const mainAssistant = assistants.find(a => a.isMainAssistant);
  const otherAssistants = assistants.filter(a => !a.isMainAssistant);

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={onCreateAssistant}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Assistente
        </button>
      </div>
      
      <nav className="flex-1 overflow-y-auto p-2">
        <div className="space-y-4">
          {mainAssistant && (
            <div key={mainAssistant.id}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Mentora
              </div>
              <div
                className={`relative group w-full text-left p-3 rounded-lg transition-colors ${
                  selectedAssistant?.id === mainAssistant.id
                    ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                <button
                  onClick={() => onSelectAssistant(mainAssistant)}
                  className="w-full text-left flex items-center gap-3"
                >
                  <img
                    src="https://raw.githubusercontent.com/hudsonrj/imagens/main/gabi2.jpg"
                    alt="Gabih"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">{mainAssistant.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Mentora</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {otherAssistants.length > 0 && (
            <div>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Assistentes Especializados
              </div>
              <ul className="space-y-2">
                {otherAssistants.map((assistant) => (
                  <li key={assistant.id}>
                    <div
                      className={`relative group w-full text-left p-3 rounded-lg transition-colors ${
                        selectedAssistant?.id === assistant.id
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <button
                        onClick={() => onSelectAssistant(assistant)}
                        className="w-full text-left"
                      >
                        <div className="font-medium text-gray-900 dark:text-gray-100">{assistant.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                          {assistant.specialty.replace('_', ' ')}
                        </div>
                      </button>
                      
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditAssistant(assistant);
                          }}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-full transition-colors"
                        >
                          <Settings className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteAssistant(assistant.id);
                          }}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}