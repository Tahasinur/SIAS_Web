import React from 'react';
import { FaFacebook } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';
import ciacLogo from '../assets/logos/ciac-logo.svg';
import siasLogo from '../assets/logos/sias-logo.svg';
import uiuLogo from '../assets/logos/uiu-logo.svg';
import { ALUMNI_PORTAL, CIAC, FACEBOOK } from '../data/content';
import { Button } from './ui';

const GROUPS = [
  ['Go abroad', [['/scholarships', 'Scholarships'], ['/alumni', 'Alumni'], ['/resources', 'Resources']]],
  ['SIAS', [['/about', 'About'], ['/events', 'Events'], ['/news', 'News'], ['/join', 'Join SIAS'], ['/privacy', 'Privacy policy']]],
];

// Pages where people are already doing something else, or already joining.
const NO_INVITATION = ['/join', '/admin', '/sign-in', '/sessions'];

const external = { target: '_blank', rel: 'noopener noreferrer' };
const linkClass = 'inline-block py-1 underline-offset-4 hover:underline';

function Footer() {
  const { pathname } = useLocation();
  return (
    <footer>
      {!NO_INVITATION.includes(pathname) && (
        <section className="bg-orange">
          <div className="container-page section flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
            <div className="max-w-2xl">
              <h2 className="title-2">Help other students go global</h2>
              <p className="mt-3 text-lg font-medium">SIAS is run by UIU students. See why students join and how recruitment works.</p>
            </div>
            <Button to="/join" variant="white">Join SIAS</Button>
          </div>
        </section>
      )}
      <div className="border-t border-line">
        <div className="container-page py-12">
          <div className="grid gap-x-10 gap-y-10 min-[30rem]:grid-cols-2 min-[60rem]:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="min-[30rem]:col-span-2 min-[60rem]:col-span-1">
              <img src={siasLogo} alt="SIAS, Students' International Affairs Society" className="h-auto w-60" />
              <p className="mt-5 max-w-sm text-muted">
                The student platform of the Center for International Affairs and Cooperation at United International University.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-8">
                <a href={CIAC} {...external}>
                  <img src={ciacLogo} alt="Center for International Affairs and Cooperation" className="h-16 w-auto" />
                </a>
                <a href="https://www.uiu.ac.bd" {...external}>
                  <img src={uiuLogo} alt="United International University" className="h-12 w-auto" />
                </a>
              </div>
            </div>
            {GROUPS.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <h2 className="text-lg font-bold">{title}</h2>
                <ul className="mt-2">
                  {links.map(([to, label]) => <li key={to}><Link to={to} className={linkClass}>{label}</Link></li>)}
                </ul>
              </nav>
            ))}
            <div>
              <h2 className="text-lg font-bold">Contact</h2>
              <ul className="mt-2">
                <li><a href="mailto:sias@uiu.ac.bd" className={linkClass}>sias@uiu.ac.bd</a></li>
                <li>
                  <a href={FACEBOOK} {...external} className={linkClass}>
                    <FaFacebook aria-hidden="true" className="mr-2 inline" />Facebook
                  </a>
                </li>
                <li><a href={ALUMNI_PORTAL} {...external} className={linkClass}>UIU alumni portal</a></li>
                <li><Link to="/contact" className={linkClass}>All contact details</Link></li>
              </ul>
            </div>
          </div>
          <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
            © {new Date().getFullYear()} Students' International Affairs Society, UIU
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
