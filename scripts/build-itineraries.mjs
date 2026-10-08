// Rebuilds src/content/itineraries/programmes.ts from the sourced itinerary catalogue.
//
//   node scripts/build-itineraries.mjs            # or: npm run itineraries:data
//
// The markdown source is reference material, not a build input: this script runs by hand when
// the source is corrected, and its output is committed. The editorial fields — title, summary,
// overview, highlights, region, tags — are hand-written in the region files and never touched here.
// The rewrite table below is where the blueprint's copy corrections live.
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'kanuth-adventures-itineraries.md';
const OUT = 'src/content/itineraries/programmes.ts';

const doc = readFileSync(SOURCE, 'utf8');
const lines = doc.split('\n');

// Source circuit comes from the "# Northern Circuit" style banners.
const circuits = [];
lines.forEach((line, i) => {
  const m = line.match(/^# (Northern Circuit|Southern Circuit|Western Circuit|Tanzania & Zanzibar)$/);
  if (m) circuits.push({ at: i, name: m[1] });
});
const circuitAt = i => [...circuits].reverse().find(c => c.at < i)?.name ?? 'Unknown';

// Split on the numbered entry headings.
const starts = [];
lines.forEach((line, i) => {
  const m = line.match(/^## (\d+)\. (.+?) — (\d+) Days?$/);
  if (m) starts.push({ i, number: +m[1], title: m[2], headingDays: +m[3] });
});

const field = (body, label) => {
  const m = body.match(new RegExp(`^\\*\\*${label}:\\*\\* (.+)$`, 'm'));
  return m ? m[1].trim() : null;
};

const records = starts.map((start, n) => {
  const end = n + 1 < starts.length ? starts[n + 1].i : lines.length;
  const body = lines.slice(start.i + 1, end).join('\n');

  // Day list: bullets under whichever programme label this entry uses.
  const progMatch = body.match(/^\*\*(?:Day-by-day|Hour-by-hour|Day plan)[^:]*:\*\*\n([\s\S]*?)(?=\n\*\*Included:|\n> Note|(?![\s\S]))/m);
  const days = [];
  if (progMatch) {
    for (const raw of progMatch[1].split(/\n(?=- )/)) {
      const bullet = raw.trim();
      if (!bullet.startsWith('- ')) continue;
      const text = bullet.slice(2).replace(/\n\s+/g, ' ').trim();
      const head = text.match(/^\*\*(.+?)\*\*\s*(.*)$/s);
      const meta = text.match(/\*(Accommodation[^*]*|Meals[^*]*|Accommodation & meals[^*]*)\*\s*$/);
      days.push({
        label: head ? head[1].replace(/\.$/, '') : null,
        text: (head ? head[2] : text).replace(/\s*\*(Accommodation|Meals)[^*]*\*\s*$/, '').trim(),
        stay: meta ? meta[1].trim() : null,
      });
    }
  }

  const prose = progMatch && days.length === 0 ? progMatch[1].trim() : null;

  const notes = [...body.matchAll(/^> (.+)$/gm)].map(m => m[1].trim());

  return {
    number: start.number,
    sourceTitle: start.title,
    headingDays: start.headingDays,
    sourceCircuit: circuitAt(start.i),
    url: field(body, 'URL'),
    duration: field(body, 'Duration'),
    price: field(body, 'Price'),
    groupSize: field(body, 'Group size'),
    overview: field(body, 'Overview'),
    included: field(body, 'Included'),
    excluded: field(body, 'Excluded'),
    hasProgramme: Boolean(progMatch),
    dayCount: days.length,
    days,
    prose,
    notes,
  };
});

const recs = records;


const slugOf = url => (url || '').replace(/https?:\/\/[^/]+\//, '').replace(/\/$/, '');

// Blueprint: drop the hype vocabulary, the unverified superlatives, and the dated
// community language. Targeted phrases only — a blanket word filter mangles sentences.
const REWRITES = [
  [/a spectacular panorama of this beautiful caldera/gi, 'a wide view over the caldera'],
  [/ while taking in the breathtaking views/gi, ', with the crater floor in view'],
  [/embark on a thrilling game drive/gi, 'head out on a game drive'],
  [/daily game drives through its breathtaking landscapes, discovering diverse wildlife/gi, 'daily game drives through open country, with wildlife'],
  [/with breathtaking views of Tanzania's landscapes and mountains/gi, 'with long views over the landscape'],
  [/the world-famous Ngorongoro Crater, one of Africa's most spectacular wildlife destinations and a UNESCO World Heritage Site/gi, 'the Ngorongoro Crater, a UNESCO World Heritage Site'],
  [/pristine white-sand beaches/gi, 'white-sand beaches'],
  [/watching these majestic animals laze about/gi, 'watching them laze'],
  [/a place where magnificent mammals like/gi, 'a place where mammals such as'],
  [/this vast and pristine wilderness/gi, 'this vast wilderness'],
  [/can be spectacular; there are often scenes of great panic and confusion/gi, 'are often chaotic'],
  [/Crossings are often spectacular, with scenes of great panic and confusion/gi, 'Crossings are often chaotic'],
  [/Swim in the pristine waters/gi, 'Swim in the clear water'],
  [/stunning views of the 'mountain of God' Ol Doinyo Lengai/gi, 'views of Ol Doinyo Lengai, the mountain of God'],
  [/magnificent Ngurdoto Crater/gi, 'Ngurdoto Crater'],
  [/offering spectacular scenery and excellent opportunities/gi, 'with open views and good chances'],
  [/is the only park in the area that is green all year round/gi, 'stays green through the year'],
  [/The park is the only park in the area that is green all year round/gi, 'The park stays green through the year'],
  [/lunch with stunning views of the lake/gi, 'lunch overlooking the lake'],
  [/The summit offers breathtaking sunrise views/gi, 'The summit gives sunrise views'],
  [/rewarded with stunning views of the emerald-green lake below/gi, 'looking down on the green crater lake below'],
  [/a boat safari on the amazing Rufiji River/gi, 'a boat safari on the Rufiji'],
  [/They also still practice primitive customs in their communal lifestyle\./gi, ''],
  [/the friendly Luguru people/gi, 'the Luguru community'],
  [/is simply unforgettable/gi, 'is worth the climb'],
  [/hunting with the Hadzabe/gi, 'traditional hunting practices with the Hadzabe community'],
  [/\bHadzabe tribe\b/gi, 'Hadzabe community'],
  [/\bMaasai tribe\b/gi, 'Maasai community'],
  [/\bbushmen\b/gi, 'Hadzabe community'],
  [/majestic baobab trees that dot the landscape/gi, 'baobabs across the landscape'],
  [/a spectacular sunset sundowner/gi, 'a sundowner at sunset'],
  [/an amazing variety of birds/gi, 'a long list of birds'],
  [/Magnificent river trees/gi, 'River trees'],
  [/is the only park in the area that is green all year round and offers a spectacular view of/gi, 'stays green through the year and looks out over'],
  [/descend 600 metres into this magnificent crater/gi, 'descend 600 metres to the crater floor'],
  [/a park walking tour experiencing stunning natural beauty/gi, 'a walking tour of the park'],
  [/offers a spectacular view of the Great Rift Valley/gi, 'looks out over the Great Rift Valley'],
  [/guided walking safaris/gi, 'guided walking safari'],
  [/renowned as one of Tanzania's best boat safaris/gi, "renowned for some of Tanzania's best boat safari"],
  [/spectacular views of/gi, 'wide views over'],
  [/stunning views of/gi, 'long views over'],
  [/acclimatisation and stunning views/gi, 'acclimatisation and long views'],
  [/After an unforgettable safari experience, relax on the drive back/gi, 'Relax on the drive back'],
  [/surrounded by stunning acacia woodland/gi, 'surrounded by acacia woodland'],
  [/the spectacular Tululusia Waterfall, the highest waterfall in the park/gi, 'Tululusia Waterfall, the tallest in the park'],
  [/an exciting game drive/gi, 'a game drive'],
  [/to conclude your unforgettable safari adventure/gi, 'to close the trip'],
  [/while taking in the park's stunning landscapes/gi, 'with the Mkata floodplain open around you'],
  [/rewarded with waterfalls and stunning panoramic views/gi, 'reaching waterfalls and long views back down the range'],
  [/rivers, and stunning landscapes/gi, 'rivers and open country'],
  // Communities described as people, not as attractions.
  [/the Hadzabe bushmen/gi, 'the Hadzabe community'],
  [/Hadzabe Hadzabe community/gi, 'Hadzabe community'],
  [/timeless customs, distinctive dress, and daily rituals/gi, 'their history, their livestock and how the community lives now'],
  [/for spontaneous Maasai dance and chanting providing an authentic tribal cultural experience/gi, 'hosted by the community, with dance and chanting'],
  [/where spontaneous Maasai dance and chanting provide an authentic tribal, cultural experience/gi, 'hosted by the community, with dance and chanting'],
  [/described as a colourful tribe from Tanzania with a nomadic, traditional lifestyle/gi, 'a pastoralist community whose herding still shapes this landscape'],
  [/The Maasai are a colourful tribe from Tanzania with a nomadic, traditional lifestyle/gi, 'The Maasai are a pastoralist community whose herding still shapes this landscape'],
  [/the nomadic lifestyle of this colourful Tanzanian tribe/gi, 'the pastoralist life of the Maasai community here'],
  [/one of the most prominent tribes in Africa/gi, 'one of the best-known pastoralist communities in East Africa'],
  [/The Hadzabe are among the few tribes in the world which continue to practice a semi nomadic life in the bush/gi, 'The Hadzabe are among the few communities in the world still living substantially by hunting and gathering'],
  [/authentic African village experiences/gi, 'village life on the lake shore'],
  [/Sukuma tribal museum/gi, 'Sukuma museum'],
  [/the local tribal market/gi, 'the local market'],
  [/an authentic opportunity to learn about Maasai traditions, music, and daily customs/gi, 'an evening hosted by a Maasai family, with music and conversation'],
  [/an authentic lunch at a local restaurant/gi, 'lunch at a local restaurant'],
  [/a rare and authentic glimpse into coastal life/gi, 'a clear view of coastal life'],
  [/an authentic cultural experience visiting a nearby Maasai community/gi, 'a community-hosted visit to a nearby Maasai boma'],
  [/where you will freely interact with local people/gi, 'and meet the people who live there'],
  [/provides insight in the daily life of local people/gi, 'shows how the town works day to day'],
  [/coffee with local people under the fig tree/gi, 'coffee under the fig tree with your hosts'],
  [/authentic hunting or gathering walks/gi, 'traditional hunting and gathering walks'],
  [/A delicious, authentic lunch at a local restaurant/gi, 'Lunch at a local restaurant'],
  [/sharing stories with the family to gain deeper insights into their way of life/gi, 'sharing stories with the family who host you'],
  // Western circuit: facts the region page states differently, and promises the park cannot keep.
  [/the longest lake in Africa and the deepest lake in the World/gi, 'the longest freshwater lake in the world and the second deepest'],
  [/sightings are guaranteed \(although you may have to trek for a few hours to find them\)/gi, 'sightings are likely, though you may have to trek for a few hours to find them'],
  [/\*Meals: Lunch\. Accommodation: none\.\*/g, 'Lunch is included.'],
  [/main attraction is obviously the/gi, 'main attraction is the'],
  [/\bMimikere\b/g, 'Mimikire'],
  [/the endemic Angolan/gi, 'the Angolan'],
  [/concluding at home, the airport/gi, 'ending at your hotel, the airport'],
  [/\bmajestic \b/gi, ''],
  [/\bpristine \b/gi, ''],
  [/\bbreathtaking \b/gi, ''],
];

// Scraped copy quotes source phrases inline; the marks read badly on the page.
const clean = s => REWRITES.reduce(
  (text, [re, to]) => text.replace(re, to),
  // Normalise first: source line wraps would otherwise hide a phrase from its rewrite.
  (s || '').replace(/[\u201c\u201d"]/g, '').replace(/\s+/g, ' ').trim(),
).replace(/\s+([.,;])/g, '$1').replace(/\s{2,}/g, ' ').trim();

const parseStay = meta => {
  if (!meta) return {};
  const stay = meta.match(/Accommodation(?: & meals)?:\s*([^.]+)\./i);
  const meals = meta.match(/Meals:\s*([^.]+)\.?/i);
  const out = {};
  if (stay && !/not included/i.test(stay[1])) out.stay = stay[1].trim();
  if (meals) out.meals = meals[1].trim().replace(/^B\/L\/D$/, 'Breakfast, lunch, dinner');
  return out;
};

// Trip-specific inclusions worth naming; everything else is the standard list in index.ts.
const EXTRA = [
  [/\bSGR\b|train ticket/i, 'SGR train tickets'],
  [/domestic flight|internal flight|charter flight|fly-in flight|scheduled flight/i, 'Internal flights on the routed sectors'],
  [/ferry/i, 'Ferry crossings'],
  [/boat (?:safari|transfer|trip)|dhow/i, 'Boat safari and transfers'],
  [/porter/i, 'Mountain crew, including porters'],
  [/sleeping bag/i, 'Sleeping bag'],
  [/oxygen/i, 'Bottled oxygen and a pulse oximeter'],
  [/climbing certificate|summit certificate/i, 'Summit certificate'],
  [/balloon/i, 'Hot air balloon flight'],
  [/ranger/i, 'TANAPA armed ranger where the park requires one'],
  [/snorkel|diving/i, 'Snorkelling equipment'],
  [/chimpanzee (?:permit|trekking fee)|permit/i, 'Trekking permits'],
  [/crater service fee/i, 'Ngorongoro crater service fee'],
  [/cultural fee|village fee|community fee/i, 'Community and village fees'],
  [/spice (?:tour|farm)/i, 'Spice farm visit'],
];

const EXTRA_EXCL = [
  [/climbing gear|mountain gear|personal (?:climbing|trekking) equipment/i, 'Personal climbing gear'],
  [/bath towel/i, 'Bath towels'],
  [/balloon/i, 'Hot air balloon flight, unless listed as included'],
  [/alcohol/i, 'Alcoholic drinks'],
];

const pick = (text, table) => {
  const out = [];
  for (const [re, label] of table) if (re.test(text || '') && !out.includes(label)) out.push(label);
  return out;
};

// "1 person $1,290 · 2 people $650 pp · 3–5 people $520 pp" -> tiers, lowest first as `from`.
const parsePrice = price => {
  if (!price || /1,200/.test(price)) return null;
  const tiers = [...price.matchAll(/([\w\s–\-+]+?)\s*\$([\d,]+)/g)].map(m => ({
    group: m[1].trim().replace(/\s+/g, ' ').replace(/^from /i, ''),
    usd: Number(m[2].replace(/,/g, '')),
  })).filter(t => t.usd > 0);
  return tiers.length ? tiers : null;
};

const out = {};
for (const r of recs) {
  const slug = slugOf(r.url);
  if (!slug) continue;
  const kind = r.prose ? 'prose' : r.days.some(d => /^\d{2}:\d{2}/.test(d.label || '')) ? 'hours' : 'days';
  out[slug] = {
    ref: r.number,
    kind,
    entries: r.days.map(d => ({
      label: clean(d.label),
      text: clean(d.text),
      ...parseStay(d.stay),
    })),
    ...(r.prose ? { prose: clean(r.prose) } : {}),
    // The source's inclusion lists are templated: the crater fee only belongs on routes that go there.
    alsoIncluded: pick(r.included, EXTRA).filter(item => item !== 'Ngorongoro crater service fee' || /Ngorongoro/i.test(JSON.stringify(r.days) + r.prose)),
    alsoExcluded: pick(r.excluded, EXTRA_EXCL),
    priceTiers: parsePrice(r.price),
  };
}

const body = Object.entries(out).map(([slug, p]) =>
  `  '${slug}': ${JSON.stringify(p, null, 2).split('\n').join('\n  ')},`
).join('\n');

writeFileSync(OUT, `// Generated from the sourced itinerary catalogue. Day text is cleaned, not authored here —
// the editorial fields (title, summary, overview, highlights) live in the region files.
// Regenerate rather than hand-edit.

export interface ProgrammeEntry {
  label: string;
  text: string;
  stay?: string;
  meals?: string;
}

export interface PriceTier {
  group: string;
  usd: number;
}

export interface Programme {
  ref: number;
  kind: 'days' | 'hours' | 'prose';
  entries: ProgrammeEntry[];
  prose?: string;
  alsoIncluded: string[];
  alsoExcluded: string[];
  priceTiers: PriceTier[] | null;
}

export const programmes: Record<string, Programme> = {
${body}
};
`);

console.log(`slugs: ${Object.keys(out).length}`);
console.log(`priced: ${Object.values(out).filter(p => p.priceTiers).length}`);
console.log(`kinds: ${JSON.stringify(Object.values(out).reduce((a, p) => ({ ...a, [p.kind]: (a[p.kind] || 0) + 1 }), {}))}`);
