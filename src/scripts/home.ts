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
