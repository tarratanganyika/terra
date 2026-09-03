'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/Button';
import { TextField } from '@/components/FormField';
import { CloseIcon } from '@/components/icons';
import { InertForm } from '@/components/InertForm';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { EnquiryContent } from '@/types/content';

/**
 * Elementor popup 842 — "Make your booking today with us." Name / Email /
 * Message / Send, opened by the header's Enquire button and by any other CTA
 * whose content entry carries `opensEnquiry`.
 *
 * Not a port: asilia has no modal. It exists because Phase 1 found the header's
 * primary CTA targets a popup rather than a page, so the spec's `CtaBand` — a
 * full-bleed image band — could not stand in for it.
 *
 * **Built on `<dialog>`.** The alternative was the div-with-role-dialog stack
 * `NavDrawer` uses: a fixed overlay, a manual Escape listener, a body scroll
 * lock, and a hand-rolled focus trap. The native element supplies all four,
 * including the focus trap, which is the one of the four that is genuinely hard
 * to get right. `showModal()` also puts the dialog in the top layer, so it clears
 * the header's `z-[1001]` without joining the z-index argument.
 *
 * `::backdrop` cannot be reached from a Tailwind utility on the element, so the
 * dimmer is the `backdrop:` variant — the same `slate/75` the drawer uses.
 *
 * **The enter and exit are `.dialog-motion` in `globals.css`**, not classes
 * here. A top-layer element leaves by way of `display` and `overlay`, both
 * discrete, and comes in with no previous style to interpolate from, so the
 * transition needs `allow-discrete` and `@starting-style` — neither has a
 * utility form. The rule is commented there.
 */

export interface EnquiryModalProps {
  content: EnquiryContent;
  open: boolean;
  onClose: () => void;
}

export function EnquiryModal({ content, open, onClose }: EnquiryModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    /* Both calls throw or no-op if the state already matches, so both are
       guarded. `open` is the prop; `element.open` is the DOM's own truth, and
       they diverge whenever the user dismisses with Escape. */
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="enquiry-heading"
      /* Fires for Escape and for `close()` alike, which is what keeps the DOM
         state and the React state from drifting apart after a native dismiss. */
      onClose={onClose}
      /* The backdrop is part of the dialog's own box, so a click landing on the
         element itself rather than on a child is a click outside the panel. */
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className="dialog-motion m-auto w-[calc(100%-2rem)] max-w-[560px] rounded-card bg-paper p-0 text-ink backdrop:bg-slate/75"
    >
      <div className="relative p-8 tablet:p-10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 flex size-10 cursor-pointer items-center justify-center text-ink transition-colors hover:text-gold"
        >
          <CloseIcon className="size-5" />
        </button>

        <h2 id="enquiry-heading" className="pb-6 text-h3 tablet:text-[2rem]">
          <SplitHeadingRuns heading={content.heading} />
        </h2>

        <InertForm className="flex flex-col gap-4 leading-none">
          {content.fields.map((field) => (
            <TextField key={field.name} field={field} />
          ))}
          <div className="pt-2">
            <Button label={content.submitLabel} variant="primary" type="submit" />
          </div>
        </InertForm>
      </div>
    </dialog>
  );
}
