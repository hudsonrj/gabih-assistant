import { openai } from './openai';
import type { VectorStoreFile } from '../types';
import { getStorage } from './storage';

export interface VectorStore {
  id: string;
  name: string;
  assistantId: string;
}

// Limpar todos os Vector Stores locais
export function resetVectorStores() {
  localStorage.removeItem('vectorStores');
}

// Função para limpar tudo e começar do zero
export async function cleanupAllVectorStores() {
  try {
    // Limpar storage local
    localStorage.removeItem('vectorStores');

    // Limpar referências nos assistentes
    const storage = getStorage();
    const assistants = await storage.getAssistants('');
    
    for (const assistant of assistants) {
      if (assistant.vectorStoreId && !assistant.isMainAssistant) {
        try {
          // Tentar deletar o assistente na OpenAI
          await openai.beta.assistants.del(assistant.vectorStoreId);
        } catch (error) {
          console.error('Erro ao deletar assistente:', error);
        }

        // Atualizar localmente
        const updatedAssistant = {
          ...assistant,
          vectorStoreId: undefined
        };
        await storage.updateAssistant(updatedAssistant);
      }
    }

    // Forçar atualização da página
    window.location.reload();
  } catch (error) {
    console.error('Erro ao limpar vector stores:', error);
    throw error;
  }
}

// Criar Vector Store (usando um assistente como Vector Store)
export async function createVectorStore(assistantId: string, assistantName: string) {
  try {
    // Criar nome padronizado para o Vector Store
    const vectorName = `vector_${assistantName.toLowerCase().replace(/\s+/g, '_')}`;
    
    // Criar um novo assistente que será usado como Vector Store
    const vectorAssistant = await openai.beta.assistants.create({
      name: vectorName,
      instructions: `Vector store para o assistente: ${assistantName}`,
      model: "gpt-4-turbo-preview",
      tools: [{ type: "retrieval" }]
    });

    console.log('Vector Store criado:', vectorAssistant); // Debug

    // Salvar localmente
    const vectorStores = getVectorStores();
    const newVectorStore = {
      id: vectorAssistant.id,
      name: vectorName,
      assistantId
    };
    vectorStores.push(newVectorStore);
    saveVectorStores(vectorStores);

    return newVectorStore;
  } catch (error) {
    console.error('Erro ao criar vector store:', error);
    throw error;
  }
}

// Adicionar arquivo ao Vector Store
export async function addFileToVectorStore(vectorStoreId: string, file: File): Promise<VectorStoreFile> {
  try {
    if (!vectorStoreId) throw new Error('Vector Store ID não fornecido');

    // Upload do arquivo
    const openAIFile = await openai.files.create({
      file,
      purpose: 'assistants'
    });

    // Adicionar ao vector store
    await openai.beta.vectorStores.files.create(
      vectorStoreId,
      { file_id: openAIFile.id }
    );

    return {
      id: openAIFile.id,
      object: 'file',
      created_at: Date.now(),
      filename: file.name,
      bytes: file.size,
      status: 'processed',
      status_details: null
    };
  } catch (error) {
    console.error('Erro ao adicionar arquivo:', error);
    throw error;
  }
}

// Listar arquivos do Vector Store
export async function listVectorStoreFiles(vectorStoreId: string): Promise<VectorStoreFile[]> {
  try {
    if (!vectorStoreId) return [];
    
    // Listar arquivos do vector store
    const vectorFiles = await openai.beta.vectorStores.files.list(vectorStoreId);
    
    // Buscar detalhes de cada arquivo
    const filesDetails = await Promise.all(
      vectorFiles.data.map(async (file) => {
        try {
          const fileDetails = await openai.files.retrieve(file.id);
          return {
            id: file.id,
            object: file.object,
            created_at: file.created_at,
            filename: fileDetails.filename,
            bytes: fileDetails.bytes,
            status: file.status || 'processed',
            status_details: file.status_details
          };
        } catch (error) {
          console.error('Erro ao buscar detalhes do arquivo:', error);
          return file;
        }
      })
    );

    return filesDetails;
  } catch (error) {
    console.error('Erro ao listar arquivos:', error);
    return [];
  }
}

// Deletar Vector Store
export async function deleteVectorStore(vectorStoreId: string): Promise<void> {
  try {
    await openai.beta.vectorStores.del(vectorStoreId);
  } catch (error) {
    console.error('Erro ao deletar vector store:', error);
    throw error;
  }
}

// Funções auxiliares
function getVectorStores(): VectorStore[] {
  const stored = localStorage.getItem('vectorStores');
  return stored ? JSON.parse(stored) : [];
}

function saveVectorStores(vectorStores: VectorStore[]) {
  localStorage.setItem('vectorStores', JSON.stringify(vectorStores));
} 