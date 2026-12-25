# Qızılbaş: Dawn of the Safavids — v0.1
A lightweight original browser strategy game inspired by the campaign/battle genre, not a clone of Imperial Glory. Launch dist/index.html in a web browser. Play the four historical chapters in sequence or standalone. Campaign state saves locally; field engagements are abstract formation-level game simulations with illustrative strengths and terrain. No precise battle maps, force totals, or historical order of battle are claimed. No external packages/services required.
## Test
node test.cjs
## Sources
Encyclopaedia Iranica: Army iii. Safavid Period, Ismail I Biography, Safavid Dynasty, Chronology, Firearms i. History (links in Chronicle).

## Version 0.2 — Shirvan 3D pilot
Shirvan has a perspective 3D battlefield with animated low-poly models, terrain, orbit/zoom/follow and the same campaign simulation. WebGL is used where available with a CPU canvas perspective-renderer fallback. The other three chapters retain 2D mode. No extra libraries or paid assets. 3D visuals and terrain are original illustrative artwork, not precise historical reconstructions.

## Version 0.3 — War council
Open dist/index.html. Three.js 0.160.1 (MIT, included with license) runs locally. The illustrated atlas is generated artwork. All miniature geometry is original. WebGL uses lit meshes, Canvas projects the same scene with simpler distant troops, and a 2D tactical view is available. Choose Follow unit to see close details. Tap the minimap to order a move.

The original local save key remains slot 1. The second slot is independent. A chapter allows three expenditures of council orders. District policies and one diplomatic pact last for the campaign. Recruits remain through a defeat, then disperse with victory. Revenue is credited on victory. After three minutes the player needs a lead of more than ten percentage points in surviving field strength if neither side has won outright. Uncontested control time is cumulative.

The map is schematic. District assignment, reserve agreements, victory conditions and the financial system are fictional game devices. The Chronicle separates historical outcomes from play. This archive contains the standalone game and tests. Hosting metadata and the recursive download are omitted.

## Version 0.4 — Landscape and miniatures
Both rendering paths use a seeded texture projected onto the play plane, painted hill shading, a layered skyline, tree clusters and projected shadows. The ridge, camp and trees are illustrative scenery. The original simulation still computes hill and woodland effects. Miniatures use revised spacing, saddle cloths, reins, bridles, boots and stirrups. Follow unit opens a closer three-quarter view. No new dependencies or external assets.
