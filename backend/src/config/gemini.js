import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY environment variable is missing.');
}

export const ai = new GoogleGenAI({ apiKey: apiKey || 'placeholder-key' });
export const GEMINI_MODEL = 'gemini-2.5-flash';
