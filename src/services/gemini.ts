import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const getGeminiResponse = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are TechTrain AI, a world-class technical trainer and mentor. Your goal is to help users understand complex technical concepts, programming, machine learning, and system architecture. Provide clear, concise, and accurate explanations. Use code examples where appropriate. Be encouraging and professional.",
    },
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result;
};

export const getGeminiStream = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are TechTrain AI, a world-class technical trainer and mentor. Your goal is to help users understand complex technical concepts, programming, machine learning, and system architecture. Provide clear, concise, and accurate explanations. Use code examples where appropriate. Be encouraging and professional.",
    },
    history: history,
  });

  return await chat.sendMessageStream({ message });
};
