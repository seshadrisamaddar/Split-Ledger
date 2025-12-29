
import { GoogleGenAI, Type } from "@google/genai";
import { AIProcessedExpense, Category, Expense } from "../types";

// Use process.env.API_KEY directly as per SDK guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const processExpenseText = async (text: string, categories: Category[]): Promise<AIProcessedExpense | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract expense details from the following text: "${text}". 
      Return the amount, a category from this list: [${categories.join(', ')}], a brief description, and:
      1. If a person's name is mentioned for splitting (e.g., "split with John"), extract the name.
      2. If a project or group is mentioned (e.g., "for my Paris trip", "monthly budget", "work expense"), extract that as the group.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            category: { type: Type.STRING },
            description: { type: Type.STRING },
            splitFriendName: { type: Type.STRING, description: "Name of the person to split with, if mentioned." },
            group: { type: Type.STRING, description: "Project or group name if identified." }
          },
          required: ["amount", "category", "description"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as AIProcessedExpense;
  } catch (error) {
    console.error("Error processing expense text:", error);
    return null;
  }
};

export const getFinancialInsights = async (expenses: Expense[]): Promise<string> => {
  if (expenses.length === 0) return "Add some expenses to get AI-powered insights!";
  
  try {
    // Corrected e.splitWith to e.splitWithIds.length > 1 (checking if it's shared with others)
    const dataString = expenses.map(e => `${e.date}: ${e.amount} on ${e.category} (${e.description})${e.splitWithIds.length > 1 ? ' (Split)' : ''}${e.group ? ` [Group: ${e.group}]` : ''}`).join('\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Acting as a financial advisor, analyze these expenses and provide a 2-sentence summary of spending habits and one specific actionable tip to save money. Mention if they are spending significantly on specific groups/projects: \n\n${dataString}`,
      config: {
        systemInstruction: "You are a helpful, concise financial assistant. Keep advice brief and professional."
      }
    });

    return response.text || "No insights available at this time.";
  } catch (error) {
    console.error("Error generating insights:", error);
    return "Could not generate insights right now.";
  }
};
