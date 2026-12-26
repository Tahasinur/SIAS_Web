import React from 'react';
import { FaFacebook } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ciacLogo from '../assets/logos/ciac-logo-white.svg';
import siasLogo from '../assets/logos/sias-logo-white.svg';
import uiuLogo from '../assets/logos/uiu-logo-white.svg';
import { ALUMNI_PORTAL, CIAC, FACEBOOK } from '../data/content';

const PAGES = [
  ['/about', 'About'],
  ['/scholarships', 'Scholarships'],
  ['/alumni', 'Alumni'],
  ['/events', 'Events'],
  ['/news', 'News'],
  ['/resources', 'Resources'],
  ['/contact', 'Contact'],
  ['/join', 'Join SIAS'],
  ['/privacy', 'Privacy policy'],
];

const external = { target: '_blank', rel: 'noopener noreferrer' };

const Footer = () => (
  <footer className="container-page pt-12 pb-4 md:pb-8">
    <div className="rounded-3xl bg-navy p-8 text-white md:p-12">
      <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <img src={siasLogo} alt="SIAS, Students' International Affairs Society" className="h-auto w-72" />
          <p className="mt-6 max-w-md">
            The student platform of the Center for International Affairs and Cooperation at United International University.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-8">
            <a href={CIAC} {...external}>
              <img src={ciacLogo} alt="Center for International Affairs and Cooperation" className="h-20 w-auto" />
            </a>
            <a href="https://www.uiu.ac.bd" {...external}>
              <img src={uiuLogo} alt="United International University" className="h-14 w-auto" />
            </a>
          </div>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-lg font-bold">Pages</h2>
          <ul className="mt-3 space-y-2">
            {PAGES.map(([to, label]) => (
              <li key={to}><Link to={to} className="underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-lg font-bold">Connect</h2>
          <ul className="mt-3 space-y-2">
            <li><a href="mailto:sias@uiu.ac.bd" className="underline-offset-4 hover:underline">sias@uiu.ac.bd</a></li>
            <li>
              <a href={FACEBOOK} {...external} className="inline-flex items-center gap-2 underline-offset-4 hover:underline">
                <FaFacebook aria-hidden="true" />SIAS on Facebook
              </a>
            </li>
            <li><a href={ALUMNI_PORTAL} {...external} className="underline-offset-4 hover:underline">UIU alumni portal</a></li>
          </ul>
        </div>
      </div>
      <p className="mt-10 text-sm">© {new Date().getFullYear()} Students' International Affairs Society, UIU</p>
    </div>
  </footer>
);

export default Footer;
