import React from 'react';
import NewsCard from '../components/NewsCard';
import { Page, Status } from '../components/ui';
import { useApi } from '../lib/api';
import { eventDay, newestFirst } from '../lib/dates';
import { useCampusFeed } from '../lib/useCampusFeeds';

function News() {
  const { items, loading, failed, reload } = useCampusFeed('news');
  const notices = useApi('/feeds/uiu/notices');

  return (
    <Page title="News" intro="The latest from UIU and CIAC, straight from their websites.">
      {failed.length > 0 && (
        <div className="mb-8"><Status error={`News from ${failed.join(' and ')} could not be loaded.`} onRetry={reload} /></div>
      )}
      <Status loading={loading && items.length === 0} />
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {newestFirst(items).map((item) => <NewsCard key={item.id} item={item} />)}
      </div>
      {notices.data?.items.length > 0 && (
        <section className="mt-16 rounded-3xl bg-mist p-6 md:p-10">
          <h2 className="text-2xl font-bold">UIU notices</h2>
          <ul className="mt-4 divide-y divide-line/50">
            {notices.data.items.map((notice) => (
              <li key={notice.id} className="grid gap-1 py-3 md:grid-cols-[12rem_1fr]">
                <span className="text-muted">{eventDay(notice.publishedAt)}</span>
                <a href={notice.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline-offset-4 hover:underline">{notice.title}</a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

export default News;
