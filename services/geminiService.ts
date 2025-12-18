import { GoogleGenAI, Type, Schema, Chat } from "@google/genai";
import { CampaignRequest, GeneratedCampaign, ImageSize } from "../types";

// Helper to get a fresh AI instance with the current API key
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for structured campaign text output
const campaignSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    subjectLines: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 catchy, high-conversion subject lines.",
    },
    emailBody: {
      type: Type.STRING,
      description: "The full email body text, formatted with Markdown.",
    },
    visualDescription: {
      type: Type.STRING,
      description: "A detailed prompt describing a photorealistic image to accompany this email.",
    },
  },
  required: ["subjectLines", "emailBody", "visualDescription"],
};

export const generateCampaignText = async (
  req: CampaignRequest
): Promise<GeneratedCampaign> => {
  const modelId = "gemini-3-pro-preview";
  const ai = getAI();
  
  const prompt = `
    Create a high-converting email marketing campaign for:
    Product/Service: ${req.productName}
    Objective: ${req.objective}
    Target Audience: ${req.targetAudience}
    Tone: ${req.tone}

    Output a JSON object containing:
    1. A list of 3 subject lines.
    2. The email body copy (use Markdown for formatting).
    3. A detailed visual description prompt that could be used to generate an image for this email.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: campaignSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No text response from Gemini.");
    
    return JSON.parse(text) as GeneratedCampaign;
  } catch (error) {
    console.error("Error generating campaign text:", error);
    throw error;
  }
};

export const generateCampaignImage = async (
  prompt: string,
  size: ImageSize
): Promise<string> => {
  // Use gemini-2.5-flash-image for 1K (Standard) as it is efficient and generally available.
  // Use gemini-3-pro-image-preview for 2K/4K (High Quality).
  // This helps avoid 403 errors if the user doesn't have permissions for the pro model but still wants basic images.
  const isHighQuality = size === '2K' || size === '4K';
  const modelId = isHighQuality ? "gemini-3-pro-image-preview" : "gemini-2.5-flash-image";
  const ai = getAI();

  try {
    // Construct config dynamically based on model capabilities
    const config: any = {
      imageConfig: {
        aspectRatio: "16:9",
      }
    };

    // imageSize is only supported by gemini-3-pro-image-preview
    if (isHighQuality) {
      config.imageConfig.imageSize = size;
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [{ text: prompt }],
      },
      config: config,
    });

    // Extract image from response parts
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response.");
  } catch (error) {
    console.error("Error generating campaign image:", error);
    throw error;
  }
};

// Chat Service
export const getChatResponse = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  const modelId = "gemini-3-pro-preview";
  const ai = getAI();

  // Re-create chat if it doesn't exist or just use sendMessage with history management manually
  // For simplicity and state management in React, we'll create a new chat instance 
  // or reuse one if we stored it globally, but React state usually owns history.
  // Here we will just use a fresh chat init with history injected.
  
  try {
    const chat = ai.chats.create({
        model: modelId,
        history: history,
        config: {
            systemInstruction: "You are an expert marketing strategist and copywriter. Help the user refine their marketing strategies, answer questions about digital marketing, and improve their campaigns."
        }
    });

    const result = await chat.sendMessage({ message });
    return result.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};