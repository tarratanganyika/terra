export const site = {
  name: 'Terra Tanganyika Safaris',
  email: 'info@terratanganyikasafaris.com',
  phones: [
    { label: 'Tanzania line', number: '+255 787 929 161', href: 'https://wa.me/255787929161' },
    { label: 'Italy line', number: '+39 371 176 4350', href: 'https://wa.me/393711764350' },
  ],
  location: 'Arusha, Tanzania',
};

export const regionNames = {
  northern: 'Northern Tanzania',
  southern: 'Southern Tanzania',
  western: 'Western Tanzania',
} as const;

export const regions = [
  { key: 'northern', name: regionNames.northern, label: 'Plains, craters & migration', href: '/destinations/northern-tanzania/' },
  { key: 'southern', name: regionNames.southern, label: 'Rivers & open wilderness', href: '/destinations/southern-tanzania/' },
  { key: 'western', name: regionNames.western, label: 'Forests & Lake Tanganyika', href: '/destinations/western-tanzania/' },
] as const;

export const navigation = [
  { name: 'Journeys', href: '/itineraries/' },
  { name: 'Kilimanjaro', href: '/mt-trekking/' },
  { name: 'Our story', href: '/terra-tanganyika/' },
];

// Primary navigation: three regions, itineraries, then travel with purpose.
export const primaryNav = [
  ...regions.map(({ name, href }) => ({ name, href })),
  { name: 'Itineraries', href: '/itineraries/' },
  { name: 'Travel With Purpose', href: '/travel-with-purpose/save-the-mountains/' },
];
