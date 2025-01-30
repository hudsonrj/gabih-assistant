import React, { useState, useEffect } from 'react';
import { Header } from '../Layout/Header';
import { Message } from './Message';
import { ChatInput } from './ChatInput';
import { AssistantSidebar } from '../Assistants/AssistantSidebar';
import { CreateAssistantModal } from '../Assistants/CreateAssistantModal';
import { EditAssistantModal } from '../Assistants/EditAssistantModal';
import { sendMessageToGroq } from '../../lib/groq';
import { getStorage } from '../../lib/storage';
import type { Message as MessageType, Assistant, AssistantSpecialty } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

export function ChatPage() {
  const { user } = useAuth();
  const storage = getStorage();
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [selectedAssistant, setSelectedAssistant] = useState<Assistant | null>(null);
  const [isCreateAssistantModalOpen, setIsCreateAssistantModalOpen] = useState(false);
  const [isEditAssistantModalOpen, setIsEditAssistantModalOpen] = useState(false);
  const [assistantToEdit, setAssistantToEdit] = useState<Assistant | null>(null);

  useEffect(() => {
    if (user) {
      loadAssistants();
    }
  }, [user]);

  const loadAssistants = async () => {
    if (!user) return;

    try {
      const loadedAssistants = await storage.getAssistants(user.id);
      setAssistants(loadedAssistants);
      
      // Always select Gabih (main assistant) first
      const mainAssistant = loadedAssistants.find(a => a.isMainAssistant);
      if (mainAssistant) {
        setSelectedAssistant(mainAssistant);
        const messages = await storage.getMessages(mainAssistant.id);
        setMessages(messages);
      }
    } catch (error) {
      console.error('Error loading assistants:', error);
    }
  };

  const handleCreateAssistant = async (data: {
    name: string;
    specialty: AssistantSpecialty;
    systemPrompt: string;
  }) => {
    if (!user) return;

    try {
      const newAssistant = await storage.createAssistant({
        name: data.name,
        specialty: data.specialty,
        systemPrompt: data.systemPrompt,
        userId: user.id,
        createdAt: new Date(),
        isMainAssistant: false
      });
      
      setAssistants(prev => [...prev, newAssistant]);
      setSelectedAssistant(newAssistant);
      setMessages([]);
      setIsCreateAssistantModalOpen(false);
    } catch (error) {
      console.error('Error creating assistant:', error);
    }
  };

  const handleEditAssistant = async (data: {
    name: string;
    specialty: AssistantSpecialty;
    systemPrompt: string;
  }) => {
    if (!assistantToEdit) return;

    try {
      const updatedAssistant = {
        ...assistantToEdit,
        specialty: data.specialty,
        systemPrompt: data.systemPrompt
      };

      await storage.saveAssistants(
        assistants.map(a => a.id === updatedAssistant.id ? updatedAssistant : a)
      );

      setAssistants(prev => 
        prev.map(a => a.id === updatedAssistant.id ? updatedAssistant : a)
      );

      if (selectedAssistant?.id === updatedAssistant.id) {
        setSelectedAssistant(updatedAssistant);
      }

      setAssistantToEdit(null);
      setIsEditAssistantModalOpen(false);
    } catch (error) {
      console.error('Error updating assistant:', error);
      throw error;
    }
  };

  const handleDeleteAssistant = async (assistantId: string) => {
    try {
      await storage.deleteAssistant(assistantId);
      setAssistants(prev => prev.filter(a => a.id !== assistantId));
      if (selectedAssistant?.id === assistantId) {
        const mainAssistant = assistants.find(a => a.isMainAssistant);
        setSelectedAssistant(mainAssistant || null);
      }
    } catch (error) {
      console.error('Error deleting assistant:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!selectedAssistant) return;

    const userMessage: MessageType = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
      assistantId: selectedAssistant.id
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsProcessing(true);

    try {
      // Always include the system prompt as the first message
      const allMessages = [
        {
          role: 'system' as const,
          content: selectedAssistant.systemPrompt,
          id: 'system',
          timestamp: new Date(),
          assistantId: selectedAssistant.id
        },
        ...updatedMessages
      ];

      // Send the complete conversation context to Groq
      const assistantResponse = await sendMessageToGroq(allMessages);
      
      const assistantMessage: MessageType = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantResponse,
        timestamp: new Date(),
        assistantId: selectedAssistant.id
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      await storage.saveMessages(finalMessages);
    } catch (error) {
      console.error('Error getting response:', error);
      const errorMessage: MessageType = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Desculpe, mas encontrei um erro ao processar sua solicitação. Por favor, tente novamente.',
        timestamp: new Date(),
        assistantId: selectedAssistant.id
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      await storage.saveMessages(finalMessages);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNewConversation = () => {
    if (!selectedAssistant) return;
    setMessages([]);
    storage.saveMessages([]);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <AssistantSidebar
        assistants={assistants}
        selectedAssistant={selectedAssistant}
        onSelectAssistant={async (assistant) => {
          setSelectedAssistant(assistant);
          const messages = await storage.getMessages(assistant.id);
          setMessages(messages);
        }}
        onCreateAssistant={() => setIsCreateAssistantModalOpen(true)}
        onDeleteAssistant={handleDeleteAssistant}
        onEditAssistant={(assistant) => {
          setAssistantToEdit(assistant);
          setIsEditAssistantModalOpen(true);
        }}
      />

      <div className="flex-1 flex flex-col">
        <Header
          onSettings={() => {}}
          showUpload={false}
          onUpload={() => {}}
          onCreateAssistant={() => setIsCreateAssistantModalOpen(true)}
        />
        
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                Conversa com {selectedAssistant?.name}
              </h2>
              <button
                onClick={handleNewConversation}
                className="px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                Nova Conversa
              </button>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {messages.map((message) => (
                  <Message key={message.id} message={message} />
                ))}
                {isProcessing && (
                  <div className="p-6 bg-gray-50 dark:bg-gray-900">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        <ChatInput onSend={handleSendMessage} disabled={isProcessing || !selectedAssistant} />
      </div>

      <CreateAssistantModal
        isOpen={isCreateAssistantModalOpen}
        onClose={() => setIsCreateAssistantModalOpen(false)}
        onCreate={handleCreateAssistant}
      />

      <EditAssistantModal
        isOpen={isEditAssistantModalOpen}
        onClose={() => {
          setIsEditAssistantModalOpen(false);
          setAssistantToEdit(null);
        }}
        onSave={handleEditAssistant}
        assistant={assistantToEdit}
        onUpload={() => {}}
        onDeleteDocument={() => {}}
        documents={[]}
      />
    </div>
  );
}