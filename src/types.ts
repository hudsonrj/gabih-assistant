export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  timestamp: Date;
  sources?: Source[];
  assistantId: string;
}

export interface Source {
  title: string;
  url: string;
  page?: number;
  highlight?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: Date;
  status: 'processing' | 'ready' | 'error';
  assistantId: string;
}

export interface Settings {
  temperature: number;
  maxTokens: number;
  contextWindow: number;
  model: string;
  useOpenAI: boolean;
  openAIModel: string;
}

export interface Assistant {
  id: string;
  name: string;
  specialty: AssistantSpecialty;
  systemPrompt: string;
  createdAt: Date;
  userId: string;
  isMainAssistant: boolean;
  vectorStoreId?: string;
  model?: string;
  category?: string;
}

export type AssistantSpecialty = 
  | 'mentora'
  | 'saude'
  | 'negocios'
  | 'juridico'
  | 'comercial'
  | 'vendas'
  | 'assistencia_tecnica'
  | 'pos_venda'
  | 'desenvolvedor'
  | 'analista_sistemas'
  | 'ceo'
  | 'cto'
  | 'especialista_ambiental'
  | 'comentarista_futebol'
  | 'esportes'
  | 'condominios'
  | 'criptomoedas'
  | 'financas'
  | 'transito'
  | 'bolsa_valores'
  | 'investidor'
  | 'outro';

export const SPECIALTIES: { value: AssistantSpecialty; label: string }[] = [
  { value: 'mentora', label: 'Mentora' },
  { value: 'saude', label: 'Saúde' },
  { value: 'negocios', label: 'Negócios' },
  { value: 'juridico', label: 'Jurídico' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'vendas', label: 'Vendas' },
  { value: 'assistencia_tecnica', label: 'Assistência Técnica' },
  { value: 'pos_venda', label: 'Pós Venda' },
  { value: 'desenvolvedor', label: 'Desenvolvedor' },
  { value: 'analista_sistemas', label: 'Analista de Sistemas' },
  { value: 'ceo', label: 'CEO' },
  { value: 'cto', label: 'CTO' },
  { value: 'especialista_ambiental', label: 'Especialista Ambiental' },
  { value: 'comentarista_futebol', label: 'Comentarista de Futebol' },
  { value: 'esportes', label: 'Esportes' },
  { value: 'condominios', label: 'Condomínios' },
  { value: 'criptomoedas', label: 'Criptomoedas' },
  { value: 'financas', label: 'Finanças' },
  { value: 'transito', label: 'Trânsito' },
  { value: 'bolsa_valores', label: 'Bolsa de Valores' },
  { value: 'investidor', label: 'Investidor' },
  { value: 'outro', label: 'Outro' }
];

export interface OpenAIAssistant {
  id: string;
  name: string;
  instructions: string;
  model: string;
  files?: OpenAIFile[];
}

export interface OpenAIFile {
  id: string;
  filename: string;
  bytes: number;
  created_at: number;
  purpose: string;
}

export interface VectorStoreFile {
  id: string;
  object: string;
  created_at: number;
  filename: string;
  bytes: number;
  status: string;
  status_details: string | null;
}

interface Storage {
  getAssistants(userId: string): Promise<Assistant[]>;
  createAssistant(assistant: Omit<Assistant, 'id'>): Promise<Assistant>;
  updateAssistant(assistant: Assistant): Promise<void>;
  saveAssistants(assistants: Assistant[]): Promise<void>;
  getDocuments(assistantId: string): Promise<Document[]>;
  createDocument(document: Document): Promise<Document>;
  deleteDocument(documentId: string): Promise<void>;
  getMessages(assistantId: string): Promise<Message[]>;
  saveMessages(messages: Message[]): Promise<void>;
  deleteAssistant(assistantId: string): Promise<void>;
}