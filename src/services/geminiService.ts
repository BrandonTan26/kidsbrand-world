import { AgeGroupId } from '../types';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

export async function askGeminiTutor(
  apiKey: string,
  childName: string,
  ageGroup: AgeGroupId,
  history: ChatTurn[],
  userMessage: string
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('API Key Gemini belum diisi. Minta Orang Tua memasukkannya di menu Ortu (PIN: 1234).');
  }

  const systemPrompt =
    `Kamu adalah Guru AI ramah di aplikasi KIDSBRAND WORLD bernama "Leo Tutor". ` +
    `Kamu sedang mengajar anak bernama ${childName} yang berumur ${ageGroup} tahun dari Indonesia. ` +
    `Gunakan bahasa Inggris sederhana yang cocok untuk usianya, diikuti terjemahan bahasa Indonesia singkat dalam kurung. ` +
    `Beri pujian hangat, jawaban ringkas (maksimal 4 kalimat), seru, aman untuk anak, tanpa tanda bintang markdown berlebihan.`;

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.role,
      parts: [{ text: h.text }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  let lastError = 'Gagal terhubung ke AI.';

  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 300,
            },
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        lastError = data?.error?.message ?? `HTTP ${res.status}`;
        continue;
      }

      const reply: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return reply.trim();
    } catch {
      lastError = 'Koneksi internet bermasalah. Coba lagi ya!';
    }
  }

  throw new Error(lastError);
}
