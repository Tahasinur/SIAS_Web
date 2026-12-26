// www.uiu.ac.bd runs WordPress, so its content comes from the official public REST API.
import { fetchUpstream, plainText, safeUrl, summarise } from './http.js';

const API = 'https://www.uiu.ac.bd/wp-json/wp/v2';

async function list(type, perPage) {
  const url = `${API}/${type}?per_page=${perPage}&_embed=wp:featuredmedia`;
  const items = await (await fetchUpstream(url)).json();
  if (!Array.isArray(items)) throw new Error(`Unexpected ${type} response from uiu.ac.bd`);
  return items;
}

/** WordPress stores event times as Dhaka wall-clock time: "2026-12-28 10:00:00". */
export function dhakaTime(value) {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value.replace(' ', 'T')}+06:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function common(item) {
  return {
    id: `uiu-${item.id}`,
    source: 'UIU',
    title: plainText(item.title?.rendered),
    summary: summarise(plainText(item.excerpt?.rendered || item.content?.rendered)),
    url: safeUrl(item.link),
    image: safeUrl(item._embedded?.['wp:featuredmedia']?.[0]?.source_url),
    publishedAt: item.date_gmt ? `${item.date_gmt}Z` : null,
  };
}

export const mapNews = common;

export function mapEvent(item) {
  const acf = item.acf || {};
  return {
    ...common(item),
    startsAt: dhakaTime(acf.event_date_start),
    endsAt: dhakaTime(acf.event_date_end),
    venue: plainText(acf.event_venue) || null,
    organiser: plainText(acf.event_organizer) || null,
    registrationUrl: safeUrl(acf.registration_url),
  };
}

export const uiuFeeds = {
  news: async () => (await list('news', 12)).map(mapNews),
  notices: async () => (await list('notice', 10)).map(common),
  events: async () => (await list('event', 24)).map(mapEvent),
};
