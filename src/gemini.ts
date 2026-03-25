import { GoogleGenAI } from "@google/genai";
import { config } from "./config.js";

const client = new GoogleGenAI({ apiKey: config.geminiApiKey });

export async function generateReply(userText: string): Promise<string> {
  const prompt = [
    "You are a helpful Discord assistant.",
    "Reply in plain text.",
    "Keep the answer short and clear.",
    `User message: ${userText}`
  ].join("\n");

  const response = await client.models.generateContent({
    model: config.geminiModel,
    contents: prompt
  });

  return response.text?.trim() || "I could not create a reply right now.";
}
