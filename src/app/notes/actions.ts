"use server";

/**
 * BACKEND (Node.js Environment)
 * Mock logic for handling study library asset metadata.
 */

export async function uploadNoteAction(metadata: { name: string, size: number, type: string }) {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 800));

  const newEntry = {
    name: metadata.name,
    created_at: new Date().toISOString(),
    metadata: {
      size: metadata.size,
      mimetype: metadata.type
    }
  };

  return { success: true, data: newEntry };
}
