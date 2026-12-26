import React, { useState } from 'react';
import EventCard from '../components/EventCard';
import { Button, Page, Status } from '../components/ui';
import { splitEvents } from '../lib/dates';
import { useCampusFeed } from '../lib/useCampusFeeds';

const PAGE_SIZE = 9;

function Events() {
  const { items, loading, failed, reload } = useCampusFeed('events');
  const [shown, setShown] = useState(PAGE_SIZE);
  const { upcoming, past } = splitEvents(items);
  const grid = 'grid gap-5 md:grid-cols-2 lg:grid-cols-3';

  return (
    <Page title="Events" intro="Seminars, fairs and workshops from UIU and CIAC. Times are in Dhaka time.">
      {failed.length > 0 && (
        <div className="mb-8"><Status error={`Events from ${failed.join(' and ')} could not be loaded.`} onRetry={reload} /></div>
      )}
      <h2 className="mb-5 text-2xl font-bold">Upcoming</h2>
      {upcoming.length > 0
        ? <div className={grid}>{upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div>
        : <Status loading={loading} empty="No upcoming events are listed right now." />}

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
