// Generated from the sourced itinerary catalogue. Day text is cleaned, not authored here —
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
  'kilimanjaro-routes-overview-kilimanjaro-via-lemosho-route': {
    "ref": 1,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Transfer to Moshi Town",
        "text": "Pickup from an agreed point and transfer to accommodation in Boma la Ngombe, Moshi, for check-in, dinner and overnight.",
        "stay": "Le Parlour",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Lemosho Gate, up to 2,650 m (3–4 hrs walking)",
        "text": "After breakfast, pickup from the Boma la Ngombe hotel and transfer to Lemosho Gate, with a stop at Siha Village to buy fresh vegetables. Trekking begins at Lemosho Gate.",
        "stay": "Miti Mkubwa Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Shira Plateau, 3,550 m (5–6 hrs)",
        "text": "We soon leave the forest behind and enter the moorland zone of giant heather. The trail climbs steadily with expansive views to reach the rim of the Shira Plateau. Camp at Shira One in the centre of the plateau.",
        "stay": "Shira One Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Shira Hut, 3,840 m (3–5 hrs)",
        "text": "Walk to the summit of Shira Cathedral before arriving at Shira Hut campsite, with views of the glaciated Kibo dome and the Shira Plateau rim. The view from here of Mt. Meru floating on the clouds is worth the climb.",
        "stay": "Shira Two Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Great Barranco Valley, 3,900 m (6–8 hrs)",
        "text": "A morning of gentle ascent and panoramic views, leaving the moorland plateau behind to walk on lava ridges beneath the glaciers of the Western Breach. Lunch near the Lava Tower junction (4,550 m), then descend to the bottom of the Great Barranco Valley, sheltered by towering cliffs.",
        "stay": "Barranco Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Karanga campsite, 4,000 m (4–5 hrs)",
        "text": "A steep climb up the Barranco Wall leads us to an undulating trail on the southeastern flank of Kibo, with superb vistas of the Southern Icefields. Terrain changes to scree with pockets of vegetation. Karanga is the last water point on the way to the summit.",
        "stay": "Karanga Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Barafu campsite, 4,600 m (3–4 hrs)",
        "text": "We follow an easy path on compacted scree with expansive views that gains altitude unrelentingly to reach the Barafu campsite (4,600 m) for lunch. A short acclimatisation walk to 4,800 m follows; the rest of the day is rest and preparation for the final ascent.",
        "stay": "Barafu Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Summit and down to Mweka forest camp, 3,100 m (13–15 hrs)",
        "text": "Ascent by torchlight from about 1 a.m., aiming to reach the crater rim by sunrise. The steep climb over loose volcanic scree has some well-graded zig-zags, and a slow but steady pace will take us to Stella Point (5,735 m), in about five or six hours. Strong climbers continue to Uhuru Peak (5,896 m). Rapid descent to Barafu, then on to Mweka forest camp.",
        "stay": "Mweka Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Mweka forest camp to Mweka Gate, 1,650 m (3–4 hrs)",
        "text": "A sustained and scenic descent through a lovely forest with lush undergrowth takes us to Mweka National Park gate. Names are registered and summit certificates issued — green for Stella Point, gold for Uhuru Peak. A 3 km descent into Mweka village precedes the transfer back to Arusha.",
        "stay": "Karama Lodge and Spa",
        "meals": "Breakfast, lunch, dinner"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "Sleeping bag",
      "Summit certificate"
    ],
    "alsoExcluded": [
      "Personal climbing gear",
      "Bath towels"
    ],
    "priceTiers": null
  },
  'kilimanjaro-routes-overview-kilimanjaro-via-machame-route': {
    "ref": 2,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Transfer to Moshi Town",
        "text": "Early arrival at Kilimanjaro Airport or Arusha Bus Station and transport to Moshi accommodation. Optional lodging can be arranged, or climbers may pre-book independently. Those already in Arusha or Moshi are collected from an agreed point on the morning of Day 2.",
        "stay": "Kaliwa Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Machame Gate to Machame Camp (5–7 hrs)",
        "text": "After early breakfast, drive to Machame Gate. The trek begins through rainforest on a winding path, passing the first hut before arriving at Machame Hut campsite (3,100 m) for the evening meal and rest.",
        "stay": "Machame Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Machame Camp to Shira Camp (5–7 hrs)",
        "text": "Ascend from rainforest glades along a steep, rocky ridge covered with heather. The route crosses a small valley and turns west toward a river gorge at 3,658 m, concluding at Shira Hut campsite (3,800 m).",
        "stay": "Shira Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Shira Camp to Barranco Camp (5–7 hrs)",
        "text": "Trek east across the Shira Plateau toward the lava tower (Shark's Tooth). Beyond the tower lies the junction to Arrow Glacier. Continue to Barranco Hut campsite (3,950 m).",
        "stay": "Barranco Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Barranco Camp to Karanga Valley Camp (4–5 hrs)",
        "text": "Descend into the gorge, then climb the eastern wall where views of Kilimanjaro's ice fields open up. Continue to Karanga Valley camp (13,900 ft).",
        "stay": "Karanga Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Karanga Valley to Barafu Camp (6–7 hrs)",
        "text": "Hike through Karanga Valley as the trail ascends the lava ridge toward Barafu. Temperatures drop and the landscape becomes increasingly sparse. Barafu Camp (15,200 ft) is the base for the midnight summit attempt.",
        "stay": "Barafu Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Barafu Camp to Uhuru Peak, the Roof of Africa",
        "text": "Trekking starts just after midnight toward Stella Point (5,745 m) and the summit — roughly 8 hours to Uhuru Peak (5,895 m), Africa's highest point. Descent follows to Mweka Hut campsite (3,100 m), about 5 hours.",
        "stay": "Mweka Camp",
        "meals": "Breakfast & Lunch"
      },
      {
        "label": "Day 8 — Mweka Camp to Mweka Gate (3–4 hrs)",
        "text": "Descend to Mweka park gate to register and receive summit certificates — green for Stella Point, gold for Uhuru Peak. Continue 3 km (about 1 hour) into Mweka village for transport back to Arusha.",
        "stay": "Pamoja Expedition Lodge",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "Bottled oxygen and a pulse oximeter",
      "Summit certificate"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'kilimanjaro-routes-overview-kilimanjaro-via-marangu-route': {
    "ref": 3,
    "kind": "days",
    "entries": [
      {
        "label": "Day 0 — Evening arrivals",
        "text": "For those arriving late at Kilimanjaro Airport or Arusha Bus Station, overnight accommodation and meals are available at extra cost. Those already in Arusha or Moshi get an early morning pickup on Day 1.",
        "meals": "not included"
      },
      {
        "label": "Day 1 — Arusha to Mandara Hut, 1,372 m (4–5 hrs)",
        "text": "A morning drive through Kilimanjaro's semi-tropical foothills to Marangu situated on the south-eastern side. At Marangu Gate the team collects final supplies and registers at the park entrance. The forest teems with brightly-colored bird life, colobus and other varieties of monkey, with numerous mosses, lichens, and flowers, as well as delicate orchids. Clear skies may reveal the town of Moshi lying at the edge of the plains far below.",
        "stay": "Mandara Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 2 — Mandara Hut to Horombo Hut, 3,720 m (5–7 hrs)",
        "text": "The ascent begins with a steep climb through the last swathe of the rainforest, which gives way to rolling alpine meadow dotted with giant heather. Past the forest canopy, Kilimanjaro's twin peaks – snow covered Kibo and rocky Mawenzi – lie directly ahead, dominating the skyline. The trek continues through a zone of open heath with stunted vegetation before emerging onto bleak moorland. About 1,000 m of altitude is gained.",
        "stay": "Horombo Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Acclimatisation day at Horombo Hut (4–5 hrs)",
        "text": "Statistics show that an acclimatization day like this effectively doubles the chance of making it to the summit. A popular optional walk goes to the base of Mawenzi Peak, the dramatic eastern summit of Kili.",
        "stay": "Horombo Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Horombo to Kibo Hut, 4,705 m (5–7 hrs)",
        "text": "The landscape becomes progressively more rocky and rugged as you leave the everlasting flowers, with giant groundsels and lobelias in sparse moorland. Skirting Mawenzi Peak, trekkers pass Last Water and cross a stark, almost lunar landscape onto 'The Saddle', a broad tundra desert between the two peaks, arriving at Kibo Hut, a dry-stone-walled hut with dormitories and limited facilities. The evening is for repacking. An early night is imperative as you must make a midnight start to reach the summit in the morning before the cloud cover settles.",
        "stay": "Kibo Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Summit assault, Uhuru Peak 5,896 m",
        "text": "A long and demanding day. Guides wake climbers shortly after midnight for the ascent, zigzagging up a long scree slope by the light of your torch in the extreme cold. After about two hours, climbers reach Hans Meyer's Cave – named after the German geologist who made the first successful ascent in 1889. The gradient gets steeper over the next three hours — the hardest stretch of the ascent — before the crater rim at Johanne's Notch. A short scramble reaches Gillman's Point (5,685 m) in time for dawn, with the dramatic spectacle of the sun rising over the ice fields. Continuing, it takes another couple of hours along the crater rim to reach Uhuru (Freedom) Peak (5,896 m). Descent of about 3 hours retraces past Kibo Hut to Horombo Hut.",
        "stay": "Horombo Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Horombo to Arusha",
        "text": "The pace quickens as you continue your triumphant way back down across alpine meadow and past Mandara Hut through the rainforest to Marangu Gate. Vehicle transfer back to Arusha for a shower and dinner at the final accommodation.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "Bottled oxygen and a pulse oximeter",
      "Summit certificate"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ngorongoro-crater-day-safari-adventure': {
    "ref": 4,
    "kind": "hours",
    "entries": [
      {
        "label": "06:00",
        "text": "— Hotel pickup in Arusha or Moshi; scenic drive toward the Ngorongoro Conservation Area."
      },
      {
        "label": "08:30",
        "text": "— Arrival at the conservation area, entry formalities, then on toward the crater rim with the guide."
      },
      {
        "label": "09:00",
        "text": "— Descent into the Ngorongoro Crater, a UNESCO World Heritage Site."
      },
      {
        "label": "09:15–12:30",
        "text": "— Extensive game drive across the crater floor searching for the Big Five, including lions, elephants, buffaloes, rhinos, and leopards, along with zebras, wildebeests, hippos, hyenas, and a variety of bird species."
      },
      {
        "label": "12:30",
        "text": "— Picnic lunch at a designated site with crater views."
      },
      {
        "label": "13:30",
        "text": "— The wildlife safari continues through different parts of the crater for more animal spotting and photography."
      },
      {
        "label": "15:00",
        "text": "— Ascend from the crater floor with panoramic rim views before the return journey."
      },
      {
        "label": "16:30",
        "text": "— Depart Ngorongoro and drive back to the accommodation."
      },
      {
        "label": "18:30",
        "text": "— Arrival at the hotel."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1290
      },
      {
        "group": "2 people",
        "usd": 650
      },
      {
        "group": "3–5 people",
        "usd": 520
      },
      {
        "group": "6–7 people from",
        "usd": 300
      }
    ]
  },
  '1-day-mkomazi-national-park-safari-from-moshi-arusha': {
    "ref": 5,
    "kind": "days",
    "entries": [
      {
        "label": "Early morning departure",
        "text": "— Pickup from your Moshi hotel and travel to Mkomazi National Park in a private 4×4, taking in views of local villages and savannah landscapes."
      },
      {
        "label": "Arrival & game drive",
        "text": "— Begin a game drive through the park's diverse habitats."
      },
      {
        "label": "Wildlife viewing",
        "text": "— Elephants, giraffes, zebras, buffaloes, antelopes and bird species, with the guide explaining the park's ecosystem."
      },
      {
        "label": "Picnic lunch",
        "text": "— Lunch in a designated park area surrounded by wilderness."
      },
      {
        "label": "Afternoon game drive",
        "text": "— A short afternoon drive for more wildlife viewing and photography."
      },
      {
        "label": "Return to Moshi",
        "text": "— Depart late afternoon, arriving early evening."
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'great-wildebeest-migration-safari-jun-sep-2026': {
    "ref": 6,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival at Kilimanjaro Airport",
        "text": "Welcome and transfer to a hotel in Arusha or nearby; rest and prepare for the safari.",
        "stay": "Grand Melia Arusha Hotel",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Tarangire National Park",
        "text": "Morning and afternoon game drives exploring Tarangire's iconic baobab trees and diverse wildlife.",
        "stay": "Elephant Springs",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Tarangire to Lake Natron",
        "text": "Drive to Lake Natron, known for flamingos and striking scenery. Evening visit to the Ngare Sero Waterfalls.",
        "stay": "Lake Natron Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Lake Natron to Serengeti (Kogatende)",
        "text": "Early morning at Lake Natron for flamingo viewing and sunrise photos, then drive to the Kogatende region of the Serengeti, famous for river crossings.",
        "stay": "River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Northern Serengeti game drive",
        "text": "Full-day game drive searching for wildebeest crossings and predator sightings along the Mara River.",
        "stay": "River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — North Mara & hot air balloon safari",
        "text": "Early morning balloon safari over the Serengeti plains, with a post-flight sparkling wine celebration, then a full day of game drives in the North Serengeti.",
        "stay": "River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Serengeti to Ngorongoro via Seronera & Olduvai Gorge",
        "text": "Morning game drive in the Seronera region, then drive toward Ngorongoro with a stop at Olduvai Gorge, the famous palaeoanthropological site.",
        "stay": "Lion's Paw",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Ngorongoro Crater & Lake Eyasi",
        "text": "Full day game drive inside the crater, home to the Big Five, then an evening drive to Lake Eyasi for sunset.",
        "stay": "Lake Eyasi Safari Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Cultural experience and traditional hunting practices with the Hadzabe community",
        "text": "Morning hunting-and-gathering experience with the Hadzabe community; sunset visit to Lake Eyasi and local communities.",
        "stay": "Lake Eyasi Safari Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Return to Arusha or Kilimanjaro Airport",
        "text": "Transfer back for departure.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "Hot air balloon flight",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 10589
      },
      {
        "group": "2 people",
        "usd": 8665
      },
      {
        "group": "3–4 people",
        "usd": 8024
      },
      {
        "group": "5–6 people",
        "usd": 7510
      }
    ]
  },
  'explore-tanzania-7-day-mid-range-safari-adventure': {
    "ref": 7,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Tarangire National Park",
        "text": "Pickup from Arusha with a picnic lunch, then an evening game drive in Tarangire. The park covers 2,600 sq km and was established in 1970. The park has numerous baobab trees that will primarily catch your attention. The Tarangire River draws massive dry-season herds — wildebeest, zebra, eland, elephant, hartebeest, buffalo, and fringe-eared Oryx — migrating from Lake Natron to its brackish waters. Elephants dig for underground streams in the dry riverbed. Tarangire National Park is said to have the highest recorded number of breeding bird species for any habitat in the world.",
        "stay": "Legendary Lodge, Lake Burunge Tented Camp or Kigongoni Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day Lake Manyara game drive, treetop walkway and culture programme",
        "text": "Drive to Lake Manyara National Park via Mto wa Mbu Village with a picnic lunch. The park stays green through the year and looks out over the Great Rift Valley. The fig forest hosts monkeys and 350 species of birds, with possible tree-climbing lion sightings. The Treetop Walkway is a 370m airwalk that gradually rises from ground level up through the forest's canopy — visitors walk over a series of suspension bridges with thick netting on the sides and reach a height of 18m off the ground, with platforms around tree trunks serving as viewing decks among butterflies, monkeys and birds. Evening cultural tourism programme in Mto wa Mbu Village: banana and rice plantations, primary schools, orphanages, local markets, carvings and families.",
        "stay": "Lake Manyara Tree Top, Lake Manyara Wildlife or Panorama Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Lake Manyara to Ngorongoro Crater",
        "text": "Descend to the crater floor for a game drive. Ngorongoro is the largest collapsed volcanic crater in the world with fourteen kilometres of isolated natural beauty, ringed by extinct volcanoes; the floor, dotted with watering holes, shelters some 30,000 animals. Expected sightings: lions, elephants, Zebras, Hippos, Flamingos, Jackals, Rhinos, Antelopes, and many birds including eagles, vultures, storks, bats, sacred ibis, kori bustards, blacksmith plovers, herons and cattle egrets. Picnic lunch at the hippo pool, then ascend to the rim for overnight.",
        "stay": "Lemala Ngorongoro Crater, Ngorongoro Wildlife Lodge or Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Olduvai Gorge and the shifting sands, on to Serengeti National Park",
        "text": "En route to the Serengeti via Olduvai Gorge, The Cradle of Mankind, where Dr Leakey discovered early human remains; visit the small museum. Then north to the shifting sand (black dune), composed of volcanic ash from Oldonyo Lengai, [it] is being blown slowly westwards across the plains, at the rate of about 17 meters per year — roughly 9 m high and 100 m long in its curve, an impressive and fascinating experience that occurs throughout the year. Continue to central Serengeti for an evening game drive.",
        "stay": "Nyarusigwa Camp, Kati Kati Tented Camp or Seronera Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Seronera to North Serengeti (Lobo)",
        "text": "Early morning game drive in the Seronera area, then full breakfast. Depart with a lunch box, driving north with game viewing en route. Non-migrating species such as elephant, buffalo, gazelle, zebra, lion, leopard, and cheetah can be seen all year round. The game viewing is excellent, and you can follow the game for long periods without seeing other vehicles – truly one of the forgotten corners of the Serengeti Plains. River trees line the waterways, home to kingfishers and fish eagles.",
        "stay": "Serengeti Under Bust Tops, Mara Kati Kati Tented Camp or Seronera Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day North Serengeti and the Mara River",
        "text": "Early breakfast, then depart with a lunch box to the far north Serengeti at the Mara River, game viewing en route. In August and September the herds spread across the northern Serengeti. This river gushes north of Serengeti from Kenya's adjacent Maasai Mara Game Reserve. Watching the frantic herds of the wildebeest migration crossing the Mara River are often chaotic. Herds commonly cross north one day and return south days later.",
        "stay": "Lake Natron Viewpoint Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Serengeti to Lake Natron; hike Ol Doinyo Lengai",
        "text": "Early breakfast, then depart with packed lunch to Lake Natron. Evening visit to the lake, one of the world's most alkaline lakes. Home to millions of tiny crustaceans, the lake is a haven for thousands of lesser flamingos and is one of the most important flamingo breeding grounds on earth. The area around the lake is dry and desolate. The strangely beautiful landscape is the attraction in this area. A strenuous walk up the stream reaches cascading waterfalls gushing from the mountains — an excellent swimming spot, with baboons and other wildlife often in the gorge. Early dinner, then a midnight transfer to ascend Ol Doinyo Lengai, 2878m (9650ft), in the heart of Maasai country and locally regarded as a sacred mountain.",
        "stay": "Lake Natron Tented Camp or Lake Natron Viewpoint Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Lake Natron to Arusha Town",
        "text": "Descend mid-morning to the foothills of Ol Doinyo Lengai where safari vehicles transfer you to the campsite for a shower and brunch, then drive back to Arusha, ending at your hotel or the airport.",
        "meals": "Breakfast, lunch, dinner"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'mkomazi-safari-2-day-escape-from-arusha-moshi': {
    "ref": 8,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha/Moshi to Mkomazi National Park",
        "text": "- *Morning departure:* An early morning drive from Arusha or Moshi with long views over the landscape during the 2–3 hour journey. - *Arrival & safari introduction:* Your guide introduces the park's unique wildlife, conservation efforts and natural environment. - *Afternoon game drive:* Elephants, giraffes, lions, leopards, buffaloes and other wildlife across open savannah and acacia woodland. - *Evening game drive:* The park's changing atmosphere at sunset, searching for nocturnal wildlife. - *Relaxation & dinner:* Dinner under the stars at the lodge or tented camp. -",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Explore Mkomazi and return to Arusha/Moshi",
        "text": "- *Early morning game drive:* Wildlife is most active, giving excellent sightings and photography. - *Rhino sanctuary visit:* Observe endangered black and white rhinos and learn about the conservation programmes protecting them. - *Wildlife & birdwatching:* Elephants, giraffes, antelopes and over 300 bird species including kingfishers, hornbills and eagles. - *Scenic views & photography:* Viewpoints over savannah, wetlands and rolling landscapes. - *Breakfast & return journey:* A packed breakfast or early lunch before the scenic drive back. - *End of tour:* Arrive in Arusha or Moshi in the late afternoon. -",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 990
      },
      {
        "group": "2 people",
        "usd": 650
      },
      {
        "group": "4–5 people",
        "usd": 536
      },
      {
        "group": "6–7 people",
        "usd": 490
      }
    ]
  },
  'wildlife-nature-lake-manyara-day-trip-adventure': {
    "ref": 9,
    "kind": "hours",
    "entries": [
      {
        "label": "06:00",
        "text": "— Early morning hotel pickup with professional guide and safari briefing."
      },
      {
        "label": "06:30",
        "text": "— Depart for Lake Manyara, with scenic views of Tanzania's countryside during the 2–3 hour drive."
      },
      {
        "label": "09:30",
        "text": "— Arrive at the park entrance, complete registration and begin exploring."
      },
      {
        "label": "10:00",
        "text": "— Morning game drive spotting flamingos, water birds, elephants, giraffes, buffaloes, hippos, and the famous tree-climbing lions."
      },
      {
        "label": "12:30",
        "text": "— Picnic lunch with wide views over Lake Manyara and the surrounding landscape."
      },
      {
        "label": "13:30",
        "text": "— Continue the safari, visiting the Maji Moto Hot Springs and the Groundwater Forest."
      },
      {
        "label": "15:30",
        "text": "— Conclude the game drive and head toward the park exit."
      },
      {
        "label": "16:00",
        "text": "— Depart the park and begin the return journey."
      },
      {
        "label": "18:30",
        "text": "— Arrive back at your destination.",
        "stay": "none (day trip)",
        "meals": "Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '6-day-serengeti-migration-ndutu-calving-safari-2': {
    "ref": 10,
    "kind": "days",
    "entries": [],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "Hot air balloon flight",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '6-days-western-usaramba-mountains-safari-mkomazi-materuni': {
    "ref": 11,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Into Lushoto",
        "text": "Pickup from an agreed location, then drive to Muller's Mountain Lodge in the Western Usambara Mountains. Lunch on arrival and an afternoon exploring the trails around Muller's lodge.",
        "stay": "Muller's Lodge / Muller's Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Irente Viewpoint tour (4–6 hrs)",
        "text": "This most famous viewpoint in the Usambara mountains is just an hour's walk from Lushoto, looking down on the village of Mazinde almost 1,000 meters below you. The return route passes the village of Irente juu, where you will visit the crossbreeding and soil conservation projects. Optional extensions to waterfalls and further viewpoints.",
        "stay": "Muller's Lodge / Muller's Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Lushoto to Mkomazi National Park",
        "text": "Road transfer with a pleasant picnic lunch stop on the banks of the Pangani River. After lunch the route crosses the South Pare Mountains to Zange Gate and the national park. The afternoon is a walking safari accompanied by an armed ranger.",
        "stay": "Elephant Motel / Mkomazi Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Mkomazi National Park to Moshi Town",
        "text": "The morning focuses on two highly endangered species, the charismatic black rhino and the sociable African wild dog, both successfully reintroduced in the 1990s. The afternoon transfers to Moshi Town on the slopes of Mount Kilimanjaro.",
        "stay": "Kaliwa Lodge / Kilimanjaro Crown Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Materuni Waterfalls",
        "text": "A 45-minute drive precedes a trek along a small canal in the rainforest, passing rural farms en route, with beautiful flowers, coffee plants, and banana trees before reaching Materuni Falls. After lunch, a walk above the waterfalls and into the Kilimanjaro rainforest, with fantastic panoramic views from an altitude of between 1900 and 2400 meters. Optional visits to ancient caves where the Chagga people hid from the Maasai and to blacksmiths using their traditional methods.",
        "stay": "Kaliwa Lodge / Kilimanjaro Crown Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Moshi Town, back home",
        "text": "After breakfast, transfer to Arusha, Kilimanjaro Airport or Dar es Salaam, arriving in the early afternoon at the pre-arranged drop-off point.",
        "meals": "Breakfast, lunch, dinner"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '6-days-tanzania-safari-manyara-serengeti-ngorongoro-crater': {
    "ref": 12,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival at Kilimanjaro Airport (JRO)",
        "text": "Meet and greet at the airport or another agreed point in Arusha on the arrival evening, then transfer to accommodation in Arusha town.",
        "stay": "Arusha Melia Hotel",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Arusha to Lake Manyara National Park",
        "text": "After breakfast, travel with a packed lunch to Lake Manyara for an afternoon and evening game drive, then back for dinner and overnight.",
        "stay": "Lake Manyara Kilimamoja Luxury Lodge / Lake Manyara Serena Hotel / Migombani Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Lake Manyara to Serengeti National Park",
        "text": "Early departure toward the Serengeti via Olduvai Gorge. Visit the gorge museum for lectures on the exhibits and archaeological discoveries, then continue into the Serengeti with game viewing en route.",
        "stay": "One Nature Hotels / Tanzania Bush Camps / Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Serengeti to Ngorongoro Conservation Area",
        "text": "Early morning game drive in the Seronera area before a late breakfast, then depart with lunch boxes to the Ngorongoro crater rim with game viewing en route.",
        "stay": "Acacia Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Ngorongoro Crater tour",
        "text": "Early breakfast before descending into the crater for a full-day game drive. The crater holds around 25,000 animals, including the Big Five. Lunch at the picnic site, then game viewing continues until evening, when you ascend to Karatu for dinner and overnight.",
        "stay": "Neptune Ngorongoro Luxury / Kudu Lodge / Fig Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Mto wa Mbu culture tourism",
        "text": "A morning walk with a local guide visiting rice fields, banana plantations, markets, a primary school and an orphanage, with a meal prepared by a local family at their home. An afternoon visit to a Maasai boma where spontaneous Maasai dance and chanting provide an authentic tribal, cultural experience. Return to the agreed drop-off point in Arusha.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '22-day-kilimanjaro-climb-safari-zanzibar-escape': {
    "ref": 13,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival at Kilimanjaro International Airport (JRO)",
        "text": "Driver pickup at KIA and transfer to a Moshi hotel for dinner and overnight. Evening mountain guide briefing and gear checklist.",
        "stay": "Kaliwa Lodge (mid-range)",
        "meals": "Dinner"
      },
      {
        "label": "Day 1 (duplicate block on the live page) — Arusha to Lake Manyara National Park",
        "text": "Depart Arusha after breakfast with a packed lunch; afternoon and evening game drive at Lake Manyara, then back for dinner.",
        "stay": "Lake Manyara Tree Top Lodge (luxury)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 2 — Kilimanjaro National Park: Londorossi to Shira",
        "text": "Post-breakfast drive to Londorossi Park Gate (3–4 hrs), forest track by 4WD to Lemosho Glades, then forest trail hiking to Shira 1 campsite. *1,830 m → 2,650 m · 6 km · 2–3 hrs · moorland. Accommodation: Shira One Campsite. Meals: B/L/D.*"
      },
      {
        "label": "Day 3 — Shira 1 Camp to Shira 2 Camp",
        "text": "A gentle plateau hike to Shira 2 camp on moorland meadows by a stream, with optional plateau hikes for acclimatisation. *3,500 m → 3,850 m · 8 km · 4–5 hrs · moorland. Accommodation: Shira 2 Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 4 — Shira 2 Camp to Barranco Camp",
        "text": "Eastward ridge ascent past the Kibo peak junction, then southeast toward the Lava Tower (Shark's Tooth, 4,650 m), continuing past the Arrow Glacier junction and down to Barranco Camp. A critical acclimatisation day. *3,850 m → 4,000 m · 8 km · 5–6 hrs · semi-desert. Accommodation: Barranco Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 5 — Barranco Camp to Karanga Camp",
        "text": "Steep ridge ascent along the Barranco Wall to Karanga Valley and the Mweka Trail junction. *4,000 m → 4,050 m · 5 km · 3–4 hrs · alpine desert. Accommodation: Karanga Valley Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 6 — Karanga Camp to Barafu Camp",
        "text": "Continue ascending to Barafu Camp, completing the South Circuit with summit views from multiple angles. Rest, dine and prepare for the summit attempt. *4,050 m → 4,700 m · 4 km · 3–4 hrs · alpine desert. Accommodation: Barafu Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 7 — Barafu Camp to the summit, down to Mweka Camp",
        "text": "Very early departure (midnight–2 a.m.) between the Rebmann and Ratzel glaciers, a north-westerly ascent through heavy scree to Stella Point on the crater rim. Watch the sunrise, then continue about an hour, possibly through snow, to Uhuru Peak. Descent continues to Mweka Camp with a lunch stop at Barafu. *4,700 m → 5,895 m → 3,090 m · 5 km up / 13 km down · 5–7 hrs up, 5–6 hrs down. Accommodation: Mweka Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 8 — Mweka Camp to Mweka Gate, drive to Arusha",
        "text": "Descent to Mweka Park Gate to collect summit certificates. Terrain may be wet and muddy; gaiters and trekking poles recommended. An additional hour's walk to Mweka Village, then vehicle transfer to an Arusha hotel. Remember to tip guides and porters. *3,090 m → 1,680 m · 10 km · 3–4 hrs · forest. Accommodation: Maasai Land Safari Lodge (mid-range). Meals: B/L/D.*"
      },
      {
        "label": "Day 9 — Arusha to Tarangire National Park",
        "text": "Pickup from Arusha, travelling with a picnic lunch for an evening game drive. Tarangire (2,600 sq km, established 1970) features numerous baobabs and the Tarangire River, which concentrates dry-season wildlife: wildebeest, zebra, eland, elephant, hartebeest, buffalo and fringe-eared oryx. Elephants dig for underground streams. The park holds the world record for breeding bird species diversity. Evening drive to Karatu.",
        "stay": "Ngorongoro Farm House (mid-range)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Full-day Ngorongoro Crater tour",
        "text": "Early breakfast, descent into the crater for a full-day game drive with a packed lunch. The caldera holds roughly 25,000 animals including the Big Five. Picnic lunch at the designated site, game drive into the evening, then ascend and drive to Karatu.",
        "stay": "Ngorongoro Farm House",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Mto wa Mbu culture tourism to Lake Natron",
        "text": "Breakfast at the lodge, then a culture tourism programme in Mto wa Mbu village with a local site guide covering banana and rice plantations, a primary school, the local market, an orphanage and carvings. Depart with lunch boxes toward Lake Natron. An evening visit to the world's most alkaline lake, home to millions of tiny crustaceans and thousands of lesser flamingos — one of earth's most important flamingo breeding grounds. The landscape is dry and desolate.",
        "stay": "Lake Natron Tented Camp (mid-range)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Lake Natron and Ol Doinyo Lengai climb",
        "text": "A strenuous stream walk reaching cascading waterfalls and the river source in the mountains, with excellent swimming in the river and under the falls. Possible baboon and wildlife encounters in the gorge. Early dinner and rest, then at 1:00 a.m. transport to the base of Ol Doinyo Lengai for the climb, reaching the summit around sunrise before descending.",
        "stay": "Lake Natron Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Lake Natron",
        "text": "The driver waits at the mountain base around 10 a.m. Transfer to camp for a shower and relaxation. Evening visit to the Ngarasero waterfall with swimming in the natural pool, then back to the lodge.",
        "stay": "Lake Natron Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Lake Natron to North Serengeti National Park",
        "text": "Early pre-sunrise drive to the lake for sunrise photography, observing flamingos, pelicans and other water birds in the morning light. Back for breakfast, then depart with lunch boxes toward the northern Serengeti. Non-migrating elephant, buffalo, gazelle, zebra, lion, leopard and cheetah are visible year-round, and game viewing is excellent with long stretches without other vehicles — one of the forgotten corners of the Serengeti Plains. River trees and birdlife (kingfishers, fish eagles) line the waterways.",
        "stay": "Tanzania Bush Camp (mid-range)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 15 — Full-day game drive in North Serengeti",
        "text": "Early breakfast, then depart with a lunch box for the far north and the Mara River. June–September sees the herds spread across the northern Serengeti, where the Mara River is the migration's most serious obstacle; it flows north from Kenya's Maasai Mara. Crossings are often chaotic. Herds commonly cross north one day and back south days later.",
        "stay": "Tanzania Bush Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 16 — Northern Serengeti to Seronera",
        "text": "After breakfast, drive toward the centre of the park at Seronera, one of the richest wildlife habitats in the park, where the Seronera River attracts species representative of most Serengeti wildlife. Arrive for lunch, with afternoon and evening game drives. *Optional: hot air balloon flight, $540 per person. Accommodation: Tanzania Bush Camp. Meals: B/L/D.*"
      },
      {
        "label": "Day 17 — Serengeti to Zanzibar by flight",
        "text": "Early breakfast and drive to Seronera airstrip for the 11:10 flight to Zanzibar, arriving 14:35. Hotel transfer to Stone Town for a shower and rest, then an evening stroll through Stone Town at Forodhani Gardens sampling local food and Zanzibar spices.",
        "stay": "Dhow Palace Hotel (mid-range)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 18 — Stone Town and Prison Island, on to Nungwi",
        "text": "Early breakfast and a guided historic Stone Town tour, hot lunch at a Stone Town restaurant, then a private boat to Prison Island for a tour and swimming. Evening return to Stone Town and drive to northern Zanzibar's beaches.",
        "stay": "Tanzanite Resort Zanzibar (mid-range)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 19 — Relaxing on the beach",
        "text": "",
        "stay": "Tanzanite Resort Zanzibar",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 20 — Relaxing on the beach",
        "text": "",
        "stay": "Tanzanite Resort Zanzibar",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 21 — Zanzibar spice tour and The Rock Restaurant",
        "text": "A morning spice tour (included) visiting plantations and tasting spices, then an evening transfer to The Rock Restaurant for sunset and dinner.",
        "stay": "Tanzanite Resort Zanzibar",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 22 — Zanzibar, back home",
        "text": "Transfer to Stone Town airport based on flight time for check-in and the flight home."
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '2-day-safari-arusha-to-lake-natron-adventure': {
    "ref": 14,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Lake Natron & Ngarasero Waterfall",
        "text": "Begin your adventure by departing from Arusha early in the morning and taking a scenic drive to Lake Natron, surrounded by beautiful landscapes. Arrive at Ngarasero Waterfall, where you'll enjoy a guided hike to the falls, allowing time to relax and explore the vibrant flora and fauna in the area. After your hike, continue your journey to Lake Natron, check into your accommodation, and enjoy lunch overlooking the lake. In the evening, take a leisurely walk along the shores of Lake Natron, followed by a delicious dinner at your lodge.",
        "stay": "budget (price on request), mid-range (Lake Natron Tented Camp) or luxury",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Lake Natron sunrise & Maasai visit",
        "text": "Wake up early to experience a sunrise over Lake Natron. Afterwards, take a guided tour to observe the flamingos and other wildlife at the lake. Following breakfast, visit a local Maasai family to learn about their culture and traditions. Engage in activities such as traditional dance or crafts, sharing stories with the family to gain deeper insights into their way of life. In the afternoon, depart from Lake Natron and begin your drive back to Arusha, with the opportunity to make scenic stops along the way for photos or exploration. Finally, arrive in Arusha to close the trip.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '8-day-northern-tanzania-budget-camping-safari': {
    "ref": 15,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Tarangire National Park",
        "text": "Depart Arusha and travel toward Tarangire, a landscape of baobab-dotted plains and seasonal swamps, passing rural farmland and villages. Game viewing focuses on large elephant herds that the park is famous for, along with buffalo, impala, giraffe, and a variety of birds including raptors and colorful bee-eaters. The guide interprets tracks and behaviour, improving the chances of spotting lions or leopards among the acacia and baobab. A relaxed evening game drive follows as golden light washes the landscape, then a cooked dinner around the communal area and sleep beneath the stars listening to distant calls of nocturnal wildlife and the gentle rustle of the African bush.",
        "stay": "Tarangire Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Tarangire wilderness walking safari and game drive",
        "text": "Wake to the dawn chorus of birds and the soft glow of sunrise over the plains. A guided wilderness walk (where permitted) covers insects, hoofprints, spoor, edible plants, medicinal herbs used by locals and signs of predator activity — intimate encounters with nature and a deeper appreciation for the park beyond viewing from a vehicle. Then by open safari vehicle through riverine woodland and marsh edges where elephants bathe and predators hunt, with interpretive commentary on animal habits, ecology, and conservation challenges in Tarangire. Picnic lunch under a tree, then back to camp for a warm meal and a campfire if permitted.",
        "stay": "Tarangire Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Tarangire to Mto wa Mbu Village",
        "text": "An early morning game drive precedes breakfast, then the drive to the lively, multiethnic village of Mto wa Mbu, through changing landscapes from dry plains to irrigated farms around Lake Manyara. The village is a bustling local hub known for its colorful markets, fruit plantations, and cultural diversity. The village tour covers small-scale agriculture, banana and rice paddies, and local food preparation; visits to family-run farms show how irrigation and traditional knowledge sustain crops in this region. Taste fresh tropical fruits and local dishes. Later, a cultural visit with Maasai hosts showcasing traditions, attire, and customary practices, covering pastoralist life, livestock care, beadwork and social systems, with dance, song and handicraft demonstrations where appropriate — conducted with mutual respect and often contribute directly to local incomes.",
        "stay": "Fig Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Mto wa Mbu to Serengeti National Park",
        "text": "A full day exploring core Serengeti areas, following game movements and seasonal concentrations, moving between habitats—short grass plains, kopjes, and riverine thickets—to maximize chances of seeing predators working the landscape and migratory herds grazing. Multiple game drive stops, photography and a bush lunch. The guide explains predator-prey dynamics, migration patterns, and conservation issues that shape Serengeti ecology. Depending on season you may witness river crossings, large herds congregating, or territorial bulls. Camp emphasises simple comforts—hot meals, warm showers where available, and secure tented sleeping arrangements.",
        "stay": "Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full day game drive in the Serengeti",
        "text": "A full day dedicated to the core areas, following game movements and seasonal concentrations across short grass plains, kopjes and riverine thickets, with picnic or bush lunch in a scenic spot. Extended driving allows patient observation of stalking, hunting, feeding, and social interactions within herds, and birdwatchers find abundant species from raptors to ground-dwelling birds.",
        "stay": "Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Another day in the Serengeti",
        "text": "Continue into different sectors, areas favored for resident predators or following local herds for greater wildlife density. The day allows deeper, more flexible exploration — targeting recent predator sightings, scenic kopje vantage points or quieter backcountry sections away from crowds. Learn about the park's varied microhabitats, geology, and plant communities that sustain trophic networks, with mid-day breaks to rest and absorb the Serengeti's immensity. An evening drive back to camp catches the last warm light and the silhouette of wildlife against the horizon.",
        "stay": "Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Serengeti to Ngorongoro Conservation Area",
        "text": "Leave after breakfast toward the forested rim and highlands of the Ngorongoro Conservation Area, noting changes in vegetation, altitude and climate. Stop at the Olduvai Gorge Museum, the famous paleoanthropological site where early human fossils and stone tools were discovered, with exhibits explaining hominid evolution, archaeological finds, and the scientific history of the area. Continue into the Ngorongoro Highlands to a campsite near the crater rim. The afternoon may include a Maasai boma visit, or relaxing with sweeping views over the crater floor. An evening briefing covers the next day's descent — the Ngorongoro ecosystem is unique—with permanent water sources, dense wildlife populations, and strict entry regulations.",
        "stay": "Simba Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Crater tour, back to Arusha",
        "text": "Descend into the crater for game viewing in one of Africa's most concentrated wildlife arenas, searching for lions adapted to crater life, large herds of wildebeest and zebra, elephants, black rhino (rare sightings but possible), hippos in the lakes, and abundant birdlife. The enclosed setting means a high likelihood of close encounters and prolonged observation of animal behavior in a scenic amphitheater surrounded by steep crater walls. Picnic lunch in a designated area, then more crater zones, hippo pools and marshy wetlands. In the afternoon ascend to the rim and drive to Arusha, arriving in the evening for drop-off at your accommodation or airport transfer point.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 5450
      },
      {
        "group": "2 people",
        "usd": 3720
      },
      {
        "group": "3–5 people from",
        "usd": 2730
      },
      {
        "group": "6–7 people",
        "usd": 2500
      }
    ]
  },
  'materuni-village-tour': {
    "ref": 16,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Moshi or Arusha to Materuni Village",
        "text": "Pickup in Arusha or Moshi (about 30 minutes' drive to the village). After checking in, a guided walk through banana plantations observing the different banana varieties, then to the Nnambe waterfall for swimming in a natural pool. After lunch and rest, a coffee plantation tour covering Chagga cultivation and harvesting methods. In the evening, learn to prepare the local banana beer *mbege* and attend traditional Chagga dance performances — welcoming songs, ceremonial pieces and harvest celebrations.",
        "stay": "budget (local family house), mid-range (Zebra Hotel), luxury (Kilimanjaro Wonders Hotel)",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Materuni to Moshi or Arusha",
        "text": "After breakfast, trek uphill through traditional Chagga *shamba* farms toward rainforest showcasing indigenous flora and fauna. At about 1,700 m, fresh mountain air and views over Moshi town and the Kilimanjaro foothills. Hot lunch at the lodging before transport back to Moshi, Kilimanjaro Airport or Arusha.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'mount-meru-climbing-adventures': {
    "ref": 17,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Momella Gate",
        "text": "*2,500 m · 10 km · 4–6 hrs.* Morning pickup from Arusha after breakfast, then transfer to the Mt Meru park gate where guides and porters wait. Hike 4–5 hours via the Northern Route or 6 hours via the Southern Route, passing a fantastic wild fig tree en route to Miriakamba Hut at 8,500 ft. Optional evening walk to see wildlife at the crater watering holes.",
        "stay": "Miriakamba Hut",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Miriakamba to Saddle Hut",
        "text": "*Ascent 1,050 m to 3,566 m · 4 km · 2–3 hrs.* After breakfast, hike to 11,500 ft. Weather permitting, go further for views of the Roof of Africa, Mount Kilimanjaro, while acclimatising.",
        "stay": "Saddle Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Saddle Hut to Meru summit, then Lake Manyara",
        "text": "*Descent to 1,516 m · 14 km · 6–8 hrs.* Pre-dawn departure with tea, then the summit attempt over rocky terrain. Return to Saddle Hut for breakfast, rest, then descend through Miriakamba Hut to Momella Gate, passing the Momella Lakes before continuing to Lake Manyara for game viewing.",
        "stay": "Lake Manyara Kilimamoja Lodge / Manyara Serena Lodge / Jambo Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Lake Manyara National Park",
        "text": "Packed lunch and a full-day game drive. More than 380 species of birds have been recorded in Manyara, including the hadada ibis, saddle-bill stork, plover, and African pied wagtail. Vervet monkeys in the groundwater forest, Great Rift Valley vistas, and tree-climbing lions in the fig forest.",
        "stay": "Acacia Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Lake Manyara to Serengeti National Park",
        "text": "Breakfast at the lodge, then depart for the Serengeti, visiting the Olduvai Gorge Museum en route for an archaeological lecture and overview of the findings. Continue with game viewing toward the park. Serengeti is undoubtedly the best-known wildlife sanctuary globally, unequalled for its natural beauty.",
        "stay": "Seronera Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Serengeti to Ngorongoro Conservation Area",
        "text": "Early morning game drive until about 10:30 a.m., then back for brunch. After brunch, depart toward Ngorongoro with game viewing en route, arriving at the crater by evening.",
        "stay": "Ngorongoro Crater Lodge / Ngorongoro Serena Lodge / Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Ngorongoro Crater tour to Arusha town",
        "text": "6:00 a.m. departure after breakfast for a half-day crater floor game drive. Lunch at the Ngoitoktok swamp and Hippo Pool picnic site. Game viewing continues after lunch before ascending the crater for transfer to the agreed Arusha town or Kilimanjaro Airport drop-off.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "Mountain crew, including porters",
      "Bottled oxygen and a pulse oximeter",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'climbing-mount-meru-in-4-days-ultimate-adventure-guide': {
    "ref": 18,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha town to Momella Gate to Miriakamba Hut (1,500 m → 2,514 m)",
        "text": "Your adventure begins at Momella Gate, where you'll register and meet your guides and porters. The hike starts through grasslands and montane forest, where wildlife such as giraffes, buffalo, and colobus monkeys are frequently spotted. The trail passes scenic waterfalls and forest clearings. After 4-6 hours of trekking, you arrive at Miriakamba Hut, situated at 2,514 meters, with facilities for resting and acclimatisation.",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Miriakamba Hut to Saddle Hut (2,514 m → 3,570 m)",
        "text": "Today, the trail ascends through dense forest, with a shift to bamboo and moss-covered trees. You may spot birdlife like turacos and hornbills. A highlight is the Mgongo wa Tembo viewpoint, offering sweeping views of the crater. After 3-5 hours of hiking, you reach Saddle Hut at 3,570 meters, nestled between Mount Meru's summit and Little Meru. A short optional trek to Little Meru (3,820m) for acclimatisation and long views is recommended.",
        "stay": "Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Saddle Hut to Socialist Peak (4,566 m) and back to Miriakamba Hut",
        "text": "Summit day begins early, usually around 2:00 AM, as climbers leave Saddle Hut under the stars. The trail ascends steeply to Rhino Point (3,800m), then continues along a narrow volcanic crater ridge with jaw-dropping drop-offs. From here, the views of the Ash Cone inside the crater and the vast plains below begin to unfold. Climbers reach Cobra Point (4,350m) just before dawn. As the sky begins to lighten, the final push takes you to Socialist Peak, the summit of Mount Meru, at 4,566 meters. At sunrise, you'll witness a surreal spectacle: Mount Kilimanjaro glowing on the horizon, the crater cliffs bathed in golden light, and the distant Great Rift Valley sprawling westward.",
        "stay": "Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Miriakamba Hut to Momella Gate",
        "text": "The final day is a relaxed descent from Miriakamba Hut back to Momella Gate. The trail winds through open forest, grassy meadows, and wooded glades, offering a last chance to spot wildlife and birds. Depending on the route taken, you may pass by waterfalls or take a shorter scenic path back to the park entrance. Upon reaching the gate, successful climbers receive a Mount Meru Summit Certificate.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [
      "Personal climbing gear"
    ],
    "priceTiers": null
  },
  '3-day-mount-meru-climbing-adventure': {
    "ref": 19,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha town to Momella Gate to Miriakamba Hut (1,500 m → 2,514 m)",
        "text": "Registration and guide meeting at Momella Gate. The hike starts through grasslands and montane forest, where wildlife such as giraffes, buffalo, and colobus monkeys are frequently spotted. The trail passes scenic waterfalls and forest clearings; after 4–6 hours, arrival at Miriakamba Hut for rest and acclimatisation.",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Miriakamba Hut to Saddle Hut (2,514 m → 3,570 m)",
        "text": "The trail ascends through dense forest, with a shift to bamboo and moss-covered trees, with possible turaco and hornbill sightings. The Mgongo wa Tembo viewpoint gives crater vistas. After 3–5 hours, arrival at Saddle Hut, with an optional short trek to Little Meru (3,820 m) recommended for acclimatisation.",
        "stay": "Tanapa Bandas (Saddle Huts)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Saddle Hut to Socialist Peak (4,566 m) and descent",
        "text": "An early climb from about 1:00 a.m. with a steep ascent. The trail includes narrow ridges and crater views, passing Rhino Point and Cobra Point. The summit gives sunrise views of Kilimanjaro, the crater, and the Rift Valley. Descent to Saddle Hut, then Momella Gate, with return transfer to Arusha.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [
      "Personal climbing gear"
    ],
    "priceTiers": null
  },
  'tanzania-wildlife-safari': {
    "ref": 20,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Mwanza Town and Saa Nane National Park",
        "text": "Hotel pickup, then a 10-minute boat ride across Lake Victoria to Saa Nane Island National Park for game viewing, birdwatching, rock hiking and sport fishing (tilapia and Nile perch). This park had a record of being the first-ever National Park to be located within the City and the smallest National Park in Tanzania and East Africa. Resident mammals include impala, rock hyrax, vervet monkeys, wild cats and De Brazza's monkeys; reptiles include crocodiles, monitor lizards, agama lizards, pancake and leopard tortoises and pythons. Bush lunch with Lake Victoria views, then back to the Mwanza hotel.",
        "stay": "Gold Crest Hotel / Tilapia Hotel / a cosy room in a nice house",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Mwanza Town, Bujora Museum, Lamadi Village",
        "text": "After breakfast, travel to the Bujora Sukuma tribal museum for anthropologist-led presentations on Sukuma history and culture, including traditional drama and snake dancing. Continue to Speke Bay for check-in and evening birdwatching along the lodge and lakeshore.",
        "stay": "Speke Bay Lodge / Speke Bay Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Lamadi Village to Serengeti National Park",
        "text": "An early professional-led canoe trip from the lodge beach to Mwaburungu Village, timed for when the lake is calm and fishermen return with the overnight catch. The guide demonstrates fishing methods while guests take in lake views, small islands and villages, with chances to see water birds. Return by 10 a.m. for brunch, then depart for the Serengeti with an evening game drive.",
        "stay": "Four Seasons Safari Lodge / Kati Kati Tented Camp / Serengeti Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive at North Serengeti, Mara River",
        "text": "Early breakfast and departure with packed lunch for game drives at the Mara River. In August–September the herds spread across the northern Serengeti, where the Mara River provides the migration with its most serious obstacle. The river flows from Kenya's Maasai Mara through the northern Serengeti; crossing scenes often display great panic and confusion, with herds potentially crossing north one day then back south days later.",
        "stay": "Serengeti Bushtops Luxury / Kati Kati Tented Camp / Lobo Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full day game drive in the Northern Serengeti",
        "text": "A full day in the Wogakuria area, which has exceptionally high resident wildlife numbers including lion prides up to 30 strong. July–October turns the area into a wildlife paradise, with herds congregating near the rivers and deliberating over crossings for days. The region features kopjes, woodland, riverine vegetation, and open plains, similar to Kenya's Masai Mara Game Reserve.",
        "stay": "Serengeti Bushtops Luxury / Kati Kati Tented Camp / Lobo Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — North Serengeti to Central Serengeti",
        "text": "After breakfast, travel toward the central reaches with game drives from the Western Corridor to the Seronera area, arriving for lunch, with an afternoon game drive.",
        "stay": "Lake Natron Viewpoint Campsite (as listed on the page)",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Full day game drive in Serengeti National Park",
        "text": "An early departure maximises park time at guide-selected prime spots — hippos in cool water alongside crocodiles, large lion prides, and positions within wildebeest or zebra herds. Travel spans wide-open plains to kopjes, volcanic rocky outcrops [that] provide protection and shelter for a wide variety of animals, with top kopjes giving views over vast grasslands. Expect elephants, giraffes, zebras, wildebeest, lions and occasionally leopards and cheetahs, as well as huge amounts of the interesting birdlife, from the elegant secretary birds to the flightless ostrich.",
        "stay": "Ole Serai Luxury Camp / Serengeti Serena Lodge / Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Serengeti to Ngorongoro Crater",
        "text": "After breakfast, depart toward the Ngorongoro Conservation Area with a stop at Olduvai Gorge, whose history dates back to the dawn of time and where Drs Louis and Mary Leakey discovered the skulls of 'Nutcracker Man' and 'Handy Man' — both very significant links in the chain of human evolution. Midday lodge arrival and an afternoon at leisure.",
        "stay": "Ngorongoro Crater / Ngorongoro Wildlife / Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Ngorongoro Crater tour to Lake Manyara Park",
        "text": "After breakfast, descend to the crater floor for game drives. Ngorongoro Crater is the largest collapsed volcanic crater in the world and fourteen kilometers of isolated natural beauty. Ringed by extinct volcanoes, its watering-hole-dotted floor shelters roughly 30,000 animals. Expect lions, elephants, zebras, hippos, flamingos, jackals, rhinos, antelopes and many birds — eagles, vultures, storks, bats, giant vultures, sacred ibis, kori bustards, blacksmith plovers, long-necked herons and cattle egrets. Picnic lunch at the hippo pool, then transfer to Lake Manyara National Park.",
        "stay": "Manyara Kilima Moja Luxury / African Sunrise Lodge / Panorama Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Tarangire National Park to Kilimanjaro Airport",
        "text": "After breakfast, drive to Tarangire for day game drives and a picnic lunch. Established in 1970 and covering 2,600 square kilometers, the park is famous for its striking landscape dominated by numerous iconic baobab trees. It is named after the Tarangire River, a permanent water source that acts as a vital lifeline during the dry season, which draws thousands of migratory animals including elephants, wildebeest, zebras and rare fringe-eared oryx from Lake Natron. The park also has the highest density of breeding bird species of any habitat in the world. A late afternoon drive ends the tour at Kilimanjaro International Airport.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "Mountain crew, including porters",
      "Summit certificate",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ngorongoro-crater-safari-lake-manyara': {
    "ref": 21,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Ngorongoro Crater",
        "text": "Early morning pickup from Arusha with scenic views of Mount Meru, villages and the Rift Valley escarpment. On reaching the crater reservation, visitors take in a wide view over the caldera. The crater hosts black rhinos, cheetahs, lions, leopards, elephants, zebra, and birds like ostrich, vultures, and flamingos, and visitors might see hyenas or jackals hunting flamingos on the crater soda lake. Picnic lunch at Ngoitokitok Swamp (a hippo pool), then an afternoon game drive before ascending the crater and driving to the accommodation.",
        "stay": "Neptune Ngorongoro Luxury / Ngorongoro Farm House / Jambo Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Lake Manyara to Arusha",
        "text": "After breakfast, on to Lake Manyara National Park, famous for prolific birdlife and other inhabitants such as hippos, monkeys, tree-climbing lions, and much more. Afternoon return to the agreed Arusha drop-off point.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '9-days-ngorongoro-highlands-trek': {
    "ref": 22,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Tarangire",
        "text": "Pickup from an agreed Arusha location, transfer to Tarangire with a picnic lunch and a game drive. The park covers 2,600 sq km and was established in 1970. The park has numerous baobab trees that will primarily catch your attention. Named after the Tarangire River, it draws thousands of migrating animals in the dry season — wildebeest, zebra, eland, elephant, hartebeest, buffalo and fringe-eared oryx. Tarangire National Park is said to have the highest recorded number of breeding bird species for any habitat in the world.",
        "stay": "Tarangire Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Tarangire to Manyara National Park",
        "text": "Early morning game drive, then breakfast at the lodge and an afternoon drive to Lake Manyara for game viewing. The park is one of Tanzania's most dramatically located wildlife areas, consisting of a massive but shallow soda lake (covering two-thirds of the park) at the foot of the Great Rift Valley's western escarpment. The varied habitat attracts one of Africa's largest elephant concentrations, unique tree-climbing lions, and large flamingo flocks drawn by the algae.",
        "stay": "Jambo Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Manyara to Ngorongoro Conservation Area",
        "text": "After breakfast, descend to the crater floor for a game drive. Ngorongoro Crater is the giant collapsed volcanic crater in the world and has fourteen kilometres of isolated natural beauty. A ring of extinct volcanoes surrounds it; the floor with its watering holes shelters roughly 30,000 animals including lions, elephants, zebras, hippos, flamingos, jackals, rhinos and antelopes. The birds seen here include eagles, vultures, flamingos in the Crater Lake, storks, bats, giant vultures, sacred ibis, kori bustard, blacksmith plover, long-necked heron, and the cattle eagle. Picnic lunch at the hippo pool, then ascend the rim for dinner and overnight.",
        "stay": "Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Ngorongoro Crater to Nainokanoka",
        "text": "After breakfast, drive to Nainokanoka and hike to Olmoti Crater, then an early night before the next day's long trek.",
        "stay": "Nainokanoka Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Nainokanoka to Bulati",
        "text": "Walk from Olmoti to Bulati, passing through the Embulbul Depression to observe savanna animals and birds.",
        "stay": "Bulati Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Bulati to Empakai",
        "text": "After the savanna of the Embulbul Depression, we walk through bushy plains with scattered acacias and up onto Empakai's rim. Looking down into the crater is a glorious rainforest and a flamingo-lined lake.",
        "stay": "Empakai Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Empakai to Acacia Forest",
        "text": "Walk from Empakai to the acacia forest, passing through the Maasai village of Nairobi.",
        "stay": "Acacia Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Acacia Forest to Lake Natron and Ol Doinyo Lengai",
        "text": "Walk from the acacia forest to the foot of Ol Doinyo Lengai, then drive to the Lake Natron campsite. Options include walking to the Ngarasero waterfalls or Lake Natron. Then, you will climb the Oldonyo Lengai at midnight to see the hot orange lava before daylight!",
        "stay": "Lake Natron Viewpoint Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Lake Natron to Arusha",
        "text": "After descending the mountain, pickup at the base and return to camp to shower and have lunch before departing for Arusha.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '7-days-ngorongoro-crater-highland-trekking': {
    "ref": 23,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Ngorongoro Crater (190 km, 3 hrs)",
        "text": "Pickup from Arusha, then an afternoon descent into the crater — 19.2 km across, 610 m deep, covering 304 sq km. Game drives reveal the Big Five alongside zebra, hippo, wildebeest, hyena and diverse birdlife including flamingos, geese, storks and vultures. Lunch at the Ngoitoktok spring picnic site inside this extinct volcano, often called Africa's Eden and the 8th Natural Wonder of the World. After more crater game viewing, ascend the rim and return to camp.",
        "stay": "Simba Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Ngorongoro to Nainokanoka Maasai village and Bulati (4–5 hrs)",
        "text": "After 07:00 breakfast, head toward Nainokanoka Maasai village where a ranger or Maasai warrior guides the trekking days ahead; donkeys carry the luggage. The trek crosses highland vales past traditional Maasai bomas bustling with people and cattle. Wildlife soon appears — Thomson's and Grant's gazelles, zebra and wildebeest — with jackals hunting nearby and eagles overhead. The 16 km day ends at the Bulati Village campsite.",
        "stay": "Bulati Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Bulati to Empakai (5–6 hrs)",
        "text": "After breakfast, climb a hill with panoramic views over the grass plains, then continue through bushy landscape toward the slopes of the extinct volcano Empakai, with views of Ol Doinyo Lengai and into the crater before reaching camp. A well-maintained track descends toward the crater, where Empakai Lake covers a third of the basin — an alkaline soda lake supplying essential nutrients for flamingos. Dinner back at camp, with nocturnal flamingo sounds.",
        "stay": "Empakai Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Empakai Crater to Nayobi Village to Acacia Forest (4 hrs)",
        "text": "An early wake for the sunrise panorama above the crater lake. After breakfast, the donkeys are loaded for a 7 km rim trek to Nayobi Village (the name means source of water), where water bottles are refilled and lunch eaten. After lunch, a rolling grassy track with distant views of Ol Doinyo Lengai leads to the acacia forest campsite. Watch for porcupine quills on the forest floor.",
        "stay": "Acacia Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Acacia Forest Camp to Lake Natron (3–4 hrs)",
        "text": "Breakfast around 07:00 before the trek's highlights: expansive views of Ol Doinyo Lengai, Lake Natron and the Rift Valley. Much of the rugged countryside displays ash from the 2007 eruption, creating a surreal landscape. The trek descends into the dry, hot Rift Valley, sometimes requiring scrambling down white ash gullies carved by solidified lava before ascending the opposite sides. A vehicle picks up for the Lake Natron camp and a refreshing river dip.",
        "stay": "Lake Natron Viewpoint Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day at Lake Natron or climb Ol Doinyo Lengai",
        "text": "After 06:00 breakfast, choose between two Great Rift Valley experiences. The Lake Natron option explores the vast alkaline lake — a critical breeding sanctuary for millions of lesser flamingos — including walks through desolate landscapes to hidden mountain waterfalls where cascading rivers allow swimming, with baboons in the gorge. The alternative is ascending the active volcano Ol Doinyo Lengai, the sacred Mountain of God — a demanding climb over volcanic ash to a 2,962 m summit with views of Mount Kilimanjaro, the Ngorongoro Highlands and molten crater lava. Both end at camp, with an optional afternoon visit to the nearby hominid footprints site.",
        "stay": "Lake Natron Viewpoint Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Lake Natron to Arusha (6 hrs)",
        "text": "An early visit to a neighbouring Maasai village to share in daily family life, observing cattle handling and milking. After breakfast at camp, the drive back to Arusha passes numerous Maasai villages and wildlife including gazelles, giraffes, zebras, baboons, beehives and birds such as vultures, ostriches, glossy starlings, kori bustards and kites. Arrival in Arusha in the late afternoon.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'serengeti-balloon-safari': {
    "ref": 24,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "Meet and greet at Kilimanjaro Airport or an agreed location, then transfer to an Arusha hotel for dinner and overnight.",
        "stay": "Arusha Coffee Lodge (luxury)",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Lake Manyara National Park",
        "text": "After breakfast, drive to Lake Manyara for an afternoon game drive. The park spans 390 sq km and hosts over 400 species including flamingos, pelicans, storks, ibis and eagles, along with buffalo and elephant herds, and is known for tree-climbing lions.",
        "stay": "Neptune Ngorongoro Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Serengeti National Park",
        "text": "Drive to the Serengeti via Olduvai Gorge, the Leakey family archaeological site, with a packed lunch. From February to July, over a million wildebeest migrate across the park. Common wildlife includes lions, leopards, zebras, gazelles, impala and buffalo, across grasslands, granite kopjes and acacia woodland.",
        "stay": "Four Seasons Safari Lodge Serengeti",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Balloon safari in the Serengeti",
        "text": "Early 5:00 a.m. pickup for the balloon departure — meet the pilot, receive the briefing and watch the balloon inflate. Launch at dawn, ascending with the sunrise. The pilot controls altitude from treetop height to over 1,000 feet for panoramic views, and the flight is quiet but for the burner. A bush breakfast is served under acacia trees. Return to the lodge for afternoon relaxation and a sunset game drive.",
        "stay": "Four Seasons Safari Lodge Serengeti",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Ngorongoro Conservation Area",
        "text": "Depart 8:00 a.m. after breakfast for the crater rim. The caldera is 20 km wide at 2,286 m elevation — the largest unbroken caldera in the world. Steep walls rise 610 m from the floor, which covers 260 sq km and hosts over 30,000 animals (nearly half zebra and wildebeest). A UNESCO World Heritage site known for black rhinos.",
        "stay": "Ngorongoro Crater Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Ngorongoro Crater",
        "text": "Early 6:00 a.m. breakfast with a packed lunch for a full-day crater tour, descending 2,000 feet by 4WD to explore the crater and its wildlife, then ascending the rim and driving to Karatu Village for overnight.",
        "stay": "Neptune Ngorongoro Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Tarangire National Park",
        "text": "Breakfast at the lodge, then drive to Tarangire for an afternoon game drive. Herds of up to 300 elephants dig in dry riverbeds for water, and migratory wildebeest, zebra, buffalo, impala, gazelle, hartebeest and eland crowd the shrinking lagoons. The park has the greatest concentration of wildlife outside the Serengeti ecosystem, with fringe-eared oryx and long-necked gerenuk.",
        "stay": "Maramboi Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Tarangire to Arusha",
        "text": "After breakfast, an optional walking safari at the park boundary, then the drive back to Arusha with the pre-arranged drop-off.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '4-days-iconic-tanzania-wildlife-safari': {
    "ref": 25,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival and Lake Manyara National Park",
        "text": "Arrive at Kilimanjaro International Airport and transfer to Lake Manyara. A game drive follows, spotting elephants, giraffes and birds including flamingos. Camp at a designated site near the park with dinner and overnight under the stars.",
        "stay": "Jambo Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Lake Manyara to Serengeti National Park",
        "text": "An early 6:00 a.m. breakfast precedes game drives en route to the Serengeti, with a stop at the Olduvai Gorge Museum. The Serengeti is the third largest and most famous park in Tanzania, known for endless plains, the wildebeest migration and predators including lions, hyenas, cheetahs and leopards, plus crocodiles, hippos, giraffes, antelope, buffalo and gazelle. Camp inside the Serengeti with wildlife stories around the campfire.",
        "stay": "Seronera Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Serengeti to Ngorongoro Conservation Area",
        "text": "An early morning game drive in the Serengeti followed by brunch at camp. An optional afternoon stop at a Maasai boma precedes travel to the crater rim for dinner and overnight.",
        "stay": "Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Ngorongoro Crater tour to Arusha town",
        "text": "After early breakfast, a full-day crater game drive with a good chance of spotting the big five. Lunch at a picnic site near a hippo-filled lake and swamp. Afternoon return to Arusha with drop-off at the arranged location.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'budget-camping-safari-4-days-in-tarangire-serengeti-ngorongoro': {
    "ref": 26,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha City to Tarangire National Park",
        "text": "Depart Arusha after breakfast for the roughly 2-hour drive to Tarangire. On arrival, a packed lunch before an afternoon game drive where elephants, giraffes, zebras and birds may be spotted. Return to Panorama Safari Camp for dinner and evening stargazing.",
        "stay": "Panorama Safari Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Tarangire to Serengeti National Park",
        "text": "Early breakfast and a morning game drive in Tarangire, then a 4–5 hour drive to the Serengeti with a packed lunch en route. An afternoon game drive across the plains before setting up camp at Seronera Public Campsite.",
        "stay": "Seronera Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Serengeti to Ngorongoro Crater",
        "text": "An early morning game drive in the Serengeti at sunrise when wildlife is active, then back for breakfast and a 3–4 hour drive to the Ngorongoro Conservation Area. Set up camp at Simba Public Campsite and have lunch. An optional afternoon Maasai village visit is available.",
        "stay": "Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Ngorongoro Crater tour to Arusha",
        "text": "After early breakfast, descend into the crater for a game drive through its unique ecosystem, with a picnic lunch inside the crater. Game viewing continues in the afternoon before the 3-hour drive back to Arusha, arriving in the evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'explore-the-wild3-day-camping-safari': {
    "ref": 27,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Serengeti National Park",
        "text": "Departing Arusha after breakfast, a scenic drive through the Great Rift Valley with refreshment stops. Lunch on arrival in the Serengeti, then a sunset game drive in the Seronera area. The evening is campsite setup and dinner under the African sky.",
        "stay": "Seronera Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Serengeti to Ngorongoro crater rim",
        "text": "An early morning game drive in Seronera maximises wildlife viewing. After breakfast and packing, the journey continues toward Ngorongoro with game viewing along the route. A Maasai community visit provides cultural insight before ascending to the crater rim for dinner overlooking the landscape.",
        "stay": "Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day inside the Ngorongoro Crater",
        "text": "After early breakfast, descend for a full day in the crater with picnic lunch inside the crater, with the crater floor in view. Afternoon game drives search for elephants, lions and black rhinos before returning to Arusha.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '11-day-tanzania-safari-zanzibar-beach-adventure': {
    "ref": 28,
    "kind": "days",
    "entries": [
      {
        "label": "Day 0 — Arrival at Arusha",
        "text": "Meet and greet at Kilimanjaro Airport or another agreed point on evening arrival, with transfer to the accommodation.",
        "stay": "Legendary Lodge",
        "meals": "Dinner"
      },
      {
        "label": "Day 1 — Arusha to Lake Manyara National Park",
        "text": "Depart after breakfast (or from the airport if arriving early) with lunch boxes. Afternoon and evening game drive inside the park, then back to the accommodation for dinner.",
        "stay": "Lake Manyara Tree Top Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 2 — Lake Manyara to Serengeti National Park",
        "text": "Early departure toward the Serengeti via Olduvai Gorge, visiting the museum for lectures on the exhibits and archaeological discoveries. Drive on to the Serengeti with game viewing en route and inside the park until evening.",
        "stay": "Sametu Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Serengeti to Ngorongoro Crater",
        "text": "An early morning game drive before a late breakfast, then depart with lunch boxes to the crater rim with game viewing on the way.",
        "stay": "Lion's Paw",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day Ngorongoro Crater tour",
        "text": "Early breakfast, then descend into the crater for a full-day game drive. The caldera contains approximately 25,000 animals including the Big Five. Lunch break at a picnic site; game drive continues until late evening.",
        "stay": "Lake Manyara Kilimamoja Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Culture tour and leisure break to Tarangire",
        "text": "A morning walk with a local guide in Mto wa Mbu visiting rice fields, banana plantations, the local market, a primary school and an orphanage, with a meal prepared by a local family at their home. After lunch, a visit to a Maasai boma for spontaneous Maasai dance and chanting providing an authentic tribal cultural experience.",
        "stay": "Lake Manyara Kilimamoja Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day game drive in Tarangire National Park",
        "text": "An early start after breakfast to catch animal movements. Tarangire's dry, undulating savanna is dotted with acacias in open spaces, with chances to see elephants, gazelles, antelope and other wildlife. Picnic lunch at a viewpoint overlooking the Tarangire River.",
        "stay": "Elephant Spring Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Tarangire to Zanzibar by flight",
        "text": "After breakfast, a half-day game drive with picnic lunch in Tarangire. The park's Tarangire River...winds its way through the game sanctuary, drawing herds in the dry season, and the park has the highest recorded number of breeding bird species. Afternoon drive to Arusha airport for the 15:20 flight to Zanzibar, arriving 16:35. Evening visit to Forodhani Gardens for Zanzibar spice food.",
        "stay": "as listed on the page — Elephant Spring Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Zanzibar Stone Town and Prison Island",
        "text": "A guided town safari through the narrow streets of Old Stone Town, visiting the House of Wonders, the Palace Museum, Dr Livingstone's House and the Arab Fort, plus the bustling market, winding alleyways, ornately carved doors, two cathedrals and mosques. Afternoon free time and lunch at a town restaurant, then a boat trip to Prison Island to see the 100-year-old tortoises and bird species. Late afternoon transfer to Uroa Beach.",
        "stay": "The Residence Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Beach relaxation in Zanzibar",
        "text": "Rest at the hotel's beach — ocean breeze, white sand and clear water at your own pace.",
        "stay": "The Residence Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Choice day: rest or optional activities",
        "text": "The final full day offers activities at extra cost — dolphin tour, full-day Safari Blue tour, snorkelling, scuba diving, or beach relaxation.",
        "stay": "The Residence Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Zanzibar spice tour and Jozani Forest, then departure",
        "text": "Rest at the hotel beach; morning activities before heading home.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'materuni-waterfall-trek-pare-mountains': {
    "ref": 29,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "Pickup from Kilimanjaro International Airport and transfer to your pre-booked Moshi hotel. Check in and relax after travel, with overnight to prepare for the adventure."
      },
      {
        "label": "Day 2 — Materuni Waterfall to the Pare Mountains (Manka)",
        "text": "Morning departure to Materuni Village for a 40-minute walk to the waterfall. The guide explains Chagga culture, village life, flora and fauna, with possible Mount Kilimanjaro views. The waterfall stands more than 80 meters high with an inviting swimming pool below. Return to the village for a traditional Chagga lunch and local banana beer tasting, then a coffee tour covering cultivation, drying, roasting and processing, including grinding accompanied by local songs and dances. Taste the coffee you prepared, then drive to Pare, arriving at Mbaga Hill for the evening."
      },
      {
        "label": "Day 3 — Manka to Chome Village",
        "text": "Early 06:30 breakfast, then hike the Tona moorland toward the Tona Ranz Dam, where the missionary Mr D. J. Danholz once operated a wheat farm. Continue trekking to Chome village, renowned for producing vegetable and fruits, arriving in the early afternoon for lunch."
      },
      {
        "label": "Day 4 — Chome to Shengena Mountain and back",
        "text": "Breakfast in Chome, then ascend Mount Shengena (2,463 m), the highest point in both the Pare and Usambara mountains, hiking through the Shengena forest reserve with its endemic plant species and Shengena black-and-white colobus monkeys. After about 3 hours, reach the peak with views of Mount Meru, Kilimanjaro and the Usambaras on clear days. A 3-hour descent back to Chome for early afternoon lunch and relaxation."
      },
      {
        "label": "Day 5 — Chome to Manka to Arusha",
        "text": "After breakfast, walk back to Manka for an early afternoon arrival and lunch, then the drive back to Arusha."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'nc25-tanzania-safari-and-zanzibar': {
    "ref": 30,
    "kind": "days",
    "entries": [
      {
        "label": "Day 0 — Arusha (for late evening arrivals)",
        "text": "Meet and greet at Kilimanjaro Airport in the evening, then transfer to the accommodation.",
        "stay": "Arusha Coffee Lodge / Karama Lodge / Maasai Camp",
        "meals": "Dinner"
      },
      {
        "label": "Day 1 — Arusha to Lake Manyara",
        "text": "Depart after breakfast (Day 0 arrivals) or directly from the airport (early morning arrivals, with breakfast in Arusha). Head to Lake Manyara with lunch boxes for an afternoon and evening game drive, then back to the accommodation.",
        "stay": "Lake Manyara Tree Top Lodge / Ngorongoro Farm House / Jambo Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 2 — Lake Manyara to Serengeti National Park",
        "text": "Early morning departure via Olduvai Gorge, visiting the museum for a lecture on the exhibits and archaeological discoveries. Continue to the Serengeti with game viewing en route and through the evening.",
        "stay": "Serengeti Under Canvas Tent / Kati Kati Tented Camp / Serengeti Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Serengeti to Ngorongoro Crater rim",
        "text": "A very early morning game drive before a late breakfast, then depart with lunch boxes to the crater rim with extensive game viewing along the route.",
        "stay": "Ngorongoro Crater Lodge / Ngorongoro Serena Lodge / Simba Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Ngorongoro Crater tour",
        "text": "Early breakfast, then descend into the crater for a full-day game drive. The caldera contains approximately 25,000 animals including the Big Five. Lunch at the picnic site; the game drive continues until late evening.",
        "stay": "Neptune Ngorongoro Luxury Lodge / Kudu Lodge / Fig Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Culture tour and chill-out day, on to Tarangire",
        "text": "A morning walk with a local guide in Mto wa Mbu visiting rice fields, banana plantations, the local market, a primary school and an orphanage, with a meal prepared by a local family. An afternoon visit to a Maasai boma with spontaneous Maasai dance and chanting. Evening drive to the Tarangire accommodation.",
        "stay": "Maramboi Luxury Tented / Tarangire Safari / Tarangire Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day game drive in Tarangire National Park",
        "text": "An early start after breakfast to catch the morning animal movements. Tarangire's dry, undulating savanna is dotted with acacias. Picnic lunch from an elevated viewpoint over the Tarangire River, with elephants, gazelles, antelope and other species.",
        "stay": "Maramboi Luxury Tented / Tarangire Safari / Tarangire Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Tarangire to Moshi",
        "text": "A morning game drive in Tarangire, then the drive to Moshi for easier access to the Usambara mountains on Day 8.",
        "stay": "Salinero Hotel / Malaika House / The Secret Garden Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Moshi to the East Usambara Mountains (Magoroto Forest)",
        "text": "Depart Moshi after breakfast and drive to the Eastern Usambara accommodation. Lunch on arrival; the afternoon is relaxation at the lodge or trail exploration.",
        "stay": "Magoroto Forest Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Full day in the East Usambara Mountains (Magoroto Forest)",
        "text": "Clients choose their activities: mountain hiking, mountain biking, fishing, birdwatching, horse riding, or swimming at Magoroto lake.",
        "stay": "Magoroto Forest Hut",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Drive to Dar es Salaam, fly to Zanzibar",
        "text": "After breakfast, a 6-hour drive to a Dar es Salaam hotel and the airport, then the flight to Zanzibar Stone Town. On arrival, transfer to the Stone Town hotel for a shower and evening rest.",
        "stay": "DoubleTree by Hilton Zanzibar / Tembo House Hotel / Malindi Guest House",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Stone Town and Prison Island tour",
        "text": "Early breakfast, then a guided tour of historic Stone Town, hot lunch at a Stone Town restaurant, and a private boat to Prison Island for a tour and swimming. Return to Stone Town for spice food tasting at Forodhani Gardens, with the guide escorting you back.",
        "stay": "DoubleTree by Hilton Zanzibar / Tembo House Hotel / Malindi Guest House",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Stone Town to Nungwi Beach",
        "text": "A relaxed late breakfast, then a professional guide picks you up for the transfer to Nungwi, one of Zanzibar's premier beach destinations. Spend the rest of the day at your own pace on white sand beaches, swimming in turquoise water or enjoying ocean views.",
        "stay": "The Residence Zanzibar / The Zanzibar / Badolina Bungalow",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Relaxing at the beach",
        "text": "A day devoted to relaxation, with walks along beautiful, clean white-sand beaches and crystal-clear turquoise waters.",
        "stay": "The Residence Zanzibar / The Zanzibar / Badolina Bungalow",
        "meals": "Breakfast & Lunch"
      },
      {
        "label": "Day 14 — Spice tour and a free afternoon",
        "text": "A morning spice tour (included) visiting plantations and tasting spices, then an evening transfer to The Rock Restaurant for sunset and dinner.",
        "stay": "The Residence Zanzibar / The Zanzibar / Badolina Bungalow",
        "meals": "Breakfast & Lunch"
      },
      {
        "label": "Day 15 — Zanzibar, back home",
        "text": "After breakfast, check out and transfer to the seaport for the ferry to Dar es Salaam, then airport transfer or an alternative drop-off point in Dar.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'day-trip-safari-adventure-at-tarangire-park': {
    "ref": 31,
    "kind": "days",
    "entries": [
      {
        "label": "Morning departure",
        "text": "— Begin your adventure with an early morning pick-up from your agreed location in Arusha and enjoy a scenic drive to Tarangire National Park."
      },
      {
        "label": "Full-day game drive",
        "text": "— Experience an exciting full-day game drive through Tarangire National Park, famous for its vast elephant herds, diverse wildlife, and natural landscapes."
      },
      {
        "label": "Baobab trees & the Tarangire River",
        "text": "— Discover the park's iconic giant baobab trees and the year-round Tarangire River, a vital water source that attracts a wide variety of animals and birds."
      },
      {
        "label": "Wildlife & birdwatching",
        "text": "— Observe elephants, lions, giraffes, zebras, antelopes, and many other species. Tarangire is also one of East Africa's premier birdwatching destinations with hundreds of bird species."
      },
      {
        "label": "Picnic lunch",
        "text": "— Enjoy a delicious packed lunch at the scenic Matete Picnic Site while surrounded by the beauty of the park."
      },
      {
        "label": "Return to Arusha",
        "text": "— Relax on the drive back to Arusha, where you will be dropped off at your agreed location."
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '6-day-tanzania-safari-tarangire-serengeti-lake-eyasi': {
    "ref": 32,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arusha to Tarangire National Park",
        "text": "Depart Arusha in the morning for a scenic drive to Tarangire, famed for its baobab trees and expansive savannahs. On arrival, immersive game drives tracking elephant herds, lion prides and plains wildlife, exploring the river loops where animals congregate, before settling at the lodge or tented camp.",
        "stay": "Tarangire Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Tarangire to Serengeti National Park",
        "text": "A morning game drive through Tarangire when wildlife is at peak activity, then travel west toward the Serengeti with scenic panoramic views and cultural stops. Check into camp on arrival at the boundless plains.",
        "stay": "Seronera Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day in the Serengeti",
        "text": "An early-morning game drive witnessing predators and herbivores in dawn light. Optionally a hot air balloon safari (extra cost) drifting over the endless plains with a champagne bush breakfast. Continue exploring, tracking migration patterns and searching for leopards and cheetahs among the kopjes.",
        "stay": "Seronera Public Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Serengeti to Ngorongoro Crater",
        "text": "A final morning game viewing circuit across the plains, then after lunch the afternoon transit ascending into the cooler Ngorongoro Conservation Area. On arrival, relax along the crater rim ridges with panoramic caldera viewpoints before checking in.",
        "stay": "Simba Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Crater tour and Lake Eyasi",
        "text": "Early morning wildlife touring on the crater floor, then after lunch the drive to Lake Eyasi, an area with unique homestays and lodges near indigenous Hadzabe communities.",
        "stay": "Chem Chem Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Cultural experiences and sunset at Lake Eyasi",
        "text": "Join the Hadzabe Hadzabe community early in the morning for traditional activities including authentic hunting or gathering walks. Visit Datoga and blacksmith villages to learn metal-crafting techniques and cultural traditions, then relax along the Lake Eyasi shores for sunset.",
        "stay": "Chem Chem Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Lake Eyasi to Arusha via Mto wa Mbu",
        "text": "Transit from the Lake Eyasi basin through the Mto wa Mbu multicultural hub, stopping for the local tribal market and community-led cultural tourism activities, then the overland drive back to Arusha in the late afternoon or evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'exciting-day-safari-at-arusha-national-park': {
    "ref": 33,
    "kind": "days",
    "entries": [
      {
        "label": "Morning departure",
        "text": "— Begin your adventure with a convenient hotel pick-up in Arusha and enjoy a scenic drive through beautiful landscapes to Ngongongare Gate, the main entrance to Arusha National Park."
      },
      {
        "label": "Game drive",
        "text": "— Embark on a game drive toward Momela Gate, where you may encounter elephants, buffaloes, giraffes, zebras, and other wildlife surrounded by acacia woodlands."
      },
      {
        "label": "Guided walking safari",
        "text": "— Enjoy a guided walking safari through diverse landscapes, passing the famous fig tree tunnel and experiencing the park's rich flora and fauna up close."
      },
      {
        "label": "Tululusia Waterfall visit",
        "text": "— Visit Tululusia Waterfall, the tallest in the park, surrounded by lush vegetation and offering excellent photography opportunities."
      },
      {
        "label": "Picnic lunch",
        "text": "— Relax and enjoy a delicious picnic lunch at a scenic location while taking in the peaceful atmosphere of the park."
      },
      {
        "label": "Canoe safari",
        "text": "— Experience a peaceful canoe safari on the Momela Lakes, where you'll observe colorful birdlife such as flamingos, herons, and kingfishers, along with other aquatic wildlife."
      },
      {
        "label": "Ngurdoto Crater exploration",
        "text": "— Continue to the Ngurdoto Crater, often called the 'Little Serengeti,' with open views and good chances to spot wildlife and capture memorable photographs."
      },
      {
        "label": "Return to Arusha",
        "text": "— Conclude your adventure with a comfortable drive back to your hotel in Arusha."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'fly-in-safari-discover-the-beauty-of-ruaha-in-3-days': {
    "ref": 34,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Ruaha National Park",
        "text": "Morning pickup from an agreed location, then an 8:30 a.m. airport departure, arriving 9:50 a.m. where a driver-guide provides the safari briefing. After sign-in, the game drive begins immediately in East Africa's largest park. Wildlife benefits from northern game reserve dispersals, giving concentrated populations of buffalo, elephants, kudu, zebra, giraffe, lion, impala and eland. An evening drive concludes with dinner and overnight.",
        "stay": "Ikuka Safari Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Day and night game drive at Ruaha",
        "text": "After breakfast, a full-day game drive seeking rare roan and sable antelope in the Usangu area, plus hippos, crocodiles, waterbuck, reedbuck, dik-dik and buffalo. River-edge gatherings attract lions, leopards, hyenas, wild dogs and jackals. Numerous birds include Eurasian migrants that visit twice yearly. After an early dinner, a night game drive runs 7:00 p.m. to 1:00 a.m., revealing Thomson's and Grant's gazelles, zebras, wildebeest, jackals and eagles.",
        "stay": "Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Wilderness walking safari and flight to Dar es Salaam",
        "text": "An armed ranger guide leads a post-breakfast wilderness walk along the river for photography. The Great Ruaha River hosts numerous hippos and crocodiles, attracting lions, leopards, hunting dogs, waterbuck, impala, giraffe, warthog, eland, zebra and elephant; the plains may reveal Grant's gazelle, ostriches and cheetahs. After returning for breakfast, transfer to Msembe airstrip for the 10:45 a.m. departure to Dar es Salaam, arriving 1:15 p.m. for the hotel transfer.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 5142
      },
      {
        "group": "2 people",
        "usd": 4350
      },
      {
        "group": "3–5 people",
        "usd": 4175
      },
      {
        "group": "5–7 people",
        "usd": 3800
      }
    ]
  },
  '3-day-nyerere-park-budget-safari': {
    "ref": 35,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park, afternoon river boat safari",
        "text": "Pickup from Dar es Salaam port, about 3–4 hours to Nyerere National Park. On arrival at Nyerere Green Lodge, a hot lunch and relaxation. At 4:00 pm, embark on a boat safari along the Rufiji River, where you can observe hippos and crocodiles in their natural habitat. Evening return for dinner and overnight.",
        "stay": "Nyerere Green Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full-day game drive in Nyerere National Park",
        "text": "After breakfast, a full-day game drive across the park's extensive landscapes. A picnic lunch will be provided to enjoy at a scenic spot during your exploration. Possible wildlife: buffalo, hippo, wild dog, lion, eland, bushbuck, giraffe, impala, baboon, zebra, crocodile, greater kudu and sable antelope. The terrain comprises forests, open plains, wetlands, and river systems. Return at dusk.",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Wilderness walking, Maasai cultural visit, back to Dar es Salaam",
        "text": "Early breakfast, then an exhilarating wilderness walking safari, one of Tanzania's most immersive and exciting bush experiences, accompanied by armed rangers, observing tracks and smaller wildlife. Breakfast at camp after the walk, then a visit to a Maasai Boma, where you will have the opportunity to learn about the daily life, traditions, and cultural practices. After lunch and freshening up, depart for Dar es Salaam.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1250
      },
      {
        "group": "2 people",
        "usd": 800
      },
      {
        "group": "3–4 people",
        "usd": 640
      },
      {
        "group": "5–7 people",
        "usd": 480
      }
    ]
  },
  '5-day-nyerere-national-park-rich-history-of-kilwa': {
    "ref": 36,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere (Selous) and Rufiji boat safari",
        "text": "An early morning departure covers the 6-hour drive to Nyerere National Park. After check-in and lunch, an afternoon boat safari along the Rufiji River channels. The waterway is famously dense with wildlife, allowing visitors to view plenty of resident hippos, crocodiles, and a prolific array of specialized waterfowl and birds of prey hunting along the shoreline.",
        "stay": "Nyerere Tented Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive in Nyerere National Park",
        "text": "After breakfast, a full day across the park's diverse landscapes scouting for lions, elephants, buffaloes, giraffes, zebras, impalas, and warthogs, with guides directing travellers past major lakes and riverbeds, where you can watch countless hippos and crocodiles interacting in their natural environment.",
        "stay": "Nje Bush Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Drive to Kilwa Masoko, the gateway to the ruins",
        "text": "After coffee, a wilderness walking safari…accompanied by armed rangers, then back for breakfast. The group then drives to Kilwa, which comprises three different towns. Kilwa Kivinje, Kilwa Masoko, Kilwa Kisiwani, with Songo Mnara and Sanje Ya Kiti. Kilwa Masoko is the modern town right now, the centre of operations, and the location of all modern-day facilities.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Kilwa Kisiwani ruins tour",
        "text": "A local dhow carries visitors to the island's historic structures. Kilwa Kisiwani is where one will find the greatest collection of ruins. Sites include the old Omani Fort, built on the foundations of the old Portuguese fort in the early 19th Century, the Big Mosque…from the 12th Century and…extended up to the 15th Century, described as the largest mosque in East Africa, and The Great House…most likely Sultan's palace with four graves.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Return to Dar es Salaam",
        "text": "The morning includes visiting Kilwa Kivinje, 30 km north — a 19th Century Arabian slave and ivory trading town with many old colonial buildings and crumbling remains of ancient Omani buildings. The Old German Boma…overlooks the waterfront and is the town's oldest building. Then the return to Dar es Salaam.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 2452
      },
      {
        "group": "2 people",
        "usd": 1770
      },
      {
        "group": "3–5 people",
        "usd": 1540
      },
      {
        "group": "6–7 people",
        "usd": 1320
      }
    ]
  },
  'sc04-kilwa-the-swahili-coast-culture-and-history-tour': {
    "ref": 37,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Kilwa, visiting Kilwa Kivinje",
        "text": "Early morning pick-up from the agreed meeting point in Dar, then drive 5 hours to Kilwa. The first stop showcases German and Arabic historic buildings at Kilwa Kivinje before proceeding to Kilwa Masoko for lodging. Afterwards, a relaxing afternoon on the beach.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Kilwa Masoko and the Kilwa Kisiwani UNESCO ruins",
        "text": "After breakfast, our local guide will pick you up for a visit to the Kilwa Masoko area, including the Salt Fields. Visitors learn how locals harvest salt, explore the market or relax on the beach. After lunch and rest, at 02:30, drive to the ferry where you will catch your fibre boat to Kilwa Kisiwani. The guide leads through the Malindi Mosque and Cemetery, Kilwa's Fort Makutani and the tombs of the Kilwa Sultans, ending with the return ferry.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day beach and Songo Mnara",
        "text": "After breakfast, you visit the ruins and the village, where you will freely interact with local people, then on to observe hippos and birds. Use a Canoe down the Indian Ocean to experience beautiful views of Kilwa Island decorated with mangroves, coconut, palm trees, and ruins. Participants learn fishing techniques and can catch fish for meals. End your day by enjoying coffee with local people under the fig tree during the evening whilst listening to traditional stories.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Departure to Dar es Salaam",
        "text": "Following breakfast at your Kilwa hotel, check out and begin the return road transfer to Dar es Salaam. The journey passes coastal villages and landscapes, arriving by the late afternoon at your drop-off point or the airport.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-adventure-uluguru-mountain-trek-mikumi-safari-via-sgr-train-experience': {
    "ref": 38,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Morogoro by SGR, then Bondwa Peak",
        "text": "Early morning pickup in Dar es Salaam to the train station for the 06:00 SGR departure to Morogoro, arriving 07:40, where guests meet their mountain guide for breakfast at a restaurant. The day features a hike to Bondwa Peak (2,161 m), about 5 hours round trip. You'll have packed lunch at the viewpoint. Summit views take in Morogoro town and the surrounding landscape, then descend to camp.",
        "stay": "Morningside Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Choma Waterfall to Mikumi Park",
        "text": "After breakfast, a 1.5-hour hike to Choma Waterfall, taking in Morogoro vistas, beautiful flowers and Butterflies, beautiful landscape of uluguru mountains and meeting the Luguru community. Swim in the clear water at the falls, with lunch with a Luguru family. Afternoon transfer via Sunset Hotel and a 2-hour drive to Mikumi. Driving will take 2 hours to get to the main gate, were you can register and start evening game drive until sunset.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Wilderness walking and game drive, then to Morogoro",
        "text": "An early morning game drive from 06:00 to 09:30. After breakfast, an exhilarating wilderness walking safari, described as one of Tanzania's most immersive and exciting bush experiences, with armed rangers guiding the walk and pointing out tracks, plants and smaller wildlife. Afternoon departure to Morogoro train station for the 18:40 train; staff greet travellers on arrival in Dar es Salaam for airport or hotel transfers.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1350
      },
      {
        "group": "2 people",
        "usd": 850
      },
      {
        "group": "3–5 people",
        "usd": 780
      },
      {
        "group": "6–7 people",
        "usd": 620
      }
    ]
  },
  '2-day-mikumi-safari-by-sgr-train': {
    "ref": 39,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Morogoro to Mikumi NP",
        "text": "Early morning airport or agreed-point pickup, then transfer to the train station for the morning SGR service departing at 06:00 and arriving Morogoro at 07:40. A driver-guide meets you for the 2-hour drive to the park. After checking into the bandas and breakfast, a game drive runs until sunset. The park hosts Elephants, buffaloes, Lions, leopards, giraffes, hippos, crocodiles, Impala, Eland Worthog and about 300 species of birds.",
        "stay": "Camp Bastian",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Mikumi NP to Morogoro to Dar es Salaam",
        "text": "An early morning game drive to see active wildlife at the scenic waterholes. After breakfast and a short lunch break, return to Morogoro for the return SGR train. On arrival at Dar es Salaam station, staff arrange transport to your airport or hotel.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 850
      },
      {
        "group": "2 people",
        "usd": 580
      },
      {
        "group": "3–5 people",
        "usd": 450
      },
      {
        "group": "6–7 people",
        "usd": 400
      }
    ]
  },
  '4-day-nyerere-luxury-honeymoon-safari': {
    "ref": 40,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park",
        "text": "08:00 private hotel/airport pickup and VIP transfer to the domestic airstrip (or a 06:30 road transfer). A 09:30 light charter flight departs for Nyerere, or guests may opt for a scenic 4–5 hour road transfer. On arrival, the lodge ranger provides a welcome; 11:00 VIP check-in at the luxury riverfront suite with welcome drink, rose petal turndown and chilled champagne. 12:30 gourmet lunch, then orientation and activity briefing. 15:30 relax by your private plunge pool or request a couples spa treatment. 16:00 private sunset boat safari on the Great Rufiji River observing hippos, crocodiles, riverine elephants and birdlife, with champagne sundowners. 20:00 candlelit gourmet dinner at the lodge and a nightcap on your private deck.",
        "stay": "Rufiji River Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full-day game drive in Nyerere",
        "text": "05:30 coffee/tea and light snacks. 06:00 private early-morning game drive with an experienced guide and tracker during peak wildlife activity. 10:30 bush breakfast or picnic in a scenic spot. 12:00 return to the lodge for leisure, spa or a nap. 15:30 late-afternoon full game drive across floodplains and woodlands targeting four of the Big Five and plains species, finishing with private sundowners in the park. 20:00 chef's tasting menu with wine pairing and optional private stargazing at a secluded viewpoint.",
        "stay": "Rufiji River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Wilderness walking safari and evening game drive",
        "text": "06:00 guided wilderness walking safari with a private guide and armed ranger, tracking wildlife on foot and learning about flora, birds and spoor, with a safety briefing and short breaks. 09:30 return for a late breakfast/brunch and relaxation. Midday: optional cultural visit to a nearby village, or private spa treatment and pool time. 16:00 late-afternoon game drive visiting waterholes and floodplain edges with photographic stops and a sundowner. 19:30 private bush or riverside romantic dinner with honeymoon touches such as rose petals, a private musician or photographer.",
        "stay": "Rufiji River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Morning Maasai visit, return to Dar es Salaam",
        "text": "07:30 breakfast and packing. 08:30 private visit to a local Maasai community for cultural exchange, traditional dance and handicrafts shopping, with a respectful-visit briefing. 11:00 check-out and transfer to the airstrip (or begin the road transfer). 13:00 charter flight to Dar es Salaam (or a 4–5 hour road transfer with picnic lunch en route). 14:30–16:30 arrival in Dar es Salaam and private transfer to your hotel or Julius Nyerere International Airport.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'sc05-masaai-culture-mikumi-ruaha-national-parks': {
    "ref": 41,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Maasai culture boma",
        "text": "Early morning pickup from a Dar es Salaam hotel to Mikumi National Park, arriving by lunch. After rest at the bandas, a visit to a Maasai village to experience traditional customs and the nomadic lifestyle of this colourful Tanzanian tribe.",
        "stay": "Camp Bastian",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive and night game drive",
        "text": "After breakfast with a packed lunch, a full-day game drive through Mikumi's woodland, swamp and grassland habitats around the Mkata and Chamgore water holes. Sightings may include saddle-bill stork, hammer kop and malachite kingfisher plus elephants, lions, wild dogs, zebras, hyenas, buffalo, wildebeest, eland, hartebeest, crocodiles and lizards. After dinner, a night game drive runs 19:00–23:30.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Mikumi to Ruaha National Park",
        "text": "After breakfast, a road transfer through scenic regional landscapes, arriving at Ruaha by early evening. An introductory game drive en route to camp tracks resident wildlife as daylight fades.",
        "stay": "Ruaha TANAPA Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive at Ruaha",
        "text": "After breakfast with a packed lunch, a full-day game drive that may extend to the southern Usangu marsh depending on season, where roan and sable antelope live.",
        "stay": "Ruaha TANAPA Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Wilderness walking safari and game drive",
        "text": "A morning wilderness walking safari with armed rangers, followed by full breakfast at camp. After collecting a packed lunch, an afternoon game drive explores the largest park in Tanzania, with a size of 20,226 Square Kilometers, where the Great Ruaha River hosts hippos and crocodiles, attracting lions, leopards, hunting dogs, waterbuck, impala, giraffe, warthog, eland, zebra, elephant, Grant's gazelle and ostriches.",
        "stay": "Ruaha TANAPA Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Ruaha to Dar es Salaam",
        "text": "After breakfast and checkout, the return journey with a scheduled lunch stop at a Mikumi restaurant, arriving in Dar es Salaam by late evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'scenic-2-day-adventure-mikumi-national-park-chizua-waterfall-hike': {
    "ref": 42,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Mikumi National Park",
        "text": "Depart the Dar es Salaam hotel for the 06:00 SGR train, arriving Morogoro at 07:40 after a 1 hr 40 min journey. A driver-guide transfers visitors in a private 4×4 to Mikumi National Park, entering around 10:30. The afternoon features game drives across the Mkata Floodplain, home to zebra, giraffe, buffalo, elephant and lion. Lunch in the park, then more afternoon exploration before returning to the lodge.",
        "stay": "Camp Bastian",
        "meals": "as listed"
      },
      {
        "label": "Day 2 — Chizua Waterfall hike and return to Dar es Salaam",
        "text": "After breakfast, trek into the Uvidunda Mountains for a guided nature walk featuring lush green countryside, tropical flora, and local villages leading to the cascading Chizua Waterfalls. Time to relax at the natural pools and take in the mountain views before hiking back for lunch. An afternoon transfer to Morogoro station for the 16:25 return train, arriving Dar es Salaam 18:15 with hotel or airport drop-off.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'dar-es-salaam-city-tours-best-day-tours-tz': {
    "ref": 43,
    "kind": "prose",
    "entries": [],
    "prose": "Hotel pickup at 08:00 after breakfast. The guided exploration begins at the **Clock Tower**, the city's central landmark, then **Mnazi Mmoja Grounds** with the Uhuru Torch, symbol of independence. Next is **Kivukoni Fish Market** to experience the vibrant atmosphere of the city's largest fish market. After lunch at a local establishment, the **National Museum of Tanzania** covers the country's historical and cultural heritage. The itinerary continues through the **Askari Monument**, **St Joseph's Cathedral** and the **Old Boma**. The **Village Museum** showcases traditional homes from Tanzania's diverse ethnic communities, and the final stop at the **Tinga Tinga Arts Cooperative** allows browsing of Tanzania's renowned colorful artwork and shop for locally crafted souvenirs. An evening hotel transfer concludes the tour.",
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 350
      },
      {
        "group": "2 people",
        "usd": 220
      },
      {
        "group": "3–5 people",
        "usd": 160
      },
      {
        "group": "6+ people",
        "usd": 145
      }
    ]
  },
  '20-day-grand-safari-explore-tanzanias-southern-northern-circuits': {
    "ref": 44,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival in Dar es Salaam",
        "text": "On arrival at Julius Nyerere International Airport, a representative briefs you on the trip ahead, then transfer to the Chelsea Hotel.",
        "stay": "Chelsea Hotel",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Dar es Salaam to Nyerere National Park",
        "text": "After breakfast, travel to Nyerere. Following lunch and leisure, a 4 p.m. boat safari on the Rufiji River gives views of hippos, crocodiles and water birds along the park borders and community villages.",
        "stay": "Nyerere Green Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day game drive in Nyerere National Park",
        "text": "A full-day game drive with picnic lunch explores this massive sanctuary. The park boasts Tanzania's largest elephant population, with chances to spot lions, buffalo, hippos, crocodiles, giraffes, zebras, baboons, impala, wild dogs, greater kudu and rare sable antelope.",
        "stay": "Nyerere Green Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Wilderness walking, then Mikumi National Park",
        "text": "An early morning walking safari guided by armed rangers allows close observation of tracks, plants and smaller wildlife often missed from a vehicle. After breakfast, departure to Mikumi with evening arrival.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full-day game drive at Mikumi",
        "text": "After early breakfast with a packed lunch, a full-day safari through Mikumi's woodlands, seasonal swamps and open grasslands, focused on the two legendary water holes — Mkata and Chamgore — where giraffes, zebras and elephants gather to drink.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Mikumi to Ruaha National Park",
        "text": "After early breakfast with a packed lunch, an 8–10 hour overland journey through Baobab Valley and the Southern Escarpment of the Great Rift Valley, arriving at Ruaha in the late evening. A sunset game drive en route introduces the wilderness.",
        "stay": "Ruaha Hilltop Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Ruaha full day game drives and night game drive",
        "text": "Full-day game viewing along the Great Ruaha River with its hippos and crocodiles, plus lions, leopards, hunting dogs, waterbuck, impala, giraffe, warthog, eland, zebra and elephants. An evening night game drive from 8 p.m. to midnight reveals nocturnal activity.",
        "stay": "Asanja Ndembo Ruaha",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Ruaha wilderness walking safari and day game drives",
        "text": "A morning walking safari at 07:30 (3–4 hours) with two ranger-guides. After returning for a shower and lunch, an evening sunset game drive through the park's unspoiled landscape.",
        "stay": "Asanja Ndembo Ruaha",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Ruaha to Dodoma City",
        "text": "After breakfast, travel to Dodoma, Tanzania's capital, with lunch in Iringa. The journey passes through sheen highland of the Iringa Region and colourful villages.",
        "stay": "La Stanar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Dodoma to Tarangire National Park",
        "text": "Breakfast, then departure with a packed lunch toward Tarangire via Kondoa, visiting the Kondoa Rock-Art Sites. The Kondoa region was declared a UNESCO World Heritage site in 2006 for its rock art. Packed lunch at the site; arrival at Tarangire in the evening.",
        "stay": "Tarangire Safari Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Full-day game drive at Tarangire",
        "text": "A full day in Tanzania's fifth-largest national park (2,600 sq km, established 1970). Numerous baobabs characterise the landscape, and the Tarangire River draws plains migrants in the dry season.",
        "stay": "Tarangire Safari Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Tarangire to Mto wa Mbu culture tour",
        "text": "An early morning game drive in Tarangire, then a late breakfast. Afternoon departure to Mto wa Mbu Village where a local guide walks you through an African farming village, a school, church, market and banana brewery. The 2-hour activity provides insight in the daily life of local people.",
        "stay": "Ngorongoro Farm House Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Full-day game drive in the Ngorongoro Crater",
        "text": "After breakfast, a 600 m descent into the crater for a full-day game drive. The Ngorongoro Crater is one of the world's most densely crowded African wildlife areas with an estimated 30,000 animals including wildebeest, zebra, buffalo, eland, warthog, hippo and elephants, plus predators — lions, hyenas, jackals, cheetahs and leopards. Picnic lunch on the crater floor, then ascend to the rim.",
        "stay": "Ngorongoro Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Ngorongoro to Serengeti National Park",
        "text": "After breakfast, departure with game viewing en route, stopping at Olduvai Gorge, boasting a history dating back to the dawn, where anthropologists discovered the skulls of 'Nutcracker Man' and 'Handy Man.' An evening game drive in the Serengeti follows.",
        "stay": "Kati Kati Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 15 — Seronera to the Lobo area",
        "text": "Early morning game drives around Seronera from 6 a.m., then full breakfast. A midday drive to the north Serengeti Lobo area passes the Grumeti River with good resident games throughout the year. Non-migrating elephant, buffalo, gazelle, zebra, lion, leopard and cheetah appear year-round. Evening game drive to the accommodation.",
        "stay": "Lobo Wildlife Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 16 — Full day game drive around the Mara River, finding wildebeest",
        "text": "Travel to the far northern Serengeti (Wogakuria area) with a game drive en route — giraffes, buffalo and elephants are typical. An afternoon game drive follows lunch. The wildebeest migration appears in this area from August to October, depending on rainfall patterns, and the Mara River provides the migration with its most challenging obstacle.",
        "stay": "Lobo Wildlife Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 17 — North Serengeti to Lake Natron",
        "text": "After breakfast, travel to Lake Natron with scenic views of Ol Doinyo Lengai and possible zebra, giraffe and other wildlife sightings en route.",
        "stay": "Lake Natron Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 18 — Full day at Lake Natron",
        "text": "An early 1–2 hour hike to a nearby waterfall through beautiful landscapes with multiple river crossings, then hot lunch and rest. Evening exploration with a local guide walking the shallow, muddy lake floor to observe flamingos, most active at sunset when feeding.",
        "stay": "Lake Natron Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 19 — Lake Natron to Arusha town via a Maasai family",
        "text": "After breakfast, departure to Arusha via bumpy paths through remote Maasai areas with views of Ol Doinyo Lengai, the mountain of God, possibly seeing zebra and giraffe. A stop at a Maasai village for cultural learning about one of the most prominent tribes in Africa.",
        "stay": "Kibo Palace Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 20 — Arusha to Kilimanjaro Airport, back home",
        "text": "A relaxation day after the long trip, with an optional afternoon city tour and shopping in the city centre, then transfer to Kilimanjaro Airport based on flight time.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '2-days-budget-safari-nyerere-park-from-dar-es-salaam': {
    "ref": 45,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park",
        "text": "Professional driver-guides pick you up for the roughly 3.5-hour transfer. On arrival, an extensive game drive continues through sunset, with chances to see elephants, lions, zebras, giraffes, antelopes, and many more species across wetlands, grasslands and woodlands.",
        "stay": "Nyerere Green Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Morning boat safari and return via Dar es Salaam",
        "text": "After early breakfast, a boat safari along the Rufiji River to spot hippos, crocodiles, and a variety of bird species in their natural habitat. After an early lunch and time at the lodge, the return to Dar es Salaam begins, with afternoon ferry or flight connections to Zanzibar available.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 770
      },
      {
        "group": "2 people",
        "usd": 450
      },
      {
        "group": "3–5 people",
        "usd": 330
      },
      {
        "group": "6+ people",
        "usd": 280
      }
    ]
  },
  'tanzania-swahili-coast-10-day-historical-cultural-tour': {
    "ref": 46,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival in Dar es Salaam",
        "text": "A warm welcome at Julius Nyerere International Airport and a private transfer to the hotel. Depending on arrival timing, an introductory city tour may begin, featuring landmarks reflecting colonial and post-independence history. An evening briefing prepares travellers for the journey.",
        "stay": "Johari Rotana Hotel",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Dar es Salaam to Bagamoyo",
        "text": "After early breakfast, drive to Bagamoyo, one of the most important historical towns on the East African coast. The full day explores the old slave port, Kaole Ruins, German colonial buildings, the Boma, Catholic Mission, Livingstone Memorial, and the Bagamoyo Museum, with detailed insights into the town's role in the slave trade, Indian Ocean commerce and early Swahili civilisation. Return to Dar es Salaam that evening.",
        "stay": "Johari Rotana Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Dar es Salaam to Kilwa Masoko",
        "text": "After early breakfast, depart south along the Indian Ocean coastline. This full-day scenic drive passes small Swahili villages, coconut plantations, and local markets, with guides sharing cultural and historical insights into coastal communities and their connection to Indian Ocean trade. A lunch stop breaks the journey before a late afternoon arrival.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day in Kilwa Kisiwani",
        "text": "After breakfast, transfer to the harbour for a boat excursion to Kilwa Kisiwani, a UNESCO World Heritage Site and one of the most important centers of the Swahili civilization. Expert guides lead exploration of the island's remarkable ruins including the Great Mosque, Husuni Kubwa Palace, and other significant historical structures, which reflect the wealth and influence of ancient Indian Ocean trade networks, enabling understanding of the rise and decline of the Swahili city-states. Picnic lunch on the island before returning in the late afternoon.",
        "stay": "Kilwa Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Songo Mnara and transfer to Mikindani",
        "text": "After breakfast, a boat trip to Songo Mnara, another UNESCO-listed site known for its well-preserved ruins and ancient urban layout, revealing the remains of houses, mosques, and open spaces that provide insight into Swahili town planning and daily life in the 14th–16th centuries. Return to Kilwa Masoko for lunch, then the afternoon journey further south to Mikindani, passing through remote coastal landscapes and local villages, arriving late afternoon.",
        "stay": "The Old Boma Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day exploring Mikindani historical town",
        "text": "A full day with a local guide in Mikindani, the beautiful and quiet Swahili stone town, which offers a rare and authentic glimpse into coastal life, with its narrow streets, coral stone houses, and rich blend of African, Arab, and European influences. Key sites include the German Boma and Old Fort, the Makumbusho Museum showcasing Swahili and Makonde culture, as well as important locations connected to the East African slave trade. Walking through town covers traditional Swahili architecture, mosques and the old harbour. Optional boat trips or guided village walks may be arranged.",
        "stay": "The Old Boma Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Mikindani to Dar es Salaam",
        "text": "After early breakfast, a long but scenic journey back to Dar es Salaam by road, passing beautiful coastal landscapes, rural villages, and lush countryside — a final glimpse of southern Tanzania's coastal life.",
        "stay": "Johari Rotana Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Ferry to Zanzibar and full day in Stone Town",
        "text": "An early morning transfer to the ferry terminal for the journey across the Indian Ocean to Zanzibar. In Stone Town, a guide leads a full-day historical and cultural tour including the House of Wonders, Old Fort, Palace Museum, Anglican Cathedral & Slave Market site, Freddie Mercury House, Persian Baths, mosques, Swahili doors, and architectural highlights.",
        "stay": "Dhow Palace Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Stone Town tour and Prison Island",
        "text": "After breakfast, a guided tour of Stone Town's rich history and cultural heritage, then Prison Island, known for its giant tortoises, and a spice farm for an aromatic tour of Zanzibar's famous spices.",
        "stay": "Dhow Palace Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Departure",
        "text": "After breakfast, a relaxed morning then transfer to Zanzibar Airport for the departure flight, marking the end of your enriching historical and cultural journey through Tanzania.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'songo-mnara-day-tour-historic-swahili-ruins': {
    "ref": 47,
    "kind": "hours",
    "entries": [
      {
        "label": "07:30",
        "text": "— Pickup from Kilwa Masoko port or your hotel, followed by a welcome, safety briefing, and tour introduction."
      },
      {
        "label": "08:00",
        "text": "— Boat transfer to Songo Mnara, enjoying a scenic journey across the Indian Ocean (approximately 45–60 minutes)."
      },
      {
        "label": "09:00",
        "text": "— Guided exploration of the historic Songo Mnara Ruins, including ancient coral-stone mosques, tombs, and traditional Swahili houses."
      },
      {
        "label": "10:30",
        "text": "— Short boat ride to a nearby mangrove channel, one of the area's unique coastal ecosystems."
      },
      {
        "label": "10:45",
        "text": "— Enjoy a relaxing mangrove boat tour with birdwatching and learn about the ecological importance of the mangrove environment."
      },
      {
        "label": "11:30",
        "text": "— Arrive at the snorkeling or diving site for equipment fitting and a professional safety briefing."
      },
      {
        "label": "11:45",
        "text": "— Experience an exciting snorkeling session or guided dive, discovering vibrant coral reefs and diverse marine life."
      },
      {
        "label": "13:15",
        "text": "— Enjoy a delicious beach picnic or seaside lunch featuring local cuisine in a beautiful coastal setting."
      },
      {
        "label": "14:15",
        "text": "— Free leisure time with optional activities such as swimming, a beach walk, or a cultural visit with the local community."
      },
      {
        "label": "15:00",
        "text": "— Begin the boat journey back to Kilwa Masoko while enjoying the scenic coastal views."
      },
      {
        "label": "16:00",
        "text": "— Arrive at Kilwa Masoko port or your hotel, concluding your memorable day with a tour debrief and farewell. > The page notes: Times are approximate and may vary depending on tides, weather conditions, and group preferences."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 250
      },
      {
        "group": "2 people",
        "usd": 110
      },
      {
        "group": "3–5 people",
        "usd": 70
      },
      {
        "group": "6+ people",
        "usd": 45
      }
    ]
  },
  '14-day-tanzania-southern-highlands-wildlife-zanzibar-escape': {
    "ref": 48,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Songwe Airport",
        "text": "Begin your journey early in the morning from Dar es Salaam, the bustling coastal city of Tanzania. After breakfast, the drive passes Morogoro and Iringa with landscapes shifting from coastal plains to rolling hills. Lunch in Iringa, then evening arrival at Songwe.",
        "stay": "Utengule Coffee Lodge",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Ngozi Crater Lake, God's Bridge and the Kimondo Meteorite site",
        "text": "After breakfast, a guided hike to Ngozi Crater Lake, a volcanic formation surrounded by dense forest. The trail leads you to the crater rim, where you will be looking down on the green crater lake below. Then God's Bridge, a remarkable natural rock formation shaped over time by erosion and flowing water, and the Kimondo Meteorite site.",
        "stay": "Utengule Coffee Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Mbeya to Kitulo National Park",
        "text": "After breakfast, transport to Kitulo. The drive itself is a visual treat, with rolling hills and expansive landscapes guiding your way. Settle at camp surrounded by plains and mountain air.",
        "stay": "Maua Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day in Kitulo National Park",
        "text": "The park is famously known as the 'Serengeti of Flowers,' displaying colourful wildflowers and rare orchids depending on season. Enjoy guided walks across the open landscapes, allowing you to fully appreciate the park's beauty and tranquility. Picnic lunch during the exploration before a late afternoon return.",
        "stay": "Kitulo Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Kitulo to Mpanga Kipengere Game Reserve",
        "text": "After breakfast, scenic highland driving with a picnic lunch. On arrival, a guided visit to Kimani Waterfall where visitors enjoy the peaceful natural surroundings and surrounding landscape.",
        "stay": "Mpanga Kipengere Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Mpanga Kipengere to the Mufindi Highlands",
        "text": "After breakfast, continue to Mufindi. Rolling hills, misty forests, and endless tea plantations create a postcard-perfect setting. The cooler climate encourages relaxation.",
        "stay": "Mufindi Highland Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Full day in the Mufindi Highlands",
        "text": "Enjoy a relaxed day in the peaceful Mufindi Highlands. Options include guided forest walks, hiking, birdwatching, visiting tea plantations, horse riding, mountain biking, or fishing, or relaxing at the lodge and nature picnics.",
        "stay": "Mufindi Highland Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Mufindi to Ruaha National Park",
        "text": "After breakfast, transfer to Ruaha where the landscape transforms into vast, rugged savannah. Check-in and an afternoon game drive introduce one of Tanzania's wildest and least crowded parks, with early sightings of elephants, giraffes and predators.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Full day game drive in Ruaha",
        "text": "A full-day game drive with a packed lunch. Depending on the time of the year, the driver may drive far southern of the park to Usangu marsh, where you can sport the Roan and Sable antelopes.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Walking safari and game drive in Ruaha",
        "text": "After breakfast, a morning wilderness walking safari, one of the most exciting experiences in Tanzania, accompanied by armed rangers. Return to camp for full breakfast, then an afternoon game drive with a packed lunch. Ruaha is the largest park in Tanzania, with a size of 20,226 Square Kilometers. The Great Ruaha River features large numbers of hippos and crocodiles attracting lions, leopards, hunting dogs plus waterbuck, impala, giraffe, warthog, eland, zebra, and elephants.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Ruaha to Zanzibar",
        "text": "After breakfast, transfer to the airstrip for the scheduled domestic flight to Zanzibar. Hotel transfer on arrival, then relaxation on turquoise waters and white sands, with the afternoon free.",
        "stay": "Tembo House",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Zanzibar spice tour and Stone Town tour",
        "text": "After breakfast, explore Stone Town, a UNESCO World Heritage Site rich in culture and history, discovering carved doors, bustling markets, and centuries of Swahili, Arab, and European influences. A guided spice tour follows where guests see, smell, and taste Zanzibar's famous spices, gaining insight into why the island is known as the 'Spice Island.'",
        "stay": "Amani Beach Bungalow",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Beach relaxation in Zanzibar",
        "text": "After breakfast, you will enjoy a full day at leisure on the beautiful beaches of Zanzibar — soaking up the sun, taking a refreshing swim in the turquoise waters, or simply enjoying the peaceful rhythm of island life. Optional snorkeling, diving, dhow sailing, or visiting nearby islands, plus spa treatments.",
        "stay": "Amani Beach Bungalow",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Departure",
        "text": "After your delicious breakfast and checkout have a road drive from the hotel to Zanzibar Airport to catch your flight back home.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'explore-mikumi-ruaha-udzungwa-7-day-safari': {
    "ref": 49,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Mikumi and a Maasai village visit",
        "text": "Early morning pickup in Dar es Salaam, transfer to the train station for the 09:00 SGR train to Morogoro, arriving 11:40. A driver-guide meets you for the 2-hour drive to Mikumi. After lodge check-in, visit a local Maasai community to learn about timeless customs, distinctive dress, and daily rituals.",
        "stay": "Vuma Hill Tented Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive at Mikumi Park",
        "text": "A dawn wildlife drive targeting lions, elephants, giraffes, zebras and hippos during peak activity. Midday lunch break at a scenic spot or park lodge. The afternoon includes an optional excursion to the Mkata River Floodplain for water birds and photography.",
        "stay": "Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Mikumi to Ruaha and an evening game drive",
        "text": "Early breakfast, then a 6–7 hour road transfer south to Ruaha. Check-in and lunch at the lodge or tented camp. An afternoon and evening game drive offers chances to spot elephants, various antelopes, and active predators, with sunset views before dinner.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive at Ruaha",
        "text": "An early departure for a full-day game drive through Ruaha's rugged expanses, famous for staggering concentrations of elephants, lions, cheetahs, and elusive African wild dogs. Packed picnic lunch under a baobab. The afternoon continues across different habitats and river systems.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Walking safari and night game drive in Ruaha",
        "text": "Breakfast, then full-day game viewing. The Great Ruaha River features hippos and crocodiles alongside lions, leopards, hunting dogs, waterbuck, impala, giraffe, warthog, eland, zebra, elephants, Grant's gazelle, ostrich and cheetah. Early dinner, then a night game drive from 8 p.m. to midnight.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Ruaha to the Udzungwa Mountains",
        "text": "Breakfast, then a 4–5 hour drive to Udzungwa Mountains National Park. Lodge check-in, then rainforest ecosystem exploration. The afternoon includes an optional short trek or birdwatching for rare forest species.",
        "stay": "Hondo Hondo Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Udzungwa (Sanje Waterfalls hike) and return to Dar es Salaam",
        "text": "Breakfast with a packed lunch, then a 45-minute drive to the Udzungwa gate. The park walk offers chances to see primates — Mangabei and Udzungwa red colobus monkeys. After lunch, swim at the Sanje Waterfalls, then walk to the village. Transfer back to Dar es Salaam, arriving late evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 4711
      },
      {
        "group": "2 people",
        "usd": 3489
      },
      {
        "group": "3–4 people",
        "usd": 3080
      },
      {
        "group": "5–6 people",
        "usd": 2750
      }
    ]
  },
  '9-day-tanzania-safari-mikumi-ruaha-udzungwa-saadani': {
    "ref": 50,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Mikumi National Park",
        "text": "Pickup at an agreed Dar es Salaam location, lunch in Morogoro town, arrival at Mikumi around 2 p.m., then a sunset game drive. The park hosts elephants, lions, wild dogs, zebras, hyenas, buffalo, wildebeest, eland, hartebeest, crocodiles and lizards, with over 300 bird species documented.",
        "stay": "Vuma Hill Tented Camp / Camp Bastian / Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Mikumi to Ruaha National Park",
        "text": "An early morning game drive precedes breakfast at the lodge. Then travel to Iringa Town to visit the Isimila Stone Age Museum before continuing to Ruaha.",
        "stay": "Ikuka Luxury Tented Camp / Ruaha Hilltop Lodge / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day game drive at Ruaha",
        "text": "A sunrise game drive in the morning, with breakfast on return. The afternoon brings further game viewing in one of Tanzania's largest and most unspoiled parks.",
        "stay": "Ikuka Safari Camp / Ruaha River Lodge / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Wilderness walking safari and game drive at Ruaha",
        "text": "After breakfast, a guided walk with an armed ranger to observe animals, plants and river features for photography. Lunch and relaxation at the hotel, then an evening sunset game drive. The Great Ruaha River holds significant hippo and crocodile populations and attracts lions, leopards, hunting dogs, waterbuck, impala, giraffe, warthog, eland, zebra and elephants; Grant's gazelle, ostriches and cheetahs may appear on the plains.",
        "stay": "Ikuka Safari Camp / Ruaha River Lodge / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Ruaha to Udzungwa National Park",
        "text": "After breakfast, drive to Udzungwa, arriving late afternoon. A visit to Prince Bernard Waterfall and the village market is possible if time permits.",
        "stay": "Udzungwa Falls Lodge / Hondo Hondo Tented Camp / Twiga Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Udzungwa to Morogoro Town",
        "text": "Breakfast, then a full-day trek through the Udzungwa Mountains with a packed lunch, traversing the Prince Bernard and Sanje waterfalls. Picnic lunch in the bush; the trek features endemic red colobus monkeys and scenic views, with lunch at the Sanje Viewpoint before the descent and transfer.",
        "stay": "Nashera Hotel / New Morogoro Hotel / Arc Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Morogoro to Saadani National Park",
        "text": "After breakfast, travel to Saadani. Morning and afternoon activities include a game drive and a foot-walking safari, tracking giraffes through the bush before reaching a beach.",
        "stay": "Saadani Safari Lodge / The Vagabond Lodge / Tanapa Bandas or campsite",
        "meals": "Breakfast & Lunch"
      },
      {
        "label": "Day 8 — Full day at Saadani National Park",
        "text": "After breakfast, a boat excursion on the Wami River, described as probably the best boat safari in Tanzania. The river safari passes flamingo flocks at the estuary mouth before entering the river with abundant wildlife and birdlife. An afternoon return allows leisure and sunbathing on the Indian Ocean beach.",
        "stay": "Saadani Safari Lodge / The Vagabond Lodge / Tanapa Bandas or campsite",
        "meals": "Breakfast & Lunch"
      },
      {
        "label": "Day 9 — Saadani to Bagamoyo and Dar es Salaam",
        "text": "After breakfast, transfer to Saadani Village for a short cultural tour, then on to Bagamoyo for a historical tour of Tanzania's oldest coastal city-state, covering the historic slave marketplace, the Kaole Ruins, the old port and the first East African church. A final drive returns to Dar es Salaam.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'unforgettable-3-day-mikumi-national-park-safari-adventure': {
    "ref": 51,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Zanzibar to Dar es Salaam to Mikumi, with a Maasai visit",
        "text": "Early morning pick up from your hotel in Zanzibar and transfer to the Stone Town ferry station for your boat to Dar es Salaam which leave at 6:30 am. On arrival at Dar es slaam you will be picked up and transfer to the Train station form your fast train (SGR) to Morogoro Town. After meeting your driver-guide, depart to Mikumi National Park, arriving in time for lunch. After a rest, visit a Maasai village, where you can learn about the customs and traditions of the Maasai, described as a colourful tribe from Tanzania with a nomadic, traditional lifestyle.",
        "stay": "Camp Bastian",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive in Mikumi National Park",
        "text": "Morning after breakfast, with packed lunch full day games drive in the park. The vegetation encompasses woodland, swamp and grassland with two water holes, Mkata and Chamgore. You may encounter saddle-bill stork, hammer kop and malachite kingfisher plus monitor lizard and perhaps a python near the pools. After lunch proceed with afternoon game drives in the park a home to Elephant, Lion, Wild dog, Zebras, Hyena, Buffalo, Wildebeest, Eland, Hartebeest, Crocodile, Lizard and other residents.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Mikumi to Dar es Salaam to Zanzibar",
        "text": "Breakfast at your lodge, then leave the park and drive to Morogoro Train Station where you will take a afternoon train to Dar es salaam with a lunch stop at the restaurant in Dar es salaam. Then to the port for the boat back to Stone Town, where your driver transfers you to your Zanzibar hotel.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1492
      },
      {
        "group": "2 people",
        "usd": 970
      },
      {
        "group": "3–5 people",
        "usd": 730
      },
      {
        "group": "6–7 people",
        "usd": 680
      }
    ]
  },
  '3-day-magoroto-forest-adventure-retreat': {
    "ref": 52,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Magoroto Forest Estate",
        "text": "Pickup at an agreed Dar es Salaam location, then transport to Tanga-Muheza and the Magoroto Forest Estate. On arrival, hot lunch and swimming in the fresh water lake fed by natural springs. The evening includes a guided forest walk exploring the vegetation, endemic species and bird populations.",
        "stay": "Cottage",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day at Magoroto Forest",
        "text": "After breakfast, mountain biking along former plantation access roads — five documented trails accommodate varying fitness levels. After lunch, a guided walk to a waterfall where bathing is available.",
        "stay": "Cottage",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Magoroto Forest Estate to Dar es Salaam",
        "text": "After breakfast, a spice tour through the village cultivations featuring Cardamom, Black paper, Vanilla and Cloves. Hot lunch, then departure back to Dar es Salaam, arriving late evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1360
      },
      {
        "group": "2 people",
        "usd": 850
      },
      {
        "group": "3–5 people",
        "usd": 560
      },
      {
        "group": "6–7 people",
        "usd": 500
      }
    ]
  },
  '4-day-saadani-beach-safari': {
    "ref": 53,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Saadani",
        "text": "Depart Dar es Salaam in the morning from an agreed pickup point, travelling through Mandera village toward Saadani National Park. After check-in and lunch, an afternoon game drive introduces the park's diverse ecosystems, with immediate wildlife spotting against the Indian Ocean backdrop.",
        "stay": "Saadani Safari Lodge / Tent with a View / Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Boat safari and beach leisure",
        "text": "A morning boat excursion on the Wami River, described as probably the best boat safari in Tanzania. The safari passes flamingo flocks at the estuary mouth before entering the river with abundant wildlife and birdlife. Return for lunch, then an afternoon on the beach.",
        "stay": "Saadani Safari Lodge / Tent with a View / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Game drive and walking safari",
        "text": "A morning game drive precedes hot lunch and an afternoon of beach relaxation. The evening features a wilderness walking safari tracking wild animals and bird species through prime bush terrain.",
        "stay": "Saadani Safari Lodge / Tent with a View / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Saadani Park to Dar es Salaam",
        "text": "After breakfast, a cultural tour of historic Saadani Village to meet local residents and discover Swahili heritage and the area's history as a former trading port, then the return to Dar es Salaam, arriving by late afternoon.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '2-day-safari-saadani-park': {
    "ref": 54,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Saadani National Park",
        "text": "Pickup at an agreed Dar es Salaam location, then travel to Saadani. After hot lunch at the hotel and chill out on the Indian Ocean beach, an afternoon game drive through the park.",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Boat safari and walking in the wilderness",
        "text": "An early morning game drive at 05:30, returning for breakfast. Then a boat excursion on the Wami River, described as probably the best boat safari in Tanzania, observing flocks of flamingos and abundant wildlife. After lunch, return transport to Dar es Salaam in the late afternoon.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1030
      },
      {
        "group": "2 people",
        "usd": 620
      },
      {
        "group": "3–5 people",
        "usd": 413
      },
      {
        "group": "6–7 people",
        "usd": 380
      }
    ]
  },
  'budget-4-day-nyerere-national-park-safari-from-dar-es-salaam': {
    "ref": 55,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park",
        "text": "An early departure with a packed lunch en route. You then embark on a boat safari on the Rufiji, where you will see hippos and crocodiles in their natural habitat.",
        "stay": "Nyerere Green Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive at Nyerere",
        "text": "After breakfast, we set off for a full-day game drive in the Park. We take a picnic lunch to reach out further into the reserve without returning for lunch. Guests may spot elephants (the largest population in Tanzania), buffalos (also a large population), African wild dogs, lions, leopards, elands, bushbucks, giraffes, impalas, baboons, zebras, crocodiles, the greater kudus, and the rare Sable antelopes.",
        "stay": "Nyerere Green Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Another full day game drive in Nyerere",
        "text": "Leave early for an extended game drive into different sectors of the park to vary sightings. Enjoy a bush breakfast during the morning drive while focusing on species not yet seen or following up on previous sightings. The afternoon includes a late-afternoon drive to explore riverine areas, floodplains and woodlands with a sundowner stop.",
        "stay": "Nyerere Green Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Wilderness walking safari, Maasai visit, return to Dar es Salaam",
        "text": "Begin with a guided wilderness walking safari with an armed ranger to learn about tracks, plants, birds and smaller wildlife. After returning to camp, Visit a local Maasai/Mbunga community for a short village walk, cultural exchange and handicraft browsing. Then depart for Dar es Salaam by road or charter flight.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1730
      },
      {
        "group": "2 people",
        "usd": 1120
      },
      {
        "group": "3–5 people",
        "usd": 820
      },
      {
        "group": "6–7 people",
        "usd": 780
      }
    ]
  },
  '3-day-mikumi-safari-udzungwa-mountains-adventure': {
    "ref": 56,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Mikumi National Park, Maasai visit",
        "text": "Early morning pickup from your Dar es Salaam hotel and departure to Mikumi, arriving in time for lunch. After lunch and a short break at camp, a visit to a Maasai village to learn about customs and traditions. The Maasai are a colourful tribe from Tanzania with a nomadic, traditional lifestyle.",
        "stay": "Camp Bastian",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day at Mikumi, then the Udzungwa Mountains",
        "text": "After breakfast with a packed lunch, full-day game drives. Mikumi's vegetation includes woodland, swamp and grassland with two water holes, Mkata and Chamgore. Expect elephants, lions, wild dogs, zebras, hyenas, buffalo, wildebeest and crocodiles. Evening transfer to Udzungwa Mountains National Park.",
        "stay": "Udzungwa Forest Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Hiking Udzungwa to Sanje Waterfall, back to Dar",
        "text": "After breakfast, drive to the Udzungwa Mountain gate for hiking. You may see the Mangabei and Udzungwa red colobus monkeys if you are lucky. After lunch, swim at the Sanje waterfalls, then transfer back to Dar es Salaam, arriving late evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '5-day-safari-adventure-mikumi-nyerere-parks': {
    "ref": 57,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere (Selous) National Park",
        "text": "Early morning departure and a 4–5 hour scenic drive. After lodge check-in, an afternoon sunset boat safari on the Rufiji River offers hippo and crocodile viewing alongside waterfowl.",
        "stay": "Nyerere Tented Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive at Nyerere (Selous)",
        "text": "A dawn game drive targeting lions, elephants, leopards and wild dogs. Midday lodge break for lunch and relaxation. An afternoon expedition through wetlands and woodlands, with an optional night game drive for nocturnal species.",
        "stay": "Nyerere Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Transfer and walking safari to Mikumi National Park",
        "text": "An early departure for the 5–8 hour scenic drive to Mikumi. An afternoon walking safari led by a trained guide explores wildlife tracks, birdlife and vegetation, with evening sunset viewing.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive at Mikumi National Park",
        "text": "A sunrise game drive across productive wildlife zones including the Mkata Floodplain, Hippo Pools and Mtema Hill. Midday picnic lunch within the park. An afternoon exploring diverse ecosystems for lions, elephants, giraffes, zebras and impala, with an optional night safari.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Maasai community visit and return to Dar es Salaam",
        "text": "An early morning Maasai community visit near Mikumi for cultural insights into iconic cultural practices, ancestral traditions, and daily routines, then a comfortable 4–5 hour return drive with optional stops at craft markets and viewpoints.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 2179
      },
      {
        "group": "2 people",
        "usd": 1384
      },
      {
        "group": "3–5 people",
        "usd": 1249
      },
      {
        "group": "6–8 people",
        "usd": 1000
      }
    ]
  },
  '8-day-tanzania-safari-explore-nyerere-mikumi-ruaha-udzungwa': {
    "ref": 58,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park",
        "text": "A morning departure and 5–6 hour drive. After check-in, an afternoon riverboat safari along the Rufiji River observing hippos, basking crocodiles, and an array of vibrant bird species.",
        "stay": "Selous River Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive",
        "text": "After breakfast, a full-day game drive across the park's expanses. Morning scouting precedes a midday picnic lunch within the reserve, with afternoon exploration continuing before the evening return.",
        "stay": "Selous River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Nyerere to Mikumi National Park",
        "text": "After breakfast, a 7–9 hour journey to Mikumi. After check-in, the evening includes an authentic opportunity to learn about Maasai traditions, music, and daily customs directly from the community.",
        "stay": "Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive in Mikumi National Park",
        "text": "A post-breakfast game drive showcasing the park's highlights, scouting for lions, elephants, and zebras. Midday picnic lunch, then afternoon exploration of different habitats.",
        "stay": "Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Mikumi to Ruaha National Park",
        "text": "After breakfast, a 5–6 hour transfer. After afternoon arrival and refreshment, the evening offers a rare opportunity to track active leopards, spot bush babies jumping through the canopy, and experience Ruaha's thriving nightlife.",
        "stay": "Ikuka Safari Camp / Ruaha Hilltop Lodge / Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day game drive in Ruaha National Park",
        "text": "An extended full-day drive across Ruaha's sweeping landscapes, tracking elephants, prides of lions, and a rich variety of plains game, with a midday scenic picnic lunch within the park and a sunset return.",
        "stay": "Ruaha River Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Morning wilderness walking safari in Ruaha, then to Udzungwa",
        "text": "A morning walk with a professional ranger studying wildlife tracks, vegetation, and ecosystem dynamics up close. After midday lodge lunch, a 7–8 hour transfer to the Udzungwa Mountains, arriving in the evening.",
        "stay": "Udzungwa Forest Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Hiking to Sanje Waterfall and return to Dar es Salaam",
        "text": "A post-breakfast hike to the iconic Sanje Waterfall with sweeping panoramic views and the cool mist of the falls, then a packed lunch. A 5–6 hour road journey returns travellers to Dar es Salaam by evening for an airport transfer or overnight in the city.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '17-day-safari-adventure-and-relaxation-on-mafia-island': {
    "ref": 59,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival in Dar es Salaam",
        "text": "Hotel transfer for overnight rest, allowing time to relax after your journey, settle into your surroundings, and prepare for the exciting safari adventure ahead.",
        "stay": "Chelsea Hotel"
      },
      {
        "label": "Days 2–5 — Ruaha National Park",
        "text": "Fly to Ruaha for three nights, with daily game drives through open country, with wildlife including lions, elephants, and a rich variety of bird species.",
        "stay": "Asanja Ruaha Ndembo"
      },
      {
        "label": "Day 6 — Journey to Mikumi National Park",
        "text": "Drive from Ruaha to Mikumi. On arrival, guests check in at your lodge or camp and relax for an overnight stay surrounded by nature.",
        "stay": "Vuma Hill Tented Camp"
      },
      {
        "label": "Day 7 — Mikumi National Park game drive",
        "text": "A day on a game drive in Mikumi National Park, exploring its vast savannahs and rich wildlife, with chances to spot zebras, giraffes, elephants, and many other animals with the Mkata floodplain open around you."
      },
      {
        "label": "Day 8 — Udzungwa Mountains hiking",
        "text": "A full-day excursion in Udzungwa Mountains National Park, hiking through lush tropical forests rich in biodiversity, discovering unique flora and fauna along the trails and rewarded with waterfalls and stunning panoramic views."
      },
      {
        "label": "Day 9 — Transfer to Nyerere National Park",
        "text": "Drive from Mikumi to Nyerere and check in to Rufiji River Camp, one of Tanzania's most wilderness areas."
      },
      {
        "label": "Day 10 — Full day game drive in Nyerere National Park",
        "text": "After breakfast, a full-day game drive in Nyerere National Park, exploring its vast wilderness and rich wildlife. The park hosts large herds of elephants and buffalo, as well as rare wild dogs, along with commonly seen species such as lions, giraffes, zebras, impalas, bushbucks, elands, kudus, baboons, crocodiles, and hippos."
      },
      {
        "label": "Day 11 — Full day boat safari",
        "text": "A boat journey on the Rufiji River with a light breakfast as you cruise along the tranquil waters, observing the lush landscapes and wildlife. Through the morning, observe hippos, crocodiles, and various bird species along the riverbanks, continuing through Nzelekea, Siwandu, and Mzizi Mia lakes where elephants and buffalo come to drink. A picnic lunch on the boat or at a scenic spot along the shore, then explore lesser-travelled channels, rich in unique ecosystems before returning at sunset."
      },
      {
        "label": "Day 12 — Wilderness walking safari and Maasai visit",
        "text": "Begin before dawn for a 4–5 hour guided wilderness walking safari in Nyerere National Park, tracking birds and small-to-medium mammals through miombo woodlands and floodplains with expert ranger interpretation. Return midday, then visit Mloka Maasai village in the late afternoon for a 2–3 hour cultural experience of song, dance, homestead tours, beadwork demonstrations and sunset views."
      },
      {
        "label": "Day 13 — Road trip to Nyamisati",
        "text": "Drive to Nyamisati, a charming coastal village, where you will prepare for your boat transfer to Mafia Island. Enjoy the scenic journey as you transition from the mainland to this peaceful island paradise."
      },
      {
        "label": "Day 14 — Mafia Island",
        "text": "Transfer to Mafia Beach Lodge."
      },
      {
        "label": "Days 15–16 — Relaxation on Mafia Island",
        "text": "Arrive at Mafia Island and check in to your beachfront accommodation. Spend your days relaxing on white-sand beaches, snorkelling or diving among vibrant coral reefs, and enjoying the island's peaceful atmosphere. Optional boat trips to explore secluded beaches or visit local villages for cultural experiences."
      },
      {
        "label": "Day 17 — Mafia Island to Dar es Salaam",
        "text": "Transfer to the airport for your flight to Dar es Salaam, then check in at terminal 3 for your international flight ready for your journey back home."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '5-day-trekking-adventure-in-udzungwa-mountains-national-park': {
    "ref": 60,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Udzungwa",
        "text": "Pickup from an agreed Dar es Salaam location to TAZARA station for the train to Mangula Village station. The roughly 6-hour route passes through Kazimzumbwe forest, savannah-wooded plains, Nyerere National Park, and tunnels into Udzungwa. Evening wildlife observation is possible in the Selous Game Reserve if timing permits. Arrival at Mang'ula Halt at 21:45, then transfer to the accommodation.",
        "stay": "Twiga Campsite",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Hiking to the Sanje Waterfalls",
        "text": "After breakfast, a guided 5–6 hour hike through green rainforest to the Sanje waterfalls. Wildlife may include the rare Iringa red colobus monkey, among ancient trees up to 200 years old.",
        "stay": "Twiga Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Hiking the Mwanihana Trail",
        "text": "Transfer to Sonjo village to begin the Mwanihana trek accompanied by an armed park ranger because of elephant and buffalo presence. The guide explains forest tracks, signs and medicinal plants. Trekkers reach Njia Ya Panda (the climbing path) and descend to the next camp.",
        "stay": "Njia Panda Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Trekking Mwanihana Peak (2,150 m)",
        "text": "Trek through successive forest types — miombo woodland, lowland forest, sub-mountain forest, highland plateau and montane forest — progressing to bare rock and grassy summit areas, with views over the Kilombero Valley.",
        "stay": "Njia Panda Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Udzungwa Mountains, return to Dar es Salaam",
        "text": "Early breakfast, then descent to the gate and resort for a shower and refreshments. Pickup for the return transfer to Dar es Salaam or continuation with customised programmes.",
        "meals": "Lunch & Dinner"
      }
    ],
    "alsoIncluded": [
      "SGR train tickets",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '14day-luxury-safari-zanzibar': {
    "ref": 61,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival in Dar es Salaam",
        "text": "A warm welcome at Julius Nyerere International Airport and hotel transfer. After check-in, rest or explore local dining showcasing Tanzanian cuisine.",
        "stay": "Hyatt Regency Dar es Salaam or The Kilimanjaro",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Fly to Ruaha National Park",
        "text": "After breakfast, a 1.5-hour scenic flight to Ruaha, then transfer to Ikuka Safari Camp. An afternoon game drive explores Ruaha's vast landscapes, abundant wildlife, and famous elephant populations.",
        "stay": "Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Ruaha National Park",
        "text": "The day begins with a wilderness walking safari introducing the park's unique flora, fauna, and hidden natural wonders. After a leisurely lunch, an evening game drive as wildlife emerges as temperatures cool.",
        "stay": "Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Ruaha National Park",
        "text": "A morning game drive searching for iconic wildlife, then lunch and relaxation at the lodge. Evening options include spa treatments or lodge amenities, followed by a night game drive exploring nocturnal wildlife.",
        "stay": "Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Ruaha National Park",
        "text": "Morning game drives offer chances to spot lions, leopards, and a variety of bird species. Guests may choose guided walking safaris or cultural village visits. An afternoon game drive captures sunset views over the vast savannah.",
        "stay": "Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Fly to Nyerere National Park",
        "text": "After breakfast, a short 1-hour scenic flight to Nyerere and the Roho ya Selous lodge. An afternoon game drive explores this vast wilderness, known for its rich biodiversity, rivers and open country.",
        "stay": "Roho ya Selous",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Nyerere National Park",
        "text": "An early breakfast precedes a morning game drive spotting elephants, buffalo, lions, and various bird species while guides share behavioural insights. A midday return allows lunch and leisure — swimming or spa treatments. An afternoon game drive explores more terrain, with optional night activities.",
        "stay": "Roho ya Selous",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Nyerere National Park: full day boat safari",
        "text": "After early breakfast, a full-day boat safari along the Rufiji River. Expert guides share ecosystem knowledge while travellers observe hippos, crocodiles, elephants, and a variety of bird species including fish eagles and kingfishers. A scenic picnic lunch along the river, with afternoon exploration continuing.",
        "stay": "Roho ya Selous",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Nyerere National Park",
        "text": "Morning and afternoon game drives showcase the park's rich biodiversity, including hippos, crocodiles, elephants, and a wide variety of bird species. Guided nature walks and community interactions provide deeper understanding of the landscape and local traditions.",
        "stay": "Roho ya Selous",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Fly to Zanzibar Island",
        "text": "After breakfast, a scenic 1.5-hour flight to Zanzibar and transfer to a beachfront resort. Afternoon options include the beaches or nearby Stone Town's historic charm, with dinner featuring long views over the Indian Ocean.",
        "stay": "The Residence Zanzibar",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 11–13 — Zanzibar Island",
        "text": "White sandy beaches and crystal-clear waters with optional snorkelling, diving or spice plantation visits. Guided Stone Town tours explore the history, narrow streets and vibrant markets, and cultural experiences include visiting local artisans or attending traditional music and dance performances.",
        "stay": "The Residence Zanzibar Luxury Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Departure from Zanzibar",
        "text": "A relaxed breakfast, free time for shopping, beach walks or ocean relaxation, then transfer to Abeid Amani Karume International Airport.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'explore-kazimzumbwi-forest': {
    "ref": 62,
    "kind": "hours",
    "entries": [
      {
        "label": "07:00",
        "text": "— Departure from Dar es Salaam. Enjoy a scenic 45–60 minute drive to Pugu Kazimzumbwi Nature Forest Reserve."
      },
      {
        "label": "08:00",
        "text": "— Arrival at Pugu Kazimzumbwi Nature Forest Reserve and meeting with your local guide for a short briefing."
      },
      {
        "label": "08:15",
        "text": "— Guided nature walk through lush forest trails while learning about unique plants, birds, and forest ecology."
      },
      {
        "label": "10:00",
        "text": "— Birdwatching experience at selected spots to observe and identify various native bird species."
      },
      {
        "label": "11:00",
        "text": "— Adventure activities (optional): sport fishing or kayaking in calm natural surroundings."
      },
      {
        "label": "12:30",
        "text": "— Visit to the bat cave and learning about its ecological importance in the forest ecosystem."
      },
      {
        "label": "13:30",
        "text": "— Picnic lunch in a scenic natural spot surrounded by forest views and fresh air."
      },
      {
        "label": "14:30",
        "text": "— Scenic hike along additional forest trails with opportunities to spot monkeys and small wildlife."
      },
      {
        "label": "16:00",
        "text": "— Optional cultural experience with nearby communities to learn about local traditions and heritage."
      },
      {
        "label": "17:00",
        "text": "— Departure back to Dar es Salaam after an enriching nature experience."
      },
      {
        "label": "18:00",
        "text": "— Arrival in Dar es Salaam, marking the end of your Pugu Kazimzumbwi day trip."
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'day-trip-safari-saadani-park': {
    "ref": 63,
    "kind": "hours",
    "entries": [
      {
        "label": "05:00",
        "text": "— Departure from Dar es Salaam in a comfortable safari vehicle for the scenic 2.5–3 hour drive."
      },
      {
        "label": "07:30",
        "text": "— Arrival at Saadani National Park, entry formalities, and first views of the coastal wildlife environment."
      },
      {
        "label": "08:00",
        "text": "— Morning game drive through the park's diverse landscapes, spotting elephants, giraffes, zebras and other wildlife."
      },
      {
        "label": "11:30",
        "text": "— Boat safari on the Wami River, observing hippos, crocodiles and bird species including kingfishers and fish eagles."
      },
      {
        "label": "13:00",
        "text": "— Picnic lunch at a scenic spot inside the park."
      },
      {
        "label": "14:00",
        "text": "— Afternoon game drive exploring different areas of Saadani."
      },
      {
        "label": "16:00",
        "text": "— Optional visit to Saadani Village for cultural interaction and insight into local coastal life."
      },
      {
        "label": "17:00",
        "text": "— Departure and return journey to Dar es Salaam."
      },
      {
        "label": "20:00",
        "text": "— Arrival in Dar es Salaam."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 850
      },
      {
        "group": "2 people",
        "usd": 480
      },
      {
        "group": "3–4 people",
        "usd": 365
      },
      {
        "group": "5–7 people",
        "usd": 300
      }
    ]
  },
  'experience-a-day-safari-adventure-from-dar-es-salaam-to-mikumi-park': {
    "ref": 64,
    "kind": "prose",
    "entries": [],
    "prose": "Pickup from your Dar es Salaam hotel at 05:00. Board the SGR train departing 06:00, arriving in Morogoro by 07:40. Your safari guide meets you for the two-hour drive to Mikumi National Park. After checking in, breakfast at the park restaurant, then morning game drives to observe the abundant wildlife. A midday lunch break at the park restaurant. Afternoon exploration continues with further game drives. Depart by 16:00 to catch the 19:25 evening train back to Dar es Salaam, arriving around 21:10 with hotel transfer included.",
    "alsoIncluded": [
      "SGR train tickets",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 702
      },
      {
        "group": "2 people",
        "usd": 363
      },
      {
        "group": "3–5 people",
        "usd": 279
      },
      {
        "group": "6–8+ people",
        "usd": 230
      }
    ]
  },
  'day-trip-safari-nyerere-park': {
    "ref": 65,
    "kind": "hours",
    "entries": [
      {
        "label": "05:00",
        "text": "— Departure from Dar es Salaam with your guide for a scenic sunrise drive through the Tanzanian countryside."
      },
      {
        "label": "09:30",
        "text": "— Arrival at Nyerere Park with a brief orientation and park entry formalities."
      },
      {
        "label": "10:00",
        "text": "— Morning game drive exploring the ecosystems to spot lions, elephants and giraffes with expert guidance."
      },
      {
        "label": "13:00",
        "text": "— Picnic lunch at a designated scenic spot inside the park."
      },
      {
        "label": "14:00",
        "text": "— Afternoon exploration continuing the game drive, or a guided nature walk for birds and flora."
      },
      {
        "label": "16:30",
        "text": "— Visit a scenic viewpoint for landscape photography."
      },
      {
        "label": "17:30",
        "text": "— Departure, beginning the return journey as sunset approaches."
      },
      {
        "label": "22:00",
        "text": "— Drop-off at the original pickup point."
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'conquer-mwanihama-a-thrilling-3-day-journey-through-the-udzungwa-mountains': {
    "ref": 66,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Njia Panda Campsite",
        "text": "Depart via SGR train from Dar es Salaam toward Morogoro with scenic countryside views. On arrival, a driver transfers participants roughly four hours to Udzungwa National Park. The trek then continues 12 km to Njia Panda Campsite through diverse terrain. After about six hours of hiking, arrival at camp, where a hearty dinner prepared by your cook and evening relaxation under the stars conclude the day.",
        "stay": "Njia Panda Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Trek to Mwanihana Peak (2,150 m)",
        "text": "An early start after breakfast for the challenging but rewarding ascent, with chances to observe wildlife and plant species unique to the Udzungwa Mountains. At the peak, trekkers enjoy panoramic views of the surrounding mountains and valleys. After the views and photographs, the descent returns to Njia Panda Campsite, where dinner and campfire reflection conclude the day.",
        "stay": "Njia Panda Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Return to Dar es Salaam or Morogoro",
        "text": "After breakfast, pack and trek down from Njia Panda Campsite to the park entrance, retracing the route through the forest. At the entrance, the driver transports participants back to either Dar es Salaam or Morogoro.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Mountain crew, including porters",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '4-day-safari-explore-magoroto-forest-saadani-park': {
    "ref": 67,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Magoroto",
        "text": "Depart Dar es Salaam and journey to Magoroto. After checking in, you'll participate in a bike tour around the local village. This is an excellent opportunity to interact with villagers and enjoy the local culture and landscape.",
        "stay": "Magoroto Lakeside Cabin",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day at Magoroto Forest",
        "text": "Day 2 is dedicated to exploring Magoroto Forest. You'll begin with a guided hike to a beautiful waterfall, where you can enjoy the natural surroundings and take photographs. The day continues with birdwatching and a spice tour to learn about the cultivation and processing of different spices, followed by swimming and fishing.",
        "stay": "Magoroto Lakeside Cabin",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Magoroto to Saadani via Pangani",
        "text": "You'll travel from Magoroto to Saadani, passing through the historic town of Pangani. On arrival at Saadani National Park, check in and head out on a game drive to spot wildlife such as elephants and lions.",
        "stay": "A Tent With A View Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day at Saadani National Park",
        "text": "Throughout the day, you'll explore the park and enjoy sightings of wildlife, including giraffes, buffaloes, and crocodiles. In the evening, you'll experience a river boat safari on the Wami River, where you can look for hippos, crocodiles, and a variety of bird species.",
        "stay": "A Tent With A View Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Saadani back to Dar es Salaam",
        "text": "You'll set out for an early morning game drive to catch the wildlife in their morning routines. Afterward, you'll return to the lodge for breakfast and prepare for your departure. In the afternoon, you'll drive back to Dar es Salaam, arriving in the evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'day-trip-wildlife-safari-to-ruaha-from-iringa': {
    "ref": 68,
    "kind": "prose",
    "entries": [],
    "prose": "Visitors are collected in Iringa and travel southwest toward Ruaha, taking in highland vistas with photo stops as needed. At the park gate, formalities are completed and an experienced guide briefs the group on the day's activities and wildlife expectations. The **morning game drive** traverses varied ecosystems — plains, riverine woodlands and baobab areas — searching for elephants, lions, giraffes, kudu, impala and birds, with the guide adjusting routes based on recent animal activity. A **midday break** at a shaded picnic location within the park, where travellers eat, rest and observe birds or talk with the guide. Short nature walks may be permitted depending on conditions. **Afternoon explorations** target different park sectors, focusing on predators and water-source activity during golden-hour light, with the guide selecting strategic vantage points. The **return journey** to Iringa begins as daylight fades, with brief stops for refreshments or stretching at scenic outlooks, ending at the hotel or agreed location.",
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 710
      },
      {
        "group": "2 people",
        "usd": 356
      },
      {
        "group": "3–5 people",
        "usd": 250
      },
      {
        "group": "6–8 people",
        "usd": 220
      }
    ]
  },
  'ruaha-2-day-safari-from-iringa': {
    "ref": 69,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Iringa town to Ruaha National Park",
        "text": "A morning pickup from Iringa for the 4–5 hour drive. Arriving around midday, enter the park, check in at the lodge or camp and have lunch. The afternoon features a guided game drive with potential sightings of elephants, lions, leopards and buffalo, then return to the lodge in the evening.",
        "stay": "Tanapa Bandas / Ruaha River Lodge / Ikuka Safari Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Ruaha National Park to Iringa town",
        "text": "Start with an early morning sunrise game drive, the best time for wildlife viewing. In the afternoon, another game drive or visits to scenic locations such as the Ruaha and Mdonya Rivers. By late afternoon, transfer back to Iringa, arriving by evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-safari-adventure-at-saadani-national-park': {
    "ref": 70,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival at Saadani and game drive",
        "text": "Guests arrive in the morning and settle into their lodge where the bush meets the ocean. After an orientation meeting, an afternoon game drive focuses on tracking elephants, giraffes and predators across the coastal plains, ending with sunset views and dinner at the lodge.",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Wami River boat ride and village visit",
        "text": "An early morning river boat safari showcases hippos, crocodiles and bird species. After a midday rest, a visit to a local village experiencing Swahili culture and rural traditions. An optional night game drive or sunset relaxation concludes the day.",
        "stay": "Tanapa Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 3 — Nature walk, game drive and departure",
        "text": "A guided morning walking safari explores flora and smaller wildlife with a ranger. After checkout, a final midday game drive through the park precedes departure from Saadani.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1705
      },
      {
        "group": "2 people",
        "usd": 1097
      },
      {
        "group": "3–4 people",
        "usd": 894
      },
      {
        "group": "5–8 people",
        "usd": 732
      }
    ]
  },
  '6-day-midrange-safari-nyerere-mikumi-udzungwa': {
    "ref": 71,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Nyerere National Park",
        "text": "Morning travel from Dar es Salaam and settling into the accommodation. The evening features a scenic boat safari on the Great Rufiji River observing hippos, crocodiles and bird species, followed by a gourmet dinner under starlit skies.",
        "stay": "Nyerere Tented Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day game drive at Nyerere National Park",
        "text": "An early start for full-day game driving with expert guides offering wildlife insights and stories. Packed lunch in the wilderness with birdwatching throughout.",
        "stay": "Nyerere Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Nyerere to Mikumi National Park",
        "text": "After breakfast, depart for Mikumi. Check in, have lunch, then a cultural tour at a nearby Maasai village featuring traditional cooking and customs.",
        "stay": "Camp Bastian",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day game drive at Mikumi National Park",
        "text": "A full-day game drive observing varied wildlife and landscapes with expert guide assistance on species identification and behaviour. Late afternoon travel to an eco-friendly lodge in the Udzungwa Mountains.",
        "stay": "Udzungwa Forest Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full day hiking to Sanje Waterfall",
        "text": "After breakfast, hike to the Sanje Waterfall with trail views, exploring the diverse flora and fauna with a picnic lunch amidst nature, then an evening return for gourmet dining and relaxation.",
        "stay": "Udzungwa Forest Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Udzungwa Mountains to Dar es Salaam",
        "text": "Depart after breakfast for Dar es Salaam. En route, engage in wildlife research or conservation initiatives.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-luxury-safari-to-mikumi-from-dar-es-salaam': {
    "ref": 72,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Morogoro (SGR) to Mikumi, evening game drive",
        "text": "An early departure from Dar es Salaam via the Standard Gauge Railway to Morogoro, with luggage support included. On arrival, a private safari vehicle provides a scenic transfer to Mikumi National Park with comfort stops. After checking into the luxury lodge/tented camp and lunch, an afternoon game drive timed for prime viewing and a sundowner at sunset, followed by a gourmet dinner.",
        "stay": "Mikumi Wildlife Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full-day game drives and Maasai village visit",
        "text": "The day begins before sunrise with a morning game drive during peak wildlife activity. A midday return allows brunch and optional pool relaxation or guided walks. An afternoon game drive explores further habitats and photo opportunities. Late afternoon brings an authentic cultural experience visiting a nearby Maasai community.",
        "stay": "Mikumi Wildlife Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Morning game drive, transfer to Morogoro, SGR to Dar es Salaam",
        "text": "A final dawn game drive captures last sightings and morning light. After breakfast and checkout, return to Morogoro with comfort stops, arriving for the evening SGR train to Dar es Salaam, with luggage assistance and hotel drop-off.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 2208
      },
      {
        "group": "2 people",
        "usd": 1426
      },
      {
        "group": "3–5 people",
        "usd": 1204
      },
      {
        "group": "6–7+ people",
        "usd": 1086
      }
    ]
  },
  'explore-choma-waterfall-a-thrilling-day-trip-adventure-in-uluguru-mountains': {
    "ref": 73,
    "kind": "hours",
    "entries": [
      {
        "label": "09:10 — Pick-up at the SGR station",
        "text": "Meet your guide for the transfer to the Rock Garden starting point."
      },
      {
        "label": "10:00 — Hiking to Choma Waterfall",
        "text": "An exhilarating 3-4 hour hike with views of Morogoro town and the Uluguru Mountains, and photography opportunities."
      },
      {
        "label": "13:30 — Experience nature",
        "text": "Take in the waterfall surroundings while the guide shares insights about the local flora and fauna."
      },
      {
        "label": "15:00 — Return trek",
        "text": "Walk back to the starting point with more scenic viewing."
      },
      {
        "label": "16:00 — Return to the SGR station",
        "text": "Drive back, concluding the adventure.",
        "stay": "none",
        "meals": "picnic lunch"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 90
      },
      {
        "group": "2 people",
        "usd": 78
      },
      {
        "group": "3–5 people",
        "usd": 52
      },
      {
        "group": "6+ people",
        "usd": 45
      }
    ]
  },
  'bagamoyo-day-trip-explore-historical-tanzania': {
    "ref": 74,
    "kind": "hours",
    "entries": [
      {
        "label": "07:00 — Departure from Dar es Salaam",
        "text": "Head north along the coast toward Bagamoyo (about a 2-hour drive)."
      },
      {
        "label": "09:00 — Arrival and the Kaole Ruins",
        "text": "Explore the ruins (09:10–09:40), wandering through 13th-century Islamic mosques and ancient tombs while learning about their deep archaeological significance."
      },
      {
        "label": "09:50 — Historic Bagamoyo church",
        "text": "Visit the historic Catholic Mission and Church built in 1868, the sacred shrine and cemetery built by formerly enslaved people, and discover its regional historical importance."
      },
      {
        "label": "10:30 — The Old Boma",
        "text": "Stop at The Old Boma, the iconic German colonial administrative headquarters, and learn fascinating stories about its architectural history, its role during the colonial era, and its standing today."
      },
      {
        "label": "11:00 — Traditional Swahili lunch",
        "text": "A delicious, authentic lunch at a local restaurant, featuring traditional Tanzanian cuisine and coastal Swahili flavors."
      },
      {
        "label": "12:15 — TaSUBa (College of Arts)",
        "text": "Learn about the preservation of traditional Tanzanian arts and music, and enjoy live student performances or rehearsals if available."
      },
      {
        "label": "13:00 — Bagamoyo Caravan Serai Museum",
        "text": "Explore the museum documenting the East African caravan routes and the harrowing history of the transatlantic slave trade, and view nearby landmarks including the landmark Anglican Church of the Holy Cross."
      },
      {
        "label": "14:15 — Beach relaxation and local markets",
        "text": "Stroll through vibrant local markets to shop for handmade crafts or relax along the beach."
      },
      {
        "label": "15:15 — Return journey to Dar es Salaam,",
        "text": "arriving around 17:30 depending on traffic."
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'wc01-4-days-gombe-fly-in-safari-chimpanzee-trekking-tour': {
    "ref": 75,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam Airport to Kigoma to Gombe National Park",
        "text": "Depart Dar es Salaam at 07:30 on an Air Tanzania flight to Kigoma, arriving 09:30. A private motorboat transfers visitors to Gombe National Park (a one-hour journey). On arrival, check in for lunch and rest.",
        "stay": "Gombe Rest House",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Chimpanzee tracking and forest walk",
        "text": "After breakfast, morning chimpanzee tracking. Gombe Stream National Park's main attraction is obviously the chimpanzee families that live and are protected inside the park's boundaries. Beyond chimpanzees, the park hosts colobus monkeys, baboons, forest pigs, dik-dik and diverse tropical birds.",
        "stay": "Gombe Forest Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Chimpanzee tracking and boat safari",
        "text": "Breakfast precedes morning game viewing and chimpanzee tracking, followed by a climb to the Kakombe waterfalls. After lunch, an evening boat excursion to Mwamgongo fishing village for cultural exploration — observing fishing, palm oil extraction, embroidery, boat making and the chief's palace, and experiencing the traditional Ha Dance.",
        "stay": "Gombe Forest Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Gombe Park to Kigoma to Dar es Salaam",
        "text": "An early breakfast concludes the park experience before the motorboat back to Kigoma for the 10:10 flight to Dar es Salaam, with airport shuttle to lodgings or onward connections.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'wc02-mahale-chimpanzee-safari': {
    "ref": 76,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Kigoma Town",
        "text": "Fly to Kigoma and check in at your hotel. The evening offers a guided city tour through the local market, the Tanzania railway station and the MV Liemba.",
        "stay": "Kigoma Hilltop or Mahale Classic Lodge",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Kigoma Town to Mahale Mountains National Park",
        "text": "After breakfast, drive 195 km (about 6 hours) to the Mahale Mountains National Park headquarters, then a 30-minute fibreglass boat ride to your lodging. Evening leisure at the Lake Tanganyika beach and a visit to the hippo pool at sunset. The park features three biotopes: tropical rainforest, savanna and miombo forest wildlife.",
        "stay": "Mahale Tanapa Bandas / Chimpanzee Safari Camp / Nomad Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Chimpanzee tracking in Mahale",
        "text": "Morning and afternoon chimpanzee tracking in the forest. Mahale houses 700 to 1,000 chimps in different communities; the habituated Mimikere community has roughly 80 individuals studied since 1965. Evening hikes search for other forest primates including vervet, blue, red-tailed and red colobus monkeys. Over 200 bird species have been recorded here.",
        "stay": "Mahale Tanapa Bandas / Chimpanzee Safari Camp / Nomad Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Second chimpanzee tracking in Mahale",
        "text": "Track more chimpanzees after breakfast. The park hosts forest and water birds including crowned eagles, scaly francolins, crested guinea fowl, Ross's turaco, giant kingfisher and the globally threatened Kungwe apalis. Evening swimming at Lake Tanganyika.",
        "stay": "Mahale Tanapa Bandas / Chimpanzee Safari Camp / Nomad Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Mahale to Ruaha National Park",
        "text": "Transfer by boat to the airstrip for a light aircraft flight to Ruaha. Lunch at the lodge; the evening offers short game drives or relaxation.",
        "stay": "Ruaha Tanapa Bandas / Ruaha River Camp / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Full day game drive in Ruaha National Park",
        "text": "Observe roan and sable antelope, hippo, crocodile, waterbuck, reedbuck and buffalo at the river. Predators including lion, leopard, hyena, wild dog and jackal hunt here, alongside numerous antelope species and migratory birds.",
        "stay": "Ruaha Tanapa Bandas / Ruaha River Camp / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Ruaha National Park to Dar es Salaam",
        "text": "After early breakfast, transfer back to Dar es Salaam, arriving late evening.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'wc03-4-days-mahale-mountains-safari': {
    "ref": 77,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Kigoma town to Mahale Mountains Park",
        "text": "Pickup from Kigoma town with a 6-hour drive to the Bilenge headquarters, then a fibreglass boat transfer to the Kasiana area accommodation, with evening relaxation at the Lake Tanganyika beach.",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Chimpanzee tracking in Mahale Mountains National Park",
        "text": "Morning and afternoon chimpanzee tracking featuring the habituated Mimikere community (roughly 80 individuals, studied since 1965). An evening mountain hike seeks vervet, blue, red-tailed, red colobus and the endemic Angolan black-and-white colobus. Over 200 bird species documented.",
        "stay": "Mahale Tanapa Bandas / Chimpanzee Safari Camp / Nomad Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Another chimpanzee tracking day in Mahale",
        "text": "More forest chimpanzee tracking, with chances to see crowned eagles, scaly francolin, crested guinea fowl, Ross's turaco, giant kingfisher and the globally threatened Kungwe apalis. Evening swimming at the Lake Tanganyika beach.",
        "stay": "Mahale Tanapa Bandas / Chimpanzee Safari Camp / Nomad Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Mahale Mountains National Park to Kigoma town",
        "text": "Boat transfer to the headquarters, meet the driver, and return to Kigoma Town, concluding at home, the airport or the railway station.",
        "meals": "Breakfast, lunch, dinner"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-safari-from-dar-es-salaam-to-wamimbiki-reserve': {
    "ref": 78,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Wamimbiki Game Reserve",
        "text": "An early departure toward the reserve. On arrival, an afternoon canoe safari along the Wami River exploring wetlands and observing aquatic wildlife and birdlife. The evening features a night game drive to spot nocturnal animals such as leopards, hyenas and other elusive species under the stars.",
        "stay": "Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Full day at Wamimbiki: game drive and sport fishing",
        "text": "Morning and afternoon game drives spotting elephants, giraffes, buffalo, antelopes and bird species. During the day, sport fishing targeting tigerfish, catfish and tilapia — perfect for anglers seeking adventure and relaxation.",
        "stay": "Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 3 — Wilderness walking safari, back to Dar es Salaam",
        "text": "An early morning guided walking safari with an armed ranger, inspecting wildlife tracks and learning about local plants. After breakfast, final game viewing before departing for Dar es Salaam.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1838
      },
      {
        "group": "2 people",
        "usd": 1162
      },
      {
        "group": "3–4 people",
        "usd": 937
      },
      {
        "group": "5–7 people",
        "usd": 784
      }
    ]
  },
  '5-days-mahale-mountain-national-park-safari-from-dar-es-salaam': {
    "ref": 79,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Kigoma Town",
        "text": "Pickup from a designated Dar es Salaam location, transfer to Julius Nyerere International Airport for the 14:40 flight to Kigoma, arriving 17:00. Meet the driver and transfer to the hotel.",
        "stay": "Mahale Classic Inn",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Kigoma Town to Mahale Mountains National Park",
        "text": "Pickup from Kigoma, a 6-hour drive to the Bilenge headquarters, then a fibreglass boat to the Kasiana area and check-in. Evening relaxation at the Lake Tanganyika beach.",
        "stay": "Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Chimpanzee tracking in Mahale",
        "text": "Morning and afternoon chimpanzee tracking. The park houses 700–1,000 chimpanzees in different communities; the habituated Mimikere community (studied since 1965) has roughly 80 individuals. The evening includes mountain hiking to observe vervet, blue, red-tailed and red colobus primates. Over 200 bird species inhabit the park.",
        "stay": "Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Another chimpanzee tracking day in Mahale",
        "text": "Post-breakfast forest chimpanzee tracking. The park features numerous forest and water birds including crowned eagles, scaly francolins, crested guinea fowl, Ross's turaco, giant kingfisher and the globally threatened Kungwe apalis. Evening swimming at Lake Tanganyika.",
        "stay": "Tanapa Bandas",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Mahale to Dar es Salaam",
        "text": "An early 2-hour chimp trek, then back for breakfast. Boat transfer to the gate, driver transfer to Kigoma Airport for the 17:40 departure to Dar es Salaam, arriving 20:00, with a hotel transfer to conclude.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'gombe-safari-from-kigoma-top-day-trip-experience': {
    "ref": 80,
    "kind": "prose",
    "entries": [],
    "prose": "Pickup at 06:00 from Kigoma accommodation for transfer to the ferry station. Guests board a private speedboat for the two-hour journey across Lake Tanganyika, the longest lake in Africa and the deepest lake in the World, before reaching the park for breakfast. The primary activity is guided chimpanzee trekking into the forest seeking close encounters with habituated troops. With roughly 100 eastern chimpanzees in the park, sightings are guaranteed (although you may have to trek for a few hours to find them). These animals share over 98 per cent of the same genetic code as humans, with observable personalities and family interactions. Observation time with a located troop extends up to one hour. Additional wildlife includes olive baboons foraging for food on the lakeshore and endangered ashy red colobus and red-tailed monkeys. Blue and vervet monkeys appear frequently, alongside bushpigs, hippos and leopards. The park hosts over 200 bird species and 250 butterfly varieties. The evening concludes with the speedboat return to Kigoma and a hotel transfer. *Meals: Lunch. Accommodation: none.*",
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'explore-zanzibar-2-day-island-safari-spice-tour': {
    "ref": 81,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Zanzibar Island: Stone Town and spice tour",
        "text": "An early breakfast precedes the airport transfer for the 09:00 flight to Zanzibar, arriving 09:20. Your guide leads a Stone Town tour followed by lunch at a local restaurant. The group then travels to Nungwi with a spice farm stop, observing and tasting cloves, cinnamon, black pepper, nutmeg and turmeric, plus tropical fruits like jackfruit and rambutan. A buffet lunch features cooked spices. The day ends with the drive to the hotel.",
        "stay": "Tembo Hotel",
        "meals": "Lunch"
      },
      {
        "label": "Day 2 — Full day Zanzibar: dolphin and snorkelling tour",
        "text": "After breakfast, pickup at 08:00 for the transfer to Mnemba for a full-day dolphin tour and snorkeling adventure. The 6–8 hour excursion includes dolphin watching, snorkelling, swimming, marine life exploration and beach relaxation. An evening return takes participants to their accommodation, the airport or the ferry station.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-zanzibar-to-nyerere-safari-adventure': {
    "ref": 82,
    "kind": "days",
    "entries": [],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'epic-2-day-fly-in-safari-zanzibar-to-nyerere-park': {
    "ref": 83,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Zanzibar to Nyerere National Park: game drive and river boat safari",
        "text": "Early morning pickup from your Zanzibar location to the airport for the 07:00 flight. On arrival at Mtemere Airstrip at 08:15, your driver-guide provides a briefing and packed breakfast. A full-day game drive follows, spotting buffalo, hippopotamus, African wild dogs, lions, eland, bushbuck, giraffe, impala, baboon, zebra, crocodiles, greater kudu, and possibly the elusive Sable antelope. A packed lunch is provided during exploration until sunset, then return to the lodge for dinner.",
        "stay": "Rufiji River Camp",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Wilderness walking and Maasai visit, return to Zanzibar",
        "text": "Begin with a sunrise riverboat safari at 06:00 along the Rufiji River, observing hippos and crocodiles. After breakfast at the lodge, visit a Maasai boma for cultural education and traditional dance. After lunch and relaxation, depart at 15:00 for Mtemere Airstrip, boarding the 16:10 return flight to Zanzibar, arriving 17:35 for the hotel transfer.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'explore-saadani-national-park-zanzibar-day-trip-adventure': {
    "ref": 84,
    "kind": "hours",
    "entries": [
      {
        "label": "06:00",
        "text": "— Assembly at a designated beachside collection point in Zanzibar, then travel by private fast boat to Saadani, roughly 1.5 hours depending on sea conditions."
      },
      {
        "label": "On arrival",
        "text": "— Enjoy a delicious breakfast before starting your adventure in Saadani."
      },
      {
        "label": "Morning",
        "text": "— Embark on a scenic boat excursion along the Wami River, renowned as one of Tanzania's best boat safaris, observing flamingos, hippos, crocodiles and bird varieties."
      },
      {
        "label": "Lunch",
        "text": "— A packed lunch will be served in the bush, providing a unique dining experience amidst nature."
      },
      {
        "label": "Afternoon",
        "text": "— Continue with a game drive throughout Saadani National Park until 3 PM."
      },
      {
        "label": "16:00",
        "text": "— The return boat journey to Zanzibar begins."
      },
      {
        "label": "17:30",
        "text": "— Arrive back at your beach hotel in Zanzibar, concluding a day filled with adventure and exploration."
      }
    ],
    "alsoIncluded": [],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'three-days-in-paradise-exploring-zanzibar-island': {
    "ref": 85,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Dar es Salaam to Zanzibar Island: Stone Town and spice tour",
        "text": "An early departure with airport transfer for the 09:00 flight to Zanzibar, arriving 09:20. A guide leads a guided Stone Town tour followed by lunch at a local restaurant. The group then travels to Nungwi with a spice plantation stop, observing and tasting spices like Cloves, Cinnamon, Black pepper, Nutmeg, and turmeric root, plus tropical fruits such as jackfruit, custard, apple, Rambutan, and Carambola. A buffet lunch showcases spiced dishes before hotel check-in.",
        "stay": "Tanzanite Resort Zanzibar",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Full day Zanzibar: dolphin and snorkelling tour",
        "text": "After breakfast, hotel pickup at 08:00 for the transfer to Mnemba. This 6 – 8 hour tour includes Dolphin watching, snorkelling, swimming, exploring marine life and beach relaxation. Evening options include beachside relaxation or an optional dinner at The Rock Restaurant (advance booking required).",
        "stay": "Tanzanite Resort Zanzibar",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Prison Island, then Zanzibar Airport back to Dar es Salaam",
        "text": "After breakfast, hotel pickup to Stone Town for a boat journey to Prison Island, where visitors explore the remnants of the former prison, which was initially built in the late 19th century as a quarantine station and meet the famous giant Aldabra tortoises. A late afternoon Stone Town lunch, then transfer to Zanzibar Airport for the evening flight to Dar es Salaam and hotel transfer.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Internal flights on the routed sectors"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '2-day-zanzibar-to-saadani-national-park-safari-by-boat': {
    "ref": 86,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Zanzibar to Saadani National Park",
        "text": "Depart Zanzibar at 07:00 by boat for the 1.5-hour crossing, arriving at Saadani around 08:30. After lodge check-in, a Wami River boat safari featuring hippos, crocodiles, and a variety of birdlife, with lunch provided on the river. An afternoon 4×4 game drive follows, seeking elephants, giraffes, buffalo, and predators, depending on seasonal wildlife movements.",
        "stay": "Tanapa Cottages / Bandas",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Walking safari and return to Zanzibar",
        "text": "The morning includes a guided walking safari accompanied by an armed ranger, focusing on animal tracks, smaller wildlife, plants, and the ecosystem, then breakfast at camp. Departure at 09:00 by fast boat, arriving in Zanzibar by 11:00 with a hotel transfer.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": [
      {
        "group": "1 person",
        "usd": 1368
      },
      {
        "group": "2 people",
        "usd": 991
      },
      {
        "group": "3–5 people",
        "usd": 803
      },
      {
        "group": "6+ people",
        "usd": 740
      }
    ]
  },
  '5-day-tanzania-safari-from-zanzibar-serengeti-ngorongoro': {
    "ref": 87,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Zanzibar to Tarangire National Park",
        "text": "Fly from Zanzibar to Arusha, then transfer to Tarangire. An afternoon game drive follows, featuring elephants and the park's characteristic landscapes.",
        "stay": "Panorama Safari Camp / Tarangire Safari Lodge / Lake Manyara Kilimamoja Lodge",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Tarangire to Serengeti National Park",
        "text": "After breakfast, drive through the Ngorongoro Highlands toward the Serengeti with wildlife viewing stops en route, then an evening game drive on arrival.",
        "stay": "Seronera Public Campsite / Serengeti Kati Kati Tented Camp / Ole Serai Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full-day game drive in the Serengeti",
        "text": "A full day exploring the vast plains searching for big cats, elephants and wildebeest, with a picnic lunch in the wild and a sunset return to camp.",
        "stay": "as listed on the page — Empakai Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Serengeti to Ngorongoro Conservation Area",
        "text": "A morning game drive in the Serengeti followed by the transfer to Ngorongoro with scenic viewpoints and wildlife sightings en route, overnighting near the crater rim.",
        "stay": "Simba Public Campsite / Ngorongoro Serena Lodge / Olden Mountain Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Ngorongoro Crater and return to Zanzibar",
        "text": "A morning wildlife safari descending into the crater. After lunch, the return drive to Arusha and the flight back to Zanzibar.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  '3-day-mikumi-safari-from-zanzibar-adventure-wildlife': {
    "ref": 88,
    "kind": "days",
    "entries": [],
    "alsoIncluded": [
      "Internal flights on the routed sectors",
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ts03-tanzania-southern-western-circuits-fly-inn-safari': {
    "ref": 89,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "Meet and greet at Nyerere International Airport, transfer to the city centre for dinner and overnight.",
        "stay": "Chelsea Hotel / Southern Sun Hotel / Sea Cliff Hotel",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Dar es Salaam to Mikumi National Park",
        "text": "After breakfast, fly to Mikumi, transfer to the lodgings for lunch, then afternoon game drives.",
        "stay": "Tanapa Bandas / Camp Bastian / Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Full day game drive in Mikumi Park",
        "text": "Morning and afternoon game drives. This park is nestled between the Uluguru Mountains to the northeast, the Udzungwa Mountains, and the Rift Valley Escarpment to the southwest as part of the Selous ecosystem, with high game density.",
        "stay": "Tanapa Bandas / Camp Bastian / Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Mikumi to Nyerere National Park",
        "text": "A morning game drive before lunch, then the flight to Nyerere and transfer to the lodgings for an evening at leisure.",
        "stay": "Lake Tagalala Campsite / Lake Manze Tented Camp / Mivumo Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full day game drive at Nyerere National Park",
        "text": "Morning and afternoon game drives. Selous is the largest game reserve in Africa. It is 4 times the size of the Serengeti and somewhat larger than Switzerland, featuring volcanic springs, swamps, lakes and river channels. Weather permitting, visit the hot spring and Selous's grave.",
        "stay": "Tagalala Campsite / Lake Manze Tented Camp / Mivumo Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Wilderness walking safari and boat safari at Nyerere",
        "text": "Early breakfast, then a morning walking safari from 07:30 (3–4 hours with two ranger-guides). Return for a shower and lunch, then an evening boat safari on the Rufiji River to observe water birds, hippos and grazing animals.",
        "stay": "Tagalala Campsite / Lake Manze Tented Camp / Mivumo Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Nyerere to Ruaha National Park",
        "text": "After breakfast, fly to Ruaha, transfer to the lodgings for lunch and an afternoon game drive.",
        "stay": "Ruaha Bandas / Ruaha River Lodge / Ikuka Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Full day in Ruaha",
        "text": "Morning and afternoon game drives with a picnic lunch. Now that the adjoining game areas have also been designated a national park, Ruaha is the largest park in East Africa.",
        "stay": "Ruaha Bandas / Ruaha River Lodge / Ikuka Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Full day game drive and night game drive in Ruaha",
        "text": "Morning and afternoon game drives. This park is famous for the highest concentration of elephants, more than any other park in East Africa, a place where mammals such as Kudu (both greater and lesser), Sable, and Roan antelopes can be spotted. After dinner, a night game drive for nocturnal animals.",
        "stay": "Ruaha Bandas / Ruaha River Lodge / Ikuka Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Ruaha to Katavi",
        "text": "After breakfast, fly to Katavi National Park, transfer to the lodgings for an early lunch and an afternoon game drive.",
        "stay": "Katavi Bandas / Katavi Wildlife Camp / Mbali Mbali Katavi Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 11 & 12 — Full days in Katavi",
        "text": "Morning and afternoon activities including game drives, walking and birdwatching. An estimated 4,000 elephants converge on the area, as do several herds of buffalo, herds of over 1000 animals. In addition, an abundance of giraffe, zebra, impala, and reedbuck provide easy pickings for the numerous pride of lion and spotted hyena clans.",
        "stay": "Katavi Bandas / Katavi Wildlife Camp / Mbali Mbali Katavi Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Katavi to Mahale Mountains National Park",
        "text": "After breakfast, fly to Mahale, transfer to the lodgings for lunch and an afternoon excursion of your choice.",
        "stay": "Mahale Bandas / Mbali Mbali Mahale Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 14–16 — Full days in Mahale",
        "text": "",
        "stay": "Mahale Bandas / Mbali Mbali Mahale Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 17 — Mahale to Zanzibar Island",
        "text": "After breakfast, fly to Zanzibar and transfer to the lodgings, with the rest of the day free. There are a thousand things to do and see in Zanzibar, so a little research before you come is advised.",
        "stay": "Tembo House / Azam Luxury Resort & Spa",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 18 — Zanzibar Island to Pemba Island",
        "text": "After breakfast, check out for a spice tour, then an afternoon transfer to the airport for the flight to Pemba and on to Fundu Lagoon.",
        "stay": "Londo Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 19–21 — Full days in Pemba",
        "text": "Leisure days at Fundu Lagoon, with optional diving, snorkelling and motorised water sports (not included).",
        "stay": "Londo Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 22 — Pemba to Dar es Salaam",
        "text": "A morning at leisure, then after lunch a transfer to Chake Chake airport for the flight to Dar es Salaam, with meet-and-assist for the international connection.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ts01-explore-the-northern-and-southern-tanzania': {
    "ref": 90,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "Pickup from Kilimanjaro or Dar es Salaam International Airport with transfer to Arusha lodging.",
        "stay": "as listed on the page — Simba Public Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Arusha to Lake Manyara National Park",
        "text": "After breakfast, a 130 km drive on tarmac to Lake Manyara. Morning and afternoon game drives showcase tree-dwelling lions, hippos, elephants, zebra, buffalo, giraffes, Olive baboons, blue and vervet monkeys, warthog. The park hosts About 350 species of birds including ground hornbills and eagle owls.",
        "stay": "Migombani Campsite / Lake Manyara Serena Hotel / Kilimamoja Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Lake Manyara to Serengeti National Park",
        "text": "After breakfast, a game-drive route leads to the Serengeti, undoubtedly the best-known wildlife sanctuary in the world. Afternoon drives reveal great herds of wildebeest, zebras, and gazelles or a pride of lions lazing in the shade.",
        "stay": "Seronera Public Campsite / Tanzania Bush Camps / Nyikani Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Full day at Serengeti National Park",
        "text": "A full-day game drive with sightings of wildebeest, lions, elephants, giraffes, zebras, monkeys, baboons, hippos, rhinos, antelopes, and many birds. Guides stay in contact with other drivers to locate hidden animals.",
        "stay": "Seronera Public Campsite / Tanzania Bush Camps / Nyikani Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Serengeti, Olduvai Gorge and Ngorongoro Crater",
        "text": "A morning game drive with picnic lunch, then departure via Olduvai Gorge, where the Leakeys found remains of Australopithecus Homo habilis and Homo erectus. The landscape was forged from the same tectonic forces which created the Great Rift Valley millions of years ago. Visitors experience a museum, a lecture and a walk to the discovery sites.",
        "stay": "Simba Public Campsite / Ngorongoro Serena Lodge / Neptune Ngorongoro Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Ngorongoro Crater tour to Tarangire National Park",
        "text": "Early breakfast at 06:00 for the crater floor descent. The crater houses the big five: rhino, lion, leopard, buffalo, and elephant with approximately 30,000 animals total. Birds include flamingos on the soda lake, cranes, various kingfishers, ostrich, black kites, vultures. Lunch at the Ngoitoktok swamp hippo pool; afternoon game viewing continues before the drive to Tarangire.",
        "stay": "Tarangire Public Campsite / Baobab Tented Camp / Acacia Tarangire Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Full day at Tarangire National Park",
        "text": "A full-day game drive with picnic lunch. Tarangire features baobabs across the landscape, and in the dry season Vast herds of wildebeest, zebras, elephants, elands, and Oryx gather at the Tarangire River's permanent waters.",
        "stay": "Tarangire Public Campsite / Baobab Tented Camp / Acacia Tarangire Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Tarangire, Kolo Irangi rock paintings, Dodoma Town",
        "text": "After breakfast and checkout, drive to Dodoma with a stop at the Kolo Irangi rock paintings — some of the finest examples of rock paintings in the world, which depict the animals and customs of the people at the time.",
        "stay": "La Stanar Hotel / New Dodoma Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Dodoma town to Ruaha National Park",
        "text": "Drive to Ruaha via the Mtera hydroelectric dam. Iringa is a charming if somewhat down-at-heel town at the heart of Tanzania's tea industry with an eclectic market. Arrival at Ruaha is expected late evening.",
        "stay": "Ruaha Old Bandas / Ruaha River Lodge / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Full day game drives in Ruaha National Park",
        "text": "Drives target roan and sable antelope alongside hippos, crocodiles, waterbuck, reedbuck, and buffalo at the river edges. Predators include lions, leopards, hyenas, wild dogs, and jackals. A walk visits one of Africa's most important historical sites, with abundant bird species including Eurasian migrants.",
        "stay": "Ruaha Old Bandas / Ruaha River Lodge / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Wilderness walking safari and night game drives in Ruaha",
        "text": "After breakfast, an armed ranger-guided wilderness walk explores animals and plants along the riverbanks for photography. A midday hot lunch and relaxation precede the evening sunset drive. A night drive from 20:00 to midnight reveals night-active creatures.",
        "stay": "Ruaha Old Bandas / Ruaha River Lodge / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Another full day of game drives in Ruaha",
        "text": "Morning and afternoon game drives. The park has the potential to showcase a good number of bio diversities in just one-third of the park's size. Sightings may include Silver Back Jackal, Elephants, Hippos, African hunting dogs, a pride of 18 lions, Lesser and Greater Kudus as well as rarely Roan and Sable Antelopes. Vegetation features Palm, Fig, Tamarind, and Baobab trees with Over 1600 plant species and over 370 bird species.",
        "stay": "Ruaha Old Bandas / Ruaha River Lodge / Ikuka Safari Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Ruaha to Udzungwa Mountains National Park",
        "text": "An early start with game drives en route, passing the Isimila Stone Age Site.",
        "stay": "Twiga Campsite / Hondo Hondo Tented Camp / Udzungwa Falls Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Walking in Udzungwa Park, then Mikumi National Park",
        "text": "Breakfast before a walking tour of the park. A bush lunch, waterfall visits and potential endemic red colobus sightings precede the late afternoon departure to Mikumi.",
        "stay": "Camping at Camp Bastian / Camp Bastian / Vuma Hills Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 15 — Full day game drive in Mikumi National Park",
        "text": "Morning and afternoon game drives reveal elephants, lions, wild dogs, zebras, hyenas, buffalo, wildebeest, eland, hartebeest, crocodiles, lizards. Over 300 bird species have been observed.",
        "stay": "Camping at Camp Bastian / Camp Bastian / Vuma Hills Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 16 — Mikumi to Nyerere National Park",
        "text": "A six-hour drive to Nyerere National Park (formerly the Selous Game Reserve) across the Uluguru Mountains, rivers and villages with game sightings en route.",
        "stay": "Tagalala Campsite / Lake Manze Tented Camp / Selous Mivumo Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 18 — Game drive and boat safari in Nyerere National Park",
        "text": "*(The live page skips Day 17.)* A half-day game drive in Selous precedes an evening Rufiji River boat safari for close-range observation of hippos and crocodiles in their natural habitat.",
        "stay": "Kituri Tented Camp / Selous River Lodge / Rufiji River Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 19 — Nyerere National Park to Dar es Salaam",
        "text": "An early morning game drive followed by breakfast, checkout and the return drive to Dar es Salaam, arriving early afternoon for check-in and relaxation.",
        "stay": "Kipepeo Beach Hotel / Azura Boutique Hotel / Hyatt Regency Dar es Salaam",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 20 — Back home",
        "text": "Transfer to Julius Nyerere International Airport for the scheduled departure.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ts02-tanzania-honeymoon-safari': {
    "ref": 91,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "On landing at Kilimanjaro International Airport, guests meet their driver-guide and a company representative for a briefing, then transfer to Arusha.",
        "stay": "Lake Duluti Serena Hotel",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — A relaxation day in Arusha",
        "text": "Recover from the flight with a relaxed day in Arusha town. The guide offers a city tour and afternoon shopping.",
        "stay": "Lake Duluti Serena Lodge",
        "meals": "Dinner"
      },
      {
        "label": "Day 3 — Arusha Town to Lake Manyara National Park",
        "text": "After breakfast, drive 130 km on paved road to Lake Manyara for morning game viewing. After a picnic lunch, afternoon game drives continue. The park hosts tree-climbing lions, hippos, elephants, zebras, buffalo, giraffes, monkeys and roughly 350 bird species including various hornbills.",
        "stay": "Lake Manyara Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Lake Manyara to Serengeti National Park",
        "text": "Game viewing en route to the Serengeti, the best-known wildlife sanctuary globally, unequalled for its natural beauty and scientific value. An afternoon game drive showcases great herds of wildebeest, zebras, gazelles and lion prides.",
        "stay": "Serengeti Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Full day game drive at Serengeti National Park",
        "text": "Depending on timing, visitors may encounter the Great Wildebeest Migration. Year-round the park displays resident lions, elephants, leopards, giraffes, zebras, primates, hippos, rhinos, antelopes and numerous birds. Guides coordinate with other safari drivers to locate hidden animals.",
        "stay": "Serengeti Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Serengeti, Olduvai Gorge and Ngorongoro Crater",
        "text": "An early sunrise game drive precedes a return for brunch, then a visit to Olduvai Gorge where the Leakeys discovered Australopithecus, Homo habilis and Homo erectus remains, in a dramatic landscape shaped by Great Rift Valley tectonic forces. The day concludes at the Ngorongoro crater rim.",
        "stay": "as listed on the page — Serengeti Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Ngorongoro Crater tour, Kilimanjaro Airport, Zanzibar",
        "text": "After breakfast, descend to the crater floor for game drives. The Big Five inhabit the crater alongside zebras, hippos, wildebeest, hyenas, flamingos, geese, storks and various kingfishers. Lunch at the Ngoitoktok Swamp hippo pool. Afternoon drives lead back to the rim, then to Kilimanjaro or Arusha airport for the flight to Zanzibar. Evening: Forodhani Gardens for spices and seafood.",
        "stay": "Tembo House",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Zanzibar Stone Town tour and Prison Island",
        "text": "After breakfast, a half-day city tour through Old Stone Town's narrow streets, visiting the House of Wonders, the Palace Museum (People's Palace), Dr Livingstone's House and the Arab Fort, plus the bustling market, winding alleys, ornately carved doors, cathedrals and mosques. After lunch, a private boat to Prison Island reveals giant tortoises over 100 years old and diverse birds. The evening brings a drive to Zanzibar's south coast for beach relaxation.",
        "stay": "Mtende Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 9–10 — Zanzibar relaxation days",
        "text": "Rest at the beachfront hotel with swimming and snorkelling.",
        "stay": "Mtende Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Zanzibar dolphin tour",
        "text": "An early departure to Kizimkazi, formerly Zanzibar's capital and home to East Africa's oldest mosque (12th century). The fishing village sits on thousand dolphin bay. Guests board a motorised boat for dolphin viewing and swimming (weather permitting). After about 2 hours, they return for snorkelling or beach walks, then back to the hotel for lunch and relaxation.",
        "stay": "Mtende Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Zanzibar Safari Blue",
        "text": "Departing at 08:00, traditional dhow boating from Fumba beach on Zanzibar's south-west coast, with snorkelling in mangrove pools as the highlight. The group visits a virgin sandbank, then Kwale Island for a seafood buffet featuring rock lobster, prawns, calamari, octopus, fish, coconut rice and chapati, with exotic fruits and Zanzibar coffee for dessert.",
        "stay": "Mtende Beach Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Zanzibar to Dar es Salaam, return home",
        "text": "Final arrangements depend on flight timing. Guests transfer from the hotel to the harbour, then to Nyerere Airport for the departure flight.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ts04-africa-relaxation-wildlife-safari': {
    "ref": 92,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Arrival",
        "text": "Airport pickup at Julius Nyerere International Airport in Dar es Salaam with transfer to the lodging. The city, meaning Haven of Peace, grew from a mid-19th century fishing village developed by the Sultan of Zanzibar into a modern metropolis of 5.5 million people where traditional dhows coexist with ocean-going vessels.",
        "stay": "budget Kiseki Guest House / midrange Southern Sun / luxury Hyatt Regency",
        "meals": "Dinner"
      },
      {
        "label": "Day 2 — Dar es Salaam, Kigoma, Gombe Stream National Park",
        "text": "After breakfast, transfer to the airport for the flight to Kigoma Town. From the port on Lake Tanganyika, depart by boat to Gombe Stream. Afternoon activities include chimpanzee viewing and the Kakombe waterfalls, roughly a 30-minute walk from camp, which visitors often pass during chimp tracking.",
        "stay": "budget Tanapa Bandas / luxury Grey Stone Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Gombe Stream National Park",
        "text": "Post-breakfast chimp tracking in the forest; most groups return at lunchtime unless carrying packed meals. Afternoon options include more chimp tracking, beach walks, swimming or visits to local fishing villages for authentic African village experiences.",
        "stay": "budget Tanapa Bandas / luxury Grey Stone Luxury Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Gombe to Ruaha National Park",
        "text": "Depart after breakfast to the airstrip for the flight to Ruaha. On arrival, driver-guides conduct game viewing en route to the accommodation.",
        "stay": "budget Tanapa Bandas / midrange Ruaha River Lodge / luxury Kigelia Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 5 & 6 — Full day game drives in Ruaha National Park",
        "text": "Multiple game drives through Ruaha, featuring walking in wilderness areas. So much wildlife to see! with numerous bird species including Eurasian migrants.",
        "stay": "budget Tanapa Bandas / midrange Ruaha River Lodge / luxury Kigelia Luxury Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Ruaha to Udzungwa Mountains National Park",
        "text": "Breakfast, then depart with a packed lunch and game viewing en route. Stop at the Isimila Stone Age Site, one of Africa's most important historical sites. A mid-afternoon arrival at the charming market town allows relaxation before evening.",
        "stay": "budget Twiga Hotel / midrange Hondo Hondo Tented Camp / luxury Udzungwa Falls Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Wonderful walking in Udzungwa Park",
        "text": "Breakfast followed by trekking through an extremely beautiful area. A bush lunch precedes waterfall exploration, with endemic red colobus monkeys a probable sighting. The evening features a glorious sunset followed by dinner.",
        "stay": "budget Twiga Hotel / midrange Hondo Hondo Tented Camp / luxury Udzungwa Falls Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Udzungwa to Mikumi National Park",
        "text": "Post-breakfast departure to Mikumi for a full-day game drive, then an afternoon game drive before returning to the lodgings.",
        "stay": "budget Mikumi Campsite / midrange Vuma Hill Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Mikumi Park to Selous Game Reserve",
        "text": "An approximately eight-hour journey over the Uluguru Mountains, crossing rivers, small villages and farmland, with game drives en route before checking in at the reserve.",
        "stay": "budget Tagalala Campsite / midrange Rufiji River Camp / luxury Selous Mivumo Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Full day at Selous Game Reserve",
        "text": "A morning walking safari with experienced guides providing magical, African bush excitement – just like the explorers over a century ago, then return for lunch. An afternoon boat safari on the Rufiji River observes hippos, crocodiles and numerous animals and birds along the banks.",
        "stay": "budget Kituri Selous Camp / midrange Rufiji River Camp / luxury Selous Mivumo Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Full day at Selous Game Reserve",
        "text": "Breakfast followed by a full-day game drive. The Rufiji River, adjoining swamps, savanna and miombo woodland hold large animal populations, with possible sightings of lion, elephant, kudu, wild dog and leopard — almost any East African animal or bird.",
        "stay": "budget Kituri Selous Camp / midrange Rufiji River Camp / luxury Selous Mivumo Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Selous Game Reserve to Mafia Island",
        "text": "Breakfast, then transfer to Mtemere airstrip for the 09:00 flight to Mafia. On arrival, transfer to the lodgings for relaxation before dinner.",
        "stay": "midrange Mafia Island Lodge / luxury Kingasi Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Days 14–19 — Relaxation on Mafia Island",
        "text": "Leisure days with optional water sports. The Indian Ocean provides ideal conditions for seaside activities, and the area offers some of the best diving and snorkeling off the East African coast, with over 400 species of fish on the surrounding coral reefs.",
        "stay": "midrange Mafia Island Lodge / luxury Kingasi Luxury Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 20 — Mafia Island to Dar es Salaam",
        "text": "Transfer to Mafia airstrip for the return flight to Dar, airport pickup and lodging transfer, then after a rest an afternoon city tour of Dar es Salaam.",
        "stay": "midrange Kunduchi Beach Hotel / luxury Dar es Salaam Serena Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 21 — Departure day",
        "text": "Transfer to Julius Nyerere International Airport for the scheduled return flight home.",
        "meals": "Breakfast"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
  'ts05-kilimanjaro-tanzania-wildlife-culture-zanzibar': {
    "ref": 93,
    "kind": "days",
    "entries": [
      {
        "label": "Day 1 — Pickup and begin the Kilimanjaro trek: Machame Gate to Machame Camp",
        "text": "*5,400 ft → 9,400 ft · 11 km · 5–7 hrs · rainforest.* The drive from Moshi to the Mount Kilimanjaro National Park Gate takes about 50 minutes, passing through Machame village on the lower slopes. From the gate, trekkers walk through rainforest on a winding trail up a ridge. Lower sections can be muddy and slippery; gaiters and trekking poles are recommended.",
        "stay": "Machame Campsite",
        "meals": "Lunch & Dinner"
      },
      {
        "label": "Day 2 — Machame Camp to Shira Camp",
        "text": "*9,400 ft → 12,500 ft · 5 km · 4–6 hrs · moorland.* After breakfast, we leave the glades of the rainforest and continue our ascent, crossing a little valley and along a steep rocky ridge, covered with heather, until the ridge ends. The route turns west into a river gorge.",
        "stay": "Shira Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 3 — Shira Camp to Lava Tower to Barranco Camp",
        "text": "*12,500 ft → 13,000 ft · 10 km · 6–8 hrs · semi-desert.* From the Shira Plateau, we continue to the east up a ridge, passing the junction towards the peak of Kibo. The direction turns south-east toward the lava tower, the Shark's Tooth. After the tower, another junction leads to Arrow Glacier at 16,000 ft. The descent continues to Barranco Hut at 13,000 ft. Although you end the day at the same elevation as when you begun, this day is very important for acclimatization.",
        "stay": "Barranco Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 4 — Barranco Camp to Karanga Camp",
        "text": "*13,000 ft → 13,100 ft · 5 km · 4–5 hrs · alpine desert.* After breakfast, we leave Barranco and continue on a steep ridge passing the barranco wall, to the Karanga Valley campsite. A deliberately shorter acclimatisation day.",
        "stay": "Karanga Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 5 — Karanga Camp to Barafu Camp",
        "text": "*13,100 ft → 15,300 ft · 4 km · 4–5 hrs · alpine desert.* After breakfast, we leave Karanga to reach the junction which connects with the Mweka Trail, continuing up to Barafu Hut. At this point, you have completed the South Circuit, which offers views of the summit from many different angles. Mawenzi and Kibo are visible. Rest, dinner and summit-day preparation follow.",
        "stay": "Barafu Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 6 — Barafu Camp to the summit, then Mweka Hut",
        "text": "*15,300 ft → 19,345 ft, descending to 10,000 ft · 5 km up / 12 km down · 7–8 hrs up, 4–6 hrs down · arctic.* Very early in the morning (between midnight and 2am), we continue on our way to the summit between the Rebmann and Ratzel glaciers. A north-westerly ascent proceeds through heavy scree toward Stella Point on the crater rim. This is the most mentally and physically challenging stage of the trek. At Stella Point (18,600 ft), a short rest precedes sunrise views. From Stella Point, you may encounter snow all the way on the one hour ascent to the summit. At Uhuru Peak, trekkers reach the highest point on Mount Kilimanjaro and the continent of Africa. Faster hikers witness sunrise from the summit. The descent continues straight down to Mweka Hut with a lunch stop at Barafu; gaiters and trekking poles assist on loose gravel. Mweka Camp is situated in the upper forest and mist or rain can be expected in the late afternoon.",
        "stay": "Mweka Hut Campsite",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 7 — Mweka Camp to Arusha",
        "text": "*10,000 ft → 5,400 ft · 10 km · 3–4 hrs · rainforest.* After breakfast, we continue the descent down to the Mweka Park Gate to receive your summit certificates. Light clothing suffices, though rain gear remains advisable; lower slopes can be muddy. From the gate, you continue another hour to Mweka Village. A vehicle transfers trekkers to Arusha.",
        "stay": "budget Premier Palace Hotel / midrange New Arusha Hotel / luxury Melia Grand Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 8 — Arusha to Lake Manyara National Park",
        "text": "After breakfast depart for Lake Manyara via Mto-wa mbu village. A picnic lunch enables a full day game drive in Lake Manyara National Park. The reserve combines diverse ecosystems in a compact area and stays green through the year. The fig forest here is a good place to see monkeys and some of the 350 species of birds that have been recorded here. With luck, you may spot the tree climbing lions for which the park is famous, and the park looks out over the Great Rift Valley.",
        "stay": "budget Jambo Campsite / midrange Manyara Serena Hotel / luxury Lake Manyara Tree Top Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 9 — Lake Manyara to the Serengeti Plains",
        "text": "After breakfast we head towards the Serengeti National Park, via the beautiful high lying farmland of Karatu and the Ngorongoro Conservation Area. Leaving the highlands behind, we descend into the heart of wild Africa – the Serengeti National Park, with its endless plains. Travellers head to the Seronera area, one of the richest wildlife habitats in the park, featuring the Seronera River, which provides a valuable water source to this area and therefore attracts wildlife well representative of most of the Serengeti's many species. Arrival precedes lunch and an afternoon game drive.",
        "stay": "budget Nyani Campsite / midrange Kati Kati Tented Camp / luxury Lemala Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 10 — Serengeti full day",
        "text": "You have another full day in this wonderful park, rising early to make the most of your time. Guides select optimal viewing locations based on seasonal patterns. Visitors may observe hippo pools watching them laze in the cool water, living alongside crocodiles or a big pride of lions, or be in the middle of the migration, sometimes surrounded by wildebeest and zebra. The journey encompasses wide open plains to the kopjes — lonely, volcanic, rocky hill[s] that shoot out of the savanna grass providing protection and shelter for a wide variety of animals. Game viewing includes elephant, giraffe, zebra, wildebeest, lion and, if you are lucky, the elusive leopard and cheetah, plus birdlife from the elegant secretary bird to the flightless ostrich, vultures and eagles.",
        "stay": "budget Nyani Campsite / midrange Kati Kati Tented Camp / luxury Lemala Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 11 — Serengeti to Ngorongoro Crater",
        "text": "After breakfast we depart for the Ngorongoro Conservation area, with a stopover at Olduvai Gorge, which boasts a history dating back to the dawn of time, where Drs. Lois and Mary Leakey discovered the skulls of the 'Nutcracker Man' and 'Handy Man', both very significant links in the chain of human evolution. Arrival at the lodgings precedes an afternoon at leisure.",
        "stay": "budget Simba Campsite / midrange Ngorongoro Serena Lodge / luxury Lemala Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 12 — Ngorongoro Crater",
        "text": "After breakfast you descend 600 metres to the crater floor for a full-day game drive. The Ngorongoro Crater is one of the most densely crowded wildlife areas in the world. It is home to an estimated 30,000 animals including some of Tanzania's last remaining black rhino. Species include Wildebeest, zebra, buffalo, eland, many other antelopes and gazelle, warthog, hippo, and giant African elephants, with predators lions, hyenas, jackals, cheetahs and the ever-elusive leopard. A picnic lunch on the crater floor. Early afternoon includes a visit to a Kimba Masai Village on the Ngorongoro Crater rim where Visitors meet the village elders, get an insight into the Maasai way of life, visit the bomas, learn about their prized cattle and visit the local school.",
        "stay": "budget Simba Campsite / midrange Ngorongoro Serena Lodge / luxury Lemala Tented Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 13 — Ngorongoro Crater to Lake Eyasi",
        "text": "Early in the morning after breakfast, we cross Great Rift Valley and push on to the slopes of Ngorongoro highlands and further on to Lake Eyasi, home to the last remnant of bushman in Tanzania. Much of the time here involves visits to simple makeshift homesteads with a local guide. A picnic lunch on the lake while viewing the landscape.",
        "stay": "budget Chem Chem Campsite / midrange Tindiga Tented Camp",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 14 — Hadzabe and Tarangire",
        "text": "Before dawn you will be woken by your local guide to get ready for a bushman hunting safari. Participants join the hadzabe as they track primates and squirrels etc using their traditional bow and arrow, in the open and sparsley forested bush, not within a national park. Returning to the lodgings enables breakfast and barbecue preparation: You will share the meal with the Hadzabe who inhabit the region. The Hadzabe are among the few tribes in the world which continue to practice a semi nomadic life in the bush. A walk along Lake Eyasi reveals a long list of birds. After lunch, drive to Tarangire.",
        "stay": "budget Tarangire Campsite / midrange Burunge Tented Camp / luxury Lemala Mpingo Ridge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 15 — Tarangire National Park to Arusha",
        "text": "An early breakfast, after which we set off for a full day game drive. Tarangire National park is famous for huge herds of elephants, we might even follow a family of elephants across the savanna plateau and down to the river. A picnic lunch on the view point, high above the Tarangire River, which at that point, teems with animals at all times. An afternoon game drive precedes the departure to Arusha.",
        "stay": "budget Premier Palace / midrange Mount Meru Hotel / luxury Arusha Coffee Lodge",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 16 — Arusha to Zanzibar",
        "text": "After breakfast we transfer you to the Arusha airstrip, ready to catch your flight to Zanzibar. Staff meet arrivals and transfer them to the lodgings; the afternoon is free for exploring town.",
        "stay": "midrange Tembo House / luxury Zanzibar Hilton Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 17 — Zanzibar (relaxation)",
        "text": "Rest and relax at the beach near your hotel.",
        "stay": "midrange Palumbo Reef / luxury Melia Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 18 — Safari to the Zanzibar spice plantations",
        "text": "On this day you head out to Kizimbani Village for a spice tour, observing cloves, cinnamon, pepper, nutmeg, turmeric root and other spices. Tropical fruits, for example jack fruit, custard fruit, apple, rambutan and carambola can also be seen and tasted, alongside henna bush, lipstick tree and lemongrass. The visit includes the Kidichi Persian Baths that were built by Said Said bin Sultan, the first Sultan of Zanzibar, in 1850 and the Maruhubi Palace Ruins built by Sultan Said Baraghash Bin Said, the third Sultan of Zanzibar, in 1880. The palace was built especially for housing 99 of his harem.",
        "stay": "midrange Palumbo Reef / luxury Melia Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 19 — Zanzibar (relaxation)",
        "text": "Rest and relax at the hotel beach side.",
        "stay": "midrange Palumbo Reef / luxury Melia Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 20 — Dolphin trip",
        "text": "Breakfast and then relax at the beach. After lunch you will go for a dolphin tour to Kizimkazi on the southern part of the Island. This place is a home to bottle-nosed dolphins and humpback dolphins, you may even be able to swim with them.",
        "stay": "midrange Palumbo Reef / luxury Melia Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 21 — Zanzibar (relaxation)",
        "text": "Rest and relax at the hotel beach side.",
        "stay": "midrange Palumbo Reef / luxury Melia Zanzibar Hotel",
        "meals": "Breakfast, lunch, dinner"
      },
      {
        "label": "Day 22 — Zanzibar Stone Town to Dar es Salaam",
        "text": "On your last day you have time for a guided town safari through the narrow streets and passageways of old Stone Town, where history appears to stand still, with stops at the House of Wonders, the Palace Museum (People's Palace), Dr Livingstone's House and the Arab Fort. The tour visits Zanzibar's bustling market, winding alleyways, ornately carved and studded doors, cathedrals and mosques, conveying a sense of stepping out of a time machine, to the slave trading days. A free afternoon permits self-directed exploration or rest. Lunch in town precedes the airport transfer for the flight to Dar es Salaam and onward.",
        "meals": "Breakfast & Lunch"
      }
    ],
    "alsoIncluded": [
      "Boat safaris and transfers",
      "TANAPA armed ranger where the park requires one",
      "Ngorongoro crater service fee"
    ],
    "alsoExcluded": [],
    "priceTiers": null
  },
};
