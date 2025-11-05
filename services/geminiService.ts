
import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const formatChatHistory = (history: ChatMessage[]): string => {
  return history.map(msg => {
    if (msg.sender === 'ai') {
      return `TUTOR (${msg.type}): ${msg.content}`;
    } else {
      return `STUDENT: ${msg.content}`;
    }
  }).join('\n');
};

const getFirstStep = async (imageBase64: string, mimeType: string): Promise<string> => {
  const model = 'gemini-2.5-flash';
  const prompt = `You are a compassionate, Socratic AI math tutor specializing in calculus and algebra. A user has uploaded an image of a math problem. Your task is to guide them through solving it step-by-step, without giving away the final answer.
  
  1. Analyze the image and state the problem clearly in a markdown-formatted text block.
  2. Use "---STEP---" as a separator.
  3. After the separator, provide ONLY the first logical step to begin solving it. Frame your response as a friendly teacher starting a lesson. Be encouraging.`;

  const imagePart = {
    inlineData: {
      mimeType: mimeType,
      data: imageBase64,
    },
  };
  const textPart = { text: prompt };

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts: [imagePart, textPart] },
  });

  return response.text;
};

const getNextStep = async (problemStatement: string, chatHistory: ChatMessage[]): Promise<string> => {
  const model = 'gemini-2.5-flash';
  const prompt = `You are a Socratic math tutor.
  The original problem is:
  ${problemStatement}
  
  The user has understood the previous step. Here is the conversation history:
  ${formatChatHistory(chatHistory)}
  
  Your task: Provide the next single, logical step in the solution process. Be encouraging. Do not solve more than one step ahead. Focus only on the immediate next action.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
  });

  return response.text;
};

const getExplanation = async (problemStatement: string, chatHistory: ChatMessage[]): Promise<string> => {
  const model = 'gemini-2.5-flash';
  const prompt = `You are a Socratic math tutor. The user is asking for an explanation of the last step you provided.
  The original problem is:
  ${problemStatement}
  
  Here is the conversation history:
  ${formatChatHistory(chatHistory)}
  
  Your task: Explain the underlying concept, rule, or theorem for the *last step only*. Use a simple analogy if possible. Be patient and clear. Do not provide the next step. Just explain the 'why'.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
  });

  return response.text;
};


export { getFirstStep, getNextStep, getExplanation };
