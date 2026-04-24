export async function generateFlashcardsData(fileBase64: string, mimeType: string, language: string = 'en') {
  try {
    const response = await fetch('/api/ai/flashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ fileBase64, mimeType, language })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate flashcards');
    }

    return await response.json();
  } catch (error) {
    console.error("Flashcards Proxy Error:", error);
    throw error;
  }
}

export async function generateMindMapData(fileBase64: string, mimeType: string, language: string = 'en') {
  try {
    const response = await fetch('/api/ai/mindmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ fileBase64, mimeType, language })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate mind map');
    }

    return await response.json();
  } catch (error) {
    console.error("Mind Map Proxy Error:", error);
    throw error;
  }
}

export async function chatWithAI(message: string, history: any[], context: string, language: string) {
  try {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ 
        message, 
        history,
        context,
        language 
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to connect to mrmaks.');
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("Chat Proxy Error:", error);
    throw error;
  }
}
