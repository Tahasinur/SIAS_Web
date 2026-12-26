import React from 'react';
import { eventDay } from '../lib/dates';
import { linkLabel } from '../lib/posts';
import { Button } from './ui';

export default function PostCard({ post }) {
  return (
    <article className="card flex flex-col p-5">
      {post.publishedAt && <p className="mb-1 text-sm font-semibold text-rust">{eventDay(post.publishedAt)}</p>}
      <h3 className="text-xl font-bold">{post.title}</h3>
      <p className="mt-2">{post.summary}</p>
      {post.url && <div className="mt-auto pt-3"><Button href={post.url} variant="quiet">{linkLabel(post)}</Button></div>}
    </article>
  );
}
