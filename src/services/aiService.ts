import { GoalType } from '@/types';

export interface SuggestedTask {
  title: string;
  description: string;
}

const MODEL = 'gemini-3.5-flash-lite';

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
}

export async function suggestTasksForGoal(input: {
  title: string;
  description: string;
  type: GoalType;
  deadline: string | null;
}): Promise<SuggestedTask[]> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Add EXPO_PUBLIC_GEMINI_API_KEY to .env and restart Expo.');
  }

  const deadlineLine = input.deadline
    ? `Deadline: ${input.deadline}.`
    : 'No deadline.';
  const descriptionLine = input.description.trim()
    ? `Description: ${input.description.trim()}`
    : 'No extra description.';

  const prompt = [
    'Break this goal into 5 concrete tasks a person can finish.',
    'Each task needs a short title (under 80 characters) and one sentence of description.',
    'Return only a JSON array of objects with "title" and "description".',
    `Goal type: ${input.type}.`,
    `Title: ${input.title.trim()}`,
    descriptionLine,
    deadlineLine,
  ].join('\n');

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  title: { type: 'STRING' },
                  description: { type: 'STRING' },
                },
                required: ['title', 'description'],
              },
            },
          },
        }),
      },
    );
  } catch {
    throw new Error('Could not reach Gemini. Check your connection and try again.');
  }

if (!response.ok) {
    const errData = await response.json().catch(() => null);
    const detail = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini error: ${detail}`);
  }

  let payload: GeminiResponse;
  try {
    payload = (await response.json()) as GeminiResponse;
  } catch {
    throw new Error('Gemini returned a response Questly could not read.');
  }

  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini did not return any tasks. Try again.');
  }

  return parseSuggestedTasks(text);
}

function parseSuggestedTasks(text: string): SuggestedTask[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Gemini returned tasks Questly could not read.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Gemini returned tasks Questly could not read.');
  }

  const tasks = parsed
    .map((item): SuggestedTask | null => {
      if (!item || typeof item !== 'object') return null;
      const record = item as { title?: unknown; description?: unknown };
      const title = typeof record.title === 'string' ? record.title.trim() : '';
      const description =
        typeof record.description === 'string' ? record.description.trim() : '';
      if (!title) return null;
      return { title: title.slice(0, 80), description: description.slice(0, 240) };
    })
    .filter((task): task is SuggestedTask => task !== null)
    .slice(0, 6);

  if (tasks.length === 0) {
    throw new Error('Gemini did not return any tasks. Try again.');
  }

  return tasks;
}
