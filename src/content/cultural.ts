import type {
  ImageAsset,
  MediaTextContent,
  PageBannerContent,
  StatementContent,
} from '@/types/content';

export { enquiry, footer, header } from './site';

/**
 * The WordPress archive retains Terra's original photography but no cultural
 * page database content. These image facts come from the files on disk; the
 * companion manifest pins the same values for the browser gate.
 */
const images = {
  banner: {
    src: '/assets/maasai-at-ngorongoro.jpg',
    alt: 'A Maasai guide carrying a spear looks over the Ngorongoro Crater from the highland rim',
    width: 1399,
    height: 930,
  },
  ngorongoro: {
    src: '/assets/maasai-2-at-ngorongoro.jpg',
    alt: 'A Maasai guide and two visitors looking out over the Ngorongoro highlands from a grassy ridge',
    width: 1191,
    height: 784,
  },
  eyasi: {
    src: '/assets/hadzabe.jpg',
    alt: 'A Hadzabe man drawing on a carved stone pipe, exhaling smoke, in bright sun outside a thatched dwelling',
    width: 1447,
    height: 962,
  },
  dance: {
    src: '/assets/image-69.jpg',
    alt: 'Maasai men in traditional shukas performing the adumu jumping dance at a village',
    width: 1521,
    height: 1013,
  },
} satisfies Record<string, ImageAsset>;

export const banner: PageBannerContent = {
  heading: { serif: 'Cultural', script: 'Experiences' },
  subtitle: 'Time with Maasai and Hadzabe hosts, woven into a tailor-made safari.',
  image: images.banner,
};

export const introduction: StatementContent = {
  eyebrow: 'MEET TANZANIA',
  heading: { serif: 'Every landscape carries', script: 'a living story' },
  body: [
    'A safari becomes more meaningful when there is time to meet the people who know these landscapes as home. Terra Tanganyika weaves cultural experiences into personal journeys, creating space for conversation, context, and a deeper understanding of Tanzania.',
  ],
};

export const ngorongoro: MediaTextContent = {
  eyebrow: 'NGORONGORO HIGHLANDS',
  /* Reflowed from "See the highlands through / local knowledge", which set in
     three lines in a 491px column with the script run orphaned on the last one.
     The serif run drops from 25 characters to 17 and the meaning is unchanged. */
  heading: { serif: 'See the highlands', script: 'through local eyes' },
  body: [
    'Around Ngorongoro, the landscape is also a place of home, work, and tradition. Time with a Maasai guide adds human context to the country you have come to explore.',
    'The experience can be woven into a wider safari at a pace that leaves room for conversation, questions, and the view itself.',
  ],
  image: images.ngorongoro,
  imageSide: 'left',
};

export const lakeEyasi: MediaTextContent = {
  eyebrow: 'LAKE EYASI',
  heading: { serif: 'Make time to', script: 'listen and learn' },
  body: [
    'At Lake Eyasi, time with Hadzabe hosts offers a different perspective on the land and the knowledge carried through daily life.',
    'Our guides shape the visit around your interests, keeping the experience personal and giving the encounter the attention it deserves.',
  ],
  image: images.eyasi,
  imageSide: 'right',
};

export const principles: MediaTextContent = {
  /* `stacked`, not the default `split`. This section carries no image, so under
     `split` the section grid collapses to one column while the card list keeps
     `phone:grid-cols-2` — three cards in a two-column grid, with an orphan hole
     bottom right. `stacked` is the path `MediaTextSection` documents: it gives
     the cards the full container and `tablet:grid-cols-3`, so three principles
     read as one row of three. */
  layout: 'stacked',
  eyebrow: 'HOW WE TRAVEL',
  heading: { serif: 'Travel with curiosity', script: 'and respect' },
  body: [
    'The same standards that guide every Terra Tanganyika safari shape our cultural experiences.',
  ],
  cards: [
    {
      icon: 'check-decagram',
      title: 'Local Expertise',
      body: 'Our guides bring knowledge of Tanzania’s landscapes, wildlife, and communities into every journey.',
    },
    {
      icon: 'check-decagram',
      title: 'Tailored Experiences',
      body: 'We shape each visit around your interests and the rhythm of the wider safari.',
    },
    {
      icon: 'check-decagram',
      title: 'Responsible Tourism',
      body: 'We travel with respect for the people, wildlife, and places that make each experience possible.',
    },
  ],
};

export const planCta: MediaTextContent = {
  eyebrow: 'PLAN WITH US',
  heading: { serif: 'Add culture to', script: 'your safari' },
  body: [
    'Tell us how you want to travel and our team will help shape a personal itinerary that connects wildlife, landscape, and culture.',
  ],
  image: images.dance,
  cta: {
    label: 'Start planning',
    href: '#',
    variant: 'primary',
    opensEnquiry: true,
  },
};
