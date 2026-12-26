import React from 'react';
import { eventDay } from '../lib/dates';

export default function NewsCard({ item }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="card group flex flex-col overflow-hidden">
      {item.image
        ? <img src={item.image} alt="" loading="lazy" className="aspect-[16/9] w-full bg-tint object-cover" />
        : <span className="block aspect-[16/9] bg-tint" />}
      <div className="p-5">
        <p className="text-sm font-semibold text-rust">{item.source}{item.publishedAt && `, ${eventDay(item.publishedAt)}`}</p>
        <h3 className="mt-1 text-xl font-bold underline-offset-4 group-hover:underline">{item.title}</h3>
        <p className="mt-2 line-clamp-4 max-sm:hidden">{item.summary}</p>
      </div>
    </a>
  );
}
