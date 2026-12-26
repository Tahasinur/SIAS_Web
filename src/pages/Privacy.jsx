// Keep this in step with the code: Google checks that it describes how sign-in data is used.
import React from 'react';
import { Page } from '../components/ui';
import { ALUMNI_PORTAL } from '../data/content';

const link = 'font-semibold text-navy underline underline-offset-4';
const email = <a href="mailto:sias@uiu.ac.bd" className={link}>sias@uiu.ac.bd</a>;

const SECTIONS = [
  ['When you sign in', [
    'You can sign in with Google or with a link sent to your email.',
    'From Google we receive your email address, whether Google has verified it, and basic account identifiers. We keep only the email address, and use it only to sign you in and to run your sessions and profile. We never see your password and cannot read your Gmail, Drive or contacts.',
    'You stay signed in for up to 30 days, using a cookie that this site needs to work. We do not use advertising or analytics cookies.',
  ]],
  ['When you book a session', [
    'We store your name, email address, topic, message and the time you chose.',
    'The alumnus you book with sees these details, so they can prepare and reply to you. They are not shown publicly.',
  ]],
  ['When you add an alumni profile', [
    'We store what you enter in the form. After an admin approves it, everything except your email address is public.',
    'Admins see your email address so they can check your profile. We also use it to sign you in and to tell you about session requests.',
  ]],
  ['When you apply to join SIAS', [
    'We store what you enter in the application form: your name, contact details, student ID, date of birth, department, trimester, skills, and the Facebook link and reference if you give them.',
    'Only SIAS admins see applications. They use them to choose members and to contact you about the next step.',
  ]],
  ['Alumni shown from the UIU alumni portal', [
    <>We copy the profiles that the <a href={ALUMNI_PORTAL} className={link}>UIU alumni portal</a> shows publicly on its home page: name, photo, headline, education and story. They are hidden here 14 days after the portal last showed them.</>,
    <>If you are listed and would rather not be, email {email}.</>,
  ]],
  ['Who else handles this data', [
    'We do not sell your data or use it for advertising. These companies process it for us so the site can run: Cloudflare (hosting), Neon (database, in Singapore), Google (sign-in) and Resend (email).',
    'To prevent misuse, we count requests using a scrambled form of your IP address, which is deleted within about a day. Our host, Cloudflare, also keeps short-term technical logs.',
    'Some pictures load directly from Unsplash, UIU, CIAC and the alumni portal, so those sites can see your IP address.',
  ]],
  ['How long we keep it, and your choices', [
    'We keep profiles, session records and applications until you ask us to delete them. Expired sign-ins are deleted every night.',
    <>To see, correct or delete your data, email {email} from the address you use here. You can also remove this site&apos;s access in your Google account settings.</>,
  ]],
];

function Privacy() {
  return (
    <Page title="Privacy policy" intro="What the Students' International Affairs Society (SIAS) at United International University collects on this website, and why.">
      <div className="max-w-2xl space-y-10">
        {SECTIONS.map(([title, paragraphs]) => (
          <section key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            {paragraphs.map((paragraph, i) => <p key={i} className="mt-3">{paragraph}</p>)}
          </section>
        ))}
        <p className="text-muted">Last updated 27 December 2026.</p>
      </div>
    </Page>
  );
}

export default Privacy;
