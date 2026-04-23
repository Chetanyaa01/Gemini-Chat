import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export async function sendMessage(history: Message[], userInput: string): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are a helpful and intelligent AI assistant. Provide concise and accurate responses. Format your output using Markdown where appropriate.",
      },
      history: history,
    });

    const response: GenerateContentResponse = await chat.sendMessage({
      message: userInput,
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    throw error;
  }
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';
  path: string | null;
  authInfo: any;
}

// Helper to handle potential future Firestore integration errors 
// (though we aren't using Firestore yet, it's good practice in this template)
export function handleFirestoreError(error: any): never {
  throw JSON.stringify({
    error: error.message || "Unknown Firestore error",
    operationType: 'write',
    path: null,
    authInfo: null
  });
}
