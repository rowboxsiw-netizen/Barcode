
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ProductInfo } from "../types";

export class GeminiService {
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  static async lookupBarcode(barcode: string): Promise<{ product: ProductInfo; sources: any[] }> {
    const ai = this.getAI();
    
    const prompt = `You are a world-class smart product lookup assistant.
    The user has scanned a barcode: ${barcode}
    
    Task:
    1. Identify the official product name.
    2. Identify the brand manufacturer.
    3. Identify the most accurate product category.
    4. Provide a detailed, professional description including key features or specifications.
    5. Suggest a current price range in INR (Indian Rupee).
    6. Find a high-quality, direct public image URL for this specific product.
    
    Return the response strictly in JSON format.
    Use Google Search grounding to ensure the data is accurate for this specific barcode/GTIN.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            barcode: { type: Type.STRING },
            product_name: { type: Type.STRING },
            brand: { type: Type.STRING },
            category: { type: Type.STRING },
            description: { type: Type.STRING },
            suggested_price_min: { type: Type.STRING, nullable: true },
            suggested_price_max: { type: Type.STRING, nullable: true },
            image_url: { type: Type.STRING, nullable: true }
          },
          required: ["barcode", "product_name", "brand", "category"]
        }
      }
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const text = response.text || '{}';
    let product: ProductInfo;
    
    try {
      product = JSON.parse(text) as ProductInfo;
    } catch (e) {
      console.error("Failed to parse product JSON", e);
      product = {
        barcode,
        product_name: "Unknown Product",
        brand: "Unknown",
        category: "General",
        suggested_price_min: null,
        suggested_price_max: null
      };
    }

    return { product, sources };
  }

  static async chatWithAssistant(message: string, context: ProductInfo) {
    const ai = this.getAI();
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: `You are a helpful product expert assistant. 
        Current product context: ${JSON.stringify(context)}. 
        Help the user with queries about this product, its alternatives, usage, or technical specs. 
        Always be polite, concise, and professional.`
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  }
}
