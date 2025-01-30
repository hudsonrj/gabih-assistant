import React from 'react';
import { Plus, Settings, Trash } from 'lucide-react';
import type { Assistant } from '../../types';

interface AssistantsSidebarProps {
  assistants: Assistant[];
  selectedAssistantId: string | null;
  onSelectAssistant: (assistant: Assistant) => void;
  onCreateAssistant: () => void;
  onDeleteAssistant: (assistant: Assistant) => void;
  onEditAssistant: (assistant: Assistant) => void;
}

export function AssistantsSidebar({
  assistants,
  selectedAssistantId,
  onSelectAssistant,
  onCreateAssistant,
  onDeleteAssistant,
  onEditAssistant
}: AssistantsSidebarProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 key="title" className="text-lg font-semibold text-gray-900 dark:text-white uppercase">
          ASSISTENTES ESPECIALIZADOS
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Gabih Mentora & Especialistas
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-3">
          {assistants.map(assistant => (
            <div
              key={assistant.id}
              className={`
                flex items-center justify-between p-2 rounded-lg cursor-pointer
                ${selectedAssistantId === assistant.id
                  ? 'bg-blue-50 dark:bg-blue-900/20'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                }
              `}
              onClick={() => onSelectAssistant(assistant)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {assistant.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {assistant.specialty}
                </p>
              </div>

              {!assistant.isMainAssistant && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditAssistant(assistant);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteAssistant(assistant);
                    }}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onCreateAssistant}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Novo Assistente
        </button>
      </div>
    </div>
  );
} 