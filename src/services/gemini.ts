import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI lazily to avoid top-level errors if process.env.GEMINI_API_KEY is missing
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // In many deployment environments, you might need VITE_GEMINI_API_KEY
    // but the skill specifically says to use process.env.GEMINI_API_KEY in AI Studio.
    console.warn("GEMINI_API_KEY is not defined in process.env");
  }
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

export async function generateFlashcardsData(fileBase64: string, mimeType: string, language: string = 'en') {
  try {
    const ai = getAI();
    const langInstruction = language === 'ru' 
      ? "Проанализируй этот документ и создай от 5 до 15 флэш-карточек (в зависимости от объема информации) для запоминания ключевых концепций. Вопросы и ответы должны быть МАКСИМАЛЬНО краткими (строго не более 10-15 слов на сторону), чтобы текст идеально помещался на маленькой карточке на экране телефона. Не генерируй длинные абзацы или списки. Верни результат СТРОГО в формате JSON: { \"cards\": [{ \"front\": \"Короткий вопрос\", \"back\": \"Короткий ответ\" }] }. Используй РУССКИЙ язык."
      : "Analyze this document and create 5 to 15 flashcards (depending on the volume of information) to memorize key concepts. Questions and answers MUST be EXTREMELY concise (strictly no more than 10-15 words per side), so the text fits perfectly on a small mobile card screen. Do not generate long paragraphs or lists. Return the result STRICTLY in JSON format: { \"cards\": [{ \"front\": \"Short question\", \"back\": \"Short answer\" }] }. Use ENGLISH.";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        role: "user",
        parts: [
          { inlineData: { data: fileBase64, mimeType: mimeType || "application/pdf" } },
          { text: langInstruction },
        ],
      }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert cognitive architect. Your task is to extract key concepts into flashcards. Output valid JSON matching the schema.",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Flashcards Generation Error:", error);
    throw error;
  }
}

export async function generateMindMapData(fileBase64: string, mimeType: string, language: string = 'en') {
  try {
    const ai = getAI();
    const prompt = language === 'ru'
      ? "Проанализируй этот документ. Создай иерархическую интеллект-карту. Выдели центральную тему, от нее 3-6 основных веток, а от них еще по 2-4 подветки (в зависимости от объема). Верни результат СТРОГО в формате JSON: { \"name\": \"Центральная тема\", \"children\": [ { \"name\": \"Ветка 1\", \"children\": [ { \"name\": \"Подветка 1.1\" } ] } ] }. Используй РУССКИЙ язык."
      : "Analyze this document. Create a hierarchical mind map. Extract the central theme, 3-6 main branches, and 2-4 sub-branches for each (depending on size). Return the result STRICTLY in JSON format: { \"name\": \"Central Theme\", \"children\": [ { \"name\": \"Branch 1\", \"children\": [ { \"name\": \"Sub-branch 1.1\" } ] } ] }. Use ENGLISH.";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        role: "user",
        parts: [
          { inlineData: { data: fileBase64, mimeType: mimeType || "application/pdf" } },
          { text: prompt }
        ]
      }],
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a structural analyst. Your output must be valid JSON matching the requested recursive schema. No conversational text."
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Mind Map Generation Error:", error);
    throw error;
  }
}

export async function chatWithAI(message: string, history: any[], context: string, language: string) {
  try {
    const ai = getAI();
    const systemInstruction = `
      You are "mrmaks", a highly intelligent cognitive assistant.
      Your goal is to help the user understand the following document context:
      ---
      ${context}
      ---
      Always respond in ${language === 'ru' ? 'Russian' : 'English'}.
      Be concise, professional, and insightful. 
    `;

    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: { systemInstruction },
      history: history || []
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Chat AI Error:", error);
    throw error;
  }
}
