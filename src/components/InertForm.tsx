'use client';

import type { ReactNode } from 'react';

/**
 * A `<form>` that validates and then goes nowhere.
 *
 * No backend is in scope — the spec's non-goals rule out forms wiring — so both
 * the newsletter band and the enquiry modal have to swallow their own submit.
 * Without this they would do the HTML default and navigate, reloading the page
 * with the field values in the query string, which looks exactly like a broken
 * subscribe.
 *
 * It exists as its own file so `NewsletterBand` can stay a server component: an
 * `onSubmit` handler is the only client-side thing on it, and this confines the
 * boundary to the eleven lines that need it.
 *
 * `noValidate` is deliberately **not** set. The browser still enforces `required`
 * and the field's declared `type`, so the half of the behaviour that does not
 * need a server is real.
 */
export function InertForm({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <form className={className} onSubmit={(event) => event.preventDefault()}>
      {children}
    </form>
  );
}
