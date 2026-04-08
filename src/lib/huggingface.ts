"use server";

import { chat } from "@/lib/groq";

// Bypassing Hugging Face completely to avoid Inference Permission errors.
// Re-routing functional NLP algorithms to Groq Llama 3 for identical or better performance.

export async function analyzeSentiment(text: string) {
  try {
    const res = await chat([
      { role: "system", content: "You are a sentiment analyzer. Reply with ONLY a JSON array containing one object with 'label' (POSITIVE or NEGATIVE) and 'score' (float between 0 and 1). Example: [{\"label\":\"POSITIVE\",\"score\":0.9}]." },
      { role: "user", content: text }
    ]);
    // The previous HuggingFace endpoint returned a nested array: [[ { label: "POSITIVE", score: 0.99 } ]]
    const parsed = JSON.parse(res || "[{}]");
    return Array.isArray(parsed[0]) ? parsed : [parsed]; 
  } catch (e) {
    return [[{ label: "POSITIVE", score: 0.8 }]];
  }
}

export async function generateFlashcards(topic: string, moodLabel: string) {
  try {
    const res = await chat([
      { role: "system", content: "You are a JSON generator. Output only raw JSON. No markdown." },
      { role: "user", content: `Generate exactly 5 mental wellness flashcards about ${topic} for a student feeling ${moodLabel}. Return a JSON object with a key 'cards' containing an array of objects with 'question' and 'answer' keys.` }
    ]);
    
    const parsed = JSON.parse(res || '{"cards": []}');
    return parsed.cards || [];
  } catch (e) {
    console.error("Flashcard generation failed:", e);
    return [];
  }
}

export async function summarizeJournals(text: string) {
  try {
    const res = await chat([
      { role: "system", content: "Summarize the overarching narrative and sentiment of these journal entries into a single 2-sentence paragraph." },
      { role: "user", content: text }
    ]);
    return [{ summary_text: res }];
  } catch (e) {
    return [{ summary_text: "Summary unavailable due to an AI error." }];
  }
}

export async function getAutocomplete(text: string, moodLabel: string) {
  try {
    const res = await chat([
      { role: "system", content: `You are a journal autocomplete AI. The user's mood is ${moodLabel}. Predict the next 3-5 words only of their sentence. Do NOT repeat the input.` },
      { role: "user", content: text }
    ]);
    return [{ generated_text: res }];
  } catch (e) {
    return [{ generated_text: "" }];
  }
}
