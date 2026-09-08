export {};

const PAGE = 12;
const grid = document.querySelector<HTMLElement>('#journeys-grid')!;
const cards = [...grid.querySelectorAll<HTMLElement>('[data-journey]')];
const order = new Map(cards.map((card, index) => [card, index]));
const count = document.querySelector<HTMLElement>('#result-count')!;
const empty = document.querySelector<HTMLElement>('.empty')!;
const showMore = document.querySelector<HTMLButtonElement>('#show-more')!;
const clear = document.querySelector<HTMLButtonElement>('.clear')!;
const selects = [...document.querySelectorAll<HTMLSelectElement>('#filters select')];
const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-region-tab]')];
const toggle = document.querySelector<HTMLButtonElement>('.filter-toggle')!;
const total = document.querySelector<HTMLElement>('.filter-total')!;
const filters = document.querySelector<HTMLElement>('#filters')!;
const desktopFields = filters.parentElement!;
const dialog = document.querySelector<HTMLDialogElement>('#filter-sheet')!;
const done = document.querySelector<HTMLButtonElement>('.sheet-done')!;
const mobile = matchMedia('(max-width: 700px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let region = 'all';
let shown = PAGE;

const value = (name: string) => selects.find(select => select.name === name)!.value;
const matches = (card: HTMLElement) => {
  const tags = (key: string) => (card.dataset[key] || '').split(' ');
  const experience = value('experience');
  return (region === 'all' || card.dataset.region === region)
    && (experience === 'all' || (experience === 'mountains'
      ? tags('experience').some(tag => tag === 'climbing' || tag === 'hiking')
      : tags('experience').includes(experience)))
    && ['duration', 'start', 'comfort', 'transport'].every(key => value(key) === 'all' || tags(key).includes(value(key)));
};

const sorters: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
  recommended: (a, b) => order.get(a)! - order.get(b)!,
  short: (a, b) => Number(a.dataset.days) - Number(b.dataset.days) || order.get(a)! - order.get(b)!,
  long: (a, b) => Number(b.dataset.days) - Number(a.dataset.days) || order.get(a)! - order.get(b)!,
};

const render = () => {
  const hits = cards.filter(matches).sort(sorters[value('sort')]);
  const visible = new Set(hits.slice(0, shown));
  const matched = new Set(hits);
  for (const card of hits) grid.append(card);
  for (const card of cards) {
    card.hidden = !visible.has(card);
    if (!matched.has(card)) grid.append(card);
  }
  count.textContent = hits.length
    ? `Showing ${Math.min(shown, hits.length)} of ${hits.length} journey${hits.length === 1 ? '' : 's'}`
    : 'No journeys match those filters';
  const activeCount = selects.filter(select => select.name !== 'sort' && select.value !== 'all').length;
  empty.hidden = hits.length > 0;
  showMore.hidden = hits.length <= shown;
  clear.hidden = region === 'all' && activeCount === 0 && value('sort') === 'recommended';
  total.hidden = activeCount === 0;
  total.textContent = String(activeCount);
  done.textContent = hits.length ? `Show ${hits.length} journey${hits.length === 1 ? '' : 's'}` : 'View results';
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.regionTab === region));
};

const readURL = () => {
  const params = new URLSearchParams(location.search);
  region = tabs.some(tab => tab.dataset.regionTab === params.get('region')) ? params.get('region')! : 'all';
  for (const select of selects) {
    const requested = params.get(select.name);
    select.value = [...select.options].some(option => option.value === requested)
      ? requested! : select.name === 'sort' ? 'recommended' : 'all';
  }
  shown = PAGE;
  render();
  const selected = tabs.find(tab => tab.dataset.regionTab === region)!;
  const strip = selected.parentElement!;
  const tabBounds = selected.getBoundingClientRect();
  const stripBounds = strip.getBoundingClientRect();
  if (tabBounds.left < stripBounds.left || tabBounds.right > stripBounds.right) {
    strip.scrollLeft += tabBounds.left - stripBounds.left - (strip.clientWidth - tabBounds.width) / 2;
  }
};

const update = () => {
  shown = PAGE;
  render();
  const url = new URL(location.href);
  for (const key of ['region', ...selects.map(select => select.name)]) url.searchParams.delete(key);
  if (region !== 'all') url.searchParams.set('region', region);
  for (const select of selects) {
    if (select.value !== (select.name === 'sort' ? 'recommended' : 'all')) url.searchParams.set(select.name, select.value);
  }
  url.hash = 'journeys';
  if (url.href !== location.href) history.pushState(null, '', url);
};

const resetFields = () => {
  region = 'all';
  for (const select of selects) select.value = select.name === 'sort' ? 'recommended' : 'all';
};
for (const select of selects) select.addEventListener('change', update);
for (const tab of tabs) tab.addEventListener('click', () => { region = tab.dataset.regionTab!; update(); });
for (const shortcut of document.querySelectorAll<HTMLAnchorElement>('[data-shortcut]')) {
  shortcut.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const [key, wanted] = shortcut.dataset.shortcut!.split(':');
    resetFields();
    if (key === 'region') region = wanted;
    else selects.find(select => select.name === key)!.value = wanted;
    update();
    tabs.find(tab => tab.dataset.regionTab === region)!.focus({ preventScroll: true });
    document.querySelector('#journeys')!.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  });
}
for (const button of [clear, ...document.querySelectorAll<HTMLButtonElement>('[data-reset]')]) {
  button.addEventListener('click', () => { resetFields(); update(); tabs[0].focus({ preventScroll: true }); });
}
showMore.addEventListener('click', () => {
  const firstNew = cards.filter(matches).sort(sorters[value('sort')])[shown];
  shown += PAGE;
  render();
  // Keep keyboard navigation at the newly revealed journeys, even when the button disappears.
  firstNew?.querySelector('a')?.focus({ preventScroll: true });
});
addEventListener('popstate', readURL);

// The same controls move into a native mobile dialog, which handles focus and Escape.
const placeFilters = () => {
  if (dialog.open) dialog.close();
  (mobile.matches ? dialog.querySelector('.sheet-fields')! : desktopFields).append(filters);
};
toggle.addEventListener('click', () => { dialog.showModal(); toggle.setAttribute('aria-expanded', 'true'); });
dialog.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
done.addEventListener('click', () => dialog.close());
dialog.querySelector('.sheet-close')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
mobile.addEventListener('change', placeFilters);
placeFilters();
readURL();
