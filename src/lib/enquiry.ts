/**
 * The one-line channel between any CTA on the page and the enquiry modal.
 *
 * The header's "Enquire" button opens Elementor popup 842 on the original, and
 * `CtaLink.opensEnquiry` marks every content entry that should do the same. The
 * problem that creates: those CTAs are scattered across sections that are
 * otherwise server components, while the modal's open/closed state has to live
 * in one client component near the root.
 *
 * A React context would work, but only by making every section between the
 * provider and the button a client component — which is the entire page. This
 * store keeps that boundary at the two leaves that actually need it: `Button`
 * subscribes to nothing and only calls `openEnquiry`, and `SiteChrome` is the
 * sole listener. Everything in between stays server-rendered.
 *
 * Deliberately not a DOM CustomEvent: this is typed, has no string channel name
 * to typo, and does not depend on the button and the modal sharing a document.
 */

type Listener = () => void;

const listeners = new Set<Listener>();

/** Called by any `Button` whose `CtaLink` carries `opensEnquiry`. */
export function openEnquiry() {
  for (const listener of listeners) listener();
}

/** Subscribed to by `SiteChrome`, which owns the modal. Returns an unsubscribe. */
export function onEnquiry(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
