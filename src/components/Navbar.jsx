import React, { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../assets/logos/sias-logo.svg';
import { useAuth } from '../lib/auth';
import { Button } from './ui';

const LINKS = [
  ['/about', 'About'],
  ['/scholarships', 'Scholarships'],
  ['/alumni', 'Alumni'],
  ['/events', 'Events'],
  ['/news', 'News'],
  ['/resources', 'Resources'],
  ['/contact', 'Contact'],
];

const linkClass = 'rounded-full px-3 py-2 font-semibold whitespace-nowrap hover:bg-tint aria-[current=page]:bg-tint aria-[current=page]:text-rust';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const close = () => setIsOpen(false);
  const account = user ? ['/sessions', 'My sessions'] : ['/sign-in', 'Sign in'];

  // On screens as short as a sideways phone, a header that stays in view would hide too much.
  return (
    <header className="z-20 border-b border-line bg-white [@media(height>=30rem)]:sticky [@media(height>=30rem)]:top-0">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <div className="container-page flex min-h-16 items-center gap-2">
        <Link to="/" onClick={close} className="mr-auto shrink-0 py-3">
          <img src={logo} alt="SIAS, Students' International Affairs Society" width="2700" height="275" className="h-auto w-44 sm:w-52" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden min-[72rem]:flex">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>)}
        </nav>
        <NavLink to="/search" onClick={close} aria-label="Search" className={`${linkClass} grid size-11 shrink-0 place-items-center px-0!`}>
          <Search size={20} aria-hidden="true" />
        </NavLink>
        <NavLink to={account[0]} className={`${linkClass} hidden sm:block`}>{account[1]}</NavLink>
        <Button to="/join" onClick={close} className="shrink-0 max-[26rem]:hidden">Join SIAS</Button>
        <button type="button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu' : 'Open menu'} className="grid size-11 shrink-0 place-items-center min-[72rem]:hidden">
          {isOpen ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
        </button>
      </div>
      {isOpen && (
        <nav aria-label="Main" className="container-page grid max-h-[calc(100svh-4rem)] grid-cols-2 overflow-y-auto border-t border-line py-3 min-[72rem]:hidden sm:grid-cols-3">
          {[...LINKS, ['/join', 'Join SIAS'], account].map(([to, label]) => (
            <NavLink key={to} to={to} onClick={close} className={`${linkClass} py-3 text-lg`}>{label}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
