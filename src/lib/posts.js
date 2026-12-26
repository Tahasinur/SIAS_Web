import { useApi } from './api';

/** The kinds of post, in the order the News page shows them. */
export const CATEGORIES = {
  event: 'Events',
  announcement: 'Announcements',
  video: 'Videos and podcasts',
  guide: 'Guides',
  achievement: 'Achievements',
  recruitment: 'Recruitment',
  special_day: 'Special days',
  birthday: 'Birthdays',
};

/** What SIAS publishes itself, edited on the admin page. */
export function usePosts() {
  const { data, error, loading, reload } = useApi('/posts');
  const items = data?.items || [];
  return {
    events: items.filter((post) => post.category === 'event'),
    news: items.filter((post) => post.category !== 'event'),
    error,
    loading,
    reload,
  };
}

export function linkLabel({ url, source }) {
  if (/^https:\/\/([a-z-]+\.)?(facebook\.com|fb\.me)\//.test(url)) return url.includes('/reel/') ? 'Watch on Facebook' : 'See on Facebook';
  return source === 'SIAS' ? 'Read more' : `Read on ${source}`;
}
