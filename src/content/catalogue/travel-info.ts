// "Technical information" and "Useful information" from the catalogue (pp. 73–75), written for
// travellers from anywhere: Italy-specific lines are generalised and the exchange rate is dropped.
export interface InfoSection { id: string; heading: string; body: string[] }
export interface InfoGroup { id: string; title: string; sections: InfoSection[] }

export const travelInfo: InfoGroup[] = [
  {
    id: 'on-safari',
    title: 'On safari',
    sections: [
      { id: 'guides', heading: 'Local guides', body: ['We work with professional local guides and drivers, registered with the tourism authorities. Their knowledge centres on nature and the places you visit.'] },
      { id: 'vehicles', heading: 'Vehicles', body: [
        'Our vehicles are among the best the destination has to offer, and by local standards they are luxury goods. They are checked regularly, but the dust and roads wear them harder than at home, which can make them look older than they are. Modern SUVs are not used: their electronics would not survive the dust and sand, and no local mechanic could repair them.',
        'On safari we use comfortable minivans and six- or seven-seat 4x4s, planned for six passengers per vehicle for greater comfort. Open vehicles are not permitted in the northern parks; they are used on safaris in the south, where the long transfers are made by plane or minivan.',
      ] },
      { id: 'roads', heading: 'Roads and transfers', body: ['Most roads are unpaved, so travel times depend on conditions: often dusty and bumpy, muddy after rain. In Tanzania distances are measured in hours rather than kilometres, at an average of about 50 km/h. The transfers take you through villages and markets, past changing scenery and the bustle and colour of daily life. Vehicles can always communicate with the local offices and with each other.'] },
      { id: 'safaris', heading: 'Photo safaris, excursions and walks', body: [
        'Safaris by vehicle, on foot or by boat are led by experienced local guides, who manage the time: if the unexpected happens, the programme may be changed at their discretion. Photo safaris last two to three hours each half day. In the national parks it is forbidden to leave the tracks, approach the animals or get out of the vehicle outside designated areas.',
        'We reserve the right to change the itinerary where necessary for your safety. We will repair or replace a vehicle that breaks down and make up lost time as far as the park rules allow; breakdowns and delays are part of an adventure like a safari, and lost safari hours cannot always be made up or refunded.',
      ] },
    ],
  },
  {
    id: 'before-you-travel',
    title: 'Before you travel',
    sections: [
      { id: 'plastic-bags', heading: 'Plastic bags', body: ['Since 1 June 2019 Tanzania has banned the import of plastic bags of any kind, including the clear bags some airports require for liquids. Leave them on the plane before you disembark; severe penalties apply.'] },
      { id: 'entry', heading: 'Entry requirements', body: ['You need a passport valid for more than six months from your date of entry, with at least two blank pages. A visa is required: obtain it before you travel from a Tanzanian embassy or consulate, or on arrival at the three international airports — Dar es Salaam, Kilimanjaro and Zanzibar.'] },
      { id: 'health', heading: 'Vaccinations', body: ['No vaccination certificate is required for travellers arriving directly from Europe. Travellers from countries where yellow fever is endemic (for example Kenya, Uganda, Rwanda, Ethiopia, Zambia and Mozambique) must show a yellow fever certificate on entry, even when transiting an airport for more than 12 hours. Yellow fever vaccination is also compulsory if you travel on from Tanzania to countries such as Kenya, Mauritius, the Seychelles, South Africa, Namibia, Botswana, Zimbabwe, Zambia, Uganda or Rwanda. We recommend anti-malaria prophylaxis.'] },
      { id: 'time', heading: 'Time zone', body: ['Tanzania is on East Africa Time, three hours ahead of GMT.'] },
      { id: 'money', heading: 'Currency', body: ['The currency is the Tanzanian shilling (TZS). Euros and US dollars are accepted. Bring small notes and change only small amounts into shillings, as changing back is very difficult. US dollar notes issued before 2006 are not accepted. You can change money at bureaux de change and banks at the international airports and in the main towns; major credit cards are generally accepted in hotels.'] },
      { id: 'electricity', heading: 'Electricity', body: ['The supply is 110/240 V and plugs are the British three-pin type, so bring a universal adaptor. Battery-powered devices are useful; you can always charge at lodge and hotel receptions.'] },
      { id: 'hotels', heading: 'Hotels, lodges and tented camps', body: ['Hotel categories, where given, follow Tanzania’s official classification, which does not always match European standards. Where there is no official rating, we give our own assessment.'] },
      { id: 'meals', heading: 'Meals', body: ['Your meal plan is shown in the itinerary. Meals may be set menu or buffet, and food may differ from what you are used to, portion sizes included — part of discovering the country. Meals deliberately not taken are not refunded. On longer transfers in remote areas some meals are packed lunches, sometimes simple ones. Tell us about serious dietary requirements in writing when you book.'] },
      { id: 'communications', heading: 'Communications', body: ['Mobile coverage is good. Hotels in the main towns have telephone lines, but only some lodges and camps in the parks do, and calls remain expensive. To call abroad from Tanzania, dial 00 and the country code; to call Tanzania, dial +255 and the number without its leading zero.'] },
      { id: 'tips', heading: 'Tips', body: ['Tips are not compulsory in theory, but in practice everyone expects them. It is customary to tip guides, rangers and waiters if you have appreciated their work.'] },
    ],
  },
];
