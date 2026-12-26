import React from 'react';
import { eventDay } from '../lib/dates';

export default function NewsCard({ item }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
      {item.image
        ? <img src={item.image} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-3xl bg-mist object-cover" />
        : <span className="block aspect-[3/2] rounded-3xl bg-mist" />}
      <p className="mt-4 text-sm text-muted">{item.source}{item.publishedAt && `, ${eventDay(item.publishedAt)}`}</p>
      <h3 className="mt-1 text-xl font-bold underline-offset-4 group-hover:underline">{item.title}</h3>
      <p className="mt-2 text-muted">{item.summary}</p>
    </a>
  );
}
