import React, { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
  ['/join', 'Join'],
];

function SearchForm({ onDone, className = '', inputClass = 'bg-mist' }) {
  const navigate = useNavigate();
  const submit = (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q').trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    onDone?.();
  };
  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <input type="search" name="q" aria-label="Search the site" placeholder="Search"
        className={`min-h-11 w-full rounded-full py-2 pr-11 pl-4 placeholder:text-muted ${inputClass}`} />
      <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-full">
        <Search size={20} aria-hidden="true" />
      </button>
    </form>
  );
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const close = () => setIsOpen(false);
  const account = user ? ['/sessions', 'My sessions'] : ['/sign-in', 'Sign in'];
  const linkClass = ({ isActive }) =>
    `font-medium whitespace-nowrap underline-offset-8 hover:underline ${isActive ? 'underline decoration-2' : ''}`;

  return (
    <header className="container-page">
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <div className="flex items-center gap-6 py-4 xl:gap-4">
        <Link to="/" onClick={close} className="shrink-0">
          <img src={logo} alt="SIAS, Students' International Affairs Society" className="h-auto w-56 xl:w-48" />
        </Link>
        <nav aria-label="Main" className="hidden gap-4 xl:flex">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>)}
        </nav>
        <SearchForm className="ml-auto hidden w-full max-w-64 min-w-0 md:block" />
        <div className="hidden shrink-0 items-center gap-5 md:flex">
          <NavLink to={account[0]} className={linkClass}>{account[1]}</NavLink>
          <Button to="/alumni">Book a session</Button>
        </div>
        <button type="button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}
          aria-label={isOpen ? 'Close menu' : 'Open menu'} className="ml-auto grid size-11 shrink-0 place-items-center md:ml-0 xl:hidden">
          {isOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
        </button>
      </div>
      {isOpen && (
        <div className="mb-4 rounded-3xl bg-mist p-6 xl:hidden">
          <SearchForm onDone={close} className="mb-4 md:hidden" inputClass="bg-white" />
          <nav aria-label="Main" className="grid sm:grid-cols-2">
            {[...LINKS, account].map(([to, label]) => (
              <NavLink key={to} to={to} onClick={close} className="py-2.5 text-lg font-semibold">{label}</NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
