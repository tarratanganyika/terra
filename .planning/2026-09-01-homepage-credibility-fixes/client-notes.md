# Notes for the client — the 2026-09-01 homepage brief

Plain-language answers to the brief's points that this build **did not act on**,
or acted on differently from what was asked. Phase 9 appends the shipped/pending
summary; this file starts with the two items that are answers rather than work.

---

## Item 7 — "the chapter numbering is inconsistent"

**We checked, and the numbering is correct.** The four region tiles read
`CHAPTER 01 The North` → `02 The South` → `03 The West` → `04 The Coast`, in that
order, at every screen width we could measure — eighteen of them, from a 320px
phone to a 2560px desktop. The order you read them in on screen is the same as
the order they are written in the page's source at every one.

**What we think the brief was reacting to.** On wide screens the tiles are
deliberately different sizes, and the sizes do not descend with the numbers:

| | tile | rendered area at 1440px |
|---|---|---|
| 01 | The North | 397,000 px² — the largest thing on the page |
| 02 | The South | 195,000 px² |
| 03 | The West | 158,000 px² — the smallest |
| 04 | The Coast | 223,000 px² |

So chapter **04 is a bigger tile than chapter 03**, and the eye can read that as
"the numbering is out of order" even though the numbers themselves ascend
normally down the page.

**That asymmetry is the point of the section, not a mistake.** The section it
replaced was four equal cards in a row, and the brief's own objection to the old
homepage was that it read as "a collection of equally weighted sections and
cards". Four equal tiles say four equal ideas, and the regions of Tanzania are
not four equal ideas — almost every visitor goes north. The mosaic says that with
geometry: The North is the largest tile, and no tile shares a width or a height
with the tile beside it. If the sizes were made to descend 01 → 04, the grid
would be back to a ranking that looks like a table, and the composition the page
was rebuilt to get would be gone.

**What we did instead of changing it.** We locked the numbering down so it cannot
drift later without a build failing. The automated check now verifies both the
numbering as written in the content file and the numbers as printed on screen, in
reading order, at twelve widths — including both sides of the 1241px point where
the layout switches from a phone stack to the two-row mosaic. Before this, that
switch-over point was never measured.

**If you want the sizes to track the numbers anyway**, that is a design decision
rather than a bug fix, and it is a change to the section's composition — worth
looking at together against the four-equal-cards version it replaced.

---

## Item 2 — the hero headline

Recorded, not actioned, and deliberately so. `Remarkable Safaris` was approved and
frozen on 2026-08-31 and five separate automated checks now hold the hero copy to
it; changing it reverses an agreed decision rather than fixing a defect. The brief
also defers the final tagline to you. So the objection is logged here for your
call, and the headline is unchanged in this pass.

---

*Phase 9 appends: what shipped, and what is waiting on the licence for the Ruaha
photograph (I1b), the Tanzanian WhatsApp number (I2), and sourced traveller
quotes (I3).*
