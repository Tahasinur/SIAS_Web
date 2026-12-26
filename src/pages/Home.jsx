import React from 'react';
import { GraduationCap, MapPin, MessagesSquare, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import HeroScene from '../components/HeroScene';
import NewsCard from '../components/NewsCard';
import { Avatar, Button, Status } from '../components/ui';
import { CIAC, committee, programmes, reach, scholarships } from '../data/content';
import { useApi } from '../lib/api';
import { eventDay, eventTime, newestFirst, splitEvents } from '../lib/dates';
import { usePosts } from '../lib/posts';
import { useCampusFeed } from '../lib/useCampusFeeds';

const SERVICES = [
  { icon: GraduationCap, title: 'Find funding', text: "Scholarships for a Master's or PhD in Europe, the USA, Germany and the UK.", label: 'See scholarships', to: '/scholarships' },
  { icon: MessagesSquare, title: 'Talk to an alumnus', text: 'One-to-one sessions with UIU graduates who have already made the move.', label: 'Meet alumni', to: '/alumni' },
  { icon: Plane, title: 'Go on exchange', text: 'Semesters, summer schools and degrees at partner universities, through CIAC.', label: 'See CIAC programmes', href: `${CIAC}/go-abroad` },
];

const STEPS = [
  { title: 'Choose an alumnus', text: 'Find someone who studied or works where you want to go.' },
  { title: 'Pick a time', text: 'Request one of their open times and say what you need help with.' },
  { title: 'Meet online', text: 'They confirm, and the meeting link appears in your sessions.' },
];

const COLUMNS = 'grid gap-5 min-[52rem]:grid-cols-3';

function SectionHead({ title, intro, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
      <div className="max-w-2xl">
        <h2 className="title-2">{title}</h2>
        {intro && <p className="mt-3 text-lg text-muted">{intro}</p>}
      </div>
      {children}
    </div>
  );
}

/** Text and picture sit side by side from 40rem, so both also fit on a phone held sideways. */
function Hero() {
  return (
    <section className="overflow-hidden border-b border-line">
      <div className="container-page grid gap-x-8 sm:grid-cols-[1.2fr_1fr]">
        <div className="self-center pt-10 sm:py-[clamp(1.5rem,7svh,5rem)]">
          <h1 className="text-[clamp(2.25rem,min(1.1rem+3.7vw,1.1rem+6svh),5rem)] leading-[1.02] font-extrabold tracking-tight">
            Study abroad, with people from UIU who have done it
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted lg:mt-6 lg:text-xl">
            Find funding, join an exchange, and talk it through with an alumnus before you apply.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
            <Button to="/scholarships">Explore scholarships</Button>
            <Button to="/alumni" variant="outline">Meet alumni</Button>
          </div>
        </div>
        <HeroScene className="mt-6 h-[min(24rem,60svh)] w-full self-end sm:h-[clamp(17rem,min(76svh,58vw),42rem)]" />
      </div>
    </section>
  );
}

function RecruitmentNotice() {
  const round = useApi('/recruitment').data?.round;
  if (!round?.open) return null;
  return (
    <section className="border-b border-line bg-tint">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
        <div>
          <h2 className="text-2xl font-bold">SIAS is taking new members: {round.name}</h2>
          <p className="mt-1">Apply by {eventDay(round.closesAt)}, {eventTime(round.closesAt)} (Dhaka time).</p>
        </div>
        <Button to="/join">Apply to join</Button>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="container-page section">
      <div className="grid gap-x-12 gap-y-8 min-[52rem]:grid-cols-[1.2fr_1fr] min-[52rem]:items-end">
        <div className="max-w-2xl">
          <h2 className="title-2">Your way from UIU to a university abroad</h2>
          <p className="mt-3 text-lg text-muted">
            SIAS is the student platform of CIAC, UIU's international office. These are the partners your degree can reach.
          </p>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-line">
          {reach.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse justify-end px-3 first:pl-0 sm:px-5">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-4xl font-extrabold text-rust lg:text-5xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ul className={`mt-10 ${COLUMNS}`}>
        {SERVICES.map(({ icon: Icon, title, text, label, ...target }) => (
          <li key={title} className="card flex gap-4 p-5 min-[52rem]:flex-col min-[52rem]:gap-5 min-[52rem]:p-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange"><Icon size={28} aria-hidden="true" /></span>
            <div className="flex grow flex-col items-start">
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="mt-2 mb-2">{text}</p>
              <Button variant="quiet" className="mt-auto" {...target}>{label}</Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One large picture and four small ones, which leaves no gap at any width. */
function Destinations() {
  return (
    <section className="container-page pb-[clamp(2.75rem,6vw,5.5rem)]">
      <SectionHead title="Scholarships to start with" intro="From Oxford to Berlin, see where a funded degree could take you.">
        <Button to="/scholarships" variant="quiet">All scholarships</Button>
      </SectionHead>
      <ul className="grid auto-rows-[minmax(11rem,1fr)] grid-cols-2 gap-3 sm:auto-rows-[minmax(13rem,1fr)] sm:gap-5 min-[60rem]:grid-cols-4">
        {scholarships.slice(0, 5).map((item) => (
          <li key={item.slug} className="first:col-span-2 min-[60rem]:first:row-span-2">
            <Link to={`/scholarships#${item.slug}`} className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[1.25rem] bg-ink p-4 text-white sm:p-5">
              <img src={item.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/55 via-45% to-transparent to-80%" />
              <span className="relative text-lg leading-tight font-bold underline-offset-4 group-hover:underline sm:text-xl">{item.title}</span>
              <span className="relative mt-1 flex items-center gap-1.5 text-sm sm:text-base"><MapPin size={16} aria-hidden="true" />{item.location}, {item.level}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Steps() {
  return (
    <section className="bg-tint">
      <div className="container-page section">
        <h2 className="title-2">Book a session with an alumnus</h2>
        <ol className="mt-8 grid gap-x-10 gap-y-7 min-[52rem]:grid-cols-3">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="flex gap-4 border-t-2 border-orange pt-5">
              <span aria-hidden="true" className="text-4xl leading-none font-extrabold text-rust">{index + 1}</span>
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Button to="/alumni" className="mt-9">Find an alumnus</Button>
      </div>
    </section>
  );
}

function Stories() {
  const { data } = useApi('/alumni');
  const stories = (data?.items || []).filter((person) => person.story).slice(0, 3);
  if (stories.length === 0) return null;
  return (
    <section className="container-page section">
      <SectionHead title="What alumni say about UIU" />
      <ul className="grid gap-x-10 gap-y-10 min-[52rem]:grid-cols-3">
        {stories.map((person) => (
          <li key={person.id}>
            <div className="flex items-center gap-4">
              <Avatar name={person.name} src={person.photoUrl} className="size-16" />
              <div className="min-w-0">
                <h3 className="text-lg font-bold">{person.name}</h3>
                <p className="text-sm text-muted">{person.headline || person.education}</p>
              </div>
            </div>
            <blockquote className="mt-4 line-clamp-6">{person.story}</blockquote>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Programmes() {
  return (
    <section className="bg-tint">
      <div className="container-page section grid gap-5 sm:grid-cols-2 min-[60rem]:grid-cols-3">
        <div className="self-center pr-4 pb-3 sm:col-span-2 min-[60rem]:col-span-1">
          <h2 className="title-2">Go abroad while you study at UIU</h2>
          <p className="mt-3 mb-6 max-w-lg text-lg text-muted">Six programmes run by CIAC, from a summer school to the second half of your degree.</p>
          <Button href={`${CIAC}/go-abroad`}>Browse all programmes</Button>
        </div>
        {programmes.map((item) => (
          <a key={item.title} href={item.url} target="_blank" rel="noopener noreferrer" className="card group flex flex-col overflow-hidden">
            <img src={item.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <div className="p-5">
              <h3 className="text-xl font-bold underline-offset-4 group-hover:underline">{item.title}</h3>
              <p className="mt-2">{item.description}</p>
            </div>
          </a>
        ))}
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
  const groups = [['Coming up at UIU', upcoming, false], ['Recent SIAS events', recent, true]].filter(([, items]) => items.length > 0);
  return (
    <>
      <section className="container-page section">
        {groups.map(([title, items, past], index) => (
          <div key={title} className={index ? 'mt-14' : ''}>
            <SectionHead title={title}>
              {index === 0 && <Button to="/events" variant="quiet">All events</Button>}
            </SectionHead>
            <div className={['', 'grid', 'grid gap-5 min-[52rem]:grid-cols-2', COLUMNS][items.length]}>
              {items.map((event) => <EventCard key={event.id} event={event} past={past} />)}
            </div>
          </div>
        ))}
        {groups.length === 0 && <Status loading={loading} empty="No events are listed right now." />}
      </section>
      <section className="container-page pb-[clamp(2.75rem,6vw,5.5rem)]">
        <SectionHead title="Latest news from UIU and CIAC">
          <Button to="/news" variant="quiet">All news</Button>
        </SectionHead>
        {news.items.length > 0
          ? <div className={COLUMNS}>{newestFirst(news.items).slice(0, 3).map((item) => <NewsCard key={item.id} item={item} />)}</div>
          : <Status loading={news.loading} error="News could not be loaded from UIU and CIAC." onRetry={news.reload} />}
      </section>
    </>
  );
}

/** 32 faces, so 4, 8 or 16 columns all end in a full row. */
function Members() {
  const people = committee.panels.flatMap((panel) => panel.people).filter((person) => person.image);
  return (
    <section className="bg-tint">
      <div className="container-page section">
        <SectionHead title="The students behind SIAS" intro={`The committee for ${committee.term}.`}>
          <Button to="/about#committee" variant="quiet">Meet the committee</Button>
        </SectionHead>
        <ul aria-hidden="true" className="grid grid-cols-4 gap-2 min-[30rem]:grid-cols-8 sm:gap-3 min-[60rem]:grid-cols-16">
          {people.map((person) => <li key={person.name}><Avatar name={person.name} src={person.image} className="aspect-square w-full" /></li>)}
        </ul>
      </div>
    </section>
  );
}

function Home() {
  return (
    <main id="main">
      <title>SIAS-UIU | Students' International Affairs Society</title>
      <Hero />
      <RecruitmentNotice />
      <Services />
      <Destinations />
      <Steps />
      <Stories />
      <Programmes />
      <Latest />
      <Members />
    </main>
  );
}

export default Home;
