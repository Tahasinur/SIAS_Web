import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AlumniReview from '../components/admin/AlumniReview';
import PostsEditor from '../components/admin/PostsEditor';
import Recruitment from '../components/admin/Recruitment';
import { Button, Page, Status } from '../components/ui';
import { rememberReturn, useAuth } from '../lib/auth';

const SECTIONS = {
  posts: ['Events and posts', PostsEditor],
  recruitment: ['Recruitment', Recruitment],
  alumni: ['Alumni profiles', AlumniReview],
};

function Admin() {
  const { user, ready } = useAuth();
  const [params] = useSearchParams();
  const current = Object.hasOwn(SECTIONS, params.get('show')) ? params.get('show') : 'posts';
  const Section = SECTIONS[current][1];
  return (
    <Page title="Admin">
      {!ready && <Status loading />}
      {ready && !user && <Button to="/sign-in" onClick={() => rememberReturn('/admin')}>Sign in</Button>}
      {ready && user && !user.isAdmin && <Status error="This page is only for SIAS administrators." />}
      {user?.isAdmin && (
        <>
          <nav aria-label="Admin" className="mb-10 flex flex-wrap gap-x-8 gap-y-2 border-b border-line">
            {Object.entries(SECTIONS).map(([key, [label]]) => (
              <Link key={key} to={`?show=${key}`} aria-current={key === current ? 'page' : undefined}
                className="-mb-px border-b-[3px] border-transparent py-3 text-lg font-semibold aria-[current=page]:border-orange aria-[current=page]:text-rust">
                {label}
              </Link>
            ))}
          </nav>
          <Section />
        </>
      )}
    </Page>
  );
}

export default Admin;
