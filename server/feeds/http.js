import { parse } from 'node-html-parser';

const TIMEOUT_MS = 12_000;

export async function fetchUpstream(url, { retries = 1 } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { 'user-agent': 'site-feed-sync/1.0', accept: 'text/html,application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`${url} responded ${response.status}`);
      return response;
    } catch (error) {
      if (attempt >= retries) throw error;
    }
  }
}

/** Visible text of an HTML fragment, with entities decoded and whitespace collapsed. */
export function plainText(html = '') {
  const source = String(html);
  // Most fields are already plain, and starting the HTML parser for each one is slow.
  const text = /[<&]/.test(source) ? parse(source).textContent : source;
  return text.replace(/\s+/g, ' ').trim();
}

export function summarise(text, max = 180) {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,.;:]$/, '')}…`;
}

/** Only http(s) links from upstream pages are ever passed to the browser. */
export function safeUrl(value, base) {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
