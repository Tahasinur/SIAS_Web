import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-orange text-ink hover:bg-orange-dark px-6',
  white: 'bg-white text-ink hover:bg-tint px-6', // for orange backgrounds
  outline: 'border-[1.5px] border-current hover:bg-current/10 px-6',
  quiet: 'link',
};

/** Renders a route link, an external link or a button, depending on its props. */
export function Button({ to, href, variant = 'primary', className = '', ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center rounded-full py-2 text-center font-semibold transition-colors disabled:opacity-50 ${VARIANTS[variant]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  if (href) {
    const external = href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' };
    return <a href={href} className={classes} {...external} {...props} />;
  }
  return <button type="button" className={classes} {...props} />;
}

/** `actions` are buttons shown in the page header, under the intro. */
export function Page({ title, intro, actions, children }) {
  return (
    <main id="main">
      <title>{`${title} | SIAS-UIU`}</title>
      <header className="bg-tint">
        <div className="container-page py-[clamp(1.75rem,min(5vw,8svh),4.5rem)]">
          <h1 className="title-1 max-w-4xl">{title}</h1>
          {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </header>
      <div className="container-page section">{children}</div>
    </main>
  );
}

export function Avatar({ name, src, className = 'size-20' }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img src={src} alt="" loading="lazy" onError={() => setFailed(true)}
        className={`${className} shrink-0 rounded-2xl bg-tint object-cover`} />
    );
  }
  const initials = name.replace(/^(Prof|Dr|Md|Engr)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((word) => word[0]).join('');
  return (
    <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-2xl bg-tint text-xl font-bold text-rust`}>
      {initials}
    </span>
  );
}

/** Loading, failure and empty states for anything that comes from the API. */
export function Status({ loading, error, empty, onRetry }) {
  if (loading) return <p role="status" className="py-8 text-muted">Loading…</p>;
  if (error) {
    return (
      <div role="alert" className="rounded-2xl bg-tint p-6">
        <p>{error}</p>
        {onRetry && <Button variant="quiet" onClick={onRetry}>Try again</Button>}
      </div>
    );
  }
  if (empty) return <p className="rounded-2xl bg-tint p-6">{empty}</p>;
  return null;
}

/** Labelled input. `error` is announced and linked to the input. */
export function Field({ label, error, hint, as = 'input', className = '', ...props }) {
  const Input = as;
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      <Input id={id} aria-invalid={Boolean(error)} aria-describedby={note ? noteId : undefined}
        className={`min-h-12 w-full rounded-xl border bg-white px-4 py-2.5 ${error ? 'border-danger' : 'border-field'}`} {...props} />
      {note && <p id={noteId} className={`mt-1 text-sm ${error ? 'text-danger' : 'text-muted'}`}>{note}</p>}
    </div>
  );
}

export function Checkbox({ label, error, ...props }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input type="checkbox" id={id} className="mt-1 size-5 shrink-0 accent-rust" aria-invalid={Boolean(error)} {...props} />
        <label htmlFor={id}>{label}</label>
      </div>
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function CheckboxGroup({ legend, name, options, hint, error }) {
  const noteId = useId();
  return (
    <fieldset aria-describedby={noteId}>
      <legend className="mb-1.5 font-semibold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((option) => <Checkbox key={option} name={name} value={option} label={option} />)}
      </div>
      <p id={noteId} className={`mt-1 text-sm ${error ? 'text-danger' : 'text-muted'}`}>{error || hint}</p>
    </fieldset>
  );
}

/** Native dialog: focus trapping, Escape and the backdrop come from the browser. */
export function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-3xl p-6 backdrop:bg-ink/60 md:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-2xl font-bold">{title}</h2>
        <Button variant="quiet" className="-mt-2" onClick={onClose}>Close</Button>
      </div>
      {open && children}
    </dialog>
  );
}
