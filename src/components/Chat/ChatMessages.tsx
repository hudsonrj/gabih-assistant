import React, { useState, useEffect, useCallback } from 'react';
import { createThread, addMessageToThread, runThread } from '../../lib/chat';
import { getStorage } from '../../lib/storage';
import type { Message } from '../../types';

interface ChatMessagesProps {
  messages: Message[];
  assistantId: string;
  onMessagesUpdate: (messages: Message[]) => void;
}

export function ChatMessages({ messages, assistantId, onMessagesUpdate }: ChatMessagesProps) {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const storage = getStorage();

  useEffect(() => {
    async function initThread() {
      try {
        const thread = await createThread();
        setThreadId(thread.id);
      } catch (error) {
        console.error('Failed to create thread:', error);
      }
    }
    initThread();
  }, []);

  const handleRunEvent = useCallback((event: any) => {
    console.log('Run event:', event);
  }, []);

  const handleSendMessage = async (content: string) => {
    if (!threadId || !assistantId) return;
    
    try {
      setIsLoading(true);

      // 1. Adicionar mensagem do usuário
      await addMessageToThread(threadId, content);

      // 2. Atualizar mensagens localmente (mensagem do usuário)
      const updatedMessages = [
        ...messages,
        {
          id: Date.now().toString(),
          content,
          role: 'user',
          timestamp: new Date(),
          assistantId
        }
      ];
      
      await storage.saveMessages(updatedMessages);
      onMessagesUpdate(updatedMessages);

      // 3. Executar o thread e receber a resposta via stream
      await runThread(threadId, assistantId, (event) => {
        if (event.event === 'thread.message.created') {
          // 4. Atualizar mensagens com a resposta do assistente
          const newMessages = [
            ...updatedMessages,
            {
              id: Date.now().toString(),
              content: event.data.content,
              role: 'assistant',
              timestamp: new Date(),
              assistantId
            }
          ];
          
          storage.saveMessages(newMessages);
          onMessagesUpdate(newMessages);
        }
      });

    } catch (error) {
      console.error('Chat interaction failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* ... resto do componente ... */}
    </div>
  );
} 