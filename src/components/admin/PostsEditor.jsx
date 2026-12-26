import React, { useState } from 'react';
import { api, ApiError, useApi } from '../../lib/api';
import { eventDay, eventTime, fromDhakaInputs, toDhakaInputs } from '../../lib/dates';
import { CATEGORIES } from '../../lib/posts';
import { Button, Checkbox, Dialog, Field, Status } from '../ui';

function PostForm({ post, onSaved }) {
  const [category, setCategory] = useState(post.category || 'event');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const errors = error?.fields || {};
  const isEvent = category === 'event';
  const start = toDhakaInputs(post.startsAt);
  const end = toDhakaInputs(post.endsAt);

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name) => (data.get(name) || '').trim();
    const [startTime, endTime] = [text('startTime'), text('endTime')];
    const lastDay = text('lastDay') || (endTime && text('date'));
    const body = {
      category,
      title: text('title'),
      summary: text('summary'),
      url: text('url'),
      registrationUrl: text('registrationUrl'),
      startsAt: isEvent ? fromDhakaInputs(text('date'), startTime) : null,
      endsAt: isEvent ? fromDhakaInputs(lastDay, endTime || '23:59') : null,
      allDay: isEvent && !startTime,
      venue: text('venue'),
      speaker: text('speaker'),
      publishedAt: isEvent ? post.publishedAt : fromDhakaInputs(text('date')),
      published: data.has('published'),
    };
    setSaving(true);
    setError(null);
    try {
      await api(post.id ? `/admin/posts/${post.id}` : '/admin/posts', { method: post.id ? 'PUT' : 'POST', body });
      onSaved();
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field as="select" label="Type" value={category} onChange={(event) => setCategory(event.target.value)} error={errors.category}>
        {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </Field>
      <Field label="Title" name="title" required maxLength={160} defaultValue={post.title} error={errors.title} />
      <Field as="textarea" rows={4} label="Summary" name="summary" required maxLength={600} defaultValue={post.summary} error={errors.summary} />
      {isEvent ? (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Date" name="date" type="date" required defaultValue={start.date} error={errors.startsAt} />
            <Field label="Starts" name="startTime" type="time" defaultValue={post.allDay ? '' : start.time} hint="Empty for all day" />
            <Field label="Ends" name="endTime" type="time" defaultValue={post.allDay ? '' : end.time} error={errors.endsAt} />
          </div>
          <Field label="Last day (only if it runs for several days)" name="lastDay" type="date"
            defaultValue={end.date === start.date ? '' : end.date} />
          <Field label="Place (optional)" name="venue" maxLength={160} defaultValue={post.venue || ''} error={errors.venue} />
          <Field label="Speaker (optional)" name="speaker" maxLength={200} defaultValue={post.speaker || ''} error={errors.speaker} />
          <Field label="Registration link (optional)" name="registrationUrl" type="url" defaultValue={post.registrationUrl || ''}
            error={errors.registrationUrl} hint="Shown until the event is over" />
        </>
      ) : (
        <Field label="Date (optional)" name="date" type="date" defaultValue={toDhakaInputs(post.publishedAt).date} error={errors.publishedAt} />
      )}
      <Field label="Link to the post, video or page (optional)" name="url" type="url" defaultValue={post.url || ''} error={errors.url} />
      <Checkbox name="published" defaultChecked={post.published ?? true} label="Show on the website" />
      {error && <p role="alert" className="font-semibold text-danger">{error.message}</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
    </form>
  );
}

const dateOf = (post) => {
  if (post.startsAt) return `${eventDay(post.startsAt)}${post.allDay ? '' : `, ${eventTime(post.startsAt)}`}`;
  return post.publishedAt ? eventDay(post.publishedAt) : 'No date';
};

export default function PostsEditor() {
  const { data, error, loading, reload } = useApi('/admin/posts');
  const [category, setCategory] = useState('');
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const posts = (data?.items || []).filter((post) =>
    (!category || post.category === category) && post.title.toLowerCase().includes(term.trim().toLowerCase()));

  const run = async (path, options) => {
    setBusy(true);
    setProblem(null);
    try {
      await api(path, options);
      reload();
    } catch (failure) {
      setProblem(failure.message);
    }
    setBusy(false);
    setDeleting(null);
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end gap-5">
        <Field as="select" label="Type" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All types</option>
          {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Field>
        <Field label="Search titles" type="search" value={term} onChange={(event) => setTerm(event.target.value)} />
        <Button className="md:ml-auto" onClick={() => setEditing({ category: category || 'event' })}>Add a post</Button>
      </div>
      {problem && <p role="alert" className="mb-5 font-semibold text-danger">{problem}</p>}
      <Status loading={loading} error={error?.message} onRetry={reload} empty={data && posts.length === 0 && 'No posts match.'} />
      <ul className="divide-y divide-line/50">
        {posts.map((post) => (
          <li key={post.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
            <div className="min-w-0 grow basis-80">
              <h2 className="text-lg font-bold">{post.title}</h2>
              <p className="text-muted">
                {CATEGORIES[post.category]}, {dateOf(post)}{!post.published && <strong className="text-ink"> (hidden)</strong>}
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5">
              <Button variant="quiet" aria-label={`Edit ${post.title}`} onClick={() => setEditing(post)}>Edit</Button>
              <Button variant="quiet" aria-label={`${post.published ? 'Hide' : 'Publish'} ${post.title}`} disabled={busy}
                onClick={() => run(`/admin/posts/${post.id}`, { method: 'PUT', body: { ...post, published: !post.published } })}>
                {post.published ? 'Hide' : 'Publish'}
              </Button>
              <Button variant="quiet" aria-label={`Delete ${post.title}`} onClick={() => setDeleting(post)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit post' : 'Add a post'}>
        <PostForm post={editing} onSaved={() => { setEditing(null); reload(); }} />
      </Dialog>
      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this post?">
        <p>“{deleting?.title}” will be deleted for good. To take it off the website but keep it here, use Hide instead.</p>
        <Button className="mt-6" disabled={busy} onClick={() => run(`/admin/posts/${deleting.id}`, { method: 'DELETE' })}>Delete post</Button>
      </Dialog>
    </>
  );
}
