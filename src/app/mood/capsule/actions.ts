"use server";

/**
 * BACKEND (Node.js Environment)
 * Normally, you would use MongoDB or Supabase here.
 * For this demo, we use an async simulation that hooks into your 
 * system's server logic.
 */

export async function saveCapsuleAction(formData: { message: string, unlockDate: string, mood: string }) {
  // Simulate database latency
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (!formData.message || !formData.unlockDate) {
    throw new Error("Message and Unlock Date are required.");
  }

  // Schema Validation (Backend Tier)
  const newCapsule = {
    id: Math.random().toString(36).substr(2, 9),
    message: formData.message,
    unlockDate: formData.unlockDate,
    mood: formData.mood,
    locked: new Date(formData.unlockDate) > new Date(),
    created_at: new Date().toISOString()
  };

  return { success: true, data: newCapsule };
}

export async function fetchCapsulesAction() {
  // Simulating a GET API call
  return { success: true }; 
}
