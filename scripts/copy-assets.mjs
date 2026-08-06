#!/usr/bin/env node
/**
 * Phase 2: copy every image the homepage references out of the WordPress uploads
 * tree and into `public/assets/`, then record what landed there.
 *
 * Reads Phase 1's image manifest, which already did the hard part: resolving 23
 * live-site URLs to local files, preferring the **original** upload over
 * WordPress's `-1536x1023` derivatives and over Elementor's thumbnail cache.
 * Nothing is re-downloaded and nothing hotlinks the old host.
 *
 * Three things this does beyond copying:
 *
 * 1. **Flattens the tree.** `2024/09/Foo.jpg` becomes `assets/foo.jpg`. The
 *    year/month directories are a WordPress upload-date artefact with no meaning
 *    in a rebuilt site. Provenance is preserved in the emitted manifest instead.
 * 2. **Re-measures every copied file.** Dimensions are read from the file that
 *    actually landed in `public/`, not carried over from the Phase 1 manifest.
 *    A copy is a place for a claim to go stale.
 * 3. **Writes real alt text.** The live site's alts are the raw filenames
 *    ("kisspng-serengeti-national-park-tarangire-national-park-ki-5bf1...",
 *    "tato", "ttb") or empty strings — useless to a screen reader. Alts written
 *    here are descriptions; Phase 4 copies them into `home.ts`.
 *
 * Usage: node scripts/copy-assets.mjs
 */
import { readFile, writeFile, mkdir, copyFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from './lib/image-size.mjs';
import { rawDir } from './lib/paths.mjs';

const RAW = rawDir();
const UPLOADS = 'old/wp-content/uploads';
const OUT_DIR = 'public/assets';

/**
 * Assets the homepage needs that the URL-derived manifest cannot know about.
 *
 * The logo is the case that matters. Header and footer both serve
 * `Terra-tanganyika-Logo-web-1.png` at 629x170, so that is what the manifest
 * caught — but the same mark exists in the uploads tree at 4961x1572, verified
 * in Phase 1 as identical artwork at ~8x the resolution. A rebuild should ship
 * the master, not the downscale the old theme happened to reference.
 */
const EXTRA = [
  {
    source: '2024/09/Terra-tanganyika-Logo.png',
    name: 'terra-logo.png',
    alt: 'Terra Tanganyika Safaris',
    note: 'master artwork, 4961x1572. Replaces the 629x170 copy the live site serves. Wordmark is white — see open decision D.',
  },
];

/**
 * Filenames worth renaming on the way in. Only entries that are demonstrably
 * more informative than the original, never cosmetic churn.
 */
const RENAME = {
  'kisspng-serengeti-national-park-tarangire-national-park-ki-5bf10656b80775.8963544215425224547538.png':
    'logo-tanapa.png',
  'tato.png': 'logo-tato.png',
  'ttb.png': 'logo-ttb.png',
  'Terra-tanganyika-Logo-web-1.png': 'terra-logo-web.png',
};

/**
 * Alt text by output filename, written from having opened each file.
 *
 * The first pass of this map was written from filenames alone and three entries
 * were simply wrong — `magazine.jpg` is an Italian newspaper spread, not a Terra
 * brochure; `chair.jpg` is a floodplain, not a beach lodge; `zanzibar-3.jpg` is
 * an aerial beach, not a dhow. Alt text is user-facing accessibility content, so
 * a plausible guess is worse than none: it describes an image the reader cannot
 * see and cannot check. Every entry below corresponds to an image that was
 * actually looked at.
 */
const ALT = {
  'logo-tanapa.png': 'Tanzania National Parks (TANAPA)',
  'logo-tato.png': 'Tanzania Association of Tour Operators (TATO)',
  'logo-ttb.png': 'Tanzania Tourist Board',
  'terra-logo.png': 'Terra Tanganyika Safaris',
  'terra-logo-web.png': 'Terra Tanganyika Safaris',

  // Hero slideshow
  'from-serengeti.jpg':
    'A safari vehicle among a herd of buffalo on the open Serengeti plains, sunlight breaking through cloud',
  'kilimanjaro.jpg': 'The snow-capped peak of Kilimanjaro rising above forested slopes',
  'mkomazi-rhino-2.jpg': 'A rhino grazing in long grass beneath an acacia in Mkomazi National Park',
  'wildbeest-serengeti.jpg':
    'A column of wildebeest raising dust as it descends a dry riverbank during the migration',

  // Itinerary cards
  'image-65.jpg':
    'Wildebeest plunging into the river during a Great Migration crossing, the herd massed on the far bank',
  'chair.jpg':
    'A canvas safari chair set out on a grassy floodplain, with visitors and palms beside the water beyond',
  'elephants-at-tarangire.jpg':
    'A family of elephants crossing the shallows in Tarangire National Park',
  'image-69.jpg': 'Maasai men in traditional shukas performing the adumu jumping dance at a village',
  'mafia-5.jpg':
    'Aerial view of a small forested island ringed by white sand and turquoise reef, with a long jetty and moored boats',
  'umbwe-1.jpg':
    'Trekkers on a moorland path with the snow-capped Kibo massif of Kilimanjaro ahead',

  // Signature experience tiles
  'girrafe-at-tarangire.jpg':
    'A group of giraffes standing in dry grass among acacia in Tarangire National Park',
  'rongai-1.jpg':
    'Porters and trekkers crossing the rocky alpine desert of Kilimanjaro with the summit ahead',
  'zanzibar-3.jpg':
    'Aerial view of a Zanzibar beach: thatched parasols and palms above white sand, turquoise surf breaking along the shore',
  'zebra-at-mikumi.jpg': 'A zebra standing in golden grass in Mikumi National Park',

  // Welcome + reviews
  'magazine.jpg':
    "A newspaper spread from L'Eco di Bergamo reporting a study partnership between the Orobie Alps and Kilimanjaro",
  'maasai-2-at-ngorongoro.jpg':
    'A Maasai guide and two visitors looking out over the Ngorongoro highlands from a grassy ridge',
  'hipo-at-mahale.jpg': 'A hippo surfacing in the shallows at Mahale Mountains National Park',

  // Referenced by a CSS background only, with no section attribution
  'plane.jpg': 'A light safari aircraft parked on a red-earth bush airstrip at sunset',

  // Phase B — the About Us page. All four are Elementor CSS backgrounds on the
  // live site, so nothing in its markup describes them and the manifest found
  // them only by reading `post-26.css`.
  'image-30.jpg':
    'A breeding herd of elephants, several calves among them, feeding in long grass beneath acacia on the Serengeti',
  'open-vehicle-safari.jpg':
    'The view forward from an open safari vehicle: a bull elephant standing at the edge of a dirt track, the rest of the herd walking away down it',
  'vehicle-with-elephants.jpg':
    'A safari vehicle on a red-earth track in Tsavo, a long line of dust-reddened elephants crossing the golden grass behind it beneath escarpment hills',

  // Not used by the About page: decision G drops the team photographs, because
  // the live site repeats this one documentary portrait under four *named*
  // employees. Kept in the manifest because it is genuine cultural photography
  // the Cultural page has an honest use for.
  'hadzabe.jpg':
    'A Hadzabe man drawing on a carved stone pipe, exhaling smoke, in bright sun outside a thatched dwelling',
};

/**
 * Images that carry no information and must ship with `alt=""` rather than a
 * description — announcing them would only add noise for a screen-reader user.
 */
const DECORATIVE = {
  '6.jpg':
    'an abstract dark low-poly gradient, not a photograph — a leftover theme placeholder used as a CSS background',
};

/** `2024/09/Wildbeest-Serengeti.jpg` -> `wildbeest-serengeti.jpg` */
const flatten = (rel) => {
  const base = path.basename(rel);
  if (RENAME[base]) return RENAME[base];
  return base.toLowerCase();
};

const main = async () => {
  const manifest = JSON.parse(await readFile(path.join(RAW, 'image-manifest.json'), 'utf8'));
  await mkdir(OUT_DIR, { recursive: true });

  /** @type {Map<string, object>} keyed by output filename, so collisions are caught. */
  const out = new Map();
  const problems = [];

  const queue = [
    ...manifest.entries.map((e) => ({
      source: path.relative(UPLOADS, e.preferredSource),
      name: flatten(e.preferredSource),
      referencedBy: e.referencedBy,
      resolvedVia: e.resolvedVia,
      liveUrl: e.url,
    })),
    ...EXTRA.map((e) => ({ ...e, referencedBy: ['phase-2 addition'], resolvedVia: 'explicit' })),
  ];

  for (const item of queue) {
    const src = path.join(UPLOADS, item.source);
    const dest = path.join(OUT_DIR, item.name);

    if (!existsSync(src)) {
      problems.push(`missing source: ${src}`);
      continue;
    }

    const existing = out.get(item.name);
    if (existing) {
      // Two different sources flattening to one name would silently overwrite.
      if (existing.source !== item.source) {
        problems.push(
          `name collision on ${item.name}: ${existing.source} vs ${item.source}`,
        );
      }
      existing.referencedBy = [...new Set([...existing.referencedBy, ...item.referencedBy])];
      continue;
    }

    await copyFile(src, dest);

    // Measure the file that actually landed, not the one the manifest described.
    const size = await imageSize(dest);
    const { size: bytes } = await stat(dest);
    if (!size) problems.push(`could not read dimensions of ${dest}`);

    const decorative = Object.hasOwn(DECORATIVE, item.name);
    const alt = decorative ? '' : ALT[item.name];
    if (alt === undefined) problems.push(`no alt text written for ${item.name}`);

    const note = item.note ?? DECORATIVE[item.name];

    out.set(item.name, {
      src: `/assets/${item.name}`,
      alt: alt ?? '',
      decorative,
      width: size?.w ?? null,
      height: size?.h ?? null,
      bytes,
      source: item.source,
      resolvedVia: item.resolvedVia,
      referencedBy: item.referencedBy,
      ...(note ? { note } : {}),
    });
  }

  const assets = Object.fromEntries([...out.entries()].sort(([a], [b]) => a.localeCompare(b)));
  const record = {
    generatedAt: new Date().toISOString(),
    generatedBy: 'scripts/copy-assets.mjs',
    outDir: OUT_DIR,
    totals: {
      manifestReferences: manifest.entries.length,
      extraAdditions: EXTRA.length,
      filesWritten: out.size,
      bytes: [...out.values()].reduce((n, a) => n + a.bytes, 0),
    },
    assets,
  };

  await writeFile(
    path.join(RAW, 'public-assets.json'),
    JSON.stringify(record, null, 2) + '\n',
    'utf8',
  );

  const mb = (record.totals.bytes / 1024 / 1024).toFixed(1);
  console.log(
    `copied ${out.size} files (${mb} MB) to ${OUT_DIR}/ ` +
      `— ${manifest.entries.length} from the manifest, ${EXTRA.length} added, ` +
      `${manifest.entries.length + EXTRA.length - out.size} deduplicated`,
  );
  console.log(`wrote ${path.join(RAW, 'public-assets.json')}`);

  if (problems.length) {
    console.error(`\n${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
