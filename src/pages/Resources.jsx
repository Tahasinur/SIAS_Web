import React from 'react';
import { Button, Page } from '../components/ui';
import { resources, universityTools } from '../data/content';

function Resources() {
  return (
    <Page title="Resources" intro="Guides for your applications, and the UIU services you use every trimester.">
      <h2 className="title-2">Student resources</h2>
      <ul className="mt-5 card-grid">
        {resources.map(({ title, description, link }) => (
          <li key={title} className="flex flex-col items-start card p-6">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 mb-5 text-muted">{description}</p>
            {link
              ? <Button to={link} className="mt-auto">Open guide</Button>
              : <span className="mt-auto rounded-full bg-tint px-3 py-1 text-sm font-semibold">Coming soon</span>}
          </li>
        ))}
      </ul>
      <h2 className="mt-14 title-2">University tools</h2>
      <ul className="mt-5 card-grid">
        {universityTools.map(({ title, description, url }) => (
          <li key={title} className="flex flex-col items-start card p-6">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 mb-5">{description}</p>
            <Button href={url} className="mt-auto">Visit</Button>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export default Resources;
