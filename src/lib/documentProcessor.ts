import type { Document } from '../types';

export async function processDocument(file: File): Promise<Document> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File size exceeds 10MB limit');
  }

  // Validate file type
  if (file.type !== 'application/pdf' && file.type !== 'text/plain') {
    throw new Error('Only PDF and TXT files are supported');
  }

  // Create a simple document object
  return {
    id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: file.name,
    type: file.type,
    size: file.size,
    uploadedAt: new Date(),
    status: 'ready',
    assistantId: '' // This will be set by the caller
  };
}