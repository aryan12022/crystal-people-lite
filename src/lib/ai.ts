/**
 * Server-side AI helper supporting Google Gemini (free tier) and Groq (free tier).
 * Never exposes API keys to the browser.
 */

export async function callFreeAiJson<T>(
  systemPrompt: string,
  userPrompt: string,
): Promise<{data: T; provider: 'gemini' | 'groq'} | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (geminiKey) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{text: `${systemPrompt}\n\n${userPrompt}`}],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      },
    );

    if (res.ok) {
      const json = (await res.json()) as {
        candidates?: Array<{content?: {parts?: Array<{text?: string}>}}>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return {data: JSON.parse(text) as T, provider: 'gemini'};
      }
    }
  }

  if (groqKey) {
    const res = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.3,
          response_format: {type: 'json_object'},
          messages: [
            {role: 'system', content: systemPrompt},
            {role: 'user', content: userPrompt},
          ],
        }),
      },
    );

    if (res.ok) {
      const json = (await res.json()) as {
        choices?: Array<{message?: {content?: string}}>;
      };
      const text = json.choices?.[0]?.message?.content;
      if (text) {
        return {data: JSON.parse(text) as T, provider: 'groq'};
      }
    }
  }

  return null;
}
