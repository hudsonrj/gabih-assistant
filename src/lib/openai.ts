import OpenAI from 'openai';
import type { Message, OpenAIAssistant } from '../types';

export const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY
});

export const AVAILABLE_MODELS = [
  { id: 'gpt-4-turbo-preview', name: 'GPT-4 Turbo' },
  { id: 'gpt-4', name: 'GPT-4' },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
] as const;

// Cache para threads ativos
const activeThreads: Record<string, string> = {};

// Listar todos os assistentes
export async function listAssistants() {
  try {
    const assistants = await openai.beta.assistants.list({
      order: "desc",
      limit: "20",
    });
    return assistants.data;
  } catch (error) {
    console.error('Erro ao listar assistentes:', error);
    throw error;
  }
}

// Criar um novo assistente
export async function createAssistant(data: {
  name: string;
  instructions: string;
  model: string;
}) {
  try {
    const assistant = await openai.beta.assistants.create({
      name: data.name,
      instructions: data.instructions,
      model: data.model,
      tools: [
        { type: "code_interpreter" },
        { type: "retrieval" }
      ],
    });
    return assistant;
  } catch (error) {
    console.error('Erro ao criar assistente:', error);
    throw error;
  }
}

// Recuperar um assistente específico
export async function retrieveAssistant(assistantId: string) {
  try {
    const assistant = await openai.beta.assistants.retrieve(assistantId);
    return assistant;
  } catch (error) {
    console.error('Erro ao recuperar assistente:', error);
    throw error;
  }
}

// Atualizar um assistente
export async function updateAssistant(assistantId: string, data: {
  name?: string;
  instructions?: string;
  model?: string;
}) {
  try {
    const assistant = await openai.beta.assistants.update(assistantId, {
      name: data.name,
      instructions: data.instructions,
      model: data.model,
    });
    return assistant;
  } catch (error) {
    console.error('Erro ao atualizar assistente:', error);
    throw error;
  }
}

// Deletar um assistente
export async function deleteAssistant(assistantId: string) {
  try {
    const response = await openai.beta.assistants.del(assistantId);
    return response;
  } catch (error) {
    console.error('Erro ao deletar assistente:', error);
    throw error;
  }
}

// Criar uma nova thread
export async function createThread() {
  try {
    const thread = await openai.beta.threads.create();
    return thread;
  } catch (error) {
    console.error('Erro ao criar thread:', error);
    throw error;
  }
}

// Adicionar mensagem a uma thread
export async function addMessage(threadId: string, content: string) {
  try {
    const message = await openai.beta.threads.messages.create(threadId, {
      role: "user",
      content: content
    });
    return message;
  } catch (error) {
    console.error('Erro ao adicionar mensagem:', error);
    throw error;
  }
}

// Listar mensagens de uma thread
export async function listMessages(threadId: string) {
  try {
    const messages = await openai.beta.threads.messages.list(threadId);
    return messages.data;
  } catch (error) {
    console.error('Erro ao listar mensagens:', error);
    throw error;
  }
}

// Executar o assistente em uma thread
export async function runAssistant(threadId: string, assistantId: string) {
  try {
    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: assistantId
    });
    
    // Aguardar conclusão do run
    let runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    
    while (runStatus.status === 'in_progress' || runStatus.status === 'queued') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    }

    if (runStatus.status === 'completed') {
      const messages = await listMessages(threadId);
      return messages[0]; // Retorna a mensagem mais recente
    } else {
      throw new Error(`Run failed with status: ${runStatus.status}`);
    }
  } catch (error) {
    console.error('Erro ao executar assistente:', error);
    throw error;
  }
}

export async function uploadFileToAssistant(assistantId: string, file: File) {
  try {
    // Upload do arquivo para a OpenAI
    const formData = new FormData();
    formData.append('file', file);
    formData.append('purpose', 'assistants');

    const openAIFile = await openai.files.create({
      file: file,
      purpose: 'assistants'
    });

    // Anexar o arquivo ao assistente
    await openai.beta.assistants.files.create(assistantId, {
      file_id: openAIFile.id
    });

    return openAIFile;
  } catch (error) {
    console.error('Error uploading file to OpenAI:', error);
    throw error;
  }
}

export async function getAssistantFiles(assistantId: string) {
  try {
    const files = await openai.beta.assistants.files.list(assistantId);
    return files.data;
  } catch (error) {
    console.error('Error getting assistant files:', error);
    throw error;
  }
}

export async function deleteAssistantFile(assistantId: string, fileId: string) {
  try {
    await openai.beta.assistants.files.del(assistantId, fileId);
    await openai.files.del(fileId);
  } catch (error) {
    console.error('Error deleting assistant file:', error);
    throw error;
  }
}

export async function sendMessageToAssistant(
  assistantId: string, 
  messages: Message[]
) {
  try {
    // Obter ou criar thread para este assistente
    let threadId = activeThreads[assistantId];
    if (!threadId) {
      const thread = await openai.beta.threads.create();
      threadId = thread.id;
      activeThreads[assistantId] = threadId;
    }

    // Limpar mensagens antigas se necessário
    const existingMessages = await openai.beta.threads.messages.list(threadId);
    if (existingMessages.data.length > 20) {
      // Criar novo thread se houver muitas mensagens
      const thread = await openai.beta.threads.create();
      threadId = thread.id;
      activeThreads[assistantId] = threadId;
    }

    // Adicionar nova mensagem
    const lastUserMessage = messages[messages.length - 1];
    await openai.beta.threads.messages.create(threadId, {
      role: 'user',
      content: lastUserMessage.content
    });

    // Executar o assistant
    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: assistantId,
      instructions: 'Por favor, responda em português do Brasil.'
    });

    // Aguardar e verificar o status
    let runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    while (runStatus.status === 'in_progress' || runStatus.status === 'queued') {
      await new Promise(resolve => setTimeout(resolve, 1000));
      runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
    }

    if (runStatus.status === 'failed') {
      throw new Error('Falha ao processar a mensagem: ' + runStatus.last_error?.message);
    }

    if (runStatus.status === 'completed') {
      const threadMessages = await openai.beta.threads.messages.list(threadId);
      const lastMessage = threadMessages.data[0];

      const textContent = lastMessage.content.find(
        content => content.type === 'text'
      );

      if (!textContent || textContent.type !== 'text') {
        throw new Error('Resposta não contém texto');
      }

      return textContent.text.value;
    }

    throw new Error('Status inesperado do run: ' + runStatus.status);
  } catch (error) {
    console.error('Error sending message to OpenAI assistant:', error);
    throw error;
  }
} 