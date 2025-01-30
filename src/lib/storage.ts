import { openai } from './openai';
import type { Assistant, Document, Message } from '../types';
import { createVectorStore, resetVectorStores } from './vectorStores';

const MAIN_ASSISTANT: Assistant = {
  id: 'main-assistant',
  name: 'Gabih',
  specialty: 'mentora',
  systemPrompt: `Você é a Gabih, a Mentora e Assistente Virtual principal da Allied.`,
  createdAt: new Date(),
  userId: 'system',
  isMainAssistant: true
};

interface Storage {
  getAssistants(userId: string): Promise<Assistant[]>;
  createAssistant(assistant: Omit<Assistant, 'id'>): Promise<Assistant>;
  saveAssistants(assistants: Assistant[]): Promise<void>;
  getDocuments(assistantId: string): Promise<Document[]>;
  createDocument(document: Document): Promise<Document>;
  deleteDocument(documentId: string): Promise<void>;
  getMessages(assistantId: string): Promise<Message[]>;
  saveMessages(messages: Message[]): Promise<void>;
  deleteAssistant(assistantId: string): Promise<void>;
  updateAssistant(assistant: Assistant): Promise<void>;
}

class LocalStorage implements Storage {
  private getItem<T>(key: string): T[] {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  }

  private setItem<T>(key: string, value: T[]): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  async getAssistants(userId: string): Promise<Assistant[]> {
    const assistants = this.getItem<Assistant>('assistants');
    
    // Adicionar assistente principal se não existir
    if (!assistants.some(a => a.isMainAssistant)) {
      assistants.unshift(MAIN_ASSISTANT);
      this.setItem('assistants', assistants);
    }

    // Migrar nomes dos assistentes existentes para incluir prefixo
    const updatedAssistants = assistants.map(assistant => {
      if (!assistant.isMainAssistant && !assistant.name.startsWith('gabih-')) {
        return {
          ...assistant,
          name: `gabih-${assistant.name.toLowerCase().replace(/\s+/g, '-')}`
        };
      }
      return assistant;
    });

    // Salvar assistentes atualizados se houve mudança
    if (JSON.stringify(assistants) !== JSON.stringify(updatedAssistants)) {
      this.setItem('assistants', updatedAssistants);
    }

    return updatedAssistants
      .filter(a => a.isMainAssistant || a.userId === userId)
      .map(a => ({ ...a, createdAt: new Date(a.createdAt) }));
  }

  async createAssistant(assistant: Omit<Assistant, 'id'>): Promise<Assistant> {
    try {
      if (!assistant.isMainAssistant) {
        // Adicionar prefixo ao nome
        const assistantName = `gabih-${assistant.name.toLowerCase().replace(/\s+/g, '-')}`;
        
        // Primeiro criar o vector store
        const vectorStoreName = `vector_${assistantName}`;
        const vectorStore = await openai.beta.vectorStores.create({
          name: vectorStoreName
        });
        
        console.log('Vector Store criado:', vectorStore);

        // Depois criar o assistente com o vector store associado
        const openAIAssistant = await openai.beta.assistants.create({
          name: assistantName,
          instructions: assistant.systemPrompt,
          model: assistant.model || "gpt-4-turbo-preview",
          tools: [
            { type: "code_interpreter" },
            { type: "file_search" }
          ],
          tool_resources: {
            file_search: {
              vector_store_ids: [vectorStore.id]
            }
          }
        });

        console.log('Assistente criado com vector store:', {
          assistantId: openAIAssistant.id,
          vectorStoreId: vectorStore.id
        });

        const newAssistant = {
          ...assistant,
          name: assistantName,
          id: openAIAssistant.id,
          vectorStoreId: vectorStore.id,
          createdAt: new Date(),
          isMainAssistant: false
        };

        const assistants = this.getItem<Assistant>('assistants');
        assistants.push(newAssistant);
        this.setItem('assistants', assistants);

        return newAssistant;
      } else {
        // Para o assistente principal, criar apenas localmente
        const newAssistant = {
          ...assistant,
          id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          isMainAssistant: true
        };

        const assistants = this.getItem<Assistant>('assistants');
        assistants.push(newAssistant);
        this.setItem('assistants', assistants);

        return newAssistant;
      }
    } catch (error) {
      console.error('Erro ao criar assistente:', error);
      throw error;
    }
  }

  async saveAssistants(assistants: Assistant[]): Promise<void> {
    this.setItem('assistants', assistants);
  }

  async getDocuments(assistantId: string): Promise<Document[]> {
    const documents = this.getItem<Document>('documents');
    return documents
      .filter(doc => doc.assistantId === assistantId)
      .map(doc => ({ ...doc, uploadedAt: new Date(doc.uploadedAt) }));
  }

  async createDocument(document: Document): Promise<Document> {
    const documents = this.getItem<Document>('documents');
    documents.push(document);
    this.setItem('documents', documents);
    return document;
  }

  async deleteDocument(documentId: string): Promise<void> {
    const documents = this.getItem<Document>('documents');
    this.setItem('documents', documents.filter(d => d.id !== documentId));
  }

  async getMessages(assistantId: string): Promise<Message[]> {
    const messages = this.getItem<Message>('messages');
    return messages
      .filter(msg => msg.assistantId === assistantId)
      .map(msg => ({ ...msg, timestamp: new Date(msg.timestamp) }));
  }

  async saveMessages(messages: Message[]): Promise<void> {
    const existingMessages = this.getItem<Message>('messages');
    const otherMessages = existingMessages.filter(msg => 
      !messages.some(newMsg => newMsg.assistantId === msg.assistantId)
    );
    this.setItem('messages', [...otherMessages, ...messages]);
  }

  async updateAssistant(assistant: Assistant): Promise<void> {
    const assistants = this.getItem<Assistant>('assistants');
    const index = assistants.findIndex(a => a.id === assistant.id);
    
    if (index !== -1) {
      assistants[index] = assistant;
      this.setItem('assistants', assistants);
    }
  }

  async deleteAssistant(assistantId: string): Promise<void> {
    try {
      const assistants = this.getItem<Assistant>('assistants');
      const assistant = assistants.find(a => a.id === assistantId);

      if (!assistant) {
        throw new Error('Assistente não encontrado');
      }

      if (assistant.isMainAssistant) {
        throw new Error('Não é possível deletar o assistente principal');
      }

      // Deletar assistente na OpenAI
      if (assistantId.startsWith('asst_')) {
        try {
          await openai.beta.assistants.del(assistantId);
        } catch (error) {
          console.error('Erro ao deletar assistente na OpenAI:', error);
        }
      }

      // Remover do storage local
      this.setItem('assistants', assistants.filter(a => a.id !== assistantId));

      // Limpar dados relacionados
      this.cleanupAssistantData(assistantId);
    } catch (error) {
      console.error('Erro ao deletar assistente:', error);
      throw error;
    }
  }

  private cleanupAssistantData(assistantId: string): void {
    // Limpar mensagens
    const messages = this.getItem<Message>('messages');
    this.setItem('messages', messages.filter(m => m.assistantId !== assistantId));

    // Limpar documentos
    const documents = this.getItem<Document>('documents');
    this.setItem('documents', documents.filter(d => d.assistantId !== assistantId));
  }
}

let instance: Storage | null = null;

export function getStorage(): Storage {
  if (!instance) {
    instance = new LocalStorage();
  }
  return instance;
}

export function resetAssistantVectorStores() {
  const assistants = instance?.getItem<Assistant>('assistants') || [];
  const updatedAssistants = assistants.map(assistant => ({
    ...assistant,
    vectorStoreId: undefined
  }));
  instance?.setItem('assistants', updatedAssistants);
  resetVectorStores();
}