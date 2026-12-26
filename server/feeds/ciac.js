// ciac.uiu.ac.bd has no API, so its public pages are parsed. An empty result is treated as
// "the page layout changed" and throws, which makes the cache keep serving the last good copy.
import { parse } from 'node-html-parser';
import { fetchUpstream, safeUrl } from './http.js';

const SITE = 'https://ciac.uiu.ac.bd';
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const text = (node) => node?.textContent.replace(/\s+/g, ' ').trim() || null;

/** "4 Dec 2021" -> "2021-12-04" */
export function isoDay(value) {
  const match = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(value || '');
  const month = match ? MONTHS.indexOf(match[2].toLowerCase()) : -1;
  if (month < 0) return null;
  return `${match[3]}-${String(month + 1).padStart(2, '0')}-${match[1].padStart(2, '0')}`;
}

function requireItems(items, page) {
  if (items.length === 0) throw new Error(`No items found on ${SITE}${page}; its layout may have changed`);
  return items;
}

export function parseEvents(html) {
  const items = parse(html).querySelectorAll('a.event-row').map((row) => {
    const year = text(row.closest('section')?.querySelector('h2'));
    const day = row.querySelector('.event-date')?.childNodes[0]?.textContent.trim();
    const date = isoDay(`${day} ${year}`);
    const url = safeUrl(row.getAttribute('href'), SITE);
    return {
      id: `ciac-${url?.split('/').pop()}`,
      source: 'CIAC',
      title: text(row.querySelector('h3')),
      summary: text(row.querySelector('p.mt-1')) || '',
      url,
      image: null,
      publishedAt: null,
      // CIAC publishes a day without a time.
      startsAt: date && `${date}T00:00:00+06:00`,
      endsAt: date && `${date}T23:59:59+06:00`,
      allDay: true,
      venue: text(row.querySelector('p.small')),
      organiser: 'CIAC',
      registrationUrl: null,
    };
  });
  return requireItems(items.filter((item) => item.title && item.url), '/events');
}

export function parseNews(html) {
  const items = parse(html).querySelectorAll('a.story').map((card) => {
    const date = isoDay(text(card.querySelector('p.small')));
    const url = safeUrl(card.getAttribute('href'), SITE);
    return {
      id: `ciac-${url?.split('/').pop()}`,
      source: 'CIAC',
      title: text(card.querySelector('h3')),
      summary: text(card.querySelectorAll('p')[1]) || '',
      url,
      image: safeUrl(card.querySelector('img')?.getAttribute('src'), SITE),
      publishedAt: date && `${date}T00:00:00+06:00`,
    };
  });
  return requireItems(items.filter((item) => item.title && item.url), '/news');
}

export function parseTeam(html) {
  const items = parse(html).querySelectorAll('a.person').map((card) => {
    const roles = card.querySelector('p.soft');
    return {
      name: text(card.querySelector('h3')),
      role: roles?.childNodes.map((node) => node.textContent.trim()).filter(Boolean) || [],
      email: text(card.querySelector('p.mt-1')),
      url: safeUrl(card.getAttribute('href'), SITE),
      image: safeUrl(card.querySelector('img')?.getAttribute('src'), SITE),
    };
  });
  return requireItems(items.filter((item) => item.name), '/about');
}

const page = async (path) => (await fetchUpstream(`${SITE}${path}`)).text();

export const ciacFeeds = {
  news: async () => parseNews(await page('/news')),
  events: async () => parseEvents(await page('/events')),
  team: async () => parseTeam(await page('/about')),
};
