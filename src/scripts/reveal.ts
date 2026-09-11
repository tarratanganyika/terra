/** Enhance editorial content once. Unenhanced HTML is always readable. */
export function initReveals(root: HTMLElement) {
  const targets = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  // Diagrams and full-bleed frames wait until they are well in view, so their motion isn't spent below the fold.
  // A plate draws downward from what already shows, so it waits until most of it is in view.
  const waits: Record<string, number> = { drawn: .4, wide: .4, plate: .75 };
  const thresholds = [0, .4, .75];
  const observer = new IntersectionObserver(entries => {
    // Only stagger items arriving in this viewport together, never a whole page.
    // Six steps carry a full row of tiles left to right.
    let step = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target as HTMLElement;
      const kind = target.dataset.reveal ?? '';
      // Anything too tall for the screen to reach its wait goes at the deepest threshold it can reach, rather than never.
      const reachable = entry.rootBounds ? entry.rootBounds.height / entry.boundingClientRect.height : 1;
      if (entry.intersectionRatio < Math.max(...thresholds.filter(ratio => ratio <= Math.min(waits[kind] ?? 0, reachable)))) continue;
      const delay = `${Math.min(step++, 5) * 60}ms`;
      const reveal = () => {
        if (target.dataset.revealState !== 'pending') return;
        target.style.setProperty('--reveal-delay', delay);
        target.dataset.revealState = 'visible';
      };
      observer.unobserve(target);
      // Unmask a photograph, plate or full-bleed frame once it can paint, so the reveal never plays on an empty frame.
      // The mask can hide a lazy image from the browser's own visibility check, so start its load here.
      // A diagram waits for the photographs in its frames, which unmask on its signal.
      // Galleries can start on a later scene. Wait for the photograph actually on screen.
      const activePhoto = target.querySelector<HTMLImageElement>('[data-active="true"] img') ?? target.querySelector('img');
      const photos: (HTMLImageElement | null)[] = ['photo', 'plate', 'wide'].includes(kind) ? [activePhoto] : [...target.querySelectorAll<HTMLImageElement>('[data-frame] img')];
      const loading = photos.filter((photo): photo is HTMLImageElement => !!photo && !photo.complete);
      if (loading.length) {
        loading.forEach(photo => { photo.loading = 'eager'; });
        Promise.allSettled(loading.map(photo => photo.decode())).then(reveal);
      } else reveal();
    }
  }, { rootMargin: '0px 0px -32px 0px', threshold: thresholds });

  const expose = (target: HTMLElement) => {
    observer.unobserve(target);
    target.removeAttribute('data-reveal-state');
    target.style.removeProperty('--reveal-delay');
  };
  const exposeAll = () => {
    observer.disconnect();
    targets.forEach(expose);
  };

  // Don't conceal content already being read when scripts load late or history restores.
  // Unrendered targets (filtered out, not yet shown) wait, so they reveal when they appear.
  const tops = targets.map(target => target.getClientRects().length ? target.getBoundingClientRect().top : Infinity);
  targets.forEach((target, index) => {
    if (tops[index] < innerHeight) return;
    target.dataset.revealState = 'pending';
    observer.observe(target);
  });
  root.addEventListener('focusin', event => {
    if (!(event.target instanceof Element)) return;
    const focused = event.target;
    targets.filter(target => target.contains(focused)).forEach(expose);
  });
  const exposeHash = () => {
    let id: string;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const destination = document.getElementById(id);
    if (!destination) return;
    targets.filter(target => destination.contains(target) || target.contains(destination)).forEach(expose);
  };
  addEventListener('hashchange', exposeHash);
  exposeHash();
  addEventListener('pageshow', event => { if (event.persisted) exposeAll(); });
  addEventListener('beforeprint', exposeAll);
  reduced.addEventListener('change', event => { if (event.matches) exposeAll(); });
}
