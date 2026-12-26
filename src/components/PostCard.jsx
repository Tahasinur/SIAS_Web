import React from 'react';
import { eventDay } from '../lib/dates';
import { linkLabel } from '../lib/posts';
import { Button } from './ui';

export default function PostCard({ post }) {
  return (
    <article className="flex flex-col rounded-3xl bg-mist p-6">
      {post.publishedAt && <p className="mb-2 text-sm font-semibold text-navy">{eventDay(post.publishedAt)}</p>}
      <h3 className="text-xl font-bold">{post.title}</h3>
      <p className="mt-3 text-muted">{post.summary}</p>
      {post.url && <div className="mt-auto pt-4"><Button href={post.url} variant="quiet">{linkLabel(post)}</Button></div>}
    </article>
  );
}
