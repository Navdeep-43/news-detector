import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface FactCheckResult {
  verdict: "Real" | "Fake" | "Misleading";
  confidenceScore: number;
  redFlags: string[];
  explanation: string;
}

export async function checkFact(input: string): Promise<FactCheckResult> {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Text to analyze: ${input}`,
    config: {
      systemInstruction: `Act as an expert investigative journalist and fact-checker. 
Analyze the provided text for:
1. Verifiability: Are there names, dates, or specific locations?
2. Tone: Is it overly emotional, sensational (clickbait), or neutral?
3. Logic: Does the claim contradict known scientific or historical facts?

Return the result in JSON format with the following structure:
- verdict: "Real", "Fake", or "Misleading"
- confidenceScore: number (0-100)
- redFlags: string[] (List any issues found)
- explanation: string (A brief summary of why)`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verdict: {
            type: Type.STRING,
            enum: ["Real", "Fake", "Misleading"],
          },
          confidenceScore: {
            type: Type.NUMBER,
          },
          redFlags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          explanation: {
            type: Type.STRING,
          }
        },
        required: ["verdict", "confidenceScore", "redFlags", "explanation"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as FactCheckResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return {
      verdict: "Misleading",
      confidenceScore: 0,
      redFlags: ["System error occurred"],
      explanation: "An error occurred while analyzing the content."
    };
  }
}
