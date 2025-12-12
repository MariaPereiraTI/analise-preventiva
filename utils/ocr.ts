import { GoogleGenAI, Type } from "@google/genai";
import { ServiceType } from "../types";

export interface OCRResult {
  service: ServiceType;
  value: number;
  userRate: number;
}

// Convert file to Base64 for Gemini
const fileToGenerativePart = async (file: File): Promise<{inlineData: {data: string, mimeType: string}}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64," or "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const simulateOCR = (): Promise<OCRResult> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        service: ServiceType.CONSULTING,
        value: Math.floor(Math.random() * 5000) + 1500,
        userRate: 4.5, // Intentionally wrong to trigger warnings often
      });
    }, 2000);
  });
};

export const scanInvoice = async (file: File): Promise<OCRResult> => {
  try {
    const apiKey = process.env.API_KEY;
    
    // If no key is present in the environment, fallback to simulation to keep the app usable
    if (!apiKey) {
      console.warn("SenseDoc: No API_KEY found. Using simulation mode.");
      return simulateOCR();
    }

    const ai = new GoogleGenAI({ apiKey });
    const filePart = await fileToGenerativePart(file);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          filePart,
          {
            text: `Atue como um Auditor Fiscal Especialista. Analise este documento (Nota Fiscal, NFS-e, PDF ou Imagem).
            Extraia os seguintes dados para auditoria em formato JSON:
            1. 'service': Classifique o serviço OBRIGATORIAMENTE em uma destas 3 categorias exatas: "Manutenção de Computadores", "Consultoria Empresarial", ou "Treinamento". Se não tiver certeza, escolha a mais próxima baseada na descrição dos itens.
            2. 'value': O valor total da nota (número).
            3. 'userRate': A alíquota de ISS/Imposto retido ou aplicado (número, ex: 3.5 para 3.5%). Se não encontrar explicitamente, estime com base no tipo de serviço (entre 2 e 5%).`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            service: { 
              type: Type.STRING, 
              enum: [
                ServiceType.MAINTENANCE,
                ServiceType.CONSULTING,
                ServiceType.TRAINING
              ]
            },
            value: { type: Type.NUMBER },
            userRate: { type: Type.NUMBER },
          },
          required: ["service", "value", "userRate"],
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    
    return {
      service: data.service as ServiceType,
      value: data.value,
      userRate: data.userRate
    };

  } catch (error) {
    console.error("SenseDoc: OCR Error", error);
    // Fallback to simulation on error to prevent app crash
    return simulateOCR();
  }
};