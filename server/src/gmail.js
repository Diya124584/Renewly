
import { analyzeEmail } from './ai.js';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me/messages';

const QUERY =
  'newer_than:1y {subscription renewal renews "free trial" "payment received" "payment failed" billing}';

const decode = (data) =>
  Buffer.from(data, 'base64url').toString('utf8');

function readBody(part, type) {
  if (part.mimeType === type && part.body?.data) {
    return decode(part.body.data);
  }

  return (part.parts ?? [])
    .map(p => readBody(p, type))
    .join(' ');
}

function cleanHtml(html = '') {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#8377;/gi, '₹')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeName(name = '') {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export async function scanGmail(token) {
  if (!token) {
    throw Object.assign(
      new Error('Connect Gmail first.'),
      { status: 400 }
    );
  }

  const get = async (url) => {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      signal: AbortSignal.timeout(15000)
    });

    if (!res.ok) {
      throw Object.assign(
        new Error('Gmail request failed. Reconnect Gmail.'),
        { status: 502 }
      );
    }

    return res.json();
  };

  const list = await get(
    `${API}?maxResults=30&q=${encodeURIComponent(QUERY)}`
  );

  const results = await Promise.all(
    (list.messages ?? []).map(async ({ id }) => {
      try {
        const { payload, snippet } = await get(
          `${API}/${id}?format=full`
        );

        const headers = payload.headers ?? [];

        const header = (name) =>
          headers.find(
            h => h.name.toLowerCase() === name.toLowerCase()
          )?.value ?? '';

        const from = header('from');
        const subject = header('subject');

        const plain = readBody(payload, 'text/plain');
        const html = cleanHtml(readBody(payload, 'text/html'));

        const body = plain.trim() || html || snippet || '';

        const analysis = await analyzeEmail({
          from,
          subject,
          body
        });

        const valid =
          ['subscription', 'trial'].includes(analysis.classification) &&
          analysis.confidence >= 0.75 &&
          analysis.evidence.length > 0 &&
          analysis.name.length > 0;

        if (!valid) return null;

        return {
          id,
          sender: from,
          subject,
          ...analysis
        };

      } catch (error) {
        console.error(`Email ${id} failed:`, error.message);
        return null;
      }
    })
  );

  // Remove duplicate emails for the same service and plan.
  const unique = new Map();

  for (const item of results.filter(Boolean)) {
    const key = [
      normalizeName(item.name),
      normalizeName(item.planName)
    ].join('-');

    const existing = unique.get(key);

    if (!existing || item.confidence > existing.confidence) {
      unique.set(key, item);
    }
  }

  return [...unique.values()];
}
