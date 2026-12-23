# Medium-fi style guide

Molen's Earth view draws the real planet at full scale in a browser, with thousands of buildings,
trees, vehicles and landmarks on screen at once. Its look is **medium-fi**: a bright, polygonal
model-railroad version of the world. This page sets the standard for every model, building
style, palette and prop made for it and for the picture they add up to, and ends with the
reviews an agent runs before submitting either.

Medium-fi sits between two looks it avoids. It is not low-fi, meaning voxels, pixel art or bare
grey boxes. It is not high-fi either: photoreal surfaces, or even the most detail the engine can
draw. The nearest reference is an open-world game of the early 2000s, Grand Theft Auto III or Vice
City. Proportions are realistic, faces are visibly polygonal, and shared textures are simple under
a strong sun. Every object reads clearly, the whole frame is coherent, and it holds 60 frames per
second on ordinary laptops.

The technique is that era's; the mood is a model railway layout on a sunny afternoon. Someone
who opens the Earth view should feel they have found a trainset of the whole world that is
theirs to play with: true to the place, tidy, warm, legible from any height, and busy with small
things that move. When a choice is unclear, make the one the layout's builder would have made.

## Why medium-fi

Three constraints decide the style, and every rule below follows from one of them:

- **Scale.** A city view holds 20,000–35,000 procedural buildings and a few dozen landmarks.
  Budgets are spent per frame across all of them, not per model.
- **The browser.** WebGPU or WebGL on integrated laptop GPUs, phones and the occasional
  software rasterizer. Memory, draw calls and shader cost are tight.
- **Coherence.** Most buildings are generated from map footprints. Hand-made landmarks,
  vehicles and props must sit beside those procedural shells without looking like they came from
  a different game.

## The five rules

1. **Recognizable shape first.** Silhouette, proportion and two or three identity features carry
   recognition, not surface detail. The P-51 is unmistakably a P-51, like a good model-railroad
   P-51: correct planform, spinner and canopy, chunky but true. If a model is not recognizable
   with textures off and flat-shaded, more detail will not fix it.
2. **Shared, low-frequency textures.** Surfaces use a small library of shared 256² material
   graphs tinted by palette, never a unique texture per building. Hundreds of distinct models
   then cost a handful of textures.
3. **Fit any footprint.** Procedural buildings are generated from whatever outline the map
   supplies: L-shapes, courtyards, slivers and curves. A style has to stay coherent on all of
   them, so it is built from simple, rule-driven parts.
4. **Low-poly with levels of detail.** Cars are a little chunky, trunks and distant trees show
   their facets, and buildings carry few adornments. LODs add detail as the camera approaches.
   High-priority entities, such as the vehicle the player is in, earn more polygons than ambient
   copies.
5. **Three rendering modes.** Economy, Medium and High (see
   [Rendering modes](#rendering-modes)) change resolution, shadows and level of detail. They
   never change the palette or the style, so every mode looks like the same world.

## The picture

The five rules govern an asset. These nine govern the frame the assets add up to, at street
level, from a rooftop and from an airliner. They bind the engine and its content packs as much
as a model: where the Earth view falls short of one, that is a defect to fix, not something to
work around inside an asset. A change to light, palette, ground, weather, a distribution or a
level-of-detail rule is reviewed against them (see [Scene review](#scene-review)).

1. **Three values, and no black.** Squint at a daylight frame. It holds light (sky, roofs,
   paving), middle (ground, walls, water) and dark (foliage in shade, glass, cast shadow), each
   in clear shapes. Nothing larger than a car is darker than 8% on screen at noon, and shaded
   ground keeps 40–50% of its sunlit value, so shade still has color.
2. **Natural hues stay natural.** Watered turf is yellow-green (HSL hue 75–115°), broadleaf
   foliage 85–135°, conifers 115–150°, and sea and lake water 185–215°. Dry grass runs to straw
   and a silted river to olive or brown. No teal lawn, blue-black forest or emerald sea.
3. **Palettes are albedo.** A color measured from a photograph already holds the shadows of
   everything standing there, the haze above it and the camera's cast, and the engine adds its
   own shadows, haze and tone curve. Convert a measurement to the surface's own color in open
   sun before it becomes a palette entry, and judge it at eye level as well as from above.
4. **Air gives depth.** Anything deeper than a few hundred meters shows aerial perspective:
   farther is lighter, cooler and lower in contrast, warmer toward the sun, and the horizon
   dissolves into the sky. A skyline never reads as a cut-out.
5. **One hand.** Sky, clouds, water and weather are drawn in the same simplified, sculpted way
   as the ground. A cumulus has a flat base, a lit top and a shaded side; water is dark below
   the viewer and takes the sky toward the horizon.
6. **No dead ground.** No surface larger than a hectare is one flat color. A lot has stalls and
   cars, a field has rows, a yard has stacks, a plaza has pavers, and open water has a sky
   gradient and a shore.
7. **Life within fifty meters.** At street level any view holds a tree, a parked or moving
   vehicle, a piece of street furniture and something with a sign on it. From the air, lots and
   curbs hold cars, water holds boats and rail yards hold trains.
8. **Distance reads as mass.** Far forest is a canopy, far city is roofs and streets, far fields
   are a patchwork. Separate instances never become speckle. Every level of detail of an object
   has the same average color, so nothing changes value as it comes closer, and a level change
   is cross-faded or happens below notice.
9. **One calendar, one exposure.** Sun, sky, foliage, lights and weather follow one date and
   time. Exposure follows the light as a camera would: a low sun or an overcast sky gives a
   softer frame, not a darker one. Only twilight and night are dark, and night keeps its shapes.

## The signature

The picture's rules make a frame correct. These five make it recognizable: shrink a frame to a
thumbnail, set it beside frames from other worlds, and these are how it is picked out. They are
what a layout's builder chooses and a photograph of the real place does not: the day, the
light, the sky, where the bright paint goes and the lens.

1. **A fair day.** The layout's day is clear and warm. The sun stands 25–45° up, so every
   building shows a lit face, a shaded face and a shadow one to two times its height. A few
   flat-based cumulus stand in the sky, and none comes between a high camera and its subject. A
   host that shows one fixed hour shows this one.
2. **Warm light, cool shade.** Sunlight leans warm and skylight leans blue, and a frame shows
   both: a white wall reads as cream in sun and as cool grey on its shaded side. The difference
   is one of hue as well as value, which lets shade keep 40–50% of its sunlit value (rule 1 of
   [the picture](#the-picture)) without the frame going flat. Neither side leaves its band:
   sunlit white stays under 94%, and shade never turns navy.
3. **A sky with a top and a bottom.** A clear sky is a saturated blue overhead and a paler blue
   at the horizon, and it is never white. The band just above the horizon stays under 88%
   lightness and keeps its hue, so the lightest things in a frame are roofs and cloud tops, and
   a far ridge has a sky to fade into.
4. **Quiet ground, bright small things.** Large surfaces stay inside their bands (see
   [Color and palette](#color-and-palette)), and the strongest color in a frame is on its
   smallest things: cars, buses, awnings, parasols, signs, boats and clothes. A layout's
   builder paints those last. A street view with no accent in it is unfinished; a frame whose
   accent is a wall or a lawn is off the palette.
5. **Photographed like a model.** The camera stands back and looks down on the layout, and it
   may carry a lens: a shallow depth of field around what the camera orbits, a slight vignette
   and one grade for the whole frame. Depth of field and the vignette belong to a camera at rest.
   They ease in when an orbiting view settles, and they are absent while the view moves, from a
   street-level orbit, and while the viewer walks, drives or flies. The grade is the same in
   every view, so colors never change as the camera does. The lens never costs legibility: the
   subject and everything at its distance stay sharp, blur elsewhere is at most 0.4% of the
   frame's height, and markers, labels and the host's interface are drawn after it. Like cast
   shadows it is a finish that the lower levels do without, so every frame stands without it,
   and a viewer can turn it off (`cameraLens` in the [Earth view](earth-view.md#camera-lens)).

None of the five is a filter. A frame gets its warmth from the rig, its depth from the haze
(rule 4 of the picture) and its accents from what stands in it. A grade may lean a finished
frame toward these marks. It does not take a hue out of rule 2 of the picture or a value out
of its band, and it is not how a drab frame is repaired. As with the picture, where the Earth
view or a host falls short of a mark, that is a defect to fix.

## The look the engine provides

Author against the lighting the Earth view actually uses. Both Earth hosts share one rig:
`mountEarthView`, and viewers that compose their own, such as the World Explorer. The rig is
exported from `@bendyline/molen-earth/client` as `EARTH_SKY_PALETTE`, `EARTH_LIGHTING`,
`EARTH_TONE_MAPPING`, `EARTH_EXPOSURE`, `EARTH_WATER_COLOR` and `earthHazeColor`.

| Element | Value | What it means for an asset |
| --- | --- | --- |
| Sun | Near-neutral white `#fff8f0`, intensity 4.5, `referenceElevation` 26° | Sunlit horizontal faces render near their authored color at any time of day: above 26° the rig adapts as a camera's exposure would, so midday is not brighter than the palette |
| Sky fill | `dayAmbient` 1.7 from the sky dome at `skyLightSaturation` 0.3, warm ground bounce `#9a8f70` that brightens with the sun on the ground; `circumsolar`: a fifth of it cast with the sun | Level ground in open shade gets a third of the light of the same ground in sun and shows at about half its value, gently cool rather than blue. A cast shadow also hides the bright sky around the sun: ground in a building's shadow gets about a quarter of the light in sun, dark with its detail readable, while faces turned from the sun keep the light from sunlit ground, so no face goes black |
| Tone mapping | ACES filmic, exposure 1.05 | Authored colors keep their hue with a little mid-tone contrast; shade reads cool grey, not navy |
| Cast shadows | On from the Medium tier up, in shadow maps that follow the camera, finest in front of it. At High and Ultra (WebGL) they blur with distance from the caster: a railing's stays sharp, a tower's edge is a hand or two wide | Do not bake shadows or ambient occlusion into colors or textures |
| Sky | Saturated zenith `#2a6cc4` over a pale horizon `#b2cde4`, both lifted by ACES on screen | Large pure-white surfaces outshine it; prefer off-whites and creams |
| Haze | Aerial perspective (`EARTH_HAZE`, WebGL) in the sky's horizon color, warmer toward the sun: 4% at 500 m, 15% at 2 km and about half at 8 km over ground at sea level, thinning with height | Distant ground dissolves into the horizon and ridges stand above valleys; do not add a fog color of your own |
| Contact shade | Ambient occlusion at High and Ultra (WebGL): corners, ledges, recesses and the feet of walls lose the sky's light, never the sun's. Contact shadows: what stands 8 cm or more out of a surface casts a short shadow of the sun's on it, up to 250 m away | Model the recess or the ledge and it shades itself; a gap drawn as a dark line shades twice |
| Glow | Bloom at High and Ultra (WebGL): nearly nothing by day but the low sun and glints; at night lamps, signs and lit windows | Keep emissive color true to the lamp. Do not paint halos, and do not raise emission to make a thing glow |
| Grade | At High and Ultra (WebGL): a few steps of 255 more contrast, warmer light and cooler shade, without added saturation | Paint a palette as it should read: the grade does not repair one |
| Lens | None unless the host asks for one (`cameraLens`): depth of field around the orbit target at rest, a slight vignette and a gentle grade, at High and Ultra | Never author blur, vignettes or grading into textures; every frame must stand without the lens |
| Level changes | Terrain layers and building levels dissolve into each other over about 0.4 s (WebGL; `fadeMilliseconds`, 0 for a cut). Instanced trees still switch level at once | A fade shows only what differs between levels: keep every level's average color and outline the same, trees most closely of all |
| Far ground | Roofs in a distant roof palette (mean about `#75736c`, each building keeping its color), roads in the asphalt's mean `#7b7c7b`, woods as a clumped canopy with a gentle relief shade | Far ground stands in for the models until they arrive: keep a roof, a road or a stand of trees near these averages, or it changes value as it loads |
| Water | Deep teal `#1b4450` with a soft sky reflection; hosts may tint it per region (Puget Sound near-black navy, Sydney Harbour green-teal) | Water absorbs most light: from above it is far darker than land. Keep ripples legible nearby; fade small wave detail at airplane distance |

Three consequences matter for authoring:

- **Walls receive less light than roofs.** Under a high sun a vertical wall gets about half the
  light a roof gets. A wall palette therefore needs to be lighter than the color you want to see.
- **Shadows do the grounding.** A building, tree or car is seated by its cast shadow, and close to
  the camera so is a lamp post, a shrub or a bike rack (over 25 cm tall, WebGL). Never fake
  contact shading with a dark gradient or soot band at the base of a model; a foundation is its
  own material, not a shadow.
- **The sky is part of a smooth material.** Glass, water, wet paving and polished metal show the
  sky dome through the environment map. Give them enough reflectance to carry it: a pane or a
  water surface that relies on its base color alone renders as a dark slab.

A host keeps the rig. It fits the world to its place with what the Earth view gives it for
that: a water tint, ground and landcover palettes, the sun's place in the sky and the weather.
It does not re-light the layout. Every palette in the packs is authored against this rig, so a
host that dims the sun, flattens the fill or lowers the exposure draws every building, roof,
tree and car darker and greyer than it was made, beside ground tuned to that host's own light.
Where ground looks wrong under the rig, correct the ground palette.

### Color spaces

Getting color spaces wrong is the most common reason a model looks washed out or muddy next to
its neighbors.

- **Hex palettes are sRGB.** Archstyle palettes, scatter surface colors, terrain bands, landmark
  manifests and identity colors are sRGB hex. The client decodes them to linear before the GPU
  sees them, so a swatch renders as that swatch.
- **glTF vertex colors (`COLOR_0`) and `baseColorFactor` are linear.** Writing `[0.5, 0.5, 0.5]`
  gives the light grey `#bcbcbc`; the mid grey `#808080` is linear `0.216`. Convert from sRGB
  when you move a palette color into a GLB.
- **Base-color textures are sRGB; normal, roughness, metalness and occlusion maps are linear.**
- **Multiply tinting darkens.** A palette tint multiplies its material graph. The shared siding,
  render and shingle graphs average about 0.85 in sRGB (0.65 linear), so a tinted surface renders
  about 15% darker than its swatch. Author tints a step lighter, or keep a graph near white.
  Distant flat levels and loading placeholders multiply by the same mean
  (`TEXTURED_SURFACE_MEAN`), so a building's brightness holds as its detail changes; a new
  graph far from that mean will brighten or darken visibly at the switch.

## Color and palette

The palette is clean, coherent and realistic. Each kind of surface uses a narrow band of
lightness. Houses carry most of the color; downtown blocks are mostly light neutrals with color
where real buildings have it. Avoid both grey-on-grey and candy color.

| Surface | HSL lightness | HSL saturation | Reference swatches |
| --- | --- | --- | --- |
| Painted wall, siding, render | 60–90% | 15–60% | sage `#a3b78f`, slate blue `#8199b2`, cream `#efe3c4`, butter `#e6cf86` |
| Urban wall: concrete, panel, limestone | 55–90% | 0–25% | light concrete `#d2cec5`, limestone `#ddd6c6`, cool grey `#b8bfc4`, graphite `#8f9397` |
| Masonry, brick, timber walls | 45–65% | 25–45% | brick `#a8634b`, sandstone `#c9ab84`, cedar `#a77a54` |
| Pitched roof (shingle, slate, dark tile) | 35–50% | 6–40% | charcoal `#575c62`, brown `#725c49`, moss `#5a6d55`, engobe `#625e5c` |
| Clay tile roof in sun | 48–63% | 35–55% | terracotta `#c06c48`, pale weathered tile `#d1946f`, northern clay `#a25c48` |
| Flat roof (membrane, gravel) | 45–90% | 0–12% | white membrane `#e6e6e2`, pale grey `#d3d4d0`, gravel `#b0a693`, dark membrane `#74777b`; mostly pale, a few dark |
| Trim and frames | 85–95% or 22–30% | 0–30% | white `#f4f1ea`, dark frame `#3b3e42` |
| Untextured window glass | 55–65% | 20–30% | blue-grey pane `#8099b5`, drawn at `TEXTURED_SURFACE_MEAN` like every flat surface: the pane's on-screen average, the sky in it included |
| Glazed facade, as seen in sun | 40–60% | 10–30% | takes the sky: pale blue-grey by day, gold at sunset |
| Lawn and residential ground | 35–50% | 15–28% | a landmark's lawn `#5f7148`, sports turf `#667c49`; the country round it takes its region's measured greens ([regional ecology](regional-world.md)), beside which the older `#8aa065` and `#7fa258` glow |
| Paved and commercial ground | 60–70% | 5–12% | paving `#aaa59a`; sidewalks in this band, curbs up to 75% |
| Forest floor and conifers | 30–40% | 25–35% | forest `#3c6a3f`, fir `#3e7052` |
| Asphalt | 45–55% | 0–10% | road `#7b7c7b`, a freeway a little paler (near neutral and weathered: from the air streets read mid grey, well above the greenery beside them; a bluer gray turns navy in shade, a darker one reads as newly laid), with markings `#eee9d4` and `#e8bd57` |
| Open water, below the viewer | 18–35% | 25–50% | deep teal `#1b4450`; lighter near a shore, sky-bright toward the horizon |
| Identity and wayfinding accents | 35–60% | 55–90% | signal red `#b81d18`, chrome yellow `#e7b52a` |

Regional ground palettes in the `molen.ecology` pack are tuned against orthophotos of real
cities. They move hue and saturation and choose where in a band a surface sits; they do not
leave the band. Desert and dry soil sits near 45–50% lightness as a warm mid brown, not pale
sand; Pacific Northwest turf and woodland are deeper and cooler than the generic lawn, at the
low end of their bands; dense blocks pave over their unmapped ground. An orthophoto is a
measurement to convert, not a swatch to copy (rule 3 of [the picture](#the-picture)): its
pixels hold the shadow of every tree and wall, and often a color cast.

Palette rules:

- **Houses carry the hue; urban blocks stay mostly neutral.** A house palette gives at least a
  third of its weight to colors with saturation of 25% or more, so a street of procedural houses
  never reads as grey concrete. Commercial, office and apartment palettes reverse that: about
  three quarters light neutrals (concrete, limestone, off-white, warm and cool greys), with clear
  hue as the minority. A downtown should read as a clean, light skyline, not a patchwork.
- **Tie color to material.** Brick colors belong on brick and concrete colors on concrete, so a
  style that mixes them names a `palette` on each material choice. Keep red and brown brick to
  about a tenth of an urban style's weight. Dark red and brown towers read as heavy blocks across
  a whole skyline.
- **No black and no white on large surfaces.** Large surfaces stay between 22% and 94% lightness.
  A near-black roof reads as a hole in the frame, and a pure white wall blooms in sun. This holds
  for forest, turf, glass and regional ground as much as for walls and roofs; open deep water
  alone may sit at 18%.
- **Values step in order.** From the air, lightest to darkest: flat roofs and concrete, paving
  and sidewalks, walls, bare ground and turf, pitched roofs, asphalt, foliage, water. Paving is
  never the lightest thing in a frame, and nothing in sun is darker than a cast shadow.
- **Roofs are darker than walls; flat commercial roofs are lighter.** Pitched roofs sit 15–35
  lightness points below their walls, so a neighborhood seen from above reads as roofs. Large
  flat roofs are light membranes and gravel, as they are in reality. A pitched style declares
  `materials.flatRoof` so its flat fallback is membrane, not shingle tinted charcoal.
- **Clay tile is the one light pitched roof.** The tile texture and the roof's own shading draw
  a tinted roof at about six tenths of its palette, so a terracotta inside the pitched band
  (`#a8654a`) reaches the screen as dark red-brown at 28–35% lightness. Sunlit tile in
  photographs of Nafplio and Lisbon measures 43–55% at a hue of 15–23°. Clay tile therefore has
  its own band, above the other pitched roofs and still below the pale walls it sits on, and a
  wider per-building jitter (±0.045 lightness), since a tiled town is mottled and never one tone.
- **Reserve saturated accents.** Strong saturation belongs to identity: a store's sign band, a
  landmark's signature color, a bus livery, a fire station. Use one accent per object.
- **Real landmarks use their real colors.** The Tacoma Narrows towers are green and the Golden
  Gate is International Orange. A generic recipe must never repaint a known structure.
- **Jitter gently.** Per-building variation of ±0.012 hue, ±0.05 saturation and ±0.05 lightness
  keeps a street from looking cloned without drifting out of the palette.
- **Regional palettes stay in band.** A desert region is warmer and a Japanese street is cooler
  and darker-roofed, but every region uses the same lightness bands.

## Geometry and polygon budgets

Budgets are per model and per level of detail. The scene and tile budgets in
[adaptive rendering performance](adaptive-performance.md) still decide how many instances fit.

| Asset | Near | Medium | Far |
| --- | --- | --- | --- |
| Procedural building | Style tier 0: roof, windows, trim, dormers, props | Tier 1: roof and windows, no trim or props | Tier 2 or an instanced stand-in: walls in the facade's average color with a faint storey band, a flat roof capped in its own color, a pitched one under a gable |
| Landmark or authored structure | Closeup ≤ 64,000 | Street ≤ 16,000, district ≤ 4,000 | Skyline ≤ 1,000 |
| Small static building | 1,000–8,000 | 500–2,000 | Box or silhouette ≤ 200 |
| Controllable vehicle (road, rail, aircraft or boat) | Up to 60,000; use the close-view standard below | 5,000–15,000 or a simpler silhouette | ≤ 2,000; instanced proxy for traffic |
| Ambient car or bus | ≤ 2,000 drawn | — | Proxy ≤ 160 |
| Tree | 240–450 | 120–140 | 12–20 |
| Street furniture (lamp, bench, rack) | 50–500 | 50–150 | 36–72 or none |
| Ground cover (tussock, fern, stone) | 20–70 | None | None |
| Figure (person or animal) | 1,000–4,000 | 600–900 | 100–300 rigid |

Geometry rules:

- **Flat shading.** Every face reads as a plane, with hard normals on architecture, vehicles and
  vegetation alike. Use smooth normals only on intentionally round forms, such as a fuselage, a
  dome or a storage tank, and give them enough sides that the silhouette stays clean.
- **Facet counts.** Cylinders and cones get 6–8 sides far, 12–16 near and 24–32 on a hero
  model. Spheres and domes follow the same rings. An octagonal column reads as round at street
  distance.
- **Nothing thinner than it can draw.** At the distance a level is used, an element must be at
  least a pixel or two wide. Cables, mullions, railings, guy wires and lattice members that fall
  below that move into a texture, merge into a solid panel, or drop out of that level. Sub-pixel
  geometry shimmers and costs as much as solid geometry.
- **No micro-bevels on scenery.** Controllable vehicles may use small edge breaks where they
  visibly explain construction at the driver's eye; remove them from distance representations.
- **One draw per material.** Merge a model's parts by material. Two to five materials is
  typical; more than eight needs a reason.
- **Instance repeats.** Seats, windows, bollards, lamps and trees are instanced or merged, never
  thousands of separate meshes.
- **Ground contact.** The base sits at Y=0, or on a declared attachment plane, with no floating
  gap and no deep embedding.

## Controllable vehicles: close-view fidelity

Every vehicle the player can drive, ride, fly or helm is a close-view subject. This includes
cars, pickups, motorcycles, bicycles, buses, rail vehicles, aircraft, small boats and ships.
The distant world remains medium-fi, but the player's vehicle must hold up from the seat and
when walking alongside it. Do not remove useful cockpit or mechanical detail merely to meet
an ambient traffic triangle budget. An ambient-only prototype should acquire controls, seats,
collision and a usable operator view as it becomes a finished vehicle.

Keep the inherently polygonal style: deliberate planes, clean curves with finite segments,
coherent paint colors and believable material response. Increase fidelity through shape and
construction, not a blanket of photographic textures or exaggerated dirt. A model should still
read correctly with textures disabled. Model the parts a nearby player can understand:

- **Road and rail:** proportioned body panels, real window openings and pillars, door and hood
  gaps, wheel wells, tires with shoulders, rims, lug hardware, brake discs/calipers where visible,
  lamps with housings, mirrors and stalks, wipers, grilles, handles, badges and plates. Bicycles
  and motorcycles also need brake levers, grips, drivetrain, fork and suspension detail,
  cooling fins, footrests and correct rider contact points. Rail wheels have steel treads and
  flanges, not car tires.
- **Cabins and controls:** a clear forward view at the declared eye position, seats and
  headrests, panel/coaming depth, bezels, gauge marks, display frames, pedals, switches and
  readable nearby labels. Live steering wheels, yokes, levers and instrument needles retain
  stable named pivots. Decorative instruments must not be described as live telemetry.
  Calibrate live needles and their face markings from the same measured scale. Use named
  component signals and derived expressions with explicit units, local pivot axes, wraparound,
  response and missing-data behavior; see [instrument wiring](vehicle-interiors.md#named-variables-and-expressions).
  Verify zero, intermediate and maximum readings, heading wraparound, bank/pitch independently,
  and unavailable data from the seated view. Also check both directions of cockpit/control-surface
  movement in the imported hierarchy: actual grip, pedal and trailing-edge travel. Neutral
  overlays do not reveal reversed pivots. Record measurement approximations (for example,
  geometric altitude versus pressure altitude) and leave unsupported systems visibly inactive.
  Give each vehicle an authored cabin profile: match the model generation's instrument
  placement, vent shapes, screen arrangement, selector and steering-wheel form before adding
  small controls. Vary upholstery, door cards, storage, stitching and hardware where references
  support it. A central speedometer must not become a later generation's infotainment circle;
  a car with driver-only instrumentation must not receive a generic center screen. Generic
  Bendy models need purpose-specific controls too: yacht binnacles, workboat radios, ship radar
  consoles, bus door switches and rail traction desks. Record citable photo sources, authors,
  exact licenses, model/trim mismatches and gaps; prefer public domain/CC0, then appropriately
  attributed CC references. The image's license is separate from the code's license. Review
  a wide cabin/detail view in addition to the forward operator view.
- **Aircraft:** correct silhouette and airfoil/control-surface relationships first, then
  skin panel boundaries, access covers, cowling fasteners, rivet rows following structural
  attachments, hinges, intakes, exhausts, landing-gear joints, lights and antennas. Markings,
  warning stencils, serials and decals should conform to the actual skin without floating or
  z-fighting. Use references for the relevant variant: do not add a uniform rivet grid, rivet
  transparent glazing, or expose rivets over filled/painted laminar-flow wing surfaces.
  Record approximate fastener placement as approximate, not an engineering-accurate rivet map.
- **Boats:** a credible hull, sheer, transom and waterline, deck and cabin openings, glazing,
  rails and stanchions, cleats/fairleads, mooring fittings, hatches, navigation lights, life
  rings, propulsion hardware and a furnished helm. Sailboats add mast fittings and plausible
  standing/running rigging. Large ships need useful bridge detail even when the whole hull is
  distant from the camera.

Use small geometry or an authored decal/normal atlas for millimeter-scale details according
to their visibility. Flush rivets should stay nearly flush; do not turn them into oversized
bolts. Consolidate repeated fasteners and lettering by material, preserving articulated
groups. A thousand rivets must not mean a thousand draws. Small neutral authored atlases are
allowed; photographs, baked lighting and unnecessary unique 4K maps are not the default.

The 60,000-triangle near budget is a ceiling for an ordinary complete vehicle, not a quota.
A good 6,000-triangle road vehicle can be better than a noisy 60,000-triangle one. Larger ships
or complex flight decks may justify more with measured draw, memory and frame-time evidence.
Keep most static detail within roughly eight material batches; glass, lights, animated parts
and specialist cockpit materials can justify additional batches.

At medium distance, remove tiny fasteners, fine lettering, seat stitching and small fittings
first; retain windows, wheel proportions, control surfaces and recognizable livery. At far
distance use the existing instanced traffic/parking proxies or an authored simpler model.
Model-owned detail must not disappear while occupied. Record which distance fallback the host
actually uses; authoring a high-detail GLB alone does not install an LOD system.

Review the current model in neutral daylight with reflections and shadows: front/side/rear,
three-quarter, operator-eye, a close detail and normal chase/traffic distance. Check opacity,
outward normals, clear sight lines, wheel/propeller/rotor pivots, steering or gear travel,
rider/seat fit, boarding and scale. Validate and drive the same registered type headlessly.
Keep bulk captures local under `shots/` or `.artifacts/`, with concise hash-bound evidence and
one or two small summary previews.

### Vehicle reference overlays

**Authoring goal: use calibrated drawing/photo overlays to verify the exterior and interior
of every vehicle.** This applies to road, rail, air and water vehicles, including Bendy models,
new assets and revisions. Aim for front, side and top exterior comparisons, plus the dashboard,
cockpit or helm and the surrounding cabin. Make comparisons during shape construction and
repeat affected views after corrections; a final decorative comparison sheet is insufficient.
For Bendy designs, use a documented design drawing or suitable real-world exemplars to check
plausible proportions and ergonomics, without claiming an exact make or variant match.

Suitable references will not always exist. This is a strong default authoring goal, not a
requirement to invent evidence or block all work on an undocumented vehicle. Record which
views were sought, which were usable, and why a particular overlay could not be made. Use
published dimensions, multiple photographs and explicit reconstruction assumptions for the
remaining work. Mark exterior and interior confidence separately; an unavailable cockpit
drawing does not invalidate a supported exterior comparison or establish cockpit accuracy.

For an identified real vehicle, the review must compare the actual geometry with references:

1. Establish the exact variant and configuration. Gather useful exterior views and an
   unobscured cabin view, plus a dimensioned drawing when available. A licensed photo of a
   seat, canopy or exterior does not establish an instrument layout. Record missing views.
2. Overlay front, side and top orthographic renders with suitable drawings. For photographs,
   match camera position, orientation and field of view before comparing. Check major
   landmarks in meters: axles, rotor
   mast, wing roots, glazing corners, roof breaks, intakes and tail junctions. Distinguish
   body length from overall length including rotors, propellers or appendages. Record the
   measurements and discrepancies; do not claim an overlay comparison if none was made.
   Printed drawings are rarely one scale: calibrate each axis from its own dimension bar, trust
   an annotated dimension over a drawn one, and settle a conflict with a matched photograph
   whose camera is solved from landmarks other than the ones being tested.
3. Correct the silhouette, cross sections, openings and major panel shapes before adding
   rivets, lettering or small controls. Shared generators may supply construction utilities;
   a generic body scaled to published dimensions is not an aircraft-specific airframe.
   Matching length, width and height proves nothing about shape: judge the hood height, belt
   line, roof end, forebody depth and canopy against the body they sit on, in a true-scale
   side-on line-up of the whole class. In the engine repository,
   `packages/entities/scripts/lineup-fleet.mjs` draws one. A part that looks oversized is often
   correct on a body that is undersized, so measure both before changing either.
4. Compare the operator view and wide cabin with the correct variant's references. Aim for
   overlays of the panel face and cabin sections where drawings exist, and matched-camera
   overlays for photographs. Verify panel outline, depth and tilt, instrument positions and
   sizes, seat/pedal relationships, console position and windshield framing. A frontal panel
   image cannot establish cabin depth; review an additional angle or section. A repeated
   six-pack or a different display count is insufficient.
5. Establish a convincing representative model before expanding a family, then review every
   member individually. Record visual acceptance separately from geometry validity, flight
   tests and resource budgets. Unresolved silhouette or cabin mismatches leave the model a
   prototype; successful rendering, triangle counts and reference citations do not pass it.

Use these rules to make an overlay meaningful:

- **Calibrate before judging.** Identify the reference variant, source/page, projection,
  units and configuration (gear, steering, rotor azimuth, control surfaces). Set scale from
  published dimensions or measured controls and align a fixed datum. Check additional
  landmarks that were not used to align the images. Do not fit each body part independently.
- **Preserve proportions.** Normally use uniform scale, translation and rotation. Never
  stretch or locally warp a drawing or render to make the model agree. Correct scan distortion
  only when independent reference measurements establish it; record the original image,
  controls and correction. Photo perspective and lens distortion require a documented camera
  match or correction, not an arbitrary affine fit of a three-dimensional vehicle.
- **Keep disagreement visible.** Use a contrasting transparent outline, opacity toggle or
  difference view alongside the unmodified reference and render. Inspect the actual overlay
  at useful resolution. Note landmark offsets, missing volumes and uncertain boundaries;
  do not treat a global pixel score as a fidelity verdict. Choose tolerances appropriate to
  reference resolution, vehicle scale and the player's viewing distance, and record them.
- **Review both inside and outside.** Exterior bounds do not validate the cabin. Check glazing
  and panel openings, coaming and console volumes, seat/eye/control relationships and clearance,
  not just instrument count. Preserve a clear seated view while matching the reference.
- **Retain reproducible evidence.** Record source/author/license, reference image hash or
  revision, model source/runtime hashes, camera/projection, crop, scale, alignment controls,
  measurements, inspected views, corrections and unresolved gaps. Distinguish a measured
  overlay, a qualitative photo comparison and an unsupported assumption. Keep bulk references,
  overlays and iteration captures local under `shots/` or `.artifacts/`; retain concise reports
  and one or two small summary previews under the normal model-review image policy. Required
  authored source inputs remain in the source bundle. A saved citation alone is not a review.

### Bendy house brand

Generic vehicles use **Bendy** display names: Bendy Sedan, Bendy Pickup, Bendy Motorcycle,
Bendy Bus, Bendy Light Rail and Bendy Small Airliner, as well as Bendy names for boats and
bicycles. Apply the name to source titles, runtime labels, documentation and visible badges.
Keep stable asset/type IDs so existing scenes and saved references continue to resolve.

Identified real vehicles retain their actual identities: **P-51D Mustang** and **OH-6** are
the first examples. Future models such as a 2024 Ford Mustang require variant-specific
reference and proportion work; Bendy styling is not a substitute for the real vehicle.

## Textures and materials

- Use the shared material graphs in the default style pack (brick, siding, render, concrete,
  shingle, tile, slate, metal, glazing) before adding one. Their
  [catalog](https://github.com/bendyline/molen/blob/main/content/worldgen/materials/README.md)
  lists repeat sizes and intended use.
- Textures are 256² seamless and low contrast, with true physical repeats: a 2 m facade holds
  2 m of brick courses, not two giant bricks.
- Roof coverings show their structure from the street and the air: the shared asphalt shingle
  varies its tone tab by tab, shades the narrow band under each course and carries a stepped
  course normal; the flat-roof membrane shows its lapped roll seams. Keep that structure in a
  new roof graph, with the same near-white average.
- A material graph that will be tinted averages near white (sRGB 0.85 or above), so palettes
  keep their meaning.
- Never bake directional light, shadows, ambient occlusion or dirt gradients into base color.
- Glass is a dark blue-grey pane that reflects about a sixth of the sky it faces, not a mirror:
  the shared window graphs give frames a satin roughness and panes a smooth one, and the engine
  draws generated windows with a coated pane's reflectance, so the sky lifts the pane's dark base
  color and brightens it toward grazing angles.
- Identity lettering is geometry, vertex color, or letters from the one shared glyph atlas
  (storefront names), never a texture per business.
- Photographs from research are evidence, not textures, and never ship inside a model.

## Procedural buildings that fit any footprint

A style is a set of rules applied to arbitrary outlines, so its parts must survive every shape:

- **Build from the outline.** Walls extrude from the footprint. Bays repeat at 2.6–4 m along each
  wall, and windows sit in those bays. Nothing assumes a rectangle.
- **Have a roof fallback.** Gable and hip roofs apply only where the footprint analysis allows
  them; anything else falls back to a flat roof with a parapet. The fallback must look as
  intentional as the main roof.
- **Keep details sparse and local.** Porches, dormers, balconies and shutters attach to
  qualifying walls and stop cleanly at corners, seams and courtyards. A detail that would cross
  a clipped edge is skipped.
- **Respect mapped data.** Keep the footprint, height, levels and minimum height. Missing height
  falls back to a conservative default for the category, not to the style's tallest form.
- **Declare the LOD tiers.** Each style lists which feature groups survive at tiers 0, 1 and 2,
  so distant buildings keep their roof shape and window rhythm after trim and props drop.

A style cannot do all of it. A generated street is also held to these:

- **Glass takes the sky.** A glazed facade reads as a sky-colored middle value, never as a dark
  slab. Panes reflect the sky dome, and the flat levels used at distance carry the pane's
  on-screen average rather than its base color, so a tower holds its value at every distance.
- **Tops are finished.** A flat roof 28 m or more up ends inside its parapet in a screened plant
  enclosure, a penthouse, a stepped crown or a spire stub, chosen per building and kept as plain
  shapes at coarser tiers, so a skyline keeps its outline as it recedes. Under a mapped height
  the top stands inside it. A tower steps back at floor lines where its style declares setbacks.
  A skyline shows more than one facade rhythm (curtain wall, piers, spandrel bands) and more than
  one glass tint (blue-grey, green-grey, bronze, silver), every tint at the same value. A
  straight extrusion with a bare top is a stand-in.
- **A building is its region's.** Before a footprint is a shop, a hotel or an unknown, it is
  built of what its town is built of: terracotta over warm render on the Mediterranean, slate
  over brick in Britain, a roof terrace in the Maghreb and South Asia. A use changes a building's
  frontage and its inside; it replaces the building only when the building was made for it.
- **A row is houses.** A long, narrow residential footprint is divided at its party walls, each
  unit with its own roof, color and chimney, not roofed as one shed. Houses that share a wall
  have no windows in it, and turn their ridges the way their region's rows do: eaves to the
  street, or a gable to it.
- **Mapped appearance wins.** Where the map records a roof shape, a wall or roof color or a
  material, use it, clamped to the palette bands.
- **A building has a plot.** A house sits in a yard with an edge (fence, wall or hedge, by
  region), a way in and something growing. A shop sits on paving with parking; a warehouse has a
  yard and loading doors. Seeded buildings take their density from their mapped neighbors.
- **Kinds are told apart.** A place of worship, a school, a fuel station, a greenhouse, a
  stadium and a building site each read as what they are from the air. A windowless box is a
  shed or a failure. A place of worship carries its tradition's crown (a dome, a spire, a
  belfry, a minaret, a stepped tower) in its region's own walls and roof.
- **A pitched town stays pitched.** Where roofs are tile or slate, an irregular plan, a
  courtyard block and a broad hall are roofed too (`roof.fallback: 'hipped'`), not left as flat
  patches among their neighbours.

The [worldgen guide](worldgen.md) and the
[structure library](structure-library.md) cover the archstyle format and the 120 shipped styles.

## Landmarks and authored structures

A landmark earns its own model because people know it. Spend its budget on recognition, in this
order:

1. **Three identity features at skyline distance.** For the Space Needle that is the hourglass
   legs with a narrow waist, the flared halo of the top house, and the spire. For a suspension
   bridge it is the tower shape, the cable sag and the deck color. For a stadium it is the roof
   form and the bowl outline. The 1,000-triangle skyline level must still show all three, so
   author it by hand when automatic simplification loses them.
2. **Correct proportion and massing** at the district level, with up to 4,000 triangles.
3. **Rhythm and openings** (window bands, arches, truss bays) at street level, with up to 16,000.
4. **Selected detail** close up, with up to 64,000. More than that needs a written reason, and
   the levels below it must still meet their own targets.

Runtime levels come from the engine repository's landmark LOD generator, which meets these
targets for you where it can. It simplifies each level at its natural error first; if that
leaves the level more than 15% over target, it raises the error budget and prunes isolated parts
(seat rows, mullions, cables) until the level fits, up to 2% of the model's extent for district,
0.6% for street and 0.15% for closeup. A closeup that still does not fit stays over target
rather than blur; that is a master to re-author, not a level to force. A master already under
the closeup target ships as its own closeup only if it draws in 12 calls or fewer (an instanced
mesh counts once per primitive); otherwise it gets the material-merged derivative. The audit
`node packages/tooling/scripts/check-medium-fi.mjs` (in the engine repository) reports level
budgets, material counts, draw calls and near-black or pure-white surfaces for every structure.

Further rules:

- **Signature color.** Use the structure's documented paint and cladding colors, converted to
  linear for `COLOR_0`.
- **Repeated structural members.** Model a stadium's seat tiers as stepped bands, not
  individual seats (the stadium generators' `seatBand` draws a row as one band per aisle
  section). Model truss and lattice work as a few members plus a texture or panel, and
  cables as a few thick strands that thin out by level.
- **Nothing below the closeup's error.** The closeup level may drop detail smaller than 0.15% of
  the model's extent (about 40 cm on a 260 m tower), so do not author it: 3–7 cm window frames,
  stone joints, baluster rails and glazing bars on a tall building never reach the screen, and
  the generator cannot remove them for you, because each one is a closed little part.
- **Draw a curtain wall once.** A facade of framed cells is one glass face with its mullions as
  full-length strips just proud of it (the signature-tower `grid` and `facetedGlazing` helpers),
  not an inset pane and frame ring per cell. Per-cell panels made towers carry 300,000 to
  1,000,000 triangles that no level could simplify; as one face the same wall is a few hundred
  and looks the same.
- **Sit in the palette.** A landmark is the most saturated thing in its block only where its
  real color demands it.

## Ground

Large map polygons (a lawn, a meadow, a forest floor) are one color edge to edge, so the ground
gets variation from cheap sources rather than from per-polygon textures:

- **The ground shader.** `createTerrainGroundMaterialAsync` from `@bendyline/molen-terrain/client`
  multiplies terrain and landcover vertex colors by world-space value noise: broad 64 m mottling,
  16 m patches, 4 m and 2 m clumps, 1 m grain, half-meter grain and, within a few meters of a
  street-level camera, blade-scale grain about 9 cm across, plus
  straw-colored dry areas, darker lush ones, a gentle drift between yellower and bluer greens
  and small, faint specks of bare soil, on green ground only, so paving, sand and rock keep their
  hue. Turf mottled darker turns slightly bluer, lighter turf slightly yellower, and on turf the
  4 m, 2 m, 1 m and half-meter layers are calmed in favor of quarter-meter grain: blotches from
  half a meter to a few meters across, and a strong blue/yellow split between them, read as
  camouflage from 10–40 m. Past about 18 m the layers from 4 m patches down to quarter-meter grain
  ease by 70% and the soil specks by 60% (up close they read as grass, from a rooftop as
  blobs), and turf mottle eases by a further 55% between 40 and 160 m away, where a lawn reads
  as an even sward. The 2 m-and-finer layers fade out entirely between 60 and 120 m, so a lawn
  filling an aerial view skips their lookups (it had run that view GPU-bound).
  Green ground also loses a sixth of its saturation, so sunlit turf reads as grass, not lime,
  and is then tinted a little greener and darker (sunlit lawns had drifted to a pale olive).
  The same noise raises a few centimeters of relief that catches the sun. Finer layers fade out
  before they fall below a pixel. It costs no geometry, texture or upload. The Earth view uses
  it by default; the World Explorer's `?ground=flat` turns it off for comparison.
  Mapped paved ground (a yard, a works, a school ground, an apron) takes one tone over its whole
  area, up to 0.3 stops lighter or darker than its class color, seeded by its map id so it holds
  across tile edges ([paving tone](surface-rendering.md#paving-tone)): a lot is paved and sealed
  as a whole and changes tone at its edge. Unmapped ground stays even. Until December 2026 the
  shader cut all near-neutral ground into 32 m cells of a wandering grid, each up to 0.7 stops
  apart: from the air, wavy diagonal patches of stark grey that no lot was ever paved in.
- **Soft class boundaries.** Neighboring land classes interpenetrate over about 9 m along a
  ragged, noise-driven edge instead of meeting along a straight polygon edge, broken into
  half-meter tufts and then blade-scale specks close to the camera; within the last few meters
  the edge keeps only its broad wander, where tufts would read as torn paper. Mapped fields keep
  their crisp edges. Landcover meshes carry the pair of classes and the blend weight per vertex.
- **Ground cover.** Knee-high tussocks, ferns, small shrubs and stones from scatter rules on the
  `groundcover` layer (see [worldgen](worldgen.md)). They draw near the camera only, under 70
  triangles each, from their own budget so they never thin the trees, and not at Economy quality.

New ground palettes stay inside the lawn and forest bands in the palette table: the shader
already brightens and darkens them by about ±10% and tints dry patches toward straw.

Roads, sidewalks, markings and lots use the companion `createTerrainPavementMaterialAsync`:
asphalt aggregate, polished wheel tracks, an oil line, gutter grit and the odd repaired section on
roads, oil stains in lots, saw-cut slabs on sidewalks and curbs, a paver grid on plazas, and
markings worn through to the asphalt. It reads coordinates the surface builder stores along each
band, so the detail follows the road instead of the world grid. Where paving meets bare ground (a
sidewalk's lawn side, a footpath, a shoulder, the rim of a lot) its edge frays into the ground
instead of ending on a ruled line: grass blades and tufts of lawn over cast paving, a wavier
10 cm edge on dirt and gravel. See
[surface rendering](surface-rendering.md).

Variation is felt, not seen. Patch edges are gradual and patch contrast stays within about ±6%,
so ground detail never reads as camouflage, craters or stripes from a few hundred meters up.
Paving's tone is the exception: one stretch of road or one mapped lot differs from the next as
real paving does, as one roof differs from its neighbor, but each is one tone across.

## Streets, lots and yards

Roads, parking and the ground around buildings cover more of a city than its buildings do, so
they carry the trainset as much as any model.

- **A street has a section.** From the centerline out: lanes, a curb, a planting strip with
  trees where the region plants them, a sidewalk, then a yard edge or a building front.
  Arterials carry lane paint; residential streets carry parked cars instead. Trees stand at one
  spacing and cars park nose to tail, as a modeller lays them, and both rows break where a real
  one does: at corners, driveways, hydrants, stops and crossings, and now and then for no reason.
  A row without gaps reads as stamped; a street without rows reads as unfinished
  ([street trees and curbside parking](surface-rendering.md#street-trees)).
- **Paving is quiet.** Sidewalks sit at 62–70% lightness and curbs no higher than 75%, so roofs,
  not paving, are the lightest things from the air. Markings appear at the size they are painted
  and fade before they fall under a pixel. Distant streets stay asphalt grey, but never one grey:
  each stretch of road and each lot was resurfaced at its own time, so it is drawn up to about a
  stop lighter or darker than its neighbor, from fresh near-black asphalt to weathered, patched
  grey, with the median at the style's color
  ([paving tone](surface-rendering.md#paving-tone)).
- **A lot is used.** Stall paint, cars at an occupancy that fits the use and the hour, end
  islands with a tree, and lamp standards. Beyond a few hundred meters cars become color
  patches, never nothing.
- **Land shows its use.** A container terminal has stacks and cranes, an industrial yard has
  trailers, a field has rows in the direction it is worked, a pitch has its lines and a cemetery
  its stones.
- **Shores are built or natural.** Sand with a foam line, a capped seawall, or a bank with rock
  or reeds; never a cut edge.
- **Pavement sits on its ground.** On a slope, bands follow one smoothed surface and stay joined
  at their edges. A gap that shows soil, or a sidewalk that tilts away from its curb, is a defect
  at any distance a walker can reach.

## Sky, haze and water

- **Haze** starts within a few hundred meters and thickens smoothly: a few percent at 500 m,
  about 15% at 2 km and half at 8 km on a clear day, thinner with height so ridges stand above
  valleys. It takes the sky's color in the direction of view, warmer toward the sun. Weather
  shortens it.
- **Clouds** are sculpted: flat bases at one altitude, billowed tops, grey beneath and bright
  where the sun strikes. They shade the ground where the mode allows, and look as deliberate
  from above as from below. A smooth lens or a white pad is unfinished.
- **Water** is the largest surface in most famous views. Under the viewer it is deep and clear
  in its regional color. Toward the horizon it takes the sky, and at sunset the sunset. Within a
  few meters of a shore it lightens, and ocean beaches carry a foam line. Ponds, moats and
  pools are lighter than open water. Ripples never show their repeat, and the sun's path is a
  soft lobe, not sparkle.

## Night and weather

- **Night keeps its shapes.** The sky's floor is a deep blue that leaves roofs, roads and water
  readable as dark shapes. Lights are warm and stay below white. Windows light pane by pane,
  street lamps throw soft pools, and every lit street in view is a string of points, so a city
  seen from the air is its grid.
- **Overcast is soft, not dim.** Exposure holds and shadows go.
- **Rain wets the ground.** Paving darkens and smooths, so lamps and signals streak on it.
- **Snow settles.** Up-facing ground, roofs and crowns whiten; ploughed roads stay darker.
- **Fog** shortens the haze and greys it. It makes a frame quieter, never emptier.

A rain or snow frame is recognizable with its particles turned off.

## Vehicles, aircraft, trees and figures

- **Controllable vehicles require close detail.** Follow the close-view vehicle standard above:
  readable controls, fittings and interiors are part of the model. Ambient copies retain a
  simple silhouette and use the host's distance proxy where available.
- **Vehicles are chunky but true.** Wheel arches, glasshouse and stance carry the type. Paint is
  one shared material with per-instance color from a palette of real car colors. It is lacquered
  like real paint: a clear coat over a metallic, pearl or solid base, matching the model's
  factory finish (`form.paint`). Only a factory matte finish is left without gloss. Glass is one
  dark material.
- **Trees are faceted, with leaf-card crowns.** Use conifers of 5–12 sides by detail level,
  with flat shading, a slightly darker base, and varied heights. Generated conifers stack
  drooping bough tiers, each skirt flaring over the narrower top of the one below, so they read
  as firs and cedars rather than smooth cones; up close and at medium distance, fir-spray bough
  cards lie along each skirt from its neck to just past its rim (thirty-seven up close, ten at
  medium distance), so the skirts show needles and their edges are feathered rather than cut in
  facets. Broadleaf crowns up close and at medium distance are leaf cards: small double-sided
  quads that the alpha test cuts out along a sprig of leaves, crossed in clusters over the
  crown's shell (twenty clusters of four cards up close, six of three at medium distance) around
  a solid core in the crown's own shade, so the outline breaks into sprigs of leaves and the gaps
  show foliage rather than sky. Plants are sized by their foliage, not by the cards' clear
  corners. A distant crown is one faceted volume, drawn opaque. For a broadleaf tree it is drawn
  round the near crown's own clusters and core, on the same trunk (six sides and four rings, 56
  triangles; five sides, three rings and no trunk past the horizon handover), so it stands where
  the near crown stands with its lumps in its outline: one ellipsoid over the tree's whole height
  was a ball on the ground, two fifths larger in view than the tree that replaced it. Such a
  crown is a _foliage mass_ (`SCATTER_MASS_UV` in place of `SCATTER_SOLID_UV`; shrubs' far crowns
  are too), and the scatter material shades it as clumps of leaves rather than a smooth ball:
  clumps about 2.3 m across with sprays a finer size among them, each lit toward its top and
  shaded beneath and where it meets the next, each in its own tone, with a relief that tilts the
  normal so a clump has a sunlit side. Both sizes fade to their mean tone as a pixel grows past
  them, so a far wood neither sparkles nor changes brightness. Its tone and reach are set against
  the near tree's (a solid fills its outline and has no shade between cards, so it is drawn nine
  percent narrower and a little toward gray), measured over six suns and two views: within four
  percent of the near tree's area in view. A lone near tree is a sixth brighter and a near tree
  among others, in their shade, a sixth darker, so a wood and a street tree each change by half of
  what one of them would if the tone matched the other. Clear atlas texels carry the tone of the leaves beside them, so filtering never blends
  a pale rim into a card's cut edge. Shrubs, thickets and hedges take cards at their near
  level only: a loose shrub's lobes are sprig clusters (three crossed cards and one leaning well
  over, never flat, which was edge-on at a walker's eye height) round a dark core shaded as a
  foliage mass, with inner sprigs over the core; a clipped hedge is coated in cards lying just
  clear of its faces, top and ends; a globe or a cloud-pruned pad is a skin of cards tangent to
  it. As solids up close they were faceted lumps a walker stood beside. A shrub's medium level
  is six-sided lobes shaded as a foliage mass and a hedge's its clipped solid; neither has
  cards, so a small shrub's handover to its empty far level comes no sooner. A flowering shrub or hedge opens blossom cards over
  its leaves, one kind per species (five broad petals, six narrow, a truss of three florets,
  four bracts, a head of florets, or cupped petals) in its `bloom` color. Cards are for tree
  crowns and these near shrubs only, and only through the shared scatter material: no alpha
  blending, no per-species textures, no cards on buildings, fences or ground cover. That
  material (`createScatterMaterialAsync` from `@bendyline/molen-worldgen/client`) carries the
  one foliage atlas, generated at startup (512×256: a sprig of leaves, a fir spray, a column of
  six blossoms, and an opaque white block that every other surface samples), cuts the cards at
  half alpha with alpha to coverage, and keeps the share of texels that pass at every mip
  level, so distant cards do not thin out. It adds the
  rest in the shader: leaf speckle and clumps, irregular bough tiers, and occlusion from the base
  of the crown to a lighter tip, read from a per-vertex `canopy` height the model library writes.
  Generated crowns bend their foliage normals toward the crown's rounded volume, so a crown
  shades as one soft mass. Each cluster catches the light a little differently from its
  neighbors, its cards darken toward their lower edge, and the core sits in the crown's shade.
  On WebGL the sun also comes through leaves, blades and fronds to the side you see, a little
  yellower than it fell, so a crown between you and the sun glows green instead of going black;
  what stands over a tree still shades it. Foliage and open ground mirror little of a grazing sun
  (leaves and turf shade one another), so a lawn toward a low sun stays green.
- **Each part has its own finish.** On WebGL a prop keeps the roughness and metalness its model's
  materials were authored with, though it is merged into one mesh: they travel with its vertices.
  Set them, in steps of 0.1 for metalness: a painted post at about 0.5, bare timber at 0.9. The
  street's own fixtures take theirs from their color: cool greys are galvanized steel, strong
  colors are paint, browns and warm greys are timber and concrete. Asphalt is polished where wheels
  run and by oil, seal and paint, covers and grates are worn iron, and joints, cracks and potholes
  have relief, so a low sun picks out the lane.
  Cards cast leafy shadows through the same cut. On WebGPU the cut is a node (`alphaTestNode`,
  with `maskShadowNode` for the shadow pass) rather than `alphaTest`: Three copies each caster's
  `alphaTest` onto the light's one shadow-pass material, and every switch between a carded and a
  solid caster made all later casters rebuild their render keys, every frame. Each scattered plant drifts a little in hue,
  warmth and shade, so an autumn stand ranges from yellow to russet rather than one swatch.
- **Generated buildings weather in the shader.** The shared facade and roof textures repeat on
  every house, so `createBuildingWeatheringAsync` (`@bendyline/molen-worldgen/client`, passed as
  a material set's `decorate`; `mountEarthView` has it on) drifts each stretch of wall and roof a little in tone, runs faint
  threads of rain stain down walls and lays weathered patches with a touch of lichen on roofs. Do not bake
  that grime into the shared textures; authored landmark models carry their own. A landmark's rough
  surfaces that borrow no shared texture take the walls' fine grain close by, on WebGL.
- **Houses carry their own details.** North American homes have dark shutters, the odd dormer
  and a chimney, and lap-sided homes case their outside corners with trim boards
  (`cornerBoards`), all in the shared trim and roof materials, so they cost vertices but no draws.
  A share of a family's houses has a porch (a step, two posts and a canopy); shutters and doors
  are painted from the family's `paint` colors; chimneys stand only where winters have them, and
  roof terraces carry water tanks or solar heaters as instanced props.
  The High tier's finest tiles budget 900,000 building vertices so a dense suburban block stays
  fully detailed near the camera instead of dropping to simplified stand-ins. On WebGL, which
  pays full price for every building and plant draw, the Earth view and the explorer ask for a
  compact scene (`compact` on the semantic renderers): 320,000 building vertices and half the
  plant scatter. The regional shop
  and civic styles put a full-size rooftop unit on about every 150 m² of flat roof (2–14 a roof).
- **Humans use polygonal realism by default.** The optional [Stylized 1](figures.md#figure-styles)
  treatment uses a rounder face and simpler features. Model facial relief, shaped hands and footwear, and clear
  garment construction on the shared animated skeleton. Spend close-view triangles on these
  features and retain cheaper crowd tiers; see [figures](figures.md).

## Rendering modes

The adaptive controller picks one of six tiers from measured frame times. They group into three
modes. Every mode keeps the same palette and style; only cost changes.

| Mode | Tiers | Resolution | Sun shadows | Objects | What it is for |
| --- | --- | --- | --- | --- | --- |
| Economy | Minimum, Low | 50–65% scale, ≤ 0.7 megapixels | Off | Simplified procedural tiers, stand-in boxes sooner, 6–8 px LOD error | Phones, weak integrated GPUs, software rendering |
| Medium | Medium, Balanced | 80–100% scale, ≤ 1.8 megapixels | Medium, then high | Balanced worldgen preset, 2.5–4 px error | Typical laptops |
| High | High, Ultra | 100–125% scale, ≤ 4 megapixels | High | Full detail, 1.5–2 px error | Discrete GPUs and capture |

Economy has no cast shadows, so it must still look good without them. That is one more reason to
keep roofs darker than walls and to avoid baked shading. The reverse holds too: High, with its
shadows, is never harder to read than Economy.

Every mode shows the same things. Parked cars, street trees, lot paint and night lights step
down to cheaper forms with the mode; they do not disappear. A lot that holds cars at High holds
color patches at Economy. Hosts choose a fixed mode with
`quality: 'economy' | 'balanced' | 'high'`, or let `'auto'` adapt; see
[adaptive rendering performance](adaptive-performance.md).

## Review before submitting

Run this review for every new or changed model, style or palette. A successful build is not a
visual approval. A change that touches the scene as a whole also runs the
[scene review](#scene-review).

Perform these checks during the same continuous pass that builds the model. Reuse the brief,
reference pictures and map fit already established; do not restart research in a separate
validation phase. Choose views that cover several checks together, fix observed defects and
record the completed result once. Revisit it when a defect or relevant change warrants it.

1. **Silhouette.** Render with textures off and flat shading. Name the object from the
   silhouette alone, at skyline distance.
2. **Budget.** Record triangles, materials and draw calls per level, and check them against the
   tables above. A level far over target usually means the master repeats a framed part per
   cell or per floor; find the helper that emits most of the triangles before tuning anything.
   For a structure in the engine repository, `check-structure-models.mjs` (in
   `packages/tooling/scripts/`) comes before any picture: it finds surfaces that flicker, faces that
   are not drawn and levels that lost a part, none of which show in a still.
3. **Palette and material accuracy.** Check large surfaces against their palette bands. For a
   real structure, compare walls, roofs and recognizable accents with the daylight photos
   already used for the build. Judge hue, relative lightness and warmth within the same photo to
   account for lighting and camera white balance. A subdued stone or earth palette passes when
   it preserves the contrasts the photos show, such as weathered roof tiles over pale stone or
   dark wood against mud brick. For a ruin, match the surviving surfaces, including any visible
   plaster, pigment or restoration stone. Use evidence for the period depicted in a historical
   reconstruction. Judge the landmark separately from neighboring buildings, terrain and haze.
   Hex palettes are sRGB, and GLB vertex colors are linear.

   Use the placed Earth view with shared materials. Check that the dominant surfaces keep their
   color relationships at district and skyline distance. Inspect small details such as painted
   shutters, glazed tiles and surviving pigment in a street or detail view where they resolve.
   If a large surface changes color between levels, compare its material binding and tint with
   the master. In the existing QA notes, record the dominant colors, distinctive accents and any
   correction or uncertain surface. Point to the reference photo and rendered view that support
   the decision. In a structured `qa.json`, put this finding in `sharedSurfaceReview.colorReview`
   with its own `status` (`passed` or `pending`). Record the finish, the views that support the
   judgment and the source of any remaining mismatch. For a mostly single-color structure,
   identify the material and the smaller contrasts that remain visible. If references show
   different restoration finishes, record which one the model represents.

   For previously approved models, skim the existing gallery previews and open a focused color
   review when a visible mismatch calls for one. Keep the model and camera fixed and compare the
   authored preview, Neutral tone mapping, then neutral daylight. If the surface faces away
   from the sun, make one more capture with the sun on the camera side. If the mismatch persists,
   compare portable and shared-material views under the same light. Record whether the fix
   belongs to the preview setup, the authored palette, or a shared material or detail level.
   A color finding on an existing model can reuse the current geographic and geometry evidence.
4. **Context.** View the model in an Earth scene beside procedural buildings at three distances
   (street, block, skyline), and at noon and late afternoon. It should look like it belongs.
   Neither the brightest nor the dullest thing in the frame, unless it is meant to be.
5. **Modes.** Check the Economy mode (no shadows) as well as High.
6. **Distance behavior.** Watch the switches between levels for popping, shimmer on thin parts,
   and floating or sinking at the base.
7. **Family.** Models made by one builder or template fail together. Render the family's side
   views at one scale on one sheet: an SUV with a sedan's rear, every pickup at a car's ride
   height or two types with the same silhouette show there, not in one model's preview.

Useful captures from a project:

```sh
npx molen asset shot assets/my-model/asset.json --out-dir review --angles 8   # one asset, eight angles
npx molen worldgen preview my.archstyle.json --out style.png                 # a style on sample footprints
npx molen figure preview --preset human.adult --angles review --out figure.png
```

In the engine repository, the World Explorer is the reference scene. Its structure sheet renders
all 120 styles under the same light, `node examples/world-explorer/scripts/capture-structure-sheet.mjs`.

### Scene review

Run this for a change to light, exposure, haze, sky, water or weather, to a ground or regional
palette, to a distribution (trees, cars, seeded buildings) or to a level-of-detail rule. It
judges whole frames against [the picture](#the-picture) and
[the signature](#the-signature), in every region the host ships, and it
compares the same poses before and after.

| View | Height above ground | What it tests |
| --- | --- | --- |
| Street | Eye level, on a sidewalk | Life within fifty meters, shade, glass, paving |
| Rooftop | 100–200 m, along a street | Tower tops, lots, street trees, level changes |
| Low aerial | 300–500 m, looking 20–30° down | Values, dead ground, yards, water and shore |
| Airliner | 5–8 km | Distance as mass, haze, clouds from above |

Take each view at clear noon. Take the low aerial also an hour after sunrise, at sunset, at
midnight, and under overcast, rain and snow. Take the street and the low aerial at Economy as
well as High. Wait until nothing is still loading: an incomplete frame is a failed capture, not
evidence.

1. **Squint.** Blur the frame or view it 320 pixels wide. Three values in clear shapes, nothing
   black, and the subject still obvious.
2. **Grey.** In greyscale, roofs, ground, foliage and water are still told apart.
3. **Floor and ceiling.** Sample the darkest and lightest large regions: none under 8% or over
   94% on screen at noon.
4. **Hue.** Sample sunlit turf, a conifer, a broadleaf crown and open water against the ranges
   in rule 2.
5. **Depth.** The farthest third of the frame is lighter and lower in contrast than the nearest.
6. **Dead ground.** Find the largest flat, single-color surface. Over a hectare, it fails.
7. **Life.** In the street view, find a tree, a vehicle, a piece of furniture and a sign.
8. **Levels.** Fly the rooftop pose toward its subject. No object changes value, and no level
   change draws the eye.
9. **Light.** The morning, overcast and noon frames have the same overall brightness. The night
   frame shows the street grid, the shoreline and the skyline.
10. **Cost.** Record draws, triangles and resident geometry on the same pose before and after,
    in each mode. A visual gain is not paid for with a slower mode.
11. **Signature.** At 320 pixels wide the clear-noon frames show [the signature](#the-signature):
    a sunlit white wall warmer than its shaded side, a sky that is blue down to the horizon and
    under 88% there, and in the street view an accent on something small. Where the host has a
    lens, the subject, the markers and the labels are as sharp with it as without.

A region passes on its own frames. A palette that scores well against an orthophoto and fails
the street view has not passed.

## Read next

- [3D art guidelines](3d-art-guidelines.md): scale, pivots, the material library and review captures
- [3D model assets](3d-model-assets.md): prompt-to-glTF authoring, import and hosting
- [Worldgen](worldgen.md): archstyles, palettes and LOD tiers in detail
- [Earth view](earth-view.md): the host these rules are written for
