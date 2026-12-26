import React, { useState } from 'react';
import NewsCard from '../components/NewsCard';
import PostCard from '../components/PostCard';
import { Button, Page, Status } from '../components/ui';
import { useApi } from '../lib/api';
import { eventDay, newestFirst } from '../lib/dates';
import { CATEGORIES, usePosts } from '../lib/posts';
import { useCampusFeed } from '../lib/useCampusFeeds';

const PREVIEW = 3;

/** A few posts from each category, or every post from the chosen one. */
function SiasPosts() {
  const { news, error, loading, reload } = usePosts();
  const [chosen, setChosen] = useState(null);
  const groups = Object.entries(CATEGORIES)
    .map(([category, label]) => ({ category, label, posts: news.filter((post) => post.category === category) }))
    .filter((group) => group.posts.length > 0);
  if (groups.length === 0) return <Status loading={loading} error={error?.message} onRetry={reload} empty="SIAS has not posted anything yet." />;

  return (
    <>
      <div role="group" aria-label="Show" className="mb-10 flex flex-wrap gap-3">
        {[{ category: null, label: 'All' }, ...groups].map(({ category, label }) => (
          <button key={label} type="button" aria-pressed={chosen === category} onClick={() => setChosen(category)}
            className="min-h-11 rounded-full border-[1.5px] border-navy px-5 py-2 font-semibold text-navy hover:bg-mist aria-pressed:bg-navy aria-pressed:text-white">
            {label}
          </button>
        ))}
      </div>
      {groups.filter((group) => !chosen || group.category === chosen).map(({ category, label, posts }) => (
        <section key={category} className="mb-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6">
            <h2 className="text-2xl font-bold">{label}</h2>
            {!chosen && posts.length > PREVIEW && (
              <Button variant="quiet" aria-label={`See all ${posts.length} in ${label}`} onClick={() => setChosen(category)}>See all {posts.length}</Button>
            )}
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, chosen ? undefined : PREVIEW).map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        </section>
      ))}
    </>
  );
}

function News() {
  const { items, loading, failed, reload } = useCampusFeed('news');
  const notices = useApi('/feeds/uiu/notices');

  return (
    <Page title="News" intro="Announcements, videos and guides from SIAS, and the latest from UIU and CIAC.">
      <SiasPosts />
      <h2 className="mt-16 mb-5 text-2xl font-bold">From UIU and CIAC</h2>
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
