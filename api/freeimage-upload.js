// Vercel Serverless Function - ESM format (package.json has "type": "module")
// يعمل كـ proxy لـ freeimage.host API لتجاوز CORS في بيئة الإنتاج

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '25mb',
    },
  },
};

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // استخراج البيانات من الـ body
    // Vercel يحلّل application/x-www-form-urlencoded تلقائياً
    const body = req.body || {};
    const source = body.source;
    const key = body.key || '6d207e02198a847aa98d0a2a901485a5';
    const format = body.format || 'json';
    const action = body.action || 'upload';

    if (!source) {
      return res.status(400).json({ error: 'source is required' });
    }

    // إعادة إرسال لـ freeimage.host
    const params = new URLSearchParams();
    params.append('key', key);
    params.append('source', source);
    params.append('format', format);
    params.append('action', action);

    const response = await fetch('https://freeimage.host/api/1/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const text = await response.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error('[freeimage-upload] Invalid JSON response:', text.substring(0, 200));
      return res.status(500).json({ error: 'Invalid response from freeimage.host', raw: text.substring(0, 200) });
    }

    return res.status(200).json(data);
  } catch (err) {
    console.error('[freeimage-upload] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}
