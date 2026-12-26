import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parsePortal } from '../feeds/alumniPortal.js';
import { cachedFeed, clearFeedMemory } from '../feeds/cache.js';
import { isoDay, parseEvents, parseNews, parseTeam } from '../feeds/ciac.js';
import { safeUrl, summarise } from '../feeds/http.js';
import { dhakaTime, mapEvent } from '../feeds/uiu.js';
import { useLocalDatabase } from '../devDatabase.js';

test('UIU events convert Dhaka times to UTC and decode titles', () => {
  const event = mapEvent({
    id: 7,
    title: { rendered: 'Seminar on &#8216;Visas&#8217;' },
    content: { rendered: '<p>Bring   your <b>passport</b></p>' },
    link: 'https://www.uiu.ac.bd/event/visas/',
    date_gmt: '2026-12-01T04:00:00',
    acf: { event_date_start: '2026-12-28 10:00:00', event_venue: 'Room 628', registration_url: 'javascript:alert(1)' },
  });
  assert.equal(event.title, 'Seminar on ‘Visas’');
  assert.equal(event.summary, 'Bring your passport');
  assert.equal(event.startsAt, '2026-12-28T04:00:00.000Z');
  assert.equal(event.endsAt, null);
  assert.equal(event.registrationUrl, null, 'script links are dropped');
  assert.equal(dhakaTime('soon'), null);
});

test('CIAC pages are parsed into the shared shape', () => {
  const [event] = parseEvents(`<section><h2>2021</h2><div><a class="event-row" href="/events/fair">
    <p class="event-date">4 Dec<small>Sat</small></p><div><h3>Students&#039; Fair</h3>
    <p class="small soft">Campus</p><p class="mt-1">About the fair</p></div></a></div></section>`);
  assert.equal(event.title, "Students' Fair");
  assert.equal(event.startsAt, '2021-12-04T00:00:00+06:00');
  assert.equal(event.url, 'https://ciac.uiu.ac.bd/events/fair');
  assert.equal(event.venue, 'Campus');

  const [story] = parseNews(`<a class="story" href="/news/visits"><img src="/a.webp">
    <p class="small soft">15 Apr 2026</p><h3>Visits</h3><p class="soft">Delegations</p></a>`);
  assert.equal(story.publishedAt, '2026-04-15T00:00:00+06:00');
  assert.equal(story.summary, 'Delegations');

  const [person] = parseTeam(`<a class="person" href="/team/x"><div><h3>Dr. X</h3>
    <p class="soft small">Director<br>Professor</p></div></a>`);
  assert.deepEqual(person.role, ['Director', 'Professor']);
});

test('a changed CIAC layout is an error, not an empty list', () => {
  assert.throws(() => parseEvents('<main>New design</main>'), /layout may have changed/);
  assert.equal(isoDay('31 Foo 2021'), null);
});

test('portal mentors and stories merge into one record per person', () => {
  const data = JSON.stringify(`x:{"spotlights":[{"name":"Asha  Roy ","batch":"Batch 10","department":"BSCSE","title":"","quote":"Hello","imageUrl":"/uploads/s.jpg","headline":"$undefined"}]}`);
  const people = parsePortal(`<a href="/login"><div><img src="/uploads/m.jpg">
      <span aria-label="Available for mentorship"></span></div><div><h3>Asha Roy</h3><p>Engineer</p></div>
      <span class="truncate">Data &amp; AI</span></a>
    <script>self.__next_f.push([1,${data}])</script>`);
  assert.equal(people.length, 1);
  assert.equal(people[0].name, 'Asha Roy');
  assert.equal(people[0].headline, 'Engineer');
  assert.equal(people[0].story, 'Hello');
  assert.equal(people[0].education, 'BSCSE, Batch 10');
  assert.deepEqual(people[0].topics, ['Data & AI']);
  assert.equal(people[0].photoUrl, 'https://alumni.uiu.ac.bd/uploads/m.jpg');
});

test('the cache serves the last good copy when the source fails, even after a restart', async () => {
  await useLocalDatabase();
  let calls = 0;
  const load = async () => { calls += 1; return [{ id: 1 }]; };
  await Promise.all([cachedFeed('t', load), cachedFeed('t', load)]);
  assert.equal(calls, 1, 'concurrent requests share one upstream call');
  await cachedFeed('t', load);
  assert.equal(calls, 1, 'fresh copies are reused');

  clearFeedMemory(); // a new server process
  const down = async () => { throw new Error('down'); };
  const feed = await cachedFeed('t', down, { force: true });
  assert.deepEqual(feed.items, [{ id: 1 }]);
  assert.equal(feed.stale, true);
  await assert.rejects(cachedFeed('never-loaded', down));
});

test('helpers', () => {
  assert.equal(safeUrl('/a', 'https://x.test'), 'https://x.test/a');
  assert.equal(summarise('one two three', 8), 'one two…');
});
