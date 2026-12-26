import React, { useRef } from 'react';
import { ArrowLeft, ArrowRight, Building2, Globe2, GraduationCap, MapPin, MessagesSquare, Plane, School } from 'lucide-react';
import { FaFacebook } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import HeroScene from '../components/HeroScene';
import NewsCard from '../components/NewsCard';
import { Avatar, Button, Status } from '../components/ui';
import { CIAC, FACEBOOK, programmes, reach, scholarships } from '../data/content';
import { useApi } from '../lib/api';
import { eventDay, eventTime, newestFirst, splitEvents } from '../lib/dates';
import { usePosts } from '../lib/posts';
import { useCampusFeed } from '../lib/useCampusFeeds';

const REACH_ICONS = [School, Globe2, Building2];

const SERVICES = [
  { icon: GraduationCap, title: 'Scholarships', text: "Funded Master's and PhD routes in Europe, the USA, Germany and the UK.", to: '/scholarships' },
  { icon: MessagesSquare, title: 'Alumni sessions', text: 'One-to-one counselling with UIU graduates who have already made the move.', to: '/alumni' },
  { icon: Plane, title: 'Exchange and mobility', text: 'Semesters, summer schools and degrees at partner universities, through CIAC.', href: `${CIAC}/go-abroad` },
];

const STEPS = [
  { title: 'Choose an alumnus', text: 'Find someone who studied or works where you want to go.' },
  { title: 'Pick a time', text: 'Request one of their open times and say what you need help with.' },
  { title: 'Meet online', text: 'They confirm, and the meeting link appears in your sessions.' },
];

function Hero() {
  return (
    <section className="container-page">
      <div className="relative h-[36rem] overflow-hidden rounded-3xl bg-navy md:h-[44rem] lg:h-[max(34rem,min(46rem,78vh,55vw))]">
        <HeroScene viewBox="650 40 560 860" align="xMidYMin" textX="720" textY="300" fontSize="110" className="absolute inset-0 size-full lg:hidden" />
        <HeroScene viewBox="0 100 1500 780" textX="196" textY="490" fontSize="290" className="absolute inset-0 hidden size-full lg:block" />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-deep/90 via-navy-deep/60 to-transparent p-6 pt-12 text-white md:p-12 lg:bg-none">
          <h1 className="max-w-2xl text-3xl font-bold md:text-4xl">Study abroad, with people from UIU who have done it</h1>
          <p className="mt-3 max-w-xl text-lg">Find funding, join an exchange, and talk it through with an alumnus before you apply.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/scholarships" variant="white">Explore scholarships</Button>
            <Button to="/alumni" variant="outline">Meet alumni</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-[1.4fr_1fr] lg:px-20">
      <div className="flex flex-col justify-between gap-12">
        <div>
          <h2 className="max-w-xl text-3xl font-bold md:text-4xl">Your way from UIU to a university abroad</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">
            SIAS is the student platform of CIAC, UIU's international office. We share funding and exchange routes and
            connect you with graduates who took them.
          </p>
          <a href={FACEBOOK} target="_blank" rel="noopener noreferrer" aria-label="SIAS on Facebook" className="mt-5 inline-block text-3xl">
            <FaFacebook aria-hidden="true" />
          </a>
        </div>
        <dl className="grid grid-cols-3 gap-4 sm:max-w-lg">
          {reach.map(({ value, label }, index) => {
            const Icon = REACH_ICONS[index];
            return (
              <div key={label} className="flex flex-col items-center text-center">
                <span className="grid size-14 place-items-center rounded-full bg-navy text-white"><Icon aria-hidden="true" /></span>
                <dt className="order-last text-sm text-muted">{label}</dt>
                <dd className="mt-3 text-2xl font-bold">{value}</dd>
              </div>
            );
          })}
        </dl>
      </div>
      <ul className="grid gap-4">
        {SERVICES.map(({ icon: Icon, title, text, to, href }) => {
          const LinkTag = to ? Link : 'a';
          const target = to ? { to } : { href, target: '_blank', rel: 'noopener noreferrer' };
          return (
            <li key={title}>
              <LinkTag {...target} className="flex gap-5 rounded-3xl bg-slate p-4 text-white transition-colors hover:bg-navy">
                <span className="grid w-24 shrink-0 place-items-center rounded-2xl bg-mist text-navy">
                  <Icon size={48} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="py-2">
                  <span className="block text-xl font-bold">{title}</span>
                  <span className="mt-2 block">{text}</span>
                </span>
              </LinkTag>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Destinations() {
  const track = useRef(null);
  const scroll = (direction) => track.current.scrollBy({ left: direction * 276, behavior: 'smooth' });
  return (
    <section className="container-page">
      <div className="rounded-3xl bg-mist py-10 md:py-14">
        <div className="grid gap-4 px-6 md:grid-cols-2 lg:px-12">
          <h2 className="text-3xl font-bold">Top scholarships</h2>
          <p className="text-lg text-muted">From Oxford to Berlin, see where a funded degree could take you.</p>
        </div>
        <ul ref={track} className="mt-8 flex snap-x scroll-px-6 gap-5 overflow-x-auto px-6 [scrollbar-width:none] lg:scroll-px-12 lg:px-12">
          {scholarships.map((item) => (
            <li key={item.slug} className="w-64 shrink-0 snap-start">
              <Link to={`/scholarships#${item.slug}`} className="relative block h-80 overflow-hidden rounded-3xl bg-navy text-white">
                <img src={item.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-linear-to-t from-navy-deep via-navy-deep/60 via-35% to-transparent to-65%" />
                <span className="absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-navy">{item.level}</span>
                <span className="absolute inset-x-0 bottom-0 p-5">
                  <span className="block text-xl leading-tight font-bold">{item.title}</span>
                  <span className="mt-2 flex items-center gap-1.5"><MapPin size={18} aria-hidden="true" />{item.location}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center justify-between px-6 lg:px-12">
          <Button to="/scholarships">View all</Button>
          <div className="flex gap-3">
            {[[-1, 'Previous scholarships', ArrowLeft], [1, 'More scholarships', ArrowRight]].map(([direction, label, Icon]) => (
              <button key={label} type="button" aria-label={label} onClick={() => scroll(direction)}
                className="grid size-11 place-items-center rounded-full border-[1.5px] border-navy text-navy hover:bg-white">
                <Icon size={20} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Programmes() {
  return (
    <section className="container-page grid gap-5 py-16 md:grid-cols-2 md:py-24 lg:grid-cols-[1.7fr_1fr_1fr] lg:px-20">
      <div className="flex min-h-72 flex-col items-start justify-between gap-10 rounded-3xl bg-slate p-8 text-white md:col-span-2 lg:col-span-1">
        <div>
          <h2 className="text-3xl font-bold">Go abroad from UIU</h2>
          <p className="mt-3 max-w-sm text-lg">Six programmes run by CIAC, from a summer school to the second half of your degree.</p>
        </div>
        <Button href={`${CIAC}/go-abroad`}>Browse all programmes</Button>
      </div>
      {programmes.map((item) => (
        <a key={item.title} href={item.url} target="_blank" rel="noopener noreferrer"
          className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-3xl bg-navy p-6 text-white">
          <img src={item.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-0 bg-linear-to-t from-navy-deep via-navy-deep/70 to-transparent" />
          <h3 className="relative text-2xl font-bold">{item.title}</h3>
          <p className="relative mt-2">{item.description}</p>
        </a>
      ))}
    </section>
  );
}

function Steps() {
  return (
    <section className="container-page pb-16 md:pb-24 lg:px-20">
      <h2 className="text-3xl font-bold">Booking a session takes three steps</h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-navy text-xl font-bold text-navy">{index + 1}</span>
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button to="/alumni" className="mt-8">Find an alumnus</Button>
    </section>
  );
}

function Stories() {
  const { data } = useApi('/alumni');
  const stories = (data?.items || []).filter((person) => person.story).slice(0, 3);
  if (stories.length === 0) return null;
  return (
    <section className="container-page">
      <div className="rounded-3xl bg-mist px-6 py-12 lg:px-12">
        <h2 className="text-3xl font-bold">What alumni say about UIU</h2>
        <ul className="mt-8 grid gap-10 lg:grid-cols-3">
          {stories.map((person) => (
            <li key={person.id}>
              <div className="flex items-center gap-4">
                <Avatar name={person.name} src={person.photoUrl} className="size-16" />
                <div>
                  <h3 className="text-lg font-bold">{person.name}</h3>
                  <p className="text-sm text-muted">{person.headline || person.education}</p>
                </div>
              </div>
              <blockquote className="mt-4 line-clamp-6">{person.story}</blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RecruitmentNotice() {
  const round = useApi('/recruitment').data?.round;
  if (!round?.open) return null;
  return (
    <section className="container-page pb-16">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-navy p-6 text-white md:px-10">
        <div>
          <h2 className="text-2xl font-bold">SIAS is taking new members: {round.name}</h2>
          <p className="mt-1">Apply by {eventDay(round.closesAt)}, {eventTime(round.closesAt)} (Dhaka time).</p>
        </div>
        <Button to="/join" variant="white">Apply to join</Button>
      </div>
    </section>
  );
}

function Latest() {
  const sias = usePosts();
  const events = useCampusFeed('events');
  const news = useCampusFeed('news');
  const upcoming = splitEvents([...sias.events, ...events.items]).upcoming.slice(0, 3);
  // Between events, show what SIAS did last instead of an empty section.
  const recent = splitEvents(sias.events).past.slice(0, 3);
  const loading = sias.loading || events.loading;
  const shown = upcoming.length > 0 || loading ? upcoming : recent;
  return (
    <>
      <section className="container-page pt-16 md:pt-24 lg:px-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl font-bold">{shown === recent ? 'Recent SIAS events' : 'Coming up at UIU'}</h2>
          <Button to="/events" variant="quiet">All events</Button>
        </div>
        {shown.length > 0
          ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{shown.map((event) => <EventCard key={event.id} event={event} past={shown === recent} />)}</div>
          : <Status loading={loading} empty="No upcoming events are listed right now. Past events are on the events page." />}
      </section>
      <section className="container-page py-16 lg:px-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl font-bold">Latest news</h2>
          <Button to="/news" variant="quiet">All news</Button>
        </div>
        {news.items.length > 0
          ? <div className="grid gap-8 md:grid-cols-3">{newestFirst(news.items).slice(0, 3).map((item) => <NewsCard key={item.id} item={item} />)}</div>
          : <Status loading={news.loading} error="News could not be loaded from UIU and CIAC." onRetry={news.reload} />}
      </section>
    </>
  );
}

function Home() {
  return (
    <main id="main">
      <title>SIAS-UIU | Students' International Affairs Society</title>
      <Hero />
      <RecruitmentNotice />
      <Why />
      <Destinations />
      <Programmes />
      <Steps />
      <Stories />
      <Latest />
    </main>
  );
}

export default Home;
