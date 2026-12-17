const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = 'gemini-3.5-flash-lite';

export async function analyzeReview({ employeeName, outputQuality, attendance, teamwork, comment }) {
  if (!GEMINI_API_KEY) {
    throw new Error('Missing VITE_GEMINI_API_KEY in .env file.');
  }

  const prompt = `
You are an HR Performance Review Coach helping a manager write fair, specific, and constructive monthly performance feedback at a cold-chain logistics company (Crystal Group).

Analyze this draft review:
- Employee: ${employeeName}
- Output Quality score (1-5): ${outputQuality}
- Attendance score (1-5): ${attendance}
- Teamwork score (1-5): ${teamwork}
- Manager's draft comment: "${comment}"

Return ONLY a valid JSON object (no markdown fences, no extra text) with these exact 3 keys:
{
  "consistency_check": "Flag clearly if the comment contradicts any score (especially scores of 1-2 or 5). If they align well, write 'Scores and comment align well.'",
  "specificity_tip": "One short, actionable tip to make the feedback more specific or constructive (max 20 words).",
  "suggested_comment": "A polished, professional 2-3 sentence rewrite that accurately reflects the exact scores given."
}
`.trim();

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('No response received from Gemini.');
  }

  return JSON.parse(rawText);
}