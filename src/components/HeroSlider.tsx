'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { CtaButton } from '@/components/Button';
import { PauseIcon, PlayIcon } from '@/components/icons';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { HeroContent } from '@/types/content';

/**
 * The homepage hero. Named for asilia's component, but the mechanism underneath
 * is Terra's own and the two are not the same thing.
 *
 * asilia's hero is a **video** with a vertical slider of *copy* over it: four
 * different headings, drag to advance, no autoplay, a dash rail down the right.
 * Terra's is an Elementor **background slideshow**: four cross-fading photographs
 * under one fixed block of copy. There is nothing to drag and nothing to page
 * through, because the copy never changes.
 *
 * So the visual language is asilia's — 100vh, centred white copy, the same button
 * — and the behaviour is Terra's, taken from the container's `data-settings` and
 * confirmed by a 45-second observation in Phase 1:
 *
 *   slide_duration       3500ms
 *   transition_duration  1500ms   -> a 5000ms cycle (measured 5047ms over 45s)
 *   slide_transition     fade
 *   ken_burns            zoom in
 *   loop                 yes
 *
 * Those numbers arrive as `content.timing` rather than as constants here: they
 * are facts about the original, and the extractor already read them.
 *
 * **The scrim is an addition.** asilia's hero needs none — its video is dark by
 * grade. Terra's four images include a bright Kilimanjaro sky, and white display
 * type over it fails contrast outright. The scrim is what makes the section pass
 * the audit, so it is not decoration and should not be tuned away.
 *
 * There is no dash rail and no drag: with one block of copy over a background
 * slideshow there is no second state for the user to navigate *to*. The dots are
 * still rendered, because a four-image slideshow that cannot be paged is worse
 * than one that can.
 *
 * **Phase 5 added the pause control, and it is not decoration.** WCAG 2.2.2
 * (Pause, Stop, Hide, Level A) applies to anything that moves, starts by itself,
 * runs longer than five seconds and sits alongside other content — which is this
 * section exactly, with a block of copy over it. The dots re-target the
 * slideshow; they do not stop it, so before this a reader had the photograph
 * cross-fading under the words for as long as they stayed. The original is in the
 * same position and offers nothing, so this is a place the rebuild is
 * deliberately better than what it replaces rather than faithful to it.
 *
 * `prefers-reduced-motion` stops the advance outright: the Ken Burns drift was
 * already `motion-safe:` gated, but a 1.5-second cross-fade every five seconds is
 * the larger motion of the two and was running regardless.
 */

export interface HeroSliderProps {
  content: HeroContent;
}

export function HeroSlider({ content }: HeroSliderProps) {
  const { eyebrow, heading, tagline, cta, slides, timing } = content;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const slideCount = slides.length;
  const cycle = timing.slideDuration + timing.transitionDuration;

  /* Read in an effect, not at render: `window` does not exist on the server, and
     the query has to be *subscribed* to rather than sampled, because the setting
     can change mid-session on every platform that offers it. */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const running = slideCount > 1 && !paused && !reduced;

  /* Re-armed on every index change, so a dot click restarts the dwell rather
     than letting a stale timer fire early — the same pattern asilia's
     ReviewsCarousel uses, and for the same reason. `loop` is honoured: without
     it the timer stops on the last slide. */
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setIndex((i) => {
        const next = i + 1;
        if (next < slideCount) return next;
        return timing.loop ? 0 : i;
      });
    }, cycle);
    return () => clearTimeout(timer);
  }, [index, running, slideCount, cycle, timing.loop]);

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          aria-hidden={i !== index}
          className="absolute inset-0 transition-opacity ease-linear"
          style={{
            opacity: i === index ? 1 : 0,
            transitionDuration: `${timing.transitionDuration}ms`,
          }}
        >
          <div
            className={cn('h-full w-full', timing.kenBurns && 'motion-safe:animate-[ken-burns-zoom_20s_ease-in-out_infinite_alternate]')}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              width={slide.width}
              height={slide.height}
              /* Only the first slide is above the fold at load; the other three
                 arrive within 5s, so they are lazy but not deferred behind the
                 viewport. `preload` replaces the `priority` prop, which Next 16
                 deprecates. */
              preload={i === 0}
              loading={i === 0 ? undefined : 'lazy'}
              sizes="100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      ))}

      {/* See the note above: legibility, not decoration. A flat wash plus a
          bottom-weighted gradient, because the copy sits centre-low.

          The wash went 45% -> 60% in Phase 5. The eyebrow is 12px, so it needs
          4.5:1 rather than the 3:1 the h1 and the tagline get as large text, and
          on two of the four slides — the dawn plain and the hazy summit — it was
          measuring 3.19 and 3.38 at the 5th percentile, with pure-white cloud
          behind parts of it. 45% slate over a blown-out sky lands near 156/255,
          and 4.5:1 against white type needs ~119; 60% gets there with margin on
          every slide. The number is derived from the requirement, not chosen by
          eye — which matters, because the failing element is the smallest text
          in the section and the easiest to look straight past. */}
      <div aria-hidden className="absolute inset-0 bg-slate/60" />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-slate/70 via-transparent to-slate/30"
      />

      <div className="absolute inset-0 flex items-center justify-center px-[5%]">
        {/* `leading-[24px]` on the container, not on the button: `Button` sets no
            line-height and inherits this to reach its measured height. */}
        {/* `data-over-media` marks this subtree for the gate's pixel-sampling
            contrast probe: there is no CSS background behind this copy, only a
            scrim over a photograph, so the DOM-walking probe cannot resolve a
            ground colour for it. See scripts/verify-phase3.mjs. */}
        {/* Named, because the gate re-measures this subtree once per background
            slide. The four photographs range from a night sky to a hazy summit,
            so measuring whichever one autoplay had reached is one observation
            standing in for four. */}
        <div data-over-media="hero" className="max-w-[900px] text-center leading-[24px] text-white">
          {eyebrow ? <p className="label-ui pb-4 text-white">{eyebrow}</p> : null}

          {/* No local size overrides — globals.css owns the h1 ladder
              (36 <=540, 40 at 541-768, 56 from 769, x1.2 from 1800). */}
          <h1 className="pb-[25px] text-white">
            <SplitHeadingRuns heading={heading} />
          </h1>

          {/* "Remarkable Safari Territory". The original sets this in Oooh Baby,
              a script face — which is precisely the role Sacramento plays in the
              adopted system, so the substitution is like-for-like rather than an
              imposition. See PAGE_TOPOLOGY.md's type table. */}
          {tagline ? (
            <p className="pb-6 font-script text-[2.5rem] leading-[1.1] text-white tablet:text-[3.5rem]">
              {tagline}
            </p>
          ) : null}

          <div className="py-[14px]">
            <CtaButton cta={cta} />
          </div>
        </div>
      </div>

      {slideCount > 1 ? (
        <div className="absolute bottom-8 left-0 z-10 flex w-full items-center justify-center gap-3">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                'mx-[4px] h-[8px] w-[8px] cursor-pointer rounded-full bg-white transition-opacity',
                i === index ? 'opacity-100' : 'opacity-50',
              )}
            />
          ))}

          {/* WCAG 2.2.2 — see the note at the top. Hidden when the reader has
              already asked for reduced motion: nothing is moving, so a control
              offering to stop it would be a lie. `aria-pressed` rather than a
              label that only changes: the button is a toggle and should read as
              one whether or not the name is heard. */}
          {!reduced ? (
            <button
              type="button"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
              className="ml-1 flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-all hover:bg-white hover:text-ink"
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
