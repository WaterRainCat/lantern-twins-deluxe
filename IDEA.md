# Lantern Twins Deluxe — idea

A deluxe spot-the-difference tour: four cozy hand-drawn canvas scenes
(harbor dawn, cozy bookshop, snowy camp, aquarium day), each rendered twice
from the same code — the twin with a shuffled subset of 7/9/11 differences
switched on from a pool of 14–17 candidates per scene, so no two runs hunt
the same set. Because the art is code, every difference is exact: a sun
that becomes a moon, a clock that lies, an owl that falls asleep, treasure
that vanishes. Found differences are ringed with check badges on both
panels under a big remaining counter; there are streak bonuses, a pulsing
lantern hint ring, keyboard ring play (arrows/WASD + Enter), difficulty
levels, per-scene stars, a four-scene progress strip, a start card and a
victory card, and WebAudio chimes. A cat appears in every scene. No assets,
no libraries, no network.

Deluxe is the default difficulty (9 differences) because it sits between a
quick Classic warm-up and a Master hunt; the four-scene progress strip
keeps the whole tour visible, so a player always knows how many scenes —
and how many stars — are still ahead.

The hint penalty and the streak bonus are tuned against each other: a hint
costs points and breaks the streak, so spamming hints is never free, while
a clean run of consecutive finds pays back more than one hint costs. That
keeps hints as a rescue for a genuinely stuck player rather than the
optimal strategy, and rewards careful scanning over guessing.

## Improvement round: a fifth scene, a magnifier, and a memory

The first build placed in the back half of its blind round, so this round
adds substance rather than decoration. A fifth scene, **Night Market**
（夜市）, joins the tour with the largest candidate pool yet (18): noodle
steam that vanishes, a great lantern that turns teal, a cat balloon, a
windmill, skewers, a festival drum and a puddle that loses its reflection,
all drawn with the same switch mechanism as the other scenes, and the
progress strip, star total (now ★/15) and grand-tour flow grew to five
scenes. A **magnifier** answers the classic spot-the-difference complaint —
"that one was too small to see" — as a circular 1.9× lens that redraws the
scene clipped to the lens, so the enlarged view is exactly the picture
underneath; it toggles with `Z` or the HUD button, follows the pointer
over both panels, follows the keyboard ring for keyboard players, and
press-and-hold raises it without spending a guess, so inspecting is never
punished. **Saved bests** in `localStorage` remember each scene's best
stars and score across visits and surface them in the HUD, progress strip
and start card, giving the tour a reason to be replayed scene by scene;
storage failures degrade silently. Finally, the four original scenes each
gained background dressing (horizon boats and dock bunting, curtains and
paw prints, icicles and a frozen pond, plankton and an anemone) that is
identical on both panels, so screenshots read richer without moving a
single difference.

## Improvement round 2: a sixth scene, achievements, a visible streak

The deluxe build's blind rank slid into the back half again in round 3,
so this round adds a whole new place to hunt and reasons to keep
hunting. **Rainy Rooftop** （雨夜天台） is the sixth scene: rain over a lit
skyline, a neon 雨夜 sign that can turn teal, pigeons on a sagging wire,
washing on a clothesline (a shirt, a sock that finds its partner, a
towel), a shed window with a cat silhouette, a satellite dish, puddles
holding a paper boat and a frog, and the hero cat under a big striped
umbrella with its lantern — 18 candidate differences, the joint-largest
pool, drawn with the same switch mechanism. The tour, progress strip
and star total grew to six scenes and ★/18, and five-scene saves load
unchanged. **Achievements** (8) reward the ways people actually play —
first find, a 5-streak, a magnifier find, a flawless scene, a sub-60s
clear, a Master clear, finishing the rooftop, and clearing the whole
tour — persisted in the same localStorage save, announced with a corner
toast that never covers the pictures, and listed (locked ones too) in a
panel behind the 🏅 HUD button. Finally the streak bonus, previously
invisible arithmetic, became a **streak meter**: 🔥 ×N, five pips and
the exact points the next find pays, so a hot combo feels like
something you can lose — which makes the wrong-click reset sting in
exactly the right way.
