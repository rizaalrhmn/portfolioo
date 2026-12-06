// Vercel Serverless Function (Node.js runtime): /api/lead
// Validates contact form submissions, applies IP rate limiting, and sends a WhatsApp alert via CallMeBot.

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 5;
const ipHits = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.reject(new Error('Invalid JSON'));
    }
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32768) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
  }

  if (String((body && body.botcheck) || '').trim() !== '') {
    return res.status(400).json({ ok: false, error: 'Invalid submission' });
  }

  const name = String((body && body.name) || '').trim();
  const email = String((body && body.email) || '').trim();
  const services = String((body && body.services) || '').trim();
  const message = String((body && body.message) || '').trim();
  const page = String((body && body.page) || '/').trim() || '/';

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Valid name and email are required' });
  }
  if (!message || message.length > 2000) {
    return res.status(400).json({ ok: false, error: 'Message must be 1 to 2000 characters' });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many requests' });
  }

  const phone = process.env.CALLMEBOT_PHONE;
  const apikey = process.env.CALLMEBOT_APIKEY;
  if (!phone || !apikey) {
    return res.status(503).json({ ok: false, error: 'Notification service unavailable' });
  }

  const text = [
    'New lead from rizalrhmn.com',
    `Name: ${name}`,
    `Email: ${email}`,
    `Services: ${services || 'Not specified'}`,
    `Message: ${message}`,
    `Page: ${page}`,
  ].join('\n');

  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const resp = await fetch(url, { method: 'GET', signal: controller.signal });
    const respText = await resp.text();
    const hasApiError = /apikey is invalid|^\s*error\b/i.test(respText);
    if (!resp.ok || hasApiError) {
      return res.status(502).json({ ok: false, error: 'Upstream notification failed' });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: 'Upstream notification failed' });
  } finally {
    clearTimeout(timer);
  }
};

module.exports._resetRateLimit = () => ipHits.clear();
