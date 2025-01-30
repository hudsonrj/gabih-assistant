import { openai } from './openai';
import type { Message } from '../types';

const API_BASE = 'https://api.openai.com/v1';

interface ThreadResponse {
  id: string;
  object: 'thread';
  created_at: number;
  metadata: Record<string, any>;
}

interface MessageResponse {
  id: string;
  object: 'thread.message';
  created_at: number;
  thread_id: string;
  role: 'user' | 'assistant';
  content: Array<{
    type: 'text';
    text: { value: string };
  }>;
}

interface RunResponse {
  id: string;
  object: 'thread.run';
  status: 'queued' | 'in_progress' | 'completed' | 'failed';
  created_at: number;
  thread_id: string;
  assistant_id: string;
}

export async function createThread(): Promise<ThreadResponse> {
  try {
    console.log('🔵 [API] Creating thread...');
    const thread = await openai.beta.threads.create();
    console.log('✅ [API] Thread created:', {
      id: thread.id,
      object: thread.object,
      created_at: thread.created_at
    });
    return thread;
  } catch (error) {
    console.error('❌ [API] Thread creation failed:', error);
    throw error;
  }
}

export async function addMessageToThread(threadId: string, content: string): Promise<MessageResponse> {
  try {
    console.log('🔵 [API] Adding message:', {
      threadId,
      content
    });
    
    const message = await openai.beta.threads.messages.create(threadId, {
      role: 'user',
      content
    });
    
    console.log('✅ [API] Message added:', {
      id: message.id,
      thread_id: message.thread_id,
      role: message.role,
      content: message.content
    });
    
    return message;
  } catch (error) {
    console.error('❌ [API] Message creation failed:', error);
    throw error;
  }
}

export async function runThread(threadId: string, assistantId: string, onEvent?: (event: any) => void): Promise<void> {
  try {
    console.log('🔵 [API] Starting run:', {
      threadId,
      assistantId
    });
    
    // Iniciar o run com instruções para usar a base de conhecimento
    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: assistantId,
      instructions: "Sempre procure informações relevantes na base de conhecimento (usando file_search) antes de responder. Se encontrar informações relevantes, use-as na sua resposta e cite a fonte."
    });
    
    console.log('✅ [API] Run created:', {
      id: run.id,
      status: run.status,
      thread_id: run.thread_id,
      assistant_id: run.assistant_id
    });

    // Monitorar o status do run
    while (true) {
      const runStatus = await openai.beta.threads.runs.retrieve(threadId, run.id);
      console.log('🔄 [API] Run status:', {
        id: runStatus.id,
        status: runStatus.status,
        required_action: runStatus.required_action,
        last_error: runStatus.last_error
      });

      // Verificar se está usando file_search
      const steps = await openai.beta.threads.runs.steps.list(threadId, run.id);
      console.log('📚 [API] Run steps:', steps.data.map(step => ({
        id: step.id,
        type: step.type,
        status: step.status,
        step_details: step.step_details
      })));

      if (onEvent) {
        onEvent({
          event: `thread.run.${runStatus.status}`,
          data: runStatus
        });
      }

      if (runStatus.status === 'completed') {
        // Buscar a mensagem de resposta
        const messages = await openai.beta.threads.messages.list(threadId);
        const lastMessage = messages.data[0];
        
        console.log('✅ [API] Assistant response:', {
          message_id: lastMessage.id,
          content: lastMessage.content,
          context: lastMessage.context
        });
        
        if (onEvent && lastMessage.content[0]?.text?.value) {
          onEvent({
            event: 'thread.message.created',
            data: {
              content: lastMessage.content[0].text.value
            }
          });
        }
        break;
      }

      if (runStatus.status === 'failed') {
        console.error('❌ [API] Run failed:', runStatus.last_error);
        throw new Error('Run failed: ' + runStatus.last_error);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error('❌ [API] Run failed:', error);
    throw error;
  }
}

export async function getAssistantResponse(threadId: string, runId: string) {
  try {
    console.log(`🔵 Waiting for run ${runId} completion...`);
    
    while (true) {
      const run = await openai.beta.threads.runs.retrieve(threadId, runId);
      console.log(`🔄 Run status: ${run.status}`);

      if (run.status === 'completed') {
        const messages = await openai.beta.threads.messages.list(threadId);
        const lastMessage = messages.data[0];
        console.log('✅ Assistant responded:', lastMessage.content[0].text.value);
        return lastMessage.content[0].text.value;
      }

      if (run.status === 'failed') {
        throw new Error('Run failed');
      }

      // Aguardar 1 segundo antes de verificar novamente
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  } catch (error) {
    console.error('❌ Failed to get assistant response:', error);
    throw error;
  }
}

export async function getRunStatus(threadId: string, runId: string): Promise<RunResponse> {
  const response = await fetch(`${API_BASE}/threads/${threadId}/runs/${runId}`, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`,
      'OpenAI-Beta': 'assistants=v1'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to get run status: ${response.statusText}`);
  }

  return response.json();
}

export async function getThreadMessages(threadId: string): Promise<MessageResponse[]> {
  const response = await fetch(`${API_BASE}/threads/${threadId}/messages`, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`,
      'OpenAI-Beta': 'assistants=v1'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to get messages: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
} 