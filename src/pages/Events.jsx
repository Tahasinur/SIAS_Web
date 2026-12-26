import React, { useState } from 'react';
import EventCard from '../components/EventCard';
import { Button, Page, Status } from '../components/ui';
import { splitEvents } from '../lib/dates';
import { usePosts } from '../lib/posts';
import { useCampusFeed } from '../lib/useCampusFeeds';

const PAGE_SIZE = 9;

function Events() {
  const sias = usePosts();
  const campus = useCampusFeed('events');
  const [shown, setShown] = useState(PAGE_SIZE);
  const { upcoming, past } = splitEvents(sias.events);
  const elsewhere = splitEvents(campus.items).upcoming;
  const grid = 'grid gap-5 md:grid-cols-2 lg:grid-cols-3';

  return (
    <Page title="Events" intro="Seminars, webinars, workshops and gatherings by SIAS since 2020. Times are in Dhaka time.">
      <h2 className="mb-5 text-2xl font-bold">Upcoming</h2>
      {upcoming.length > 0
        ? <div className={grid}>{upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div>
        : <Status loading={sias.loading} error={sias.error?.message} onRetry={sias.reload} empty="No SIAS events are planned right now." />}

      {elsewhere.length > 0 && (
        <>
          <h2 className="mt-16 mb-5 text-2xl font-bold">Also coming up at UIU and CIAC</h2>
          <div className={grid}>{elsewhere.map((event) => <EventCard key={event.id} event={event} />)}</div>
        </>
      )}

      {past.length > 0 && (
        <>
          <h2 className="mt-16 mb-5 text-2xl font-bold">Past</h2>
          <div className={grid}>{past.slice(0, shown).map((event) => <EventCard key={event.id} event={event} past />)}</div>
          {past.length > shown && <Button className="mt-8" onClick={() => setShown(shown + PAGE_SIZE)}>Show more</Button>}
        </>
      )}
    </Page>
  );
}

export default Events;
