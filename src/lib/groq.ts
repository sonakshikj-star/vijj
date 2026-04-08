"use server";

import Groq from "groq-sdk";

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const groq = GROQ_API_KEY ? new Groq({ apiKey: GROQ_API_KEY }) : null;

async function checkGroq() {
  if (!groq) {
    console.warn("GROQ_API_KEY is missing. AI features will be disabled.");
    return false;
  }
  return true;
}

export async function chat(messages: any[]) {
  if (!(await checkGroq())) return "AI features are currently unavailable (Missing API Key).";
  const completion = await groq!.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages,
    max_tokens: 500,
    temperature: 0.7,
  });
  return completion.choices[0].message.content;
}

export async function suggestExercises(moodScore: number, moodLabel: string, aiAnalysis: string) {
  if (!(await checkGroq())) return { exercises: [] };
  const systemPrompt = `You are a student wellness coach. Based on the student's mood, 
    suggest exactly 3 exercises. Format as JSON array of objects: 
    [{ "name": "...", "duration": "...", "description": "...", "emoji": "..." }]. 
    Keep suggestions simple, no equipment needed.`;

  const userPrompt = `Mood: ${moodLabel} (score: ${moodScore}/10). 
    Journal sentiment: ${aiAnalysis}. Suggest 3 appropriate exercises.`;

  const completion = await groq!.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 500,
    temperature: 0.7,
    response_format: { type: "json_object" }
  });

  return JSON.parse(completion.choices[0].message.content || '{"exercises": []}');
}

export async function completeSentence(text: string) {
  if (!(await checkGroq())) return "";
  const response = await groq!.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "You are a writing assistant. Predict the next 3-5 words only of the given sentence. Do not repeat the input. Be concise.",
      },
      {
        role: "user",
        content: text,
      },
    ],
    model: "llama-3.1-8b-instant",
    max_tokens: 15,
  });

  return response.choices[0]?.message?.content || "";
}
