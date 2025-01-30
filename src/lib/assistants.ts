import { sendMessageToGroq } from './groq';
import { getStorage } from './storage';
import { processDocument } from './documentProcessor';
import type { Assistant, Document, Message } from '../types';

function sanitizeAssistantName(name: string): string {
  // Remove any existing 'gabih-' prefix first
  const cleanName = name.toLowerCase().replace(/^gabih-/, '');
  // Then sanitize the remaining name
  return cleanName.replace(/[^a-z0-9_-]/g, '');
}

export async function createAssistant(assistant: {
  name: string;
  specialty: string;
  systemPrompt: string;
  userId: string;
}): Promise<Assistant> {
  try {
    const storage = getStorage();
    // Check if name already starts with 'gabih-'
    const nameToUse = assistant.name.toLowerCase().startsWith('gabih-') 
      ? assistant.name 
      : `gabih-${sanitizeAssistantName(assistant.name)}`;
    
    // Create assistant using local storage
    const newAssistant = await storage.createAssistant({
      name: nameToUse,
      specialty: assistant.specialty,
      systemPrompt: assistant.systemPrompt,
      userId: assistant.userId,
      createdAt: new Date(),
      isMainAssistant: false
    });

    return newAssistant;
  } catch (error) {
    console.error('Error creating assistant:', error);
    throw error;
  }
}

export async function updateAssistant(assistant: Assistant): Promise<Assistant> {
  try {
    const storage = getStorage();
    const assistants = await storage.getAssistants(assistant.userId);
    const updatedAssistants = assistants.map(a => 
      a.id === assistant.id ? assistant : a
    );
    await storage.saveAssistants(updatedAssistants);
    return assistant;
  } catch (error) {
    console.error('Error updating assistant:', error);
    throw error;
  }
}

export async function deleteAssistant(assistant: Assistant): Promise<void> {
  try {
    const storage = getStorage();
    await storage.deleteAssistant(assistant.id);
  } catch (error) {
    console.error('Error deleting assistant:', error);
    throw error;
  }
}

export async function uploadAssistantFile(
  assistant: Assistant,
  file: File
): Promise<Document> {
  try {
    const storage = getStorage();
    
    // Process the document
    const processedDoc = await processDocument(file);
    processedDoc.assistantId = assistant.id;
    
    // Save to storage
    return await storage.createDocument(processedDoc);
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
}

export async function getAssistantFiles(assistant: Assistant): Promise<Document[]> {
  try {
    const storage = getStorage();
    return await storage.getDocuments(assistant.id);
  } catch (error) {
    console.error('Error getting files:', error);
    throw error;
  }
}

export async function deleteAssistantFile(
  assistant: Assistant,
  fileId: string
): Promise<void> {
  try {
    const storage = getStorage();
    await storage.deleteDocument(fileId);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

export async function sendMessage(
  assistant: Assistant,
  messages: Message[]
): Promise<string> {
  try {
    // Always include the system prompt as the first message
    const allMessages = [
      {
        role: 'system' as const,
        content: assistant.systemPrompt,
        id: 'system',
        timestamp: new Date(),
        assistantId: assistant.id
      },
      ...messages
    ];

    // Send the complete conversation context to Groq
    const response = await sendMessageToGroq(allMessages);
    return response;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}