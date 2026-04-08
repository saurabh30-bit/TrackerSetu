import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AnalysisResult } from "../types/complaint";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function analyzeWithGemini(description: string, imageFile?: File): Promise<AnalysisResult | null> {
  if (!GEMINI_API_KEY) return null;

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    
    const textPart = {
      text: `
        Analyze this civic complaint for Kankavli city.
        Description: "${description}"
        
        Classify into one of: pothole, garbage, waterlogging, streetlight, broken road, drainage, building damage, other.
        Assign an urgency score from 1 to 10.
        Assign priority: High (8-10), Medium (5-7), Low (1-4).
        Provide a short explanation.
        
        Return ONLY a JSON object:
        {
          "detectedType": "string",
          "urgencyScore": number,
          "priority": "High" | "Medium" | "Low",
          "explanation": "string"
        }
      `
    };

    const parts: any[] = [textPart];

    if (imageFile) {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve(base64);
        };
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(imageFile);
      });

      parts.push({
        inlineData: {
          mimeType: imageFile.type,
          data: base64Data
        }
      });
    }

    // Use a 25s timeout for the AI call to stay within the 30s global limit
    const responsePromise = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json"
      }
    });

    const response = await Promise.race([
      responsePromise,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('AI analysis timeout')), 25000))
    ]) as GenerateContentResponse;

    const text = response.text;

    if (text) {
      const parsed = JSON.parse(text.trim());
      // Validate schema
      if (
        parsed.detectedType &&
        typeof parsed.urgencyScore === 'number' &&
        parsed.priority &&
        parsed.explanation
      ) {
        return parsed as AnalysisResult;
      }
      console.warn("Gemini returned incomplete JSON:", parsed);
    }
    return null;
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
}
