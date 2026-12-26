import { query } from './db.js';
import { siasPosts } from './siasPosts.js';

export const POST_CATEGORIES = [
  'event', 'announcement', 'achievement', 'video', 'guide', 'recruitment', 'special_day', 'birthday',
];

// The names match the UIU and CIAC feeds, so one card can show an event from any source.
const PUBLIC_COLUMNS = `id, 'SIAS' as source, category, title, summary, url,
  registration_url as "registrationUrl", starts_at as "startsAt", ends_at as "endsAt",
  all_day as "allDay", venue, speaker, published_at as "publishedAt"`;
const NEWEST_FIRST = 'coalesce(starts_at, published_at) desc nulls last, created_at desc, title';

export const listPosts = () => query(`select ${PUBLIC_COLUMNS} from posts where published order by ${NEWEST_FIRST}`);

export const listAllPosts = () =>
  query(`select ${PUBLIC_COLUMNS}, published from posts order by published, ${NEWEST_FIRST}`);

const values = (post) => [
  post.category, post.title, post.summary, post.url, post.registrationUrl, post.startsAt, post.endsAt,
  post.allDay, post.venue, post.speaker, post.publishedAt, post.published,
];

export async function addPost(post) {
  const [row] = await query(
    `insert into posts (category, title, summary, url, registration_url, starts_at, ends_at, all_day,
       venue, speaker, published_at, published)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     returning ${PUBLIC_COLUMNS}, published`,
    values(post),
  );
  return row;
}

export async function updatePost(id, post) {
  const [row] = await query(
    `update posts set category = $1, title = $2, summary = $3, url = $4, registration_url = $5,
       starts_at = $6, ends_at = $7, all_day = $8, venue = $9, speaker = $10, published_at = $11,
       published = $12, updated_at = now()
     where id = $13 returning ${PUBLIC_COLUMNS}, published`,
    [...values(post), id],
  );
  return row || null;
}

export async function removePost(id) {
  const [row] = await query('delete from posts where id = $1 returning id', [id]);
  return Boolean(row);
}

/** Adds the posts collected from the SIAS Facebook page. Ones already in the database stay as they are. */
export async function seedPosts() {
  const rows = await query(
    `insert into posts (seed_key, category, title, summary, url, registration_url, starts_at, ends_at,
       all_day, venue, speaker, published_at, published)
     select "key", category, title, summary, url, null, "startsAt", "endsAt",
       coalesce("allDay", false), venue, speaker, "publishedAt", true
     from jsonb_to_recordset($1::jsonb) as seed("key" text, category text, title text, summary text, url text,
       "startsAt" timestamptz, "endsAt" timestamptz, "allDay" boolean, venue text, speaker text,
       "publishedAt" timestamptz)
     on conflict (seed_key) do nothing
     returning id`,
    [JSON.stringify(siasPosts)],
  );
  return rows.length;
}
