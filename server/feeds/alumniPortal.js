// Reads only what alumni.uiu.ac.bd shows to every visitor on its home page: featured mentors and
// the spotlight stories alumni opted in to. The directory, contact details and mentorship booking
// are reserved for signed-in graduates (https://alumni.uiu.ac.bd/privacy) and are not touched.
import { parse } from 'node-html-parser';
import { fetchUpstream, safeUrl } from './http.js';

export const PORTAL_URL = 'https://alumni.uiu.ac.bd';

const clean = (value) =>
  typeof value === 'string' && value !== '$undefined' ? value.replace(/\s+/g, ' ').trim() || null : null;

export const nameKey = (name) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const MENTOR_BADGE = 'Available for mentorship';

/** Just the section that lists mentors: parsing the whole page takes ten times as long. */
function mentorSection(html) {
  const page = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  const start = page.lastIndexOf('<section', page.indexOf(MENTOR_BADGE));
  const end = page.indexOf('</section>', page.lastIndexOf(MENTOR_BADGE));
  return start < 0 || end < 0 ? page : page.slice(start, end);
}

function parseMentors(html) {
  return parse(mentorSection(html))
    .querySelectorAll(`[aria-label="${MENTOR_BADGE}"]`)
    .map((badge) => badge.closest('a'))
    .filter(Boolean)
    .map((card) => ({
      name: clean(card.querySelector('h3')?.textContent),
      photoUrl: safeUrl(card.querySelector('img')?.getAttribute('src'), PORTAL_URL),
      headline: clean(card.querySelector('h3 + p')?.textContent),
      topics: card.querySelectorAll('span.truncate').map((tag) => clean(tag.textContent)).filter(Boolean),
    }))
    .filter((mentor) => mentor.name);
}

function parseStories(html) {
  // The story carousel is rendered in the browser, so its text only exists in the page's data.
  const data = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)]
    .map((match) => JSON.parse(match[1]))
    .join('');
  const marker = '"spotlights":';
  const start = data.indexOf(marker);
  const end = data.indexOf('}]', start);
  if (start < 0 || end < 0) return [];
  return JSON.parse(data.slice(start + marker.length, end + 2))
    .map((story) => ({
      name: clean(story.name),
      photoUrl: safeUrl(clean(story.imageUrl), PORTAL_URL),
      headline: clean(story.title),
      education: [clean(story.department), clean(story.batch)].filter(Boolean).join(', ') || null,
      story: clean(story.quote),
    }))
    .filter((story) => story.name);
}

/** One record per person; someone can be both a mentor and a spotlight. */
export function parsePortal(html) {
  const people = new Map();
  for (const person of [...parseStories(html), ...parseMentors(html)]) {
    const key = nameKey(person.name);
    const known = people.get(key) || { key, headline: null, education: null, story: null, topics: [] };
    const found = Object.fromEntries(Object.entries(person).filter(([, value]) => value?.length));
    people.set(key, { ...known, ...found });
  }
  return [...people.values()];
}

export async function fetchPortalAlumni() {
  return parsePortal(await (await fetchUpstream(PORTAL_URL)).text());
}
