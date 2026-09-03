#!/usr/bin/env node
/**
 * Solves for the scrim alpha each photographic section needs, instead of picking
 * one by eye and hoping the gate agrees.
 *
 * Phase 5 is why this exists. The hero's scrim was set at 45% because it looked
 * right, and it failed on two of the four background slides — at the 5th
 * percentile the 12px eyebrow measured 3.19 and 3.38 against a 4.5 requirement.
 * The fix was solved for: 45% slate over blown-out cloud lands near 156/255,
 * 4.5:1 against white type needs a ground at or below ~119/255, which puts the
 * alpha at >=0.56, and 60% carried margin on every slide. Same arithmetic here,
 * done before the component is written rather than after the gate fails.
 *
 * ## Method — deliberately the pixel probe's, not a cleaner one
 *
 * For each candidate alpha this composites the scrim over **every pixel** of the
 * region the copy crosses, paints the glyph colour (with its own alpha) over the
 * result, and takes the **5th percentile** of the ratio distribution. Those are
 * the three things `scripts/lib/contrast-probe.mjs` does, and matching them is
 * the point: a derivation that used a cleaner statistic than the check would
 * produce a number the check then rejects.
 *
 * It is still only an argument. `verify-phase8.mjs` measures the rendered page,
 * where the type sits over the part of the frame the layout actually put it on
 * rather than over the whole band. Both numbers are reported.
 *
 * ## What "the region" means
 *
 * `object-cover` never shows the whole file. A full-bleed band 1440x490 over a
 * 1521x1011 image scales to width and crops the vertical middle — so the top and
 * bottom of the file are not on screen, and including them measures pixels no
 * reader ever sees. Each entry below declares the band it actually shows, and
 * the whole file is measured alongside it so the difference is visible.
 *
 * Usage: node scripts/derive-scrim.mjs [case-name-substring]
 */
import sharp from 'sharp';

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

const hex = (h) => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

const SLATE = hex('#242B30');
const BROWN = hex('#523A14');
const BROWN_DEEP = hex('#2B1E0A');

/**
 * Each section, with the copy that has to survive on it. `min` follows WCAG:
 * 3:1 once the type is >=24px, 4.5:1 below that. The smallest run is the one
 * that sets the scrim — Phase 5's finding was that the h1 and the tagline passed
 * throughout while the 12px eyebrow failed, so measuring the biggest text is
 * measuring nothing.
 */
/**
 * ## The manifesto's caption band — Phase 3b
 *
 * Every case above covers a whole band with one flat alpha, because the copy in
 * those sections sits at the band's centre and the scrim has nowhere to hide.
 * The manifesto is the opposite shape: a full-bleed photograph whose **only**
 * type is a place name in the bottom corner. Carrying `CtaBand`'s flat 80% here
 * — which is what shipped — pays for a 12px label with four fifths of the
 * picture, in the one section whose stated job is to make photography the
 * composition.
 *
 * So this derives the alpha for **the rows the caption actually crosses** and
 * the component fades it out above them. `label-ui` is 12px on a line-height of
 * 2, so the line box is 24px at every width and only the band's height and the
 * figcaption's padding move:
 *
 *   1440px  810px band, `py-8`   line box 4.0%–6.9% up from the bottom
 *    390px  219px band, `py-6`   line box  11%–22% up from the bottom
 *
 * The narrow viewport is the binding one — the band shrinks with the viewport
 * while the type does not — so the slice is the **bottom 25%**, which contains
 * every width's glyphs with room over the widest of them.
 *
 * **Eleven files, because the manifesto has two photograph sets.** Six render
 * today on the fixture gallery the gate drives; six are what `home.ts` ships
 * once Decision K clears, three of those still held in the plan's `assets/`.
 * Reading a held file to derive a number is not shipping it. The scrim that
 * ships has to hold over the worst of all of them, and finding that out after
 * intake would mean deriving twice.
 */
const MANIFESTO_FILES = [
  // Rendered by `/components` and `/components/homepage` from the fixture set.
  ['fixture · Kilimanjaro', 'public/assets/kilimanjaro.jpg'],
  ['fixture · Serengeti', 'public/assets/from-serengeti.jpg'],
  ['fixture · Mkomazi', 'public/assets/mkomazi-rhino-2.jpg'],
  ['fixture · migration', 'public/assets/image-65.jpg'],
  ['fixture · Mafia', 'public/assets/mafia-5.jpg'],
  ['fixture · Mikumi', 'public/assets/zebra-at-mikumi.jpg'],
  // What `home.ts` ships. All six are on disk since the Phase 4 intake — the
  // three that were read out of the plan's `assets/` under decision K are now
  // measured where they actually live.
  ['shipping · Ruaha (contained)', 'public/assets/lion-at-ruaha.jpg'],
  ['shipping · Mafia', 'public/assets/mafia-8.jpg'],
  ['shipping · Lake Natron', 'public/assets/flamingos-at-lake-natron.jpg'],
  ['shipping · Mahale', 'public/assets/chimpanzee-at-mahale.jpg'],
  ['shipping · Udzungwa', 'public/assets/udzungwa.jpg'],
];

const MANIFESTO_CASES = MANIFESTO_FILES.map(([name, file]) => ({
  name: `Manifesto caption — ${name}`,
  file,
  scrim: BROWN_DEEP,
  band: 16 / 9,
  slice: [0.75, 1],
  runs: [
    /**
     * The place name, and nothing else. There is no second run to hide behind:
     * whatever this needs is the section's number.
     *
     * ⚠ **9.22, not 4.5.** Phase 3b derived this caption against WCAG AA and
     * shipped 0.64 on that basis. `verify-contrast` does not enforce WCAG AA:
     * it enforces nomad's floors, and a 12px run over a photograph is tiered
     * `read-over-photo` at **9.22**. Nothing caught the mismatch because that
     * gate's routes are `/`, `/terra-tanganyika/`, `/faqs/` and `/cultural/`,
     * and the manifesto lived at `/components/homepage` until Phase 4 landed
     * the page switch — at which point four captions measured 5.79–8.06.
     * A derivation is only as good as the floor it is given.
     */
    { label: 'caption 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  ],
}));

/**
 * ## The visual-journey screens — Phase 1 of the homepage editorial refinement
 *
 * Eight screens that do not exist yet. That is deliberate: the predecessor
 * derived the manifesto caption *after* shipping it, against WCAG's 4.5 rather
 * than the 9.22 the gate actually enforces, and three pages had to be redone.
 * The same mistake is available here at four times the scale, so the numbers are
 * solved before the components are written.
 *
 * ### Why the small run is the only run that matters
 *
 * Every screen below carries one very large line and one or two small ones. The
 * gate tiers at `DISPLAY_PX = 40`: at or above it a run answers to the 3.35
 * display floor, below it to **9.22 `read-over-photo`**. The chapter names and
 * the experience titles sit at 96-140px and clear 3.35 almost unaided; the 12px
 * chapter numbers and the 18px sentences do not. So the alpha each screen needs
 * is set entirely by its smallest type, and growing the type scale in Phase 2
 * cannot move it — which is why this derivation is safe to run before Phase 2
 * rather than after it.
 *
 * ### Two viewports, one pass
 *
 * `band: 1440/900` is the desktop full-bleed screen. The `(whole file: …)`
 * column the runner already prints is the phone case: at 390x844 the band is
 * portrait, `shown` saturates at the file's own height, and every row is
 * measured. It over-measures — a portrait crop shows a narrow *column* and this
 * measures every column — so it is a conservative bound rather than an exact
 * one. **Take the worse of the two.**
 *
 * ### The scrim, not the wash
 *
 * `SLATE`, matching the hero, because these screens exist to make photography
 * the composition. `CtaBand`'s `brown-deep/80` is a wash: it turns the
 * photograph into texture so legibility stops depending on which file was
 * uploaded, which is right for a band whose copy is read and wrong for a screen
 * whose whole job is the picture. Travel With Purpose is derived **both ways**
 * below, because it is the one screen being promoted out of a washed band and
 * the choice between the two treatments is Phase 7's to make with numbers in
 * front of it.
 */
const CHAPTER_RUNS = [
  /* `CHAPTER 0N`. 12px, and the only small run on the screen — there is nothing
     for it to hide behind, exactly as with the manifesto caption. */
  { label: 'chapter no. 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  /* The region name at `--text-display`, 96-140px. Reported so the screen's
     whole type inventory is on the record, but it is not what sets the alpha. */
  { label: 'region name display', colour: [255, 255, 255], alpha: 1, min: 3.35, compare: true },
];

const EXPERIENCE_RUNS = [
  { label: 'region line 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  /* One sentence, at Phase 2's 18px body. Still far below `DISPLAY_PX`. */
  { label: 'sentence 18px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  { label: 'title display', colour: [255, 255, 255], alpha: 1, min: 3.35, compare: true },
];

const PURPOSE_RUNS = [
  { label: 'eyebrow 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  { label: 'body 18px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3.35, compare: true },
];

/** A full-bleed screen at 1440x900. */
const SCREEN = 1440 / 900;

const JOURNEY_CASES = [
  /* --- Screens 3-6: the four chapters. Photographs are `destinations`' own,
     moving from a 4/5 card to edge-to-edge. */
  { name: 'Screen 3 · Chapter 01 The North', file: 'public/assets/from-serengeti.jpg', scrim: SLATE, band: SCREEN, runs: CHAPTER_RUNS },
  { name: 'Screen 4 · Chapter 02 The South', file: 'public/assets/zebra-at-mikumi.jpg', scrim: SLATE, band: SCREEN, runs: CHAPTER_RUNS },
  { name: 'Screen 5 · Chapter 03 The West', file: 'public/assets/lake-tanganyika.jpg', scrim: SLATE, band: SCREEN, runs: CHAPTER_RUNS },
  { name: 'Screen 6 · Chapter 04 The Coast', file: 'public/assets/zanzibar-3.jpg', scrim: SLATE, band: SCREEN, runs: CHAPTER_RUNS },

  /* --- Screens 7-9: three experiences. Mahale and Natron are named in the
     plan; the third is decision B's substitution slot, held by Udzungwa until a
     rights-cleared whale shark or a real Kitulo frame exists. */
  { name: 'Screen 7 · Mahale chimpanzees', file: 'public/assets/chimpanzee-at-mahale.jpg', scrim: SLATE, band: SCREEN, runs: EXPERIENCE_RUNS },
  { name: 'Screen 8 · Lake Natron flamingos', file: 'public/assets/flamingos-at-lake-natron.jpg', scrim: SLATE, band: SCREEN, runs: EXPERIENCE_RUNS },
  { name: 'Screen 9 · Udzungwa (swap slot)', file: 'public/assets/udzungwa.jpg', scrim: SLATE, band: SCREEN, runs: EXPERIENCE_RUNS },

  /* --- Screen 11: Travel With Purpose, promoted from a split `CtaBand` to
     full-bleed.

     ⚠ **The photograph changed with the promotion.** These two cases derived
     `kilimanjaro.jpg` — a summit cone against open sky, the file the split band
     carried since Phase 4 — and Phase 7 swaps the moment to
     `kilimanjaro-ascent.jpg`, which is trekkers on the saddle. A derivation is
     evidence about one crop of one file, so the pair is replaced rather than
     kept: `PURPOSE_CASES` below measures the file that ships, at the three
     geometries it ships at. The wash/scrim comparison the note above sets up is
     preserved there. */
];

/**
 * ## Travel With Purpose — a panel, not a band. Decision D-2, 2026-09-03
 *
 * ### What changed, and why the whole-file number is now the right one
 *
 * This moment used to derive **three bands** of the frame: a desktop copy band
 * at rows 62-100%, a phone copy band at rows 34-100%, and a flat whole-screen
 * control kept to show what the bands were saving. That was the correct shape
 * for a gradient anchored to the copy block, because under a gradient the region
 * being darkened *is* the region the copy crosses — so the derivation had to
 * follow the copy, at every breakpoint the copy changed shape at.
 *
 * The copy now sits on a **panel with its own ground**, and that inverts which
 * number is conservative.
 *
 * - A band derivation asks: *how dark must this strip of frame be?* It answers
 *   per crop and per copy length, and it must be re-answered whenever either
 *   moves — which is why there were two breakpoint cases and why 46 words could
 *   not be made to work at 390 (findings §4).
 * - A panel derivation asks: *how dark must the panel be, wherever it lands?*
 *   The panel's box moves with the viewport, the crop moves under it, and the
 *   copy grows and shrinks inside it. Nothing pins which rows of the file sit
 *   behind it, so the honest bound is **the worst region of the whole file**.
 *
 * So the flat whole-file wash — the case that used to be a *control*, kept to
 * show what the bands avoided — is now the derivation itself.
 *
 * ### The objection to the flat number was about area, and the panel answers it
 *
 * The old note argued the flat number could not ship: `kilimanjaro-ascent.jpg`
 * puts bright sky and the summit ridge across the top third and every human
 * figure between 51% and 96% of the frame height, so a flat wash heavy enough
 * for a 12px eyebrow at the 9.22 `read-over-photo` floor *"takes the sky, the
 * ridge and the trekkers with it, and the moment is about the people on the
 * mountain."*
 *
 * ⚠ **That objection was never about the alpha. It was about the area.** A flat
 * wash paints the whole screen; a panel paints only its own box — and its box is
 * the one place on the screen the copy was going to occlude anyway. A high alpha
 * over 100% of the frame erases the photograph. The same alpha over the panel
 * costs nothing that was visible in the first place, and the sky, the ridge and
 * the trekkers are all outside it.
 *
 * This is the same lesson `derive-scrim` has recorded three times: **the saving
 * was never in the alpha, it is in the area.** The panel is the smallest area
 * this moment has ever paid for.
 *
 * ### The cases
 *
 * Two, brown-deep and slate, both whole-file. The slate case is kept purely as a
 * comparison — decision D-3 puts the panel on `brown-deep`, the same colour the
 * gradient used, so no new token enters the palette for this.
 */
const PURPOSE_CASES = [
  { name: 'Travel With Purpose · panel ground, wash (SHIPPED — whole-file bound)', file: 'public/assets/kilimanjaro-ascent.jpg', scrim: BROWN_DEEP, band: SCREEN, runs: PURPOSE_RUNS },
  { name: 'Travel With Purpose · panel ground, slate (compare)', file: 'public/assets/kilimanjaro-ascent.jpg', scrim: SLATE, band: SCREEN, runs: PURPOSE_RUNS },
];

/**
 * ## The two levers, measured — because the flat derivation above costs the brief
 *
 * The flat full-screen numbers land at **0.78-0.87**. The hero ships 0.60. At 85%
 * slate a photograph is not the composition, it is a texture behind a dark
 * rectangle — which is the opposite of what a page built out of full-bleed
 * photographs is for. The cause is precise and worth naming: **the 12px label
 * sets the alpha.** It sits under `DISPLAY_PX = 40`, so it answers to 9.22 where
 * the 96-140px name beside it answers to 3.35 and solves at 0.47-0.54.
 *
 * Two levers change that, and both are measured here rather than argued:
 *
 * **Lever 1 — set the chapter number at display size.** If `CHAPTER 0N` is a
 * numeral at >=40px rather than a 12px label, every run on the screen tiers
 * display and the whole screen solves at the `compare` number already printed
 * above. It is also the more editorial choice: the brief asks for less copy set
 * very much bigger, and a small tracked-out label is the house style this
 * redesign is leaving behind. Modelled as `display-only`.
 *
 * **Lever 2 — pay for the scrim only where the type is.** The manifesto caption
 * precedent: a bottom-anchored gradient derived against the rows the copy
 * actually crosses, so the top two-thirds of the frame keeps the photograph.
 * `slice: [0.70, 1]` models a copy block in the bottom 30% of a 900px screen —
 * roughly a 140px name over a label with the screen's own padding under it.
 *
 * The two compose. Both are Phase 5-7 decisions; this only prices them.
 */
const LEVER_CASES = [
  // Lever 1: everything on the screen is display-scale.
  ...[
    ['Chapter 01 The North', 'public/assets/from-serengeti.jpg'],
    ['Chapter 02 The South', 'public/assets/zebra-at-mikumi.jpg'],
    ['Chapter 03 The West', 'public/assets/lake-tanganyika.jpg'],
    ['Chapter 04 The Coast', 'public/assets/zanzibar-3.jpg'],
  ].map(([name, file]) => ({
    name: `Lever 1 display-only · ${name}`,
    file,
    scrim: SLATE,
    band: SCREEN,
    runs: [{ label: 'all runs >=40px', colour: [255, 255, 255], alpha: 1, min: 3.35 }],
  })),

  // Lever 2: flat 9.22 requirement, but only over the bottom 30% of the frame.
  ...[
    ['Chapter 01 The North', 'public/assets/from-serengeti.jpg'],
    ['Chapter 02 The South', 'public/assets/zebra-at-mikumi.jpg'],
    ['Chapter 03 The West', 'public/assets/lake-tanganyika.jpg'],
    ['Chapter 04 The Coast', 'public/assets/zanzibar-3.jpg'],
    ['Mahale chimpanzees', 'public/assets/chimpanzee-at-mahale.jpg'],
    ['Lake Natron flamingos', 'public/assets/flamingos-at-lake-natron.jpg'],
    ['Udzungwa (swap slot)', 'public/assets/udzungwa.jpg'],
    ['Travel With Purpose', 'public/assets/kilimanjaro.jpg'],
  ].map(([name, file]) => ({
    name: `Lever 2 bottom-30% · ${name}`,
    file,
    scrim: SLATE,
    band: SCREEN,
    slice: [0.7, 1],
    runs: [{ label: 'smallest run 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 }],
  })),

  /* Levers 1 and 2 composed — what a chapter screen would actually ship if the
     number goes display-scale *and* the scrim is a bottom gradient. This is the
     combination Phase 5 is being offered, so it is the one with a number. */
  ...[
    ['Chapter 01 The North', 'public/assets/from-serengeti.jpg'],
    ['Chapter 02 The South', 'public/assets/zebra-at-mikumi.jpg'],
    ['Chapter 03 The West', 'public/assets/lake-tanganyika.jpg'],
    ['Chapter 04 The Coast', 'public/assets/zanzibar-3.jpg'],
  ].map(([name, file]) => ({
    name: `Lever 1+2 · ${name}`,
    file,
    scrim: SLATE,
    band: SCREEN,
    slice: [0.7, 1],
    runs: [{ label: 'all runs >=40px', colour: [255, 255, 255], alpha: 1, min: 3.35 }],
  })),
];

/**
 * ## The hero — Phase 3 of the homepage editorial refinement
 *
 * The hero is the one screen the plan calls *"the principal undarkened
 * photographic field"*, and it is also the only one whose copy sits in **two
 * separate bands**. `SiteHeader` marks its desktop `<nav>` `data-over-media`
 * because the header is transparent at rest, so seven 12px white nav labels ride
 * the top of this photograph — findings §27. Whatever ships has to carry them as
 * well as the hero's own block.
 *
 * That is what rules out findings §21's lever 2 here. A bottom-weighted gradient
 * works on a chapter screen because a chapter screen's only copy is in one band;
 * the hero's upper band is the site header and cannot be moved. So the question
 * is not "gradient or flat" but **which two bands have to be dark**, and the
 * cases below price both answers:
 *
 *   header band     rows 0–10%     the seven nav labels, always
 *   centred copy    rows 32–68%    what `HeroSlider` shipped
 *   bottom copy     rows 44–100%   the copy anchored low, middle of frame clear
 *   flat            whole screen   the control, and what 0.60 used to pay for
 *
 * The two band figures are **measured, not assumed**. `Hero` was built, rendered
 * at 390, 768, 1440 and 1800, and its copy block's highest glyph row read
 * 46.6% · 60.5% · 62.3% · 61.3% of the section height — the last two corrected
 * here from 53.6 and 51.8, which `measure-hero.mjs` re-measured and did not
 * reproduce. 390 binds either way, so the gradient has to be at full weight by
 * 44% and the band starts there; the two desktop figures were never the ones
 * setting it. The header is 60px below the `nav` breakpoint and 77px above it —
 * 8.6% of a 900px screen, rounded out to 10.
 *
 * `katavi.jpg` is the photograph (findings §27): decision-K cleared, exact 16:9,
 * and the only unplaced file in the intake.
 *
 * ### ⚠ 4.5, not 9.22 — and this one is not an oversight to be corrected
 *
 * Every other case in this file derives a small white run against **9.22**,
 * because `verify-contrast.mjs` tiers a sub-40px run over a photograph as
 * `read-over-photo`. The hero is exempt from that tier **by name**, in two
 * separate places in the same gate:
 *
 *   DISPLAY_BLOCKS = new Set(['hero', 'banner'])   -> 3.35 display-over-photo
 *   run.inHeader                                   -> 2.85 header-over-hero
 *
 * Both exemptions are argued in that file: an eyebrow is one line of furniture
 * set with the `h1` it belongs to rather than body copy that happens to be
 * small, and nomad's own header rides its hero over a rgba(0,0,0,.4) gradient at
 * 2.85:1. Deriving this screen at 9.22 would darken the page's opening
 * photograph to beat a number the source of truth does not reach — which is the
 * opposite of what a hero the plan calls *undarkened* is for.
 *
 * But 3.35 and 2.85 are not the operative floors either. `verify-phase3` and
 * `verify-phase5` call `measureOverMedia` **raw**, and its own tiering is
 * WCAG's: `size >= 24 ? 3 : 4.5`. It has no hero exemption and no `inHeader`
 * case, so it holds every 12–18px white run on this screen — nav labels
 * included — to **4.5**. The binding floor is the strictest one that any gate
 * actually applies, so that is what these runs solve for, with 3.35 carried
 * alongside as `compare` so the gap between the two gates stays visible.
 */
const HERO_COPY_RUNS = [
  { label: 'eyebrow 12px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
  { label: 'subline 18px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
  /* `PLAN MY JOURNEY`. `Button`'s `text-[0.9rem]` is 14.4px, and the text-arrow
     secondary has no fill, so unlike the gold primary it is measured here. The
     gold primary's label sits on `gold-hover` and is excluded by the probe's
     own-fill guard; `contrast-audit` owns that pairing at 7.61:1. */
  { label: 'secondary CTA 14.4px', colour: [255, 255, 255], alpha: 1, min: 4.5 },
  { label: 'h1 72-86.4px', colour: [255, 255, 255], alpha: 1, min: 3.35, compare: true },
  /* What `verify-contrast` alone would have asked of the small runs. */
  { label: 'small runs at 3.35', colour: [255, 255, 255], alpha: 1, min: 3.35, compare: true },
];

/* The header is 77px on a 900px screen — 8.6%, rounded out to 9. 4.5 for the
   same reason as above; 2.85 is what `verify-contrast` would ask on its own. */
const HERO_NAV_RUNS = [
  { label: 'nav labels 12px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
  { label: 'nav at 2.85 (contrast gate)', colour: [255, 255, 255], alpha: 1, min: 2.85, compare: true },
];

/**
 * ## `ChapterMosaic` — Phase 5 of the homepage editorial refinement
 *
 * The chapters, as they are actually rendered: an asymmetric 12-column mosaic,
 * **not** the full-bleed 1440x900 screens `JOURNEY_CASES` above derives. Those
 * screens belonged to the superseded slideshow composition (decision I) and
 * their numbers do not transfer — a 1.60 landscape band and a 0.93 portrait tile
 * crop the same file to different pixels, and the portrait one keeps rows the
 * landscape one throws away.
 *
 * **Four tiles again since 2026-08-31.** Decision V removed the coast and
 * decision X restored it the same day, and this is not a set that can be reverted
 * by putting `zanzibar-3.jpg` back — **the geometry of every other tile moved
 * with it**. Under three, The North spanned both rows and its desktop band was
 * 752x680, an aspect of 1.11; under four it sits on row one alone at 752x404, an
 * aspect of 1.86. A 1.86 landscape band and a 1.11 near-square keep different
 * pixels of the same file, so the three-tile numbers do not transfer any more
 * than `JOURNEY_CASES`' full-bleed screens did.
 *
 * The boxes below are the ones `verify-homepage-journey` measured off the
 * restored render, not the ones this comment predicted.
 *
 * ### The bands, measured off the layout rather than guessed
 *
 * At 1440px the section's container is `max-w-[1280px] px-[5%]`, so the grid is
 * 1152px across 12 columns with 11x16px gaps -> a 81.33px column. Desktop rows
 * are 403 / 261px. At 390px the grid is two columns of 169.5px inside a 351px
 * container with a 12px gap.
 *
 * Below `nav` the tiles are sized by **aspect ratio**, not by height, so the
 * *crop* is identical from 320px to 1240px — `aspect-[7/6]` on The North and
 * `aspect-[4/5]` on the other two — while the rendered height is not, which is
 * what the px slice below has to answer to.
 *
 * The narrow crops are the interesting ones: a 0.80 portrait box out of a 3:2
 * landscape file keeps the full height and a **central vertical strip**, which
 * on `zebra-at-mikumi.jpg` is where the sky is.
 *
 * The desktop aspect drifts a little under 1280px, where the container stops
 * being 1152px of content and becomes 90% of the viewport — north reads 1.09 at
 * 1241px against 1.12 at 1440px. That is inside the spread the cases below
 * already cover, so it is noted rather than derived a fourth time.
 *
 * ### The slice is **130 rendered pixels**, not a fraction of the tile
 *
 * The first pass used `slice: [0.5, 1]` — the bottom half — because the shortest
 * tile needed 43% covered and a half was the round number above it. That derived
 * a correct alpha for a wrong region, and the render showed it: the same 50% stop
 * that puts 130px of scrim on a 261px tile puts **340px** on The North's 680px
 * one, so the tall tile lost half its photograph to a brown wash. A percentage
 * stop scales the scrim with the tile; the type it is there to serve does not
 * scale at all.
 *
 * So the gradient's stops are in **px** and the slices are derived from them.
 * The overlay is `label 24px` + `pb-2` + `name` + `p-5`/`p-6` of padding, and it
 * is not one height either — the name is `text-h2` (57px of line box) at `nav`
 * and `text-h3` (28px) below it:
 *
 *   below `nav`   20 + 28 + 8 + 24 =  80px   ->  band  95px
 *   at `nav`      24 + 57 + 8 + 24 = 113px   ->  band 130px
 *
 * One band for both would have to be the larger, and a 130px band on a 212px
 * phone tile is 61% of the picture — the same error as the percentage stops, in
 * the other direction. So `--scrim-band` steps at `nav` with the type that sets
 * it. What each band is as a fraction of its tile:
 *
 *   tile   desktop /130px   @390 /95px      @768 /95px
 *   north  752x404  32%     351x301  32%    691x592  16%
 *   south  368x404  32%     170x212  45%    338x425  22%
 *   west   464x260  50%     170x212  45%    338x425  22%
 *   coast  656x260  50%     351x197  48%    691x389  24%
 *
 * Fifteen cases over five files. **The West and The Coast at desktop are the
 * binding pair at 50%** — they share row two, so they share its 260px height,
 * and they are the shortest tiles on the page still carrying the full-size
 * overlay. Under three tiles The West alone held that position at the same 50%,
 * which is why the shipped alpha survives the change.
 *
 * ### Both runs answer to 9.22, which is the whole reason this is cheap
 *
 * `CHAPTER 0N` is 12px. The region name is `text-h2` (52px) at `nav` and above
 * but `text-h3` (**24px**) below it, and 24 is under the gate's `DISPLAY_PX`
 * of 40 — so on a phone the *name* is a `read-over-photo` run too. Both runs are
 * white at alpha 1 against the same floor, so they solve identically and there
 * is no cheaper tier to hide in. Deriving the display floor for the desktop name
 * as well would report a number nothing enforces.
 *
 * ### Five files, not four
 *
 * `src/app/components/fixtures.ts` substitutes `hipo-at-mahale.jpg` for the
 * west tile. The fixture gallery is a route `verify-homepage-components`
 * measures contrast on, so a scrim derived only over the shipping four would be
 * unverified on the one photograph the gate actually renders there.
 */
const MOSAIC_RUNS = [
  { label: 'chapter no. 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
  /* 24px below `nav`. Not a display run — see above. */
  { label: 'region name 24px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
];

const MOSAIC_FILES = [
  ['north — Serengeti', 'public/assets/from-serengeti.jpg'],
  ['south — Mikumi', 'public/assets/zebra-at-mikumi.jpg'],
  ['west — Lake Tanganyika', 'public/assets/lake-tanganyika.jpg'],
  ['coast — Zanzibar', 'public/assets/zanzibar-3.jpg'],
  ['west (fixture) — Mahale', 'public/assets/hipo-at-mahale.jpg'],
];

/**
 * `[label, {regime: [width, height]}]` — rendered tile boxes, in tile order.
 * The aspect and the slice are both computed from these, so the two can never
 * describe different geometry.
 */
const MOSAIC_BOXES = [
  ['north', { desktop: [752, 404], '@390': [351, 301], '@768': [691, 592] }],
  ['south', { desktop: [368, 404], '@390': [170, 212], '@768': [340, 425] }],
  ['west', { desktop: [464, 260], '@390': [170, 212], '@768': [340, 425] }],
  ['coast', { desktop: [656, 260], '@390': [351, 197], '@768': [691, 389] }],
  ['west (fixture)', { desktop: [464, 260], '@390': [170, 212], '@768': [340, 425] }],
];

/**
 * The gradient's solid band, in CSS pixels, per regime. **Must match
 * `--scrim-band` in `ChapterMosaic.tsx`** — it is one number in two files.
 */
const SCRIM_BAND_PX = { desktop: 130, '@390': 95, '@768': 95 };

const MOSAIC_CASES = MOSAIC_FILES.flatMap(([name, file], index) => {
  const [, boxes] = MOSAIC_BOXES[index];
  return Object.entries(boxes).map(([regime, [width, height]]) => ({
    name: `Chapter tile ${name} · ${regime}`,
    file,
    scrim: BROWN_DEEP,
    band: width / height,
    /* Clamped at 0: a tile shorter than the band would ask for a negative top. */
    slice: [Math.max(0, 1 - SCRIM_BAND_PX[regime] / height), 1],
    runs: MOSAIC_RUNS,
  }));
});

const HERO_CASES = [
  { name: 'Hero · header band (rows 0-10%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, slice: [0, 0.10], runs: HERO_NAV_RUNS },
  { name: 'Hero · centred copy (rows 32-68%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, slice: [0.32, 0.68], runs: HERO_COPY_RUNS },
  { name: 'Hero · bottom copy (rows 44-100%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, slice: [0.44, 1], runs: HERO_COPY_RUNS },
  { name: 'Hero · flat whole screen (control)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, runs: HERO_COPY_RUNS },
  /* The four photographs the hero ships today, at the same floors, so "0.60 was
     enough" and "0.60 was enough for those files" can be told apart. */
  { name: 'Hero · control · Serengeti (shipped slide)', file: 'public/assets/from-serengeti.jpg', scrim: SLATE, band: SCREEN, runs: HERO_COPY_RUNS },
  { name: 'Hero · control · Kilimanjaro (shipped slide)', file: 'public/assets/kilimanjaro.jpg', scrim: SLATE, band: SCREEN, runs: HERO_COPY_RUNS },
  { name: 'Hero · control · Mkomazi (shipped slide)', file: 'public/assets/mkomazi-rhino-2.jpg', scrim: SLATE, band: SCREEN, runs: HERO_COPY_RUNS },
  { name: 'Hero · control · wildebeest (shipped slide)', file: 'public/assets/wildbeest-serengeti.jpg', scrim: SLATE, band: SCREEN, runs: HERO_COPY_RUNS },

  /* ## The crop the reader actually gets — Final Premium Polish, Phase 2
     *
     * Every case above measures the full 1920px frame, because `region()` could
     * not crop horizontally and the hero's container is narrower than its source
     * at every width. These six carry the **measured** windows from
     * `assets/hero.json`, at `object-position: 30% center`, and they are the
     * cases that answer Phase 2's "re-check hero overlay/scrim after final crop".
     *
     *   390x844    x 426-925    499 of 1920 columns   26%
     *   768x1024   x 333-1143   810 columns           42%
     *   1440x900   x  58-1786  1728 columns           90%
     *
     * 390 is the binding width for the copy band, as it was for the 44% row
     * threshold: it is the narrowest window and the one that lands furthest from
     * the frame's centre. The header band is derived separately at each width
     * because the nav labels and the hamburger sit on different pixels of a
     * 499px window than of a 1728px one. */
  { name: 'Hero · crop 390 · header band (rows 0-10%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 426, y: 0, w: 499, h: 1080 }, slice: [0, 0.10], runs: HERO_NAV_RUNS },
  { name: 'Hero · crop 390 · bottom copy (rows 44-100%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 426, y: 0, w: 499, h: 1080 }, slice: [0.44, 1], runs: HERO_COPY_RUNS },
  { name: 'Hero · crop 768 · header band (rows 0-10%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 333, y: 0, w: 810, h: 1080 }, slice: [0, 0.10], runs: HERO_NAV_RUNS },
  { name: 'Hero · crop 768 · bottom copy (rows 44-100%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 333, y: 0, w: 810, h: 1080 }, slice: [0.44, 1], runs: HERO_COPY_RUNS },
  { name: 'Hero · crop 1440 · header band (rows 0-10%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 58, y: 0, w: 1728, h: 1080 }, slice: [0, 0.10], runs: HERO_NAV_RUNS },
  { name: 'Hero · crop 1440 · bottom copy (rows 44-100%)', file: 'public/assets/katavi.jpg', scrim: SLATE, band: SCREEN, window: { x: 58, y: 0, w: 1728, h: 1080 }, slice: [0.44, 1], runs: HERO_COPY_RUNS },
];

const CASES = [
  {
    name: 'PageBanner',
    file: 'public/assets/image-30.jpg',
    scrim: SLATE,
    // Aspect ratio of the rendered band — 1440x460 at the widest layout.
    band: 1440 / 460,
    runs: [
      // The h1 is large and easy. The constraint is the header: this is the
      // first section on the page and decision D leaves the header transparent
      // at rest, so the nav's nine 12px labels sit on this photograph.
      { label: 'nav label 12px', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h1 56px', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    // The original tints this band warm rather than neutral, and a warm scrim is
    // worth keeping — but `brown` is the *lighter* of the two warm tokens
    // (L 0.049 against brown-deep's 0.015), so it has to be laid on thick before
    // it darkens anything. Both are measured; the one that meets the requirement
    // while leaving the most photograph visible wins.
    name: 'VisionMission (brown)',
    file: 'public/assets/open-vehicle-safari.jpg',
    scrim: BROWN,
    band: 1440 / 520,
    runs: [
      // 16px body at 85% white — the token name says white and the paint is not:
      // 85% white over a sunlit sky lands far closer to the ground than "white"
      // suggests. Both are measured because the difference is what decides
      // whether this section can keep the site's usual body treatment.
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * Phase C. **Derived, not copied from the About banner** — the photograph is
     * different, and a scrim is a property of the picture under it. The original
     * ships slate at **0.3**; About's derived floor for the same constraint was
     * 0.51, so the original is expected to fail.
     *
     * The constraint is the same one Phase 8 found and it is still not in this
     * component: the header is transparent at rest (decision D), so the nav's
     * nine 12px labels sit on this photograph. The `h1` is easy; the subtitle is
     * new and lands between the two, measured at both weights so the choice
     * between white and white/85 is made on a number.
     */
    name: 'PageBanner — FAQs',
    file: 'public/assets/cheetar-from-serengeti.jpg',
    scrim: SLATE,
    // Taller than About's band: this one carries a subtitle under the h1. A
    // taller band crops *less*, so it measures more of the frame, which is the
    // conservative direction.
    band: 1440 / 520,
    runs: [
      { label: 'nav label 12px', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'subtitle 20px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'subtitle 20px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h1 56px', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * The FAQs page's CTA band. `CtaBand` ships a fixed `bg-slate/65`, derived
     * in Phase 8 against About's `vehicle-with-elephants.jpg`. This page puts a
     * **different photograph** behind the same component, so whether 0.65 still
     * holds is a question with an answer rather than an assumption — and if it
     * does not, the scrim has to become content rather than a constant.
     */
    name: 'CtaBand — FAQs',
    file: 'public/assets/mkomazi-rhino-2.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * About's CTA band, added in Phase 13 as the **control** for the FAQs one
     * above. `CtaBand`'s `bg-slate/65` was chosen in Phase 8 by analogy with the
     * hero rather than derived, so "does 0.65 still hold for a new photograph"
     * is only answerable next to what it held for the old one.
     */
    name: 'CtaBand — About (control)',
    file: 'public/assets/vehicle-with-elephants.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * The cultural page's CTA band, **reframed**. The shipped centre crop cut
     * the adumu dancers off at the neck; `object-position` moves to 15%, which
     * keeps every head in frame down to a 2560px viewport.
     *
     * That is a contrast question, not only an editorial one. The centre of
     * this file is dark cloth; the upper third is pale sky and a hazy crater
     * wall. Moving the window up puts the copy over a brighter ground, so the
     * scrim that was derived for the old crop is not evidence for the new one.
     * The entry below it measures the same file at 0.5 as the control.
     */
    name: 'CtaBand — cultural (reframed, focal 0.15)',
    file: 'public/assets/image-69.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    focal: 0.15,
    runs: [
      { label: 'eyebrow 12px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    name: 'CtaBand — cultural (shipped centre crop, control)',
    file: 'public/assets/image-69.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    runs: [
      { label: 'eyebrow 12px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    name: 'VisionMission (brown-deep)',
    file: 'public/assets/open-vehicle-safari.jpg',
    scrim: BROWN_DEEP,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  /**
   * ## `DestinationGrid` — Phase 4, **superseded by `MOSAIC_CASES` in Phase 5**
   *
   * Four region cards, each a 4:5 photographic panel carrying an h3, a tagline,
   * a paragraph and a button, over a flat `brown-deep` wash that this file
   * solved at 0.86 after the shipped 0.80 measured 8.86-9.19 against the 9.22
   * floor on all four cards.
   *
   * The component is deleted. The four cases went with it rather than being left
   * behind as a passing derivation of a shape nothing renders — a stale case is
   * exactly as green as a live one, and this file's whole argument is that a
   * number should be traceable to the crop it was solved for. The photographs
   * survive in `MOSAIC_CASES` above, re-derived over the tiles that now show
   * them: two aspect regimes each, a bottom-half slice instead of the full card,
   * and 0.81 rather than 0.86, because a label in a corner is not a paragraph
   * running the height of a panel.
   */
  /**
   * ## `CtaBand` — every photograph it carries, re-derived. Phase 4.
   *
   * The homepage's Travel With Purpose band is the fourth photograph this
   * component has been asked to cover, and the component's own docblock sets the
   * protocol: one value for the component, "a third photograph is a
   * re-derivation, not a guess". So all four are measured together and the worst
   * sets the number.
   *
   * Two things are corrected here that the older `CtaBand` entries above get
   * wrong, and both were invisible while the band only appeared on pages this
   * derivation was not driving:
   *
   *   - **The scrim token.** Those entries derive `SLATE`. The component paints
   *     `bg-brown-deep/80` and has since Phase 13 changed the *kind* of overlay
   *     from a neutral scrim to a warm wash. A derivation of the wrong colour is
   *     not evidence about the shipped one.
   *   - **The floor.** They ask for 4.5. `verify-contrast` tiers 16px over a
   *     photograph as `read-over-photo` and enforces **9.22**.
   *
   * The older entries are left in place as the record of how 0.72 and then 0.80
   * were arrived at; they are not deleted, because the argument they carry about
   * washes versus scrims is still the reason this band looks the way it does.
   */
  ...[
    ['Travel With Purpose — Kilimanjaro (new)', 'public/assets/kilimanjaro.jpg', 0.5],
    ['FAQs — Mkomazi rhino', 'public/assets/mkomazi-rhino-2.jpg', 0.5],
    ['About — vehicle with elephants', 'public/assets/vehicle-with-elephants.jpg', 0.5],
    ['cultural — adumu, focal 0.15', 'public/assets/image-69.jpg', 0.15],
  ].map(([name, file, focal]) => ({
    name: `CtaBand wash — ${name}`,
    file,
    scrim: BROWN_DEEP,
    band: 1440 / 520,
    focal,
    runs: [
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
      { label: 'eyebrow 12px white', colour: [255, 255, 255], alpha: 1, min: 9.22 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  })),
  ...MANIFESTO_CASES,
  ...JOURNEY_CASES,
  ...LEVER_CASES,
  ...HERO_CASES,
  ...MOSAIC_CASES,
  ...PURPOSE_CASES,
];

/**
 * Every Nth pixel, as flat RGB triples.
 *
 * A stride sample rather than a `sharp` resize, and the difference is the whole
 * point of the exercise: resizing *averages*, so a blown-out highlight one pixel
 * across is gone by the time it is measured — and the highlight is exactly what
 * the scrim exists to cover. Sampling drops pixels but never invents one, so the
 * distribution the percentile is taken from is the real distribution.
 *
 * ~50k samples puts the sampling error on a 5th percentile well under a tenth of
 * a ratio point, against a full scan that was still running after two minutes
 * for one image.
 */
function sample(pixels, channels, target = 50_000) {
  const count = Math.floor(pixels.length / channels);
  const stride = Math.max(1, Math.floor(count / target));
  const out = [];
  for (let i = 0; i < count; i += stride) {
    const p = i * channels;
    out.push(pixels[p], pixels[p + 1], pixels[p + 2]);
  }
  return out;
}

/** p5 of the ratio distribution for one glyph colour over one scrimmed region. */
function p5Ratio(rgb, scrim, alpha, run) {
  const [sr, sg, sb] = scrim;
  const [fr, fg, fb] = run.colour;
  const fa = run.alpha;
  const ratios = [];
  for (let i = 0; i < rgb.length; i += 3) {
    // 1. the scrim over the photograph
    const br = sr * alpha + rgb[i] * (1 - alpha);
    const bg = sg * alpha + rgb[i + 1] * (1 - alpha);
    const bb = sb * alpha + rgb[i + 2] * (1 - alpha);
    // 2. the glyph, with its own alpha, over that
    const painted = lum(fr * fa + br * (1 - fa), fg * fa + bg * (1 - fa), fb * fa + bb * (1 - fa));
    const ground = lum(br, bg, bb);
    ratios.push((Math.max(painted, ground) + 0.05) / (Math.min(painted, ground) + 0.05));
  }
  ratios.sort((a, b) => a - b);
  return ratios[Math.floor(ratios.length * 0.05)];
}

async function region(file, bandAspect, focal = 0.5, slice = null, window = null) {
  const full = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = full.info;

  /* ## `window` — the horizontal crop this function could not previously express
     — Final Premium Polish, Phase 2

     Everything below assumes `object-cover` at an aspect **wider** than the
     file's, which scales to width and crops vertically: `left: 0, width` is
     hard-coded and only `top` moves. For every band this file derived that was
     true, so the assumption cost nothing.

     It is false for the hero, and expensively so. The hero is `h-screen` over a
     16:9 file, so the container is *narrower* than the source at every width
     and the crop is horizontal: `min(height, width / bandAspect)` then collapses
     to `height`, and the case measures the **whole 1920px frame**. At 390x844
     the reader sees 499 of those columns — 26% — and at 768 they see 42%. The
     derivation was solving over three quarters of a photograph nobody on a phone
     has ever seen.

     A case may therefore declare the window it actually shows, in source pixels,
     and `measure-hero.mjs` is what computes them (`assets/hero.json`) rather
     than this file guessing again. No existing case carries one, so every number
     already recorded elsewhere is unmoved. */
  if (window) {
    const shown = slice ? Math.max(1, Math.round(window.h * (slice[1] - slice[0]))) : window.h;
    const top = window.y + (slice ? Math.round(window.h * slice[0]) : 0);
    const band = await sharp(file)
      .extract({ left: window.x, top, width: window.w, height: shown })
      .raw()
      .toBuffer({ resolveWithObject: true });
    return {
      whole: sample(full.data, channels),
      band: sample(band.data, band.info.channels),
      shown: `${window.w}x${shown}`,
      of: `${width}x${height}`,
    };
  }

  // `object-cover` at an aspect wider than the file's: scale to width and crop
  // vertically. Which slice depends on `object-position`, so `focal` is the
  // same fraction the CSS carries — 0.5 is the browser default and what every
  // band shipped before the cultural CTA was reframed. Height shown, in source
  // pixels:
  const shown = Math.min(height, Math.round(width / bandAspect));
  const bandTop = Math.round((height - shown) * focal);

  // `slice` narrows the measurement to the rows the copy actually crosses,
  // given as fractions of the *displayed* band from its top. A flat scrim over
  // a whole frame does not need it — every case above covers the band edge to
  // edge with copy at its centre. A bottom-weighted gradient does: deriving it
  // against the whole frame solves for pixels the caption never touches, and
  // the sky in the top third is the brightest part of most of these files, so
  // the answer would come back far too dark and take the photograph with it.
  const top = slice ? bandTop + Math.round(shown * slice[0]) : bandTop;
  const measured = slice ? Math.max(1, Math.round(shown * (slice[1] - slice[0]))) : shown;
  const band = await sharp(file)
    .extract({ left: 0, top, width, height: measured })
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    whole: sample(full.data, channels),
    band: sample(band.data, band.info.channels),
    shown: measured,
    of: height,
  };
}

const main = async () => {
  /** Smallest alpha in 0.01 steps that clears the run's requirement. */
  const solve = (rgb, scrim, run) => {
    for (let a = 0; a <= 0.95; a += 0.01) {
      if (p5Ratio(rgb, scrim, a, run) >= run.min) return Math.round(a * 100) / 100;
    }
    return null;
  };

  /* An optional case filter. With nineteen cases and a solve that scans alpha
     in hundredths over ~50k samples, re-deriving one section used to mean
     re-deriving every section — which is the kind of friction that gets a
     derivation skipped and a number picked by eye instead. */
  const filter = process.argv[2]?.toLowerCase();
  const selected = filter ? CASES.filter((c) => c.name.toLowerCase().includes(filter)) : CASES;
  if (filter && selected.length === 0) {
    console.error(`No case matches "${filter}". Cases: ${CASES.map((c) => c.name).join(' | ')}`);
    process.exitCode = 1;
    return;
  }

  for (const c of selected) {
    const { whole, band, shown, of } = await region(
      c.file,
      c.band,
      c.focal ?? 0.5,
      c.slice ?? null,
      c.window ?? null,
    );
    console.log(`\n${c.name}  —  ${c.file}`);
    console.log(`  scrim rgb(${c.scrim.join(', ')}) · band shows ${shown} of ${of} source rows`);

    let worst = 0;
    for (const run of c.runs) {
      const solved = solve(band, c.scrim, run);
      const wholeSolved = solve(whole, c.scrim, run);
      // `compare` runs are measured for the record but are not what ships, so
      // they do not get to set the section's number.
      if (!run.compare) worst = Math.max(worst, solved ?? 0.95);
      console.log(
        `  ${(run.compare ? `[compare] ${run.label}` : run.label).padEnd(30)} needs ${run.min}:1  ->  alpha ` +
          `${solved === null ? 'UNREACHABLE' : solved.toFixed(2)}` +
          `   (whole file: ${wholeSolved === null ? 'UNREACHABLE' : wholeSolved.toFixed(2)})`,
      );
    }
    console.log(`  => the section's scrim is set by its smallest text: alpha ${worst.toFixed(2)}`);

    // What each candidate actually buys, so the margin is visible rather than
    // implied — Phase 5's 60% was picked for margin, not for the bare solution.
    for (const chosen of [worst, Math.min(0.95, worst + 0.05), Math.min(0.95, worst + 0.1)]) {
      const line = c.runs
        .map((run) => `${run.label.split(' ')[0]} ${p5Ratio(band, c.scrim, chosen, run).toFixed(2)}`)
        .join('  ');
      console.log(`     at ${chosen.toFixed(2)}: p5  ${line}`);
    }
  }
  console.log('');
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
