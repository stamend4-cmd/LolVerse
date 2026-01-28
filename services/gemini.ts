
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Use direct API key from environment and follow initialization guidelines
export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFunnyImagePrompt = async (): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a short, bizarre, and funny visual description for a "meme template". Example: "A cat in a business suit holding a spreadsheet while looking out a window rainily". Just the description.',
  });
  // Fix: Access .text property directly (not a method)
  return response.text || 'A funny monkey wearing a tiny hat';
};

export const generateImageForChaos = async (prompt: string): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Create a funny, high-quality, cinematic meme-style template image of: ${prompt}.` }]
    },
    config: {
      imageConfig: { aspectRatio: "1:1" }
    }
  });

  // Fix: Correctly extract image data from candidates parts as per SDK guidelines
  for (const part of response.candidates?.[0]?.content.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return 'https://picsum.photos/400/400';
};

export const remixImageChaos = async (base64Image: string, chaosPrompt: string): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: 'image/png'
          }
        },
        { text: `Remix this image to make it more chaotic based on this theme: ${chaosPrompt}. Change the elements but keep the core composition funny.` }
      ]
    }
  });

  // Fix: Correctly extract image data from candidates parts as per SDK guidelines
  for (const part of response.candidates?.[0]?.content.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return base64Image;
};

export const generateDramaScenario = async (): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a tiny, insignificant "first world problem" that people love to overreact to. Example: "They put my dressing on the side instead of mixed in" or "The airplane Wi-Fi is only fast enough for email, not Netflix." Just the problem.',
  });
  // Fix: Access .text property directly
  return response.text || "My favorite spoon is in the dishwasher.";
};

export const getDramaVerdict = async (problem: string, level: number): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Someone is reacting to this problem: "${problem}". They chose a Meltdown Level of ${level}/100. Give a 1-sentence hilarious verdict on their reaction level. If it's high, encourage the chaos. If it's low, mock their lack of passion.`,
  });
  // Fix: Access .text property directly
  return response.text || "Reasonable. But where's the fire?";
};

export const generateFakeFact = async (): Promise<{ statement: string, isReal: boolean, explanation: string }> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a Fake Fact or Obscure Real Fact as JSON.',
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          statement: { type: Type.STRING },
          isReal: { type: Type.BOOLEAN },
          explanation: { type: Type.STRING }
        },
        required: ['statement', 'isReal', 'explanation']
      }
    }
  });
  try {
    // Fix: Access .text property directly and trim for parsing
    return JSON.parse(response.text?.trim() || '{}');
  } catch (e) {
    return { statement: "Cats are liquid.", isReal: true, explanation: "Confirmed by science." };
  }
};

export const generateBlurryImagePrompt = async (): Promise<{ prompt: string, answer: string }> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate image prompt and answer JSON.',
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          answer: { type: Type.STRING }
        },
        required: ['prompt', 'answer']
      }
    }
  });
  try {
    // Fix: Access .text property directly and trim for parsing
    return JSON.parse(response.text?.trim() || '{}');
  } catch (e) {
    return { prompt: "A robot", answer: "Robot" };
  }
};

export const generateWrongQuestion = async (): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a Wrong Answers Only question.',
  });
  // Fix: Access .text property directly
  return response.text || "What is a potato?";
};

export const generateHotTake = async (): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a hot take.',
  });
  // Fix: Access .text property directly
  return response.text || "Milk before cereal is okay.";
};

export const generateRelatableMoment = async (): Promise<string> => {
  // Fix: Directly use the initialized 'ai' instance
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: 'Generate a relatable moment.',
  });
  // Fix: Access .text property directly
  return response.text || "Forgetting why you entered a room.";
};
