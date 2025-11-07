import { GoogleGenAI, Type } from "@google/genai";
import type { BookLength, BookRecommendation } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "El título del libro recomendado."
    },
    author: {
      type: Type.STRING,
      description: "El autor del libro recomendado."
    },
    justification: {
      type: Type.STRING,
      description: "Una breve justificación de por qué este libro es una buena recomendación para el usuario, en 2 o 3 frases."
    }
  },
  required: ['title', 'author', 'justification'],
};

export const getBookRecommendation = async (
  novelType: string,
  mood: string,
  length: BookLength,
  genre: string,
  nationality: string
): Promise<BookRecommendation> => {

  const lengthText = length === 'larga' ? 'Larga (más de 400 páginas)' : 'Corta (menos de 400 páginas)';

  const prompt = `
    Actúa como un experto bibliotecario y recomendador de libros apasionado. Basado en las siguientes preferencias de un lector, recomienda un único libro que creas que le encantará.

    - Tipo de novela: ${novelType || 'Cualquiera'}
    - Estado de ánimo actual del lector: ${mood}
    - Longitud deseada: ${lengthText}
    - Género preferido: ${genre}
    - Nacionalidad del autor: ${nationality || 'No importa'}

    Tu recomendación debe ser específica y bien fundamentada. Devuelve únicamente un objeto JSON que se ajuste al esquema proporcionado. No incluyas explicaciones adicionales, texto introductorio, ni la palabra "json" o \`\`\` antes o después del objeto JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.9,
      },
    });

    // FIX: Directly parse the text from the response. The Gemini API with a specified JSON schema should return a clean JSON string.
    const recommendation = JSON.parse(response.text) as BookRecommendation;
    return recommendation;
  } catch (error) {
    console.error("Error getting book recommendation from Gemini:", error);
    throw new Error("No se pudo obtener una recomendación. Por favor, revisa tus preferencias y vuelve a intentarlo.");
  }
};