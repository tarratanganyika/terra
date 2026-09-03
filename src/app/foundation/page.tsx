import Image from 'next/image';
import assets from '../../../docs/research/terratanganyikasafaris.com/raw/home/public-assets.json';
import { icons, socialIcons } from '@/components/icons';
import type { IconKey, SocialNetwork } from '@/types/content';

/**
 * Phase 2 foundation check — not part of the site.
 *
 * The Phase 2 gate is "the token system and the fonts work". That is not
 * something you can assert from a green build: `next build` will happily compile
 * a `@theme` block whose variables nothing consumes, and a webfont that silently
 * falls back to Georgia produces no error anywhere. This page renders every
 * token, every face and every glyph so the claim can be measured instead —
 * `scripts/verify-phase2.mjs` drives it with Playwright.
 *
 * The same pattern as asilia's `/type-check` and `/footer-check` routes.
 * Delete before launch, or leave it: it costs one prerendered route and it is
 * the only place the whole system is visible at once.
 */

export const metadata = { title: 'Foundation check — Terra' };

const PALETTE: { token: string; hex: string; note: string }[] = [
  { token: 'paper', hex: '#F1F1F1', note: 'page background' },
  { token: 'stone', hex: '#DEDEDE', note: 'secondary surface' },
  { token: 'stone-dark', hex: '#B1A7A6', note: 'borders, hairlines' },
  { token: 'gold', hex: '#C78C00', note: 'brand accent' },
  { token: 'gold-hover', hex: '#D9A21A', note: 'the filled button; 7.61:1 on ink' },
  { token: 'ink', hex: '#161A1D', note: 'body text' },
  { token: 'ink-muted', hex: '#7A7A7A', note: 'retired: 3.80:1 on paper, no text uses it' },
  { token: 'slate', hex: '#242B30', note: 'headings, dark nav' },
  { token: 'brown', hex: '#523A14', note: 'deep panels' },
  { token: 'brown-deep', hex: '#2B1E0A', note: 'copyright bar (derived)' },
];

const TYPE_LADDER = [
  { label: 'h1  36 / 40 / 56px', el: <h1>Remarkable Safari Territory</h1> },
  { label: 'h2  32 / 48px', el: <h2>Our Signature Safari Experience</h2> },
  { label: 'h3  24px', el: <h3>Exclusive Experiences</h3> },
  {
    label: 'lead  20px',
    el: <p className="text-lead">These itineraries can be tailored to your budget and dates.</p>,
  },
  {
    label: 'body  16 / 28px',
    el: (
      <p className="text-body">
        At Terra Tanganyika we specialise in crafting extraordinary and authentic safari adventures
        that immerse you in the heart of Tanzania&rsquo;s landscapes, wildlife and cultures.
      </p>
    ),
  },
  { label: 'small  14.4px', el: <p className="text-small">Arusha, Tanzania</p> },
  { label: 'label-ui  12px / 600 / uppercase', el: <p className="label-ui">What we offer</p> },
  { label: 'label-ui-light  12px / 400 / uppercase', el: <p className="label-ui-light">Traveler</p> },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-stone-dark py-10">
      {/* Slate, not gold. Gold on paper measures 2.59:1 and the audit records it
          as never-ship; a reference page that breaks its own rule is the first
          place the mistake gets copied from. */}
      <p className="label-ui mb-6 text-slate">{title}</p>
      {children}
    </section>
  );
}

export default function FoundationCheck() {
  const assetList = Object.entries(assets.assets);

  return (
    <main className="mx-auto max-w-[1280px] px-6 py-16">
      <h1 data-probe="h1">
        Foundation <em>check</em>
      </h1>
      <p className="text-lead mt-4 max-w-[60ch]">
        Every design token, face and glyph the homepage will use, on one page, so Phase 2 can be
        measured rather than asserted.
      </p>

      {/* ---------------------------------------------------------- palette */}
      <Section title="Palette">
        <ul className="grid grid-cols-2 gap-4 tablet:grid-cols-5">
          {PALETTE.map((c) => (
            <li key={c.token} data-swatch={c.token}>
              <div
                className="h-20 rounded-card border border-stone-dark"
                style={{ background: `var(--color-${c.token})` }}
              />
              <p className="text-small mt-2 font-semibold">--color-{c.token}</p>
              <p className="text-small font-mono">{c.hex}</p>
              <p className="text-small text-ink">{c.note}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------------ faces */}
      <Section title="Faces — a fallback is visible here, not silent">
        <div className="space-y-4">
          <p data-probe="face-serif" className="font-display text-[2rem]">
            Petrona · display serif · Handgloves 0123
          </p>
          <p data-probe="face-script" className="font-script text-[2.5rem]">
            Sacramento · script accent · Handgloves
          </p>
          <p data-probe="face-sans" className="font-sans text-[1.5rem]">
            Montserrat · body sans · Handgloves 0123
          </p>
        </div>
      </Section>

      {/* --------------------------------------------------------- type ladder */}
      <Section title="Type scale">
        <div className="space-y-6">
          {TYPE_LADDER.map((row) => (
            <div key={row.label} className="grid gap-2 tablet:grid-cols-[16rem_1fr] tablet:gap-8">
              <p className="text-small font-mono text-ink/60">{row.label}</p>
              <div className="max-w-[46ch]">{row.el}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------------------------------------------------- heading device */}
      <Section title="The script device — an <em> switches face">
        <h2 data-probe="split-heading">
          Welcome to <em>Terra Tanganyika</em>
        </h2>
        <p className="text-small mt-3 text-ink/60">
          h1 upscales the em to 1.4em; h2 and h3 keep it at 1em. Which run takes the script face is
          content, recorded per heading in home.ts.
        </p>
      </Section>

      {/* -------------------------------------------------------- contrast */}
      <Section title="The pairings the audit certifies">
        <div className="grid gap-4 tablet:grid-cols-3">
          <div className="rounded-card bg-ink p-6">
            <p className="text-gold text-lead">Gold on ink — 5.98:1 (under nomad&rsquo;s 6.89 accent floor)</p>
            <p className="text-white text-small mt-2">White on ink — 17.51:1</p>
          </div>
          <div className="rounded-card bg-brown p-6">
            <p className="text-gold text-h3">Gold on brown — 3.64:1, large only</p>
            <p className="text-gold-hover text-small mt-2">Gold-hover on brown — 4.63:1</p>
          </div>
          <div className="rounded-card bg-brown-deep p-6">
            <p className="text-gold text-lead">Gold on brown-deep — 5.55:1; gold-hover is 7.06:1</p>
            <p className="text-white text-small mt-2">White on brown-deep — 16.24:1</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          <span className="rounded-pill bg-gold px-6 py-3 label-ui text-ink">
            Primary — ink on gold, 5.98:1
          </span>
          <span className="rounded-pill border border-ink px-6 py-3 label-ui text-ink">
            Outline dark
          </span>
        </div>
      </Section>

      {/* ------------------------------------------------------------ icons */}
      <Section title="Glyphs — no icon font ships">
        <div className="flex flex-wrap items-center gap-6">
          {(Object.keys(icons) as IconKey[]).map((key) => {
            const Glyph = icons[key];
            return (
              <span key={key} data-icon={key} className="flex flex-col items-center gap-2">
                <Glyph className="h-6 w-6 text-slate" />
                <span className="text-small font-mono text-ink/60">{key}</span>
              </span>
            );
          })}
          {(Object.keys(socialIcons) as SocialNetwork[]).map((key) => {
            const Glyph = socialIcons[key];
            return (
              <span key={key} data-icon={key} className="flex flex-col items-center gap-2">
                <Glyph className="h-6 w-6 text-gold-hover" />
                <span className="text-small font-mono text-ink/60">{key}</span>
              </span>
            );
          })}
        </div>
      </Section>

      {/* ----------------------------------------------------------- assets */}
      <Section title={`Assets — ${assetList.length} files in public/assets/`}>
        <ul className="grid grid-cols-2 gap-6 tablet:grid-cols-4">
          {assetList.map(([name, a]) => (
            <li key={name} data-asset={name}>
              <div className="relative aspect-4/3 overflow-hidden rounded-card bg-stone">
                <Image
                  src={a.src}
                  alt={a.alt}
                  width={a.width ?? 0}
                  height={a.height ?? 0}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-small mt-2 font-mono break-all">{name}</p>
              <p className="text-small text-ink/60">
                {a.width}×{a.height}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
