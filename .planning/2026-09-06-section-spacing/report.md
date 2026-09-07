# Measured section gaps

Measured at 1440×900 desktop and 390×900 mobile. Values are CSS pixels between visible content block bounds, including the previous section’s bottom padding, any outside margin, and the next section’s top padding. Background color changes can divide this space into different surfaces. Text bounds include line height; photographs count as visible content. Default page states, FAQs collapsed.

Additional nested transitions: FAQ group to group is 48px at both widths. The West's internal closing CTA adds approximately 174px desktop / 97px mobile above its heading through margin, padding, and a divider. Footer top/bottom padding is 64px, and the copyright strip adds 24px per side. See findings.md for the scoped review and proposed spacing values. Application source has not changed.

## /

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| TANZANIA, BEYOND THE ICONIC → TANZANIA · THE WHOLE BOOK | 100.8px | 56px | 0 + 0 + 100.8 |
| TANZANIA · THE WHOLE BOOK → Flamingos gathered in the shallows of Lake Natron, with one in flight above the mount | 56px | 32px | 0 + 0 + 56 |
| Flamingos gathered in the shallows of Lake Natron, with one in flight above the mount → Beyond the icons | 108.8px | 84px | 0 + 0 + 108.8 |
| Beyond the icons → Four regions | 108.8px | 64px | 8 + 0 + 100.8 |
| Four regions → Experiences | 180.8px | 100px | 0 + 100.8 + 80 |
| Experiences → Where you sleep | 176px | 100px | 80 + 0 + 96 |
| Where you sleep → What we offer | 106px | 66px | 10 + 0 + 96 |
| What we offer → Travel with purpose | 100.8px | 56px | 0 + 100.8 + 0 |
| Travel with purpose → Tell us where you want to wake up | 110px | 64px | 0 + 0 + 110 |
| Tell us where you want to wake up → Footer | 174px | 128px | 110 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /destinations/northern-tanzania/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Chapter one — the north → shell-narrow pt-md | 86.4px | 48px | 0 + 0 + 86.4 |
| shell-narrow pt-md → Grass, then rain, then everything following both | 86.4px | 48px | 0 + 86.4 + 0 |
| Grass, then rain, then everything following both → Ngorongoro — geology first | 180.8px | 100px | 0 + 100.8 + 80 |
| Ngorongoro — geology first → Tarangire — vertical country | 176px | 100px | 80 + 0 + 96 |
| Tarangire — vertical country → shell | 88px | 56px | 0 + 0 + 88 |
| shell → Kilimanjaro — the north also rises | 187.2px | 104px | 0 + 100.8 + 86.4 |
| Kilimanjaro — the north also rises → The landmarks were only the beginning | 196.4px | 112px | 86.4 + 0 + 110 |
| The landmarks were only the beginning → Footer | 174px | 128px | 110 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /destinations/southern-tanzania/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Chapter two — the south → shell-narrow pt-md | 86.4px | 48px | 0 + 0 + 86.4 |
| shell-narrow pt-md → Nyerere | 80px | 44px | 0 + 80 + 0 |
| Nyerere → Ruaha | 144px | 72px | 0 + 0 + 144 |
| Ruaha → ratio-219 | 48px | 28px | 48 + 0 + 0 |
| ratio-219 → shell ruaha-copy | 32px | 32px | 0 + 0 + 32 |
| shell ruaha-copy → Udzungwa | 180.8px | 100px | 0 + 100.8 + 80 |
| Udzungwa → Mikumi | 176px | 100px | 80 + 0 + 96 |
| Mikumi → Getting in | 115px | 83px | 0 + 0 + 115 |
| Getting in → Quiet is the whole point | 110px | 64px | 0 + 0 + 110 |
| Quiet is the whole point → Footer | 174px | 128px | 110 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /destinations/western-tanzania/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Chapter three — the west → shell-narrow pt-md | 86.4px | 48px | 0 + 0 + 86.4 |
| shell-narrow pt-md → Kigoma — the way in | 72px | 40px | 0 + 0 + 72 |
| Kigoma — the way in → Mahale Mountains | 180.8px | 100px | 0 + 100.8 + 80 |
| Mahale Mountains → Lake Tanganyika | 166.3px | 92px | 80 + 0 + 86.4 |
| Lake Tanganyika → Katavi | 172.8px | 96px | 86.4 + 0 + 86.4 |
| Katavi → Footer | 172.4px | 128px | 108.4 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /destinations/coast-and-islands/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Chapter four — the coast → shell-narrow pt-md | 86.4px | 48px | 0 + 0 + 86.4 |
| shell-narrow pt-md → The Swahili towns | 72px | 40px | 0 + 0 + 72 |
| The Swahili towns → Mafia | 180.8px | 116px | 0 + 100.8 + 80 |
| Mafia → Zanzibar — Unguja and Pemba | 176px | 100px | 80 + 0 + 96 |
| Zanzibar — Unguja and Pemba → What we offer | 96px | 56px | 0 + 0 + 96 |
| What we offer → Finish here, or start here | 110px | 65px | 0 + 0 + 110 |
| Finish here, or start here → Footer | 174px | 128px | 110 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /itineraries/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Journeys / A place to begin → wrap journey-index | 73px | 41px | 72 + 0 + 1 |
| wrap journey-index → 01 / The North | 156px | 81px | 1 + 75 + 80 |
| 01 / The North → 02 / The South | 160px | 120px | 80 + 0 + 80 |
| 02 / The South → 03 / The West | 160px | 120px | 80 + 0 + 80 |
| 03 / The West → 04 / Safari & coast | 160px | 120px | 80 + 0 + 80 |
| 04 / Safari & coast → There is another direction | 160px | 120px | 80 + 0 + 80 |
| There is another direction → Footer | 144px | 124px | 80 + 0 + 64 |

First block top padding: 96px desktop / 56px mobile. Footer content inset: 64px / 64px.

## /mt-trekking/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Kilimanjaro and Meru → shell-narrow pt-md | 86.4px | 48px | 0 + 0 + 86.4 |
| shell-narrow pt-md → Choose a route | 72px | 40px | 0 + 0 + 72 |
| Choose a route → What actually gets people to the top | 180.8px | 100px | 0 + 100.8 + 80 |
| What actually gets people to the top → Arusha National Park | 176px | 100px | 80 + 0 + 96 |
| Arusha National Park → Tell us how many days you actually have | 110px | 64px | 0 + 0 + 110 |
| Tell us how many days you actually have → Footer | 174px | 128px | 110 + 0 + 64 |

First block top padding: 0px desktop / 0px mobile. Footer content inset: 64px / 64px.

## /cultural/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| People & place → A Maasai guide looking over Ngorongoro from the highland rim | 72px | 40px | 72 + 0 + 0 |
| A Maasai guide looking over Ngorongoro from the highland rim → Ngorongoro highlands | 100.8px | 56px | 0 + 0 + 100.8 |
| Ngorongoro highlands → Lake Eyasi | 185.8px | 116px | 100.8 + 0 + 85 |
| Lake Eyasi → A guest, always | 185.8px | 116px | 85 + 0 + 100.8 |
| A guest, always → Footer | 164.8px | 120px | 100.8 + 0 + 64 |

First block top padding: 96px desktop / 56px mobile. Footer content inset: 64px / 64px.

## /terra-tanganyika/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Our story / Arusha, Tanzania → A safari vehicle watching elephants in the Tanzanian bush | 72px | 40px | 72 + 0 + 0 |
| A safari vehicle watching elephants in the Tanzanian bush → Remarkable safari territory | 100.8px | 56px | 0 + 0 + 100.8 |
| Remarkable safari territory → How we work | 185.8px | 116px | 100.8 + 0 + 85 |
| How we work → The place comes first | 185.8px | 116px | 85 + 0 + 100.8 |
| The place comes first → Footer | 164.8px | 120px | 100.8 + 0 + 64 |

First block top padding: 96px desktop / 56px mobile. Footer content inset: 64px / 64px.

## /faqs/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| A little clarity before you go → On this page | 72px | 61px | 72 + 0 + 0 |
| On this page → Footer | 164px | 114.5px | 100 + 0 + 64 |

First block top padding: 96px desktop / 56px mobile. Footer content inset: 64px / 64px.

## /contacts/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Every journey starts somewhere → Footer | 164.8px | 120px | 100.8 + 0 + 64 |

First block top padding: 100.8px desktop / 56px mobile. Footer content inset: 64px / 64px.

## /travel-with-purpose/save-the-mountains/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| Travel with purpose → Our commitment | 100.8px | 56px | 0 + 0 + 100.8 |
| Our commitment → One mountain, many connections | 100.8px | 56px | 100.8 + 0 + 0 |
| One mountain, many connections → A conversation worth having | 100.8px | 122px | 0 + 0 + 100.8 |
| A conversation worth having → Footer | 164.8px | 120px | 100.8 + 0 + 64 |

First block top padding: 80px desktop / 58px mobile. Footer content inset: 64px / 64px.

## /404/

| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |
| --- | ---: | ---: | --- |
| 404 / A small detour → Footer | 164.8px | 173px | 100.8 + 0 + 64 |

First block top padding: 100.8px desktop / 56px mobile. Footer content inset: 64px / 64px.
