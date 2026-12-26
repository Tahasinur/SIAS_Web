import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Field, Page, Status } from '../components/ui';
import { scholarships } from '../data/content';
import { useApi } from '../lib/api';
import { usePosts } from '../lib/posts';
import { useCampusFeed } from '../lib/useCampusFeeds';

const has = (term, ...values) => values.flat().some((value) => value?.toLowerCase().includes(term));
const linkClass = 'link text-lg';

function Search() {
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const term = query.toLowerCase();
  const alumni = useApi('/alumni');
  const sias = usePosts();
  const events = useCampusFeed('events');
  const news = useCampusFeed('news');
  const loading = Boolean(term) && (alumni.loading || sias.loading || events.loading || news.loading);

  const search = (event) => {
    event.preventDefault();
    setParams({ q: new FormData(event.currentTarget).get('q').trim() });
  };

  const groups = !term ? [] : [
    {
      title: 'Scholarships',
      results: scholarships
        .filter((item) => has(term, item.title, item.description, item.location, item.level))
        .map((item) => ({ key: item.slug, title: item.title, note: item.description, to: `/scholarships#${item.slug}` })),
    },
    {
      title: 'Alumni',
      results: (alumni.data?.items || [])
        .filter((item) => has(term, item.name, item.headline, item.education, item.location, item.topics))
        .map((item) => ({
          key: item.id,
          title: item.name,
          note: item.headline || item.education || item.topics.join(', '),
          to: item.acceptsSessions ? `/alumni/${item.id}` : `/alumni?q=${encodeURIComponent(item.name)}`,
        })),
    },
    ...[['Events', [...sias.events, ...events.items], '/events'], ['News', [...sias.news, ...news.items], '/news']].map(([title, items, page]) => ({
      title,
      results: items
        .filter((item) => has(term, item.title, item.summary, item.venue, item.speaker))
        .map((item) => ({ key: item.id, title: item.title, note: item.summary, href: item.url, to: item.url ? null : page })),
    })),
  ].filter((group) => group.results.length > 0);

  return (
    <Page title={query ? `Results for “${query}”` : 'Search'}>
      <form role="search" onSubmit={search} className="mb-12 flex max-w-2xl flex-wrap items-end gap-3">
        <Field key={query} label="Search the site" name="q" type="search" required defaultValue={query} className="min-w-0 grow basis-60" />
        <Button type="submit" className="min-h-12">Search</Button>
      </form>
      {groups.map(({ title, results }) => (
        <section key={title} className="mb-12">
          <h2 className="text-2xl font-bold">{title}</h2>
          <ul className="mt-4 space-y-5">
            {results.map(({ key, title: name, note, to, href }) => (
              <li key={key} className="max-w-3xl">
                {to
                  ? <Link to={to} className={linkClass}>{name}</Link>
                  : <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{name}</a>}
                <p className="text-muted">{note}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Status loading={loading} />
      {!loading && groups.length === 0 && (
        <Status empty={query ? 'Nothing matched. Try one word, such as a country or a topic.' : 'Try a country, a scholarship or a name.'} />
      )}
    </Page>
  );
}

export default Search;
