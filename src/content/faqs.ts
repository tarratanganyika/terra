import type {
  FaqContent,
  ImageAsset,
  MediaTextContent,
  PageBannerContent,
} from '@/types/content';

/**
 * Every string, href and image on the Terra Tanganyika **FAQs** page
 * (`/faqs/` — `/faq/` and `/faqs` both 301 there, so the trailing slash this
 * build already emits is the canonical form).
 *
 * Source of truth is
 * `docs/research/terratanganyikasafaris.com/raw/faqs/content.json` — the
 * Phase 11 extraction. `scripts/verify-phase12.mjs` asserts every string here
 * against that file at run time, so this comment is checked rather than
 * trusted. The literals were **generated** from the extraction, not retyped:
 * Phase 4 shipped three alt strings transcribed from truncated console output
 * and the tails were wrong, and there are 16 answers here, several of them
 * multi-clause bulleted lists.
 *
 * ## Chrome is imported
 *
 * The header, footer and enquiry popup come from `./site`.
 * Phase 12 created that module — About's chrome used to be re-exported from
 * `./home`, which had the About page importing "the homepage" to get a footer.
 * A third page doing the same would have made the wrong direction permanent.
 *
 * ## Where this file departs from the extraction, and why
 *
 * **Decision L — the "1. "…"16. " prefixes are stripped.** The live site
 * authors the ordinal into the copy: the title string is literally
 * `"1. What is the best time…"`, and `::before`/`::after` on the header are
 * `none`, so it is content and not a CSS counter. That hard-codes both the
 * reading order and the original's 1–8 / 9–16 column split into the copy.
 * `FaqAccordion` renders the index instead. Like decision H this is a
 * deliberate departure from carry-verbatim, so the gate asserts it **in both
 * directions** — no digits here, digits still in the extraction — and a later
 * "correction" to the source of truth fails too.
 *
 * **"reeceive" → "receive"** in the section heading. Applied by the precedent
 * of decisions F and H: fix mechanical defects, carry editorial ones. A
 * straight misspelling is not a wording choice.
 *
 * **The empty `<h4>` in answer 5 is dropped.** Broken markup, not content: an
 * empty heading is a dead entry in the document outline and a screen reader
 * announces it as a heading with nothing in it. It is the only `h4` on the
 * page, so `AnswerBlock`'s `h4` kind ships unused here — kept on the type
 * because the extraction measured it and dropping the kind would mean the
 * parser could meet one again and have nowhere to put it.
 *
 * **The shared nav now uses "FAQs"**, matching this page's `h1`. The correction
 * belongs to the global navigation redesign rather than to the extracted FAQ
 * body copy, which remains carried as measured.
 *
 * ## What is *not* recorded here
 *
 * The original's open state. ElementsKit ships two independent single-open
 * groups with item 1 and item 9 expanded on load; **decision N** closes all of
 * them and allows any number open at once, and **decision M** merges the two
 * widgets into one centred column. Both were properties of the widget, not of
 * the content, so neither has a field.
 */

/* -------------------------------------------------------------------------- */
/* Images                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The page's own two photographs. The shared logo is the remaining chrome image.
 *
 * Both are Elementor **CSS backgrounds**, so a markup scan finds neither; the
 * only two `<img>` elements on the whole page are the logo, twice.
 *
 * `rhino` arrived with the homepage. Phase 11 corrected the reconnaissance
 * here: the CTA band's background is `Mkomazi-rhino-2.jpg`, not the
 * `plane-scaled.jpg` the recon attributed to it.
 *
 * Dimensions and alt text are measured from the copies in `public/assets/`,
 * with the file opened before its alt was written — the Phase 2 rule, after
 * three alt strings written from filenames described images that do not exist.
 * `verify-phase12.mjs` re-reads `raw/faqs/public-assets.json` and asserts these
 * agree, so the restatement cannot drift.
 *
 * ⚠ `cheetar-from-serengeti.jpg` is the upload's own filename and the animal is
 * a cheetah. It is **not** `from-serengeti.jpg` (a buffalo herd, on the
 * homepage) and not `Cheetar-1.jpg` (a different frame in the same uploads
 * folder): three confusable names, three distinct files.
 */
const img = {
  banner: {
    src: '/assets/cheetar-from-serengeti.jpg',
    alt: 'A cheetah walking through long golden grass on the Serengeti, head turned towards the camera, a second cheetah lying out of focus behind it',
    width: 1279,
    height: 853,
  },
  rhino: {
    src: '/assets/mkomazi-rhino-2.jpg',
    alt: 'A rhino grazing in long grass beneath an acacia in Mkomazi National Park',
    width: 1280,
    height: 853,
  },
} satisfies Record<string, ImageAsset>;

export { enquiry, footer, header } from './site';

/* -------------------------------------------------------------------------- */
/* § 1 Page banner                                                            */
/* -------------------------------------------------------------------------- */

/**
 * The page's `h1`, with a subtitle under it — the first banner in this build to
 * have one. The original marks the subtitle up as an `h4`, which is a heading
 * level used for its size; `PageBanner` renders it as text, because a subtitle
 * that repeats what the `h1` just said is not a section of the document.
 *
 * No script run on "FAQs". It is an initialism, and Sacramento renders
 * initialisms as decoration — the same call the homepage made for "Working
 * under known regulatories" and About made for "About Us".
 */
export const banner: PageBannerContent = {
  heading: { serif: 'FAQs' },
  subtitle: 'Safari related Questions',
  image: img.banner,
};

/* -------------------------------------------------------------------------- */
/* § 2 The questions                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Sixteen questions as one list — **decision M**. The original splits them
 * across two side-by-side widgets above 767px (1–8 left, 9–16 right), which
 * makes the reading order 1→8 down one column and 9→16 down another, and means
 * opening a panel reflows its neighbour. One centred column at every width
 * reads 1→16 throughout.
 *
 * The heading's misspelling is fixed; see the module comment.
 */
export const faqs: FaqContent = {
  heading: { serif: 'Safari Questions that we mostly', script: 'receive' },
  items: [
  {
    id: 'best-time-go-safari-tanzania',
    question: 'What is the best time to go on a safari in Tanzania?',
    answer: [
      { kind: 'p', runs: ['The best time to go on a safari in Tanzania depends on what you want to experience:'] },
      { kind: 'ul', items: [[{ bold: 'June to October' }, ': The dry season, perfect for wildlife viewing, especially the Great Migration in the Serengeti and game viewing in parks like Tarangire and Ngorongoro.'], [{ bold: 'January to March' }, ': This is the calving season in the southern Serengeti when wildebeest give birth, attracting predators.'], [{ bold: 'April and May' }, ': These are the rainy months, offering fewer crowds, lush scenery, and discounted rates, but roads can be muddy.']] },
    ],
  },
  {
    id: 'pack-tanzania-safari',
    question: 'What should I pack for my Tanzania safari?',
    answer: [
      { kind: 'ul', items: [[{ bold: 'Clothing' }, ': Neutral-colored clothes (khaki, beige) for game drives, long-sleeved shirts, lightweight layers, a hat, and a warm jacket for cool mornings and evenings.'], [{ bold: 'Footwear' }, ': Comfortable walking shoes or lightweight boots.'], [{ bold: 'Accessories' }, ': Sunglasses, sunscreen, insect repellent, binoculars, a camera with extra batteries, and a daypack for essentials.'], [{ bold: 'Documents' }, ': Passport, visa, travel insurance, and any required vaccination certificates (e.g., yellow fever).']] },
    ],
  },
  {
    id: 'need-visa-travel-tanzania',
    question: 'Do I need a visa to travel to Tanzania?',
    answer: [
      { kind: 'p', runs: ['Yes, most travelers will require a visa to enter Tanzania. You can obtain a visa upon arrival at the airport or apply for an e-visa online before your trip. Be sure to check your country’s specific requirements before traveling.'] },
    ],
  },
  {
    id: 'vaccinations-required-tanzania',
    question: 'What vaccinations are required for Tanzania?',
    answer: [
      { kind: 'p', runs: ['It’s recommended to consult with your doctor or a travel clinic about vaccinations. Commonly recommended vaccines for Tanzania include:'] },
      { kind: 'ul', items: [[{ bold: 'Yellow Fever' }, ': Required if you are arriving from a country with risk of yellow fever transmission.'], [{ bold: 'Malaria' }, ': Tanzania is a malaria-risk area, so anti-malarial medication is highly recommended.'], [{ bold: 'Routine vaccinations' }, ': Such as measles, mumps, rubella (MMR), hepatitis A, hepatitis B, and typhoid.']] },
    ],
  },
  {
    id: 'tanzania-safe-tourists',
    question: 'Is Tanzania safe for tourists?',
    answer: [
      { kind: 'p', runs: ['Tanzania is generally considered a safe destination for tourists. Most safaris take place in well-managed parks and reserves, and tourist areas like Arusha, Zanzibar, and the Serengeti are very secure. However, like any travel destination, it’s advisable to take common-sense precautions:'] },
      { kind: 'ul', items: [['Don’t carry large sums of money or valuables.'], ['Stay with your guide in wildlife areas.'], ['Follow local safety advice.']] },
    ],
  },  // empty <h4> dropped — broken markup, not content
  {
    id: 'wildlife-see-tanzania-safari',
    question: 'What wildlife will I see on a Tanzania safari?',
    answer: [
      { kind: 'p', runs: ['Tanzania is home to a rich diversity of wildlife. Depending on the parks you visit, you are likely to see:'] },
      { kind: 'ul', items: [[{ bold: 'The Big Five' }, ': Lion, leopard, elephant, buffalo, and rhino.'], [{ bold: 'The Great Migration' }, ': Over 1 million wildebeest and hundreds of thousands of zebras and gazelles migrating through the Serengeti.'], [{ bold: 'Predators' }, ': Lions, cheetahs, leopards, hyenas, and African wild dogs.'], [{ bold: 'Other animals' }, ': Giraffes, hippos, crocodiles, antelopes, zebras, and a wide variety of bird species.']] },
    ],
  },
  {
    id: 'great-migration-see',
    question: 'What is the Great Migration, and when can I see it?',
    answer: [
      { kind: 'p', runs: ['The Great Migration is one of the world’s most spectacular wildlife events, involving over a million wildebeest, zebras, and gazelles moving in a circular migration pattern through the Serengeti and Masai Mara ecosystems in search of fresh grazing. You can witness different stages of the migration throughout the year:'] },
      { kind: 'ul', items: [[{ bold: 'June to July' }, ': River crossings in the Grumeti and Mara rivers.'], [{ bold: 'January to March' }, ': Calving season in the Southern Serengeti.'], [{ bold: 'November to December' }, ': Short rains and migration in Central Serengeti.']] },
    ],
  },
  {
    id: 'typical-day-like-safari',
    question: 'What is a typical day like on safari?',
    answer: [
      { kind: 'p', runs: ['A typical day on safari usually follows this structure:'] },
      { kind: 'ul', items: [[{ bold: 'Early morning game drive' }, ': The best time to spot wildlife, as many animals are more active in the cool morning hours.'], [{ bold: 'Late morning/afternoon rest' }, ': Return to the lodge or camp for breakfast, relaxation, and lunch during the hottest part of the day.'], [{ bold: 'Afternoon/evening game drive' }, ': After a short rest, you’ll head out again to see animals that become more active as the day cools down.'], [{ bold: 'Dinner and relaxation' }, ': Return to your lodge or camp for dinner and a peaceful evening around the campfire or under the stars.']] },
    ],
  },
  {
    id: 'go-walking-safari',
    question: 'Can I go on a walking safari?',
    answer: [
      { kind: 'p', runs: ['Yes, walking safaris are available in certain parks like the Selous Game Reserve, Tarangire, and parts of the Serengeti. Walking safaris are led by armed guides and offer a unique perspective on the wildlife and environment, allowing you to learn about smaller animals, plants, and ecosystems up close.'] },
    ],
  },
  {
    id: 'accommodation-options-safari',
    question: 'What are the accommodation options on safari?',
    answer: [
      { kind: 'p', runs: ['There are a variety of accommodations to suit different preferences and budgets:'] },
      { kind: 'ul', items: [[{ bold: 'Luxury lodges' }, ': High-end lodges with private suites, fine dining, and sometimes spas.'], [{ bold: 'Tented camps' }, ': Comfortable and eco-friendly, with en-suite bathrooms and great access to wildlife areas.'], [{ bold: 'Budget campsites' }, ': More affordable, offering basic amenities but still located in beautiful areas near wildlife.'], [{ bold: 'Mobile camps' }, ': Move with the migration and offer a more intimate, remote experience.']] },
    ],
  },
  {
    id: 'support-wildlife-conservation-during-safari',
    question: 'How can I support wildlife conservation during my safari?',
    answer: [
      { kind: 'p', runs: ['Responsible tourism is crucial for the conservation of Tanzania’s wildlife. You can support by:'] },
      { kind: 'ul', items: [['Choosing eco-friendly lodges and operators that prioritize conservation and sustainability.'], ['Avoiding buying products made from wildlife parts (e.g., ivory).'], ['Participating in community-based tourism initiatives that benefit local people and wildlife conservation efforts.']] },
    ],
  },
  {
    id: 'combine-safari-visit-zanzibar',
    question: 'Can I combine a safari with a visit to Zanzibar?',
    answer: [
      { kind: 'p', runs: ['Yes! Many visitors combine a safari with a beach vacation in Zanzibar. After your safari, you can fly directly from the Serengeti or Kilimanjaro to Zanzibar to relax on its beautiful beaches, explore Stone Town, or go diving and snorkeling in the Indian Ocean.'] },
    ],
  },
  {
    id: 'type-vehicles-used-safari',
    question: 'What type of vehicles are used on safari?',
    answer: [
      { kind: 'p', runs: ['Safari vehicles in Tanzania are typically 4x4 Land Cruisers or Land Rovers with open roofs, allowing for great wildlife viewing and photography. These vehicles are designed to handle rough terrain, ensuring your safety and comfort.'] },
    ],
  },
  {
    id: 'included-safari-package',
    question: 'What is included in a safari package?',
    answer: [
      { kind: 'p', runs: ['Safari packages typically include:'] },
      { kind: 'ul', items: [['Accommodation (lodges, tented camps, or campsites).'], ['All meals (Full Board).'], ['Transfers to/from airports and between parks.'], ['Park entry fees and conservation fees.'], ['Game drives with a professional guide.'], ['Bottled water during game drives.']] },
      { kind: 'p', runs: ['Optional extras may include hot air balloon safaris, cultural tours, and tips for guides and lodge staff.'] },
    ],
  },
  {
    id: 'much-tip-safari',
    question: 'How much should I tip on safari?',
    answer: [
      { kind: 'p', runs: ['Tipping is customary in Tanzania. General guidelines are:'] },
      { kind: 'ul', items: [[{ bold: 'Safari guides' }, ': $10-15 per person per day.'], [{ bold: 'Camp staff' }, ': $5-10 per person per day.'], [{ bold: 'Porters/drivers' }, ': $1-2 per bag.']] },
    ],
  },
  {
    id: 'currency-tanzania-make-payments',
    question: 'What is the currency in Tanzania, and how can I make payments?',
    answer: [
      { kind: 'p', runs: ['The local currency is the Tanzanian Shilling (TZS), but US Dollars (USD) are widely accepted in tourist areas. You can exchange money at airports or major towns. Credit cards are accepted at many lodges and larger hotels, but it’s recommended to carry some cash for tipping and small purchases.'] },
    ],
  },
  ],
};

/* -------------------------------------------------------------------------- */
/* § 3 Plan CTA                                                               */
/* -------------------------------------------------------------------------- */

/**
 * The same band the homepage and About render, with the same heading and the
 * same paragraph — and a **different button**: "Contact Us" here against the
 * homepage's "Reach to Us", both pointing at `/contacts/`. Two labels for one
 * destination is the live site's, carried as found.
 *
 * Unlike the homepage's, this one has a photograph behind it. `CtaBand`
 * already renders `content.image`, so no component change was needed.
 */
export const planCta: MediaTextContent = {
  heading: { serif: 'Help me plan My next safari', script: 'Adventure!' },
  body: [
    'Are you ready to embark on the safari of a lifetime? Contact us today to start planning your perfect Tanzanian adventure. Our team is here to help you craft a unique itinerary that caters to your preferences, ensuring that your experience in Tanzania is truly unforgettable.',
  ],
  image: img.rhino,
  cta: { label: 'Contact Us', href: '/contacts/', variant: 'primary' },
};
