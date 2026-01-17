
import { GoogleGenAI, Type } from "@google/genai";
import { Invoice } from "../types";

export const extractInvoiceData = async (base64Image: string): Promise<Partial<Invoice>> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Detectar el mimeType real del base64
    const mimeMatch = base64Image.match(/^data:([^;]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const imageData = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Cambiado a Pro para mejor precisión en extracción de imágenes
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageData,
            },
          },
          {
            text: "Extrae toda la información de esta factura y devuélvela estrictamente en formato JSON siguiendo el esquema proporcionado. Identifica si es exenta de IVA (is_vat_exempt). Si falta un campo, ponlo como null. No incluyas explicaciones ni bloques de código markdown, solo el objeto JSON puro.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        thinkingConfig: { thinkingBudget: 2000 }, // Añadido presupuesto de pensamiento para análisis detallado
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            invoice_number: { type: Type.STRING },
            date: { type: Type.STRING },
            customer: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                id: { type: Type.STRING },
                address: { type: Type.STRING },
                city: { type: Type.STRING },
                phone: { type: Type.STRING },
                email: { type: Type.STRING },
              },
              required: ["name", "id"]
            },
            advisor: { type: Type.STRING },
            payment_method: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit_price: { type: Type.NUMBER },
                  total: { type: Type.NUMBER },
                }
              }
            },
            subtotal: { type: Type.NUMBER },
            vat: { type: Type.NUMBER },
            total: { type: Type.NUMBER },
            is_vat_exempt: { type: Type.BOOLEAN }
          }
        }
      }
    });

    // Limpiar la respuesta de posibles artefactos de Markdown si el modelo los incluye a pesar de la instrucción
    let cleanText = response.text || '';
    if (cleanText.includes('```')) {
      cleanText = cleanText.replace(/```json/g, '').replace(/```/g, '').trim();
    }

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Error extraction invoice:", error);
    throw error;
  }
};
