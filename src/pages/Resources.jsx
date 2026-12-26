import React from 'react';
import { Button, Page } from '../components/ui';
import { resources, universityTools } from '../data/content';

function Resources() {
  return (
    <Page title="Resources" intro="Guides for your applications, and the UIU services you use every trimester.">
      <h2 className="text-2xl font-bold">Student resources</h2>
      <ul className="mt-5 grid gap-5 md:grid-cols-3">
        {resources.map(({ title, description, link }) => (
          <li key={title} className="flex flex-col items-start rounded-3xl bg-mist p-6">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 mb-5 text-muted">{description}</p>
            {link
              ? <Button to={link} className="mt-auto">Open guide</Button>
              : <span className="mt-auto font-semibold text-muted">Coming soon</span>}
          </li>
        ))}
      </ul>
      <h2 className="mt-14 text-2xl font-bold">University tools</h2>
      <ul className="mt-5 grid gap-5 md:grid-cols-3">
        {universityTools.map(({ title, description, url }) => (
          <li key={title} className="flex flex-col items-start rounded-3xl bg-slate p-6 text-white">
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
