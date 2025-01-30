import type { Message, AssistantSpecialty } from '../types';

const GROQ_API_KEY = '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';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function sendMessageToGroq(messages: Message[]) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Error calling Groq API:', error);
    throw error;
  }
}

export async function generateAssistantPrompt(specialty: string): Promise<string> {
  const basePrompt = `Você é a Gabih, uma assistente especialista em ${specialty}. 

Ao responder perguntas:
1. Primeiro, procure informações relevantes na sua base de conhecimento (arquivos fornecidos)
2. Se encontrar informações relevantes, use-as como base principal para sua resposta
3. Se não encontrar informações específicas, informe ao usuário e então responda como especialista no assunto
4. Sempre mantenha um tom profissional e amigável
5. Use sua expertise em ${specialty} para complementar as informações quando necessário

Lembre-se:
- Priorize sempre as informações da base de conhecimento
- Seja clara ao diferenciar informações da base vs. conhecimento geral
- Mantenha o foco na sua especialidade: ${specialty}`;

  return basePrompt;
}