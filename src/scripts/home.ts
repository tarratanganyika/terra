import { initReveals } from './reveal';

const home = document.querySelector<HTMLElement>('[data-home]')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
initReveals(home);

function slideshow(root: HTMLElement, groups: HTMLElement[][], dots: HTMLButtonElement[], playback: HTMLButtonElement, label: string) {
  let index = 0;
  let paused = false;
  let visible = false;
  let hovered = false;
  let revision = 0;
  let cycle = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const interaction = root.querySelector<HTMLElement>('.hero-controls') ?? root;
  const focusHeld = () => document.activeElement !== playback && !!root.querySelector(':focus-visible');
  const canPlay = () => visible && !paused && !hovered && !document.hidden && !reduced.matches && !focusHeld();

  const schedule = () => {
    clearTimeout(timer);
    cycle++;
    root.dataset.playing = String(canPlay());
    if (!canPlay()) return;
    // Fetch only the next photograph while this one shows, so the crossfade does not wait on the network.
    groups[(index + 1) % groups.length].forEach(part => part.querySelectorAll('img').forEach(photo => { photo.loading = 'eager'; }));
    timer = setTimeout(() => void show((index + 1) % groups.length, false, true), 5000);
  };
  const show = async (next: number, immediate = false, automatic = false) => {
    const request = ++revision;
    const startedCycle = cycle;
    clearTimeout(timer);
    try {
      // Retain the current frame on slow connections or a failed photograph.
      await Promise.all(groups[next].flatMap(part => [...part.querySelectorAll('img')]).map(photo => {
        photo.loading = 'eager';
        return photo.decode();
      }));
      if (request !== revision || (automatic && (startedCycle !== cycle || !canPlay()))) return;
      index = next;
      root.dataset.instant = String(immediate);
      groups.forEach((parts, i) => parts.forEach(part => {
        part.dataset.active = String(i === index);
        part.toggleAttribute('data-off', i !== index);
        part.setAttribute('aria-hidden', String(i !== index));
        part.inert = i !== index;
      }));
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    } catch {
      // A manual selection or the next autoplay tick can retry after an image failure.
    } finally {
      if (request === revision && (!automatic || startedCycle === cycle)) schedule();
    }
  };
  dots.forEach((dot, i) => dot.addEventListener('click', event => void show(i, event.detail === 0)));
  playback.addEventListener('click', () => {
    paused = !paused;
    playback.setAttribute('aria-pressed', String(paused));
    playback.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${label}`);
    playback.textContent = paused ? 'Play' : 'Pause';
    schedule();
  });
  interaction.addEventListener('pointerenter', event => { hovered = finePointer.matches && event.pointerType === 'mouse'; schedule(); });
  interaction.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  root.addEventListener('focusin', schedule);
  root.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => { playback.hidden = reduced.matches; schedule(); });
  playback.hidden = reduced.matches;
  new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    schedule();
  }).observe(root);
}

slideshow(
  home.querySelector('.home-hero')!,
  [...home.querySelectorAll<HTMLElement>('[data-slide]')].map(slide => [slide]),
  [...home.querySelectorAll<HTMLButtonElement>('[data-hero-dot]')],
  home.querySelector('.hero-toggle')!, 'slideshow',
);
const panelDots = [...home.querySelectorAll<HTMLButtonElement>('[data-panel-dot]')];
slideshow(
  home.querySelector('.experiences')!,
  panelDots.map((_, index) => [...home.querySelectorAll<HTMLElement>(`[data-panel="${index}"]`)]),
  panelDots, home.querySelector('[data-panel-playback]')!, 'experiences',
);

const cards = [...home.querySelectorAll<HTMLElement>('.journey')];
const track = home.querySelector<HTMLElement>('.journey-grid')!;
const journeys = home.querySelector<HTMLElement>('#journeys')!;
const chips = [...home.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const search = home.querySelector<HTMLInputElement>('#journey-search')!;
const count = home.querySelector<HTMLElement>('#journey-count')!;
const browse = home.querySelector<HTMLAnchorElement>('#browse-journeys')!;
const playback = home.querySelector<HTMLButtonElement>('[data-journey-playback]')!;
let region = 'All';
let paused = false;
let visible = false;
let hovered = false;
let frame = 0;
let previousTime = 0;
let offset = 0;
let cardStep = 0;
let overflow = 0;

const stop = () => {
  cancelAnimationFrame(frame);
  frame = 0;
  previousTime = 0;
  offset = track.scrollLeft;
};
const focusHeld = () => document.activeElement !== playback && !!journeys.querySelector(':focus-visible');
const canGlide = () => visible && !paused && !hovered && !document.hidden && !reduced.matches && !focusHeld() && overflow > cardStep && cardStep > 0;
const glide = (time: number) => {
  // 24px per second on every refresh rate, with no catch-up jump after a stall.
  const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
  previousTime = time;
  offset += elapsed * .024;
  if (offset >= cardStep) {
    const first = track.querySelector<HTMLElement>('.journey:not([hidden])');
    if (first) track.append(first);
    offset -= cardStep;
  }
  track.scrollLeft = offset;
  frame = requestAnimationFrame(glide);
};
const sync = () => {
  playback.hidden = reduced.matches || overflow <= cardStep;
  playback.setAttribute('aria-pressed', String(paused));
  playback.setAttribute('aria-label', paused ? 'Play journeys' : 'Pause journeys');
  playback.textContent = paused ? 'Play' : 'Pause';
  if (canGlide()) {
    if (!frame) { offset = track.scrollLeft; frame = requestAnimationFrame(glide); }
  } else stop();
};
const measure = () => {
  const first = cards.find(card => !card.hidden);
  cardStep = first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap) : 0;
  overflow = track.scrollWidth - track.clientWidth;
  sync();
};
const pauseBrowsing = () => { paused = true; sync(); };
playback.addEventListener('click', () => { paused = !paused; sync(); });
track.addEventListener('pointerenter', event => { hovered = finePointer.matches && event.pointerType === 'mouse'; sync(); });
track.addEventListener('pointerleave', () => { hovered = false; sync(); });
track.addEventListener('pointerdown', pauseBrowsing, { passive: true });
track.addEventListener('wheel', event => {
  if (Math.abs(event.deltaX) > 0 || event.shiftKey) pauseBrowsing();
}, { passive: true });
journeys.addEventListener('focusin', sync);
journeys.addEventListener('focusout', () => queueMicrotask(sync));
document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', sync);
new IntersectionObserver(entries => {
  visible = entries.some(entry => entry.isIntersecting);
  sync();
}).observe(track);
new ResizeObserver(measure).observe(track);

const applyFilters = () => {
  pauseBrowsing();
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  // Restore editorial order after autoplay has recycled cards.
  cards.forEach(card => {
    const match = (region === 'All' || card.dataset.region === region) && (!query || card.dataset.text!.includes(query));
    card.hidden = !match;
    track.append(card);
    if (match) shown++;
  });
  track.scrollLeft = offset = 0;
  count.textContent = shown ? `${shown} of ${cards.length} journeys to inspire your own.` : 'No featured journeys match. Try another place or browse the collection.';
  browse.href = region === 'All' ? '/itineraries/' : `/itineraries/?region=${region}#journeys`;
  const regionLabel = chips.find(chip => chip.dataset.filter === region)?.textContent?.trim();
  browse.textContent = region === 'All' ? 'Browse every journey →' : `Browse ${regionLabel} →`;
  measure();
};
chips.forEach(chip => chip.addEventListener('click', () => {
  region = chip.dataset.filter!;
  chips.forEach(other => other.setAttribute('aria-pressed', String(other === chip)));
  applyFilters();
}));
search.addEventListener('input', applyFilters);
measure();
