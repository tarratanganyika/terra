import type { Lodge } from './types';

// Hotel pages from the English catalogue. Stars only where the catalogue prints them.
export const lodges: Lodge[] = [
  {
    slug: 'ramada-encore', name: 'Ramada Encore', place: 'Dar es Salaam', stars: 4,
    body: ['In the Kivukoni area, 200 metres from the city centre and about an hour from the airport, with easy access to the city’s sights. 24-hour room service, free Wi-Fi, daily housekeeping, a gift shop and a fitness centre.'],
  },
  {
    slug: 'rubondo-island-camp', name: 'Rubondo Island Camp', place: 'Rubondo Island National Park',
    note: 'Closed from 1 April to 31 May.',
    body: [
      'Eight luxury chalets in the forest, 60 metres from the shore of Lake Victoria, built and furnished with local natural materials. A honeymoon chalet with a double outdoor shower, a family room and a tree house for a night in the open. The main lounge and dining room sit on a rocky outcrop above the lake.',
      'Swimming pool, spa and yoga deck; guided forest walks, the “Chimpanzee Experience”, birdwatching, game drives, fishing, boat, kayak and dhow excursions, and sunset cruises. Part of National Geographic’s Unique Lodges of the World.',
    ],
  },
  {
    slug: 'kigoma-hilltop', name: 'Kigoma Hilltop Hotel', place: 'Kigoma, Lake Tanganyika',
    body: ['2.3 km from Kigoma’s central market, with a private beach, 30 non-smoking cottages, an outdoor swimming pool, a garden and a restaurant. Rooms have a private bathroom and, in some cases, a patio.'],
  },
  {
    slug: 'mbali-mbali-katavi', name: 'Mbali Mbali Katavi Lodge', place: 'Katavi National Park',
    body: ['Eleven tents in the heart of Katavi, with views over the vast Katisunga plains — for travellers seeking a truly remote experience far from the usual routes, among animals unused to people. The flotillas of pelicans are a special sight.'],
  },
  {
    slug: 'mbali-mbali-gombe', name: 'Mbali Mbali Gombe Lodge', place: 'Gombe Stream National Park',
    body: ['The only lodge in the park: just seven open-plan tents for 14 guests, in the shade of ancient forest trees off the shore of Lake Tanganyika. A thatched main area with a veranda for sunrise and sunset; bedrooms with dark wooden floors, four-poster beds and a shower behind a canvas wall.'],
  },
  {
    slug: 'ruaha-river-lodge', name: 'Ruaha River Lodge', place: 'Ruaha National Park', stars: 3,
    body: [
      'The first lodge built in Ruaha, in 1982, between two kopjes on the bank of the Ruaha River: rustic, a little like a mountain hut, in an enviable position. Its 24 stone cottages are divided into three camps — the main camp above a bend in the river, with a bar on top of the kopje and 360-degree views; the Kopje Camp; and the River Camp on the bank, where elephants wander among the cottages.',
      'Solar-heated showers; cameras and phones can be charged at the restaurant and bar, where the generator runs until 11 pm.',
    ],
  },
  {
    slug: 'utengule-coffee-lodge', name: 'Utengule Coffee Lodge', place: 'Mbeya',
    body: ['On the slopes of the Mbeya range, on an estate famous for its coffee, with terraced gardens and views over the Rift Valley. Sixteen rooms with private bathrooms, the best with glass fronts and large balconies; a pool, squash and tennis, walks and birdwatching, and free Wi-Fi.'],
  },
  {
    slug: 'vuma-hills', name: 'Vuma Hills Tented Camp', place: 'Mikumi National Park', stars: 5,
    body: ['On a rise opposite the entrance to Mikumi, with views of the plains: 16 well-equipped tented cottages with bathrooms, good food and a peaceful atmosphere. Bush babies visit the restaurant terrace at aperitif and dinner time.'],
  },
  {
    slug: 'saadani-safari-lodge', name: 'Saadani Safari Lodge', place: 'Saadani National Park',
    body: [
      'In a horseshoe bay in the heart of the park, known for the warmth of its staff and the local community, some of whom helped build it. Small and eco-friendly, with 14 cottages: nine thatched bandas with carved Zanzibar-style beds, and five Maridadi suites on short stilts right on the beach, two of which combine into a family suite.',
      'An infinity pool and a rock pool, and a restaurant serving freshly caught fish.',
    ],
  },
  {
    slug: 'rufiji-river-camp', name: 'Rufiji River Camp', place: 'Selous Game Reserve',
    body: ['Built in 1973, the first camp in the Selous, on the bank of the Rufiji where the Rufiji, Ruaha and Beho Beho rivers make the area ideal for photographic safaris. About 20 tents under makuti roofs, each with a bathroom, hot shower and a veranda over the river; a small pool, dining area and bar facing the water.'],
  },
  {
    slug: 'kinasi-lodge', name: 'Kinasi Lodge', place: 'Mafia Island',
    note: 'Closed for the monsoon from 1 April to 31 May.',
    body: ['A small eco-resort overlooking Chole Bay: a suite, a family room and 18 cottages with verandas. Spa, library and a restaurant serving seafood and Mediterranean cuisine. Diving, snorkelling, fishing and boat trips; dives are in shallow water, 26 metres at most, with very little current.'],
  },
  {
    slug: 'arusha-serena', name: 'Arusha Serena Hotel, Resort & Spa', place: 'Arusha',
    body: ['On the wooded slopes of Mount Meru at the edge of Lake Duluti, a former colonial coffee farm: 42 cottage-style rooms around a village square of lawns and bougainvillea, with French doors onto the garden and lake. A library, lounge and restaurant with a wood-burning fireplace, and sunset drinks by the lake.'],
  },
  {
    slug: 'lake-manyara-serena', name: 'Lake Manyara Serena Safari Lodge', place: 'Lake Manyara',
    body: ['Above the Mto wa Mbu escarpment, designed to echo the lake’s birdlife with curving lines and murals of migration. Rooms and suites in circular two-storey rondavels, the Flamingo Restaurant, a veranda with views, a pool and a pool bar.'],
  },
  {
    slug: 'ngorongoro-sopa', name: 'Ngorongoro Sopa Lodge', place: 'Ngorongoro Crater rim',
    body: ['On the eastern rim of the crater, with an exceptional view over it and sunsets that leave you spellbound. 91 spacious rooms in African style, each with a private veranda; a restaurant with large windows over the crater and a swimming pool.'],
  },
  {
    slug: 'serengeti-sopa', name: 'Serengeti Sopa Lodge', place: 'Serengeti National Park',
    body: ['High on the Nyarboro Hills, overlooking the plains of the south-western Serengeti, among acacias and the silence of the bush. 69 rooms, including four suites, each with a private veranda.'],
  },
  {
    slug: 'kichanga-lodge', name: 'Kichanga Lodge', place: 'Michamvi, Zanzibar', stars: 4,
    body: ['The soul of Zanzibar in the luxury of nature, five minutes’ walk from The Rock restaurant. Twelve thatched bungalows on a large private beach, each with a patio and hammocks; a restaurant, lounge, bar and pool. Snorkelling, kayaking, kite-boarding and sailing.'],
  },
];
