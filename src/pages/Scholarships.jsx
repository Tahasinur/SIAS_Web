import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Field, Page, Status } from '../components/ui';
import { scholarships } from '../data/content';

function Scholarships() {
  const { hash } = useLocation();
  const linked = hash.slice(1);
  const [searchTerm, setSearchTerm] = useState('');
  const term = searchTerm.trim().toLowerCase();
  const matches = scholarships.filter((item) =>
    [item.title, item.location, item.level].some((value) => value.toLowerCase().includes(term)));

  useEffect(() => {
    if (linked) document.getElementById(linked)?.scrollIntoView({ block: 'center' });
  }, [linked]);

  return (
    <Page title="Scholarships" intro="Fully funded routes to a Master's or PhD abroad. Open one to see what it covers.">
      <Field label="Search by name, country or level" type="search" value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)} className="mb-8 max-w-md" />
      <ul className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
        {matches.map((item) => (
          <li key={item.slug} id={item.slug} className="overflow-hidden rounded-3xl bg-mist">
            <img src={item.image} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
            <div className="p-6">
              <h2 className="text-xl font-bold">{item.title}</h2>
              <p className="mt-2 flex items-center gap-1.5 text-muted"><MapPin size={18} aria-hidden="true" />{item.location}, {item.level}</p>
              <p className="mt-3">{item.description}</p>
              <details open={item.slug === linked} className="mt-4">
                <summary className="cursor-pointer font-semibold text-navy underline underline-offset-4">Full details</summary>
                <p className="mt-3 text-muted">{item.fullDetails}</p>
              </details>
            </div>
          </li>
        ))}
      </ul>
      {matches.length === 0 && <Status empty={`No scholarship matches “${searchTerm}”. Try a country, such as Germany.`} />}
    </Page>
  );
}

export default Scholarships;
