export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Faqat POST' });
  const prompt = req.body && req.body.prompt;
  if (!prompt) return res.status(400).json({ error: 'Tavsif yozilmagan' });
  try {
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(500).json({ error: (data.error && data.error.message) || 'Gemini xatosi' });
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content.parts) || [];
    const img = parts.find(p => p.inlineData || p.inline_data);
    if (!img) return res.status(500).json({ error: "Rasm qaytmadi, tavsifni o'zgartirib ko'ring" });
    const d = img.inlineData || img.inline_data;
    return res.status(200).json({ image: d.data, mimeType: d.mimeType || d.mime_type });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
