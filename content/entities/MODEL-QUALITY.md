# Entity model quality

How to judge and improve the moving models: road vehicles, cycles, boats, transit, aircraft,
people, animals and the animated diorama structures. It complements the
[medium-fi style guide](../../docs-src/guide/medium-fi.md), which sets the look and the budgets;
this page records what a whole-fleet review found, the rules that came out of it, and the
tools that make the next review fast.

## The Rafale C overhaul of 2026-12-31

The owner saw the Rafale parked and said the proportions looked off and the intakes were really bad.
An earlier review had passed it from the side view alone. The faults were in the other views: short
faceted intake boxes on a plain body, no canopy frames, a flat wing without tip rails, and gear
doors hanging clear of the legs.

- **Body:** `aircraft/rafale-c-shape.mjs` holds lengthwise lines measured on the drawing and the
  photographs. Body, intake trunks and wing root are one skin drawn through them (`stripSkin` in
  `ruled-skin.mjs`), so the intake grows out of the body and runs back into the wing.
- **Intakes:** a rounded lip, a splitter plate, the slot behind it and a dark duct.
- **Canopy:** three panes with two frames. The middle one opens to starboard, 63°.
- **Cockpit:** walls and sills follow the new skin. The HUD glass leans back under the windscreen,
  which the old one passed through, and covers 28 × 22° from the eye.
- **Liveries:** marks on the French aircraft sit where rays from a solved photograph meet the model.

Triangles went from 27,722 to 63,971 in the source; the imported model is 1.8 MB.

What the checks caught that looking had not:

- The daylight scan found a 1 m slot through the rear body beside each elevon. It is closed. The 11
  sites left are real openings, such as the corners at the wingtip rails, and are recorded as intended.
- With the HUD glass first set low enough to clear the windscreen, the live heading tape, horizon and
  flight-path marker ran together. Check a changed HUD with live symbols, not the empty glass.
- The cabin-lining pass covered part of the mirror, because it skips only materials named as glass.

Sources, licences and estimates are in the bundle's
[reference review](source/aircraft/rafale-c/reference-review.json). The afterburner flame starts with a
hard straight edge inside the nozzle. The client draws it that way on the Typhoon and Gripen too.

## The P-51D cockpit pass of 2026-12-24

The owner saw a metal rail arching over the Mustang's panel, attached to nothing, and asked for a
wartime cockpit without the modern equipment of restored aircraft. The rail stood 7–8 cm above the
panel's crown with sky showing under it. On the real aircraft it is the padded lip of the hood.

- **Hood:** `models/hood.mjs` draws one skin from the windscreen's foot to the leather roll and down
  over the sill, so the roll cannot come away from the panel. It rises to a narrow crown.
- **Panel:** its outline and dial positions were measured on a photograph of a bare panel.
- **Seat:** the eye, seat, armour and head pad are 7 cm higher.
- **Equipment:** wartime only. The SCR-522 radio, battery and a closing bulkhead fill the space
  behind the seat, which used to be open and could be seen through from outside.

Two checks found what the seat view hid. Rays cast through odd-coloured pixels
separate a real gap from bare metal standing proud of a dark part. Close views of the windscreen's
foot from outside, with `--scan`, show cabin parts that pass through the glass or the skin.

Sources, licences and the deliberate departures are in the bundle's
[references](source/aircraft/p-51/REFERENCES.md) and [README](source/aircraft/p-51/README.md).

## The ground, water and rail review of 2026-12-22

All 167 vehicles that do not fly were reviewed against openly licensed photographs, outside and
in: 129 road vehicles, 13 cycles and boards, 9 boats, 14 rail vehicles, the bus and the tram.
The owner's complaint was that the cars still looked alike. They shared one body section, one roof
arc, one window shape and one dashboard, and the recipes could only scale them.

**Each road vehicle now draws its own body.** 127 of the 129 have a module of their own in
`packages/entities/scripts/road/cars/`; the auto rickshaw and the snowmobile keep generators of
their own. A module gives the curves that make the car recognisable (hood, belt, roof, plan,
section, nose, tail and window outline), leaves out standard parts, and draws its own lamps,
grille, intakes and creases on the finished skin. The shared builder still makes everything that
must work the same way everywhere: glass, arches, opening panels, wheels, collision, plates and
liveries. [The module guide](../../packages/entities/scripts/road/README.md) lists the curves and
fittings. `coachwork.test.mjs` fails a road vehicle without a module and two vehicles with the same
lines.

**Cabins are chosen from families** (`CABIN_FORMS` in `road/cabin.mjs`, `WHEEL_FORMS` in
`cabin-parts.mjs`): nine dashboard bodies, five instrument hoods, nine front seats, seven door
cards, seven consoles, and steering wheels put together from rim, hub, spokes and trim. A module
picks from them and sets its own colours, screen and vents. The same test keeps any one family from
taking over.

**The other families**

| Family | What changed |
| --- | --- |
| Motorhomes, box truck | Cutaway cabs in three faces (`road/cutaway-cab.mjs`), own graphics and coach fronts |
| Cycles, boards, skis | Auto rickshaw, snowmobile and electric moped redrawn; switch cables follow the handlebar |
| Boats | All nine reworked, hulls, houses and helms |
| Bus, tram | New fronts, seats and cabs; the bus's axles moved to their real 5.9 m spacing |
| Rail | Cabs and noses of the four driving types, body framing of the freight cars, coach window and door rows, outline lettering ([RAIL.md](RAIL.md)) |

**Faults found on the way**

| Fault | Vehicles | Now |
| --- | --- | --- |
| Rear doors opened from the wrong edge | BMW i3, Honda Element, 1999 Ram | `coachDoors` hinges them at the rear |
| Tailgate opened without the spare wheel on it, and took part of the bumper | Off-roaders, stepped tailgates | Cut from the bumper shelf up, spare included |
| Cargo vans had a lifting tailgate | Transit, Sprinter | A pair of side-hinged doors |
| Lamps in the wing tops rose with the hood and never lit | Corvette, 911, Ford GT, Solstice | `wingLamp`, and `form.hoodHalf` for a narrower hood |
| Body-colour dash and door panels kept the default paint in every livery and traffic colour | 29 cars, the SSR, taxi and Fiat 500 among them | The panels carry the paint's material name |
| A second pair of stripes hidden under the hood | Ford GT | The shared stripe stops where a module draws the hood |
| A livery graphic that drew a motorhome maker's "W" mark | Bendy Class A compact | Overlay graphics are gone from all six motorhomes; their liveries recolor the coach's own stripes |
| Wheel-arch edges torn or flickering | Cars without flares | The dark well starts behind the painted rim |
| Daylight through the floor and beside the door glass | Most cars | Floor runs to the bumper inside the body; glass runs on under its frame |
| Seats and eye points outside, or facing, the wrong thing | Container ship, passenger ferry, bus, tram, Polo | Moved, checked from the seat |

**Sources.** 41 READMEs gained photographs from Wikimedia Commons, each with author and licence:
public domain, CC0, CC BY or CC BY-SA. Three carry Commons' plain "Attribution" licence (one of the
370Z, two of the Saab). Links to press photographs were removed from the MDX, Traverse, Explorer and
Grand Cherokee: they are not openly licensed, and the new bodies were drawn without them, though
some recipe measurements date from that earlier pass. No badge, wordmark, model lettering or maker's
lamp signature is drawn ([NOTICE.md](NOTICE.md)).

**Cost.** Imported triangles went from 3.06 to 3.13 million for the 129 road vehicles, with draws
about level (13,021 to 13,116), and from 107 to 127 MB on disk. One cap now holds for every
full-size car, 30,000 triangles; the US and regional cars had 26,000. The bus and tram grew from
about 12,000 to 18,000 triangles while their draws fell from 141 to 105 together.

**Known gaps**

- No open side view was found for the Octavia Combi, Outback, Corolla, Colorado, Maverick, D-MAX,
  Hilux and Tacoma; their profiles come from three-quarter photographs. The Ford GT and 370Z
  profiles are estimates too, and the Saab's comes from the related 9-3X.
- The i3's front photographs show the 2018 facelift.
- Many pickup cabin colours, and the Accord's and Altima's seats, are plain estimates.
- The IONIQ 5 has no console, and the Prius's rear door handles are not drawn.
- The skateboards were judged good and left alone. The tank car was compared with an ordinary tank
  car, not a DOT-117 in full side view.
- The BiLevel's truck spacing (18.3 m) is unchecked.

## The cockpit rebuild of 2026-12-22

A review of all 55 aircraft against licensed photographs found the cockpits to be the weakest part
of the fleet: gauges were drawn discs, screens were a few painted strokes, walls stopped short of
the frames so outside paint showed from the seat, and the interiors went nearly black by day. The
54 enclosed cockpits were rebuilt by family on shared parts (Santa's sleigh stays open).

**What every cockpit now has**

- **A closed interior.** From the pilot's eye every ray ends on glass, a cockpit part or the
  aircraft's own lining. `cabin-shell.mjs` lines what a builder leaves open, last;
  `cabinCoverage` measures what the eye sees as shares of the whole sphere of view.
  `aircraft-cabin-view.test.mjs` holds the fleet to under 0.5 % outside paint and 0.05 % holes.
- **Printed gauges.** `gauge-faces.mjs` draws a dial from its scale (arcs, ticks, numerals, limits,
  caption) into one atlas per aircraft (`gauge-atlas.mjs`), and `instrument-geometry.mjs` adds the
  case, the needle and its binding. Numerals that would touch are shrunk, not dropped.
- **Live screens.** `glassScreen` tags a screen with its page and display family;
  `declareDisplays` writes them to `spec.visual.displays`, which molen-client's
  `aircraft-displays.ts` paints from telemetry while someone is in the seat. Elsewhere a still
  picture of the page shows. `engines` states the count for a twin whose flight model joins its
  engines in one.
- **A lit cabin.** `aircraft-cabin-fill.ts` adds the daylight a cabin gets through its glass and a
  floor of light at night, on the interior's own copies of the materials.
- **Seats and units that repeat.** `crewSeat` (airline, light, bench, bucket, armoured, vintage, ACES,
  Martin-Baker) and `avionicsUnit` (audio panel, GNS 430, transponder and others) are shared.

**Kits by family** (`packages/entities/scripts/aircraft/`)

| Kit | Used by |
| --- | --- |
| `flight-deck-kit.mjs` | A320neo, 737-800, E175, the generic airliner |
| `transport-deck.mjs` | A220, CJ4, Q400, G650, ATR 72 |
| `heavy-deck.mjs` | C-17A, C-130J, C-5M, A400M, An-124; its walls and lids also in `transport-deck.mjs`, King Air and PC-12 |
| `us-fighter-kit.mjs` | F-14D, F-15C, F-16B, F/A-18C, F-22A, F-35A, AV-8B; its dials also in the MiG-29A and OV-10 |
| `fighter-tub.mjs` | Gripen, Rafale, Typhoon, OV-10 |
| `heli-cockpit.mjs`, `light-heli-cabin.mjs` | Every helicopter but the OH-6, which has its own generator; the MV-22B |
| `ga-interior.mjs` | Seats, trim, pedals and yokes of the light aircraft, helicopters and twins |
| `g1000-panel.mjs`, `beech-cabin.mjs` | The eight G1000 aircraft; the Baron and Bonanza cabin |
| `utility-cabin.mjs` | Beaver, Twin Otter, Porter, Caravan |
| `turboprop-cabin.mjs`, `classic-twin.mjs` | King Air and PC-12; DC-3 and Beech 18 |
| `console-panels.mjs`, `control-plates.mjs` | Printed switch panels: fighters, heavies and twins; airliners |
| `cabin-sides.mjs`, `cabin-mounts.mjs` | The older generic door and desk trim, now on twelve types only |

**What is not simulated.** Engine temperatures, oil, fuel pressure and flow, hydraulics, suction and
electrical load are approximations: an engine page, or a gauge given `reads`, follows engine speed
along a stated curve. The owner chose to keep them, and [the interiors
guide](../../docs-src/guide/vehicle-interiors.md#reusable-instrument-wiring) allows them for aircraft.
Fuel on board and radar height are simulated and must be read (`fuelSignals` in
`instrument-geometry.mjs`; `aircraft-tank-gauges.test.mjs` checks). Live pages draw no route,
waypoint, deviation or engaged autopilot mode, and no autopilot button is lit. Radio frequencies are
fixed examples, and keypad units print a sample flight plan. Switch groupings and legends on
overheads and consoles are often generic where no licensed photograph shows them.

**Faults the checks found on the way**

| Fault | Aircraft | Guard |
| --- | --- | --- |
| Rudders reversed | MV-22B | `aircraft-surfaces.test.mjs` |
| Ailerons reversed | DC-3, Beech 18, MiG-29 | `aircraft-surfaces.test.mjs` |
| Crew boarded at the side without the crew door | MV-22B | `boards: -1` in its frame |
| Tail rotor on the wrong side of the fin | Bell 412EP, AW139 | The daylight list's stations |
| Gear lights printed alight, gear up or down | A220, CJ4, Q400, G650, ATR 72 | `live: 'lit'` rows in `console-panels.mjs`, bound by `gearPlate` |
| Fuel quantity dials fixed at one amount | UH-1H, Bell 206B, Bell 412EP, PA-28, F-15C, F-16B, DHC-2 | `aircraft-tank-gauges.test.mjs` |
| Fuel fixed at 62 to 72 % on every live screen: the renderer never passed it on | All glass cockpits | `aircraft-displays.test.ts` in the client |
| Radar altimeter held at its stop | F-14D, F/A-18C | `aircraft-tank-gauges.test.mjs` |
| Every turboprop's propeller speed read against 1,700 rpm | ATR 72, Q400 | The page now gives NP in percent |

`aircraft-part-names.test.mjs` also holds that no two separate parts share a name a binding drives:
a cockpit gauge once named like the F-15's exhausts turned and hid them.

**Cost.** Every aircraft was measured before and after from its `source.glb`. The fleet went from
20,076 meshes to 7,694 (whole aircraft had 96 to 837, now 92 to 210), from 3.03 to 2.82 million
triangles and from 277 to 270 MB. The largest growth is the Bell 407 (+11,500 triangles, to 37,800);
the largest saving the A320neo (−25,400, to 57,200). Fifteen types have more triangles than before.
Still above 70,000: the C-130J, C-5M, OH-6, C-17A, An-124 and the generic airliner. In a phone-size
seat view of the UH-60M, A320neo, Cessna 172S and F-22A the new models take 10 to 33 % fewer draw
calls than the old ones, and about the same texture upload for live screens as the one moving map
took before (16 to 23 MB/s).

**Known gaps.** The OV-10 canopy is flatter than the aircraft's. The DC-3's side windows look tall
from outside. The Beech 18's "C-55" marking crosses a cabin window. The Twin Otter's nose, windscreen
and gear keep their older shapes. No open photograph shows some consoles and overheads, so their
switch groupings follow the family. Preview pictures show the screens at rest: only a live aircraft
paints them.

## Number plate holders (2026-12-08)

Plates were baked into every model: a light face with fixed outline lettering (`MLN <yy>` on the
real-identity cars, `BENDY` on the house designs), the same in every country. Models now carry
blank dark holders only, and the Earth view draws the plate of the region a car is in (a
Washington plate in Seattle) with a made-up serial; see the Earth pack's `plates/README.md`.

- Every builder that drew a plate keeps its dark holder (and recess) and records a mount:
  `{ end, at, pitch, size }` on the holder's outer face. `leanEnds` moves road-vehicle mounts
  with the fascia, so a mount leans as its holder does: across the fleet from 27° tucked under a
  bumper to 34° leaning back on a lid. Two-wheelers and the auto-rickshaw name their holder
  boxes `plate`, `plate-front` or `plate-rear`; motorhome and box-truck cabs drop the mounts of
  the parts they clip off. See `scripts/plate-mounts.mjs`.
- `generate-fleet.mjs` locates each mount in the finished model and writes it to
  `vehicle.visual.plates`; a holder that articulation moved into the tailgate (85 of 133) names
  that node and is given in its frame. Model files carry no record of it.
- Removing the face and lettering moved the `trunk` collision probes of 41 hatchbacks, vans and
  SUVs by about 4 mm (two lost a probe row); nothing else in their types changed.
- The front plate face had been part of every car's night headlight glow (`headlights-lit`
  copies the front fascia's `led-optics`). For the 2024 HiAce it was the whole glow: its dark
  rectangular lamps (`lampDrl: "none"`) had nothing lit. A dark lamp a recipe gives no lit
  graphic now shows a small lit bulb in each projector (the HiAce and the Lucid Air).

## The car likeness pass of 2026-12-07

The owner found that the cars all looked much alike and less like their real counterparts than
they should. Proportions had been fitted in the October reviews. The sameness came from the
faces, tails, trim, wheels and colour: nearly every grille was the same diamond mesh, tails were
tall blank panels with the plate low on the bumper, and most paints were muted greys. Every road
vehicle (116) was reworked in two rounds.

**Round 1, per car.** Each model was taken in a family batch, so like was judged against like
(mainstream sedans, compact SUVs, full-size pickups and so on). The steps for every car:
- Fix the exact year, market and trim, then gather licensed photographs: at least three
  exterior views and one of the dashboard. They are cited in the "Likeness pass" section of the
  model's README.
- List the 5–8 features a car-spotter sees first.
- Refit the recipe at matched cameras (`q3f` against the front three-quarter photo, and so on).
- Set the real factory colour and finish.

Cabin profiles were corrected to the cited trim: upholstery colour, gear selector and screens.

**Round 2, the builder.** The round-1 refits reported 178 things the builder could not draw.
These were grouped into nine areas, the features were built (all opt-in, see the key list
below), and they were applied to the cars that asked for them:
- **Grille and intake fills:** honeycomb, studs, blocks and egg-crate.
- **Grille outlines:** taper, chamfer, radius, stepped and split.
- **Front corners:** corner vents beside a lower intake.
- **Rear plates:** on the trunk lid or tailgate, in a recess.
- **Rear details:** a lid shut line, rear reflectors, shaped exhaust finishers and high stop lamps.
- **Tail lamps:** clear reversing sections, lit graphics in smoked lenses, legs, fangs and pillar
  lamps.
- **Mirrors and side trim:** mirror and handle finishes, per-pillar finishes, belt mouldings.
- **Lower body:** rising rocker cladding, rub strips, fender vents, door hinges.
- **Hoods and lamps:** cowl vents, GM split lamps, corner markers, fender-set lamps.
- **Special shapes and wheels:** the PT Cruiser's and SSR's pontoon fenders, a double-bubble
  roof, coach doors, the smart's Tridion sweep, twisted spokes, cover wheels, calipers.
- **Interiors:** seat insert and stitch colours, console and steering-wheel colours, vent trims,
  a curved panoramic display.

Fixes that changed cars without new keys:
- The low rear valance on rounded tails was a comb of 22 stepped boxes; it is now one band.
- Tall bumper and cladding skins dipped inside the body at section knots, which speckled them.
- The engine-bay tray showed through hoods that sit below the wing crests (911).
- A `c` tail ignored `tailHousing`.
- A black roof left the headliner unlined.

**Paint.** Car paint is now a lacquered `MeshPhysicalMaterial` (`clearcoat` 1), chosen by
`form.paint`:

| `form.paint` | Base coat | Cars |
| --- | --- | ---: |
| `metallic` (default) | Metallic or mica, part metal under the lacquer | 60 |
| `pearl` | Pearl and tri-coat | 26 |
| `solid` | Non-metallic solid colours | 29 |
| `matte` | Factory matte (Hummer EV Moonshot Green), no gloss | 1 |

The finishes are in `PAINT_FINISHES` in `road-vehicle-geometry.mjs`. Motorhome and box-truck
cabs and coach bodies default to `solid`. 102 cars changed to a named factory colour. The new
colour also went to `vehicle.color`, the ambient palette and the roster records. Ambient
traffic still recolours the paint per car.

**Grades.** The batch agents graded each car on a stricter scale than the look review below:
100 means unmistakable at a glance next to the photograph. These are self-grades, not
independent ones.
- The fleet mean went from 56 to 69 after round 1, and to about 74 after round 2. Round-2
  agents each graded only their own features, so that figure is a sum of their gains.
- The highest are the Challenger, F-150, Ioniq 5, Alphard, Staria and Casper (about 81).
- The lowest are the PT Cruiser, GR Supra, Veloster and Acura TL (61–64). Each is limited by its
  body shell rather than its trim.

Left for later:
- The shared body shell still makes compact crossovers read alike in silhouette once their
  faces differ.
- Rear haunches and shoulder hips (V70) need a section knot in the shell.
- A shark-nose rake (Mustang) needs a term in `leanEnds`.
- Not built: a stepped roof (Element), a curved quarter window (370Z), the N-Box's perforated
  panel and the TT's tail crease.
- Several cabins (Trax, Monjaro, Scion xB, Element, PT Cruiser, most coupes and pickups) were not
  compared with a dashboard photograph, because no licensed one was found.

### The Mustang refit and the requested models (same day)

The owner then asked for a Mustang that reads as a Mustang, and for four new models: a small AMG
convertible, a Dodge Charger and Dodge Ram trucks (see [MERCEDES-DODGE.md](MERCEDES-DODGE.md)).

- **Mustang:** a side photo with a solved camera showed the cabin already in place within a few
  centimetres. It read as a generic coupe because of a blunt plan, an upright face, a tall slab
  tail, a deck 5 cm high, no hips and a squared quarter window. Fixed with a pointed plan, a
  raked and tucked tail with a ducktail, the fastback quarter point, slanted tri-bar daytime
  lamps, tri-bar tails at the corners and two new keys. Self-grade 60 to 76.
- **New models:** each was scaffolded from the nearest model, then refitted from photographs:
  - the SLC 43 from the MX-5;
  - the Charger from the Chrysler 300, its LX platform-mate;
  - both Rams from the 2025 Ram.

  Self-grades: SLC 62, Charger 72, 1999 Ram 76, 2007 Ram 70.

New opt-in builder keys:
- `noseRake`: leans the face forward, as a term in `leanEnds`.
- `noseBrow`: a lip carrying the hood edge over the lamps and grille.
- `haunch` and `haunchRun`: hips over the wheels.
- `fenderDrop`: fender tops falling below the hood toward the nose, the second-generation Ram's
  big-rig face.
- `grilleCross`: a plain crossbar over any grille fill.
- `grilleTrim` `bright`: polished chrome.
- `rimRatio`: rim size against the tyre.
- `bumperPad`: a rubber strip along the top of a chrome bumper.
- `sideStripeSpan`: a full-length lower two-tone.
- `lampBowl`: round reflector bowls in a headlamp.

Each new key was proved opt-in by building 14 and then 61 sampled recipes before and after and
comparing every vertex.

Still missing:
- the SLC's twin hood domes and fender-top lamp wrap;
- a racetrack lamp that thins toward the middle;
- arched grille frames;
- curved hood shoulders.

## The P-51D profile pass of 2026-12-07

The owner saw the Mustang's radiator scoop end in a wide open tube and the wing star in the wrong
place. The scoop was a short pod with a blunt, fully open 0.40 by 0.34 m exit. On the real aircraft
the scoop's rear is a hinged exit flap, and the scoop fairs into the belly. The wing star's centre
sat on the aileron hinge line, so the circle ran off the trailing edge.

The side view was then overlaid on the public-domain NAA 3-view and compared station by station
(`content/entities/source/aircraft/p-51/REFERENCES.md`).
- **Scoop:** it now runs the drawing's length. The inlet moved 0.27 m forward. The rear 0.66 m is
  an articulated exit flap behind fixed cheeks, with a dark duct and radiator face. The flap rests
  9° open and closes with airspeed.
- **Fuselage:** the spine behind the canopy is level, where it sagged 0.1 m, and the rear belly and
  chin are deeper. The rear fuselage no longer reads as a thin boom.
- **Exhausts:** the stacks were 10 cm drums. They are now clamped stubs in a dark slot.
- **Wing star:** a 36 in disc, measured on photographs, centred 1.45 m in from the tip at 48% chord.
- **Finish:** under every livery the bare skin is polished aluminium (metalness 0.95, roughness
  0.16), and the colored enamel has a clear gloss (`clearcoat`).

  Polishing alone changed little. The shared sky map has nothing in it for metal to mirror, and
  its uniform ground half painted the fuselage's lower half beige. So the renderer now reflects
  one subject's real surroundings (`Renderer.setReflectionSubject`). The Earth view and the
  explorer hand it the vehicle in hand, and an aircraft the walker stands beside. Beside the P-51
  the fuselage now mirrors the grass, the runway and the horizon.

Left, because each is tied to the cockpit, the canopy slide or the gear solve:
- the canopy, about 0.1 m taller than the drawing;
- the fin's leading-edge sweep;
- a 6 cm datum difference at the main wheel.

An overlay pitfall: the drawing's slanted ground line passes the tail at the rudder's height, so a
naive extreme-point scan reads it as the rudder trailing edge. Take the scale from the span or from
the trailing edge above the ground line.

## The cockpit and cabin review of 2026-11-26

The owner sat in the cockpits and cars and listed five faults. Then every cockpit and every road
car dashboard was reviewed from the seat against licensed reference photographs.

1. **Fit.** Cockpits did not meet their frames: painted skin showed beside and under panels.
2. **Overlap.** Panels stood in front of other panels.
3. **Popped out.** Controls stood proud of their panels.
4. **Chunky.** Detail was coarse: six-sided rods, box knobs.
5. **Re-use.** Parts repeated across types: the same pedals, vents, wheels and switch strip.

| Fault | Where | Cause | Fix |
| --- | --- | --- | --- |
| A strip of generic switches in front of the panel | About 35 of 54 cockpits | `cockpit-controls.mjs` bolted ENGINE / PWR ALL / SPEEDBRAKE / GEAR / FLAPS / BRAKE switches onto any cockpit that did not model those controls. | **Control stations:** each builder places each missing control where the real aircraft has it, as its own part. Examples: a fighter's gear handle on the left vertical panel, a Cessna's flap switch, a 737's start levers. "All throttles" on twins is now the set of per-engine levers rather than a switch. |
| Rudder pedals read as floor vents | Nearly every aircraft | Every pedal was a flat box crossed by five dark bars. | Five pedal families from `cockpit-parts.mjs`: fighter, light aircraft, airliner, helicopter, warbird. Each has a lean, a tread, guards and an arm. The console's own pedals lost their bars too. |
| White skin around the panel and in the footwell | Fighters, light aircraft, transports | Liners stopped short of the panel, and the double-sided exterior paint showed through. | `cockpit-fit.mjs` slices the model's own skin at a station and closes the gap: a bulkhead behind and beside the panel, and liners to the sill. |
| Chunky, repeated controls | Sticks, throttles, switches across the fleet | Six-sided rods, beveled boxes and one switch shape for everything. | The parts library adds stick grips, yokes, throttle and quadrant knobs, handles and switches, with 12–24-sided round forms and cheap chamfers on switch-sized parts. |
| One vent, one wheel in every car | All 125 road vehicles | One `vent()` (a silver box of five bars) and one wheel (a ring, a box hub, metal rods). | `cabin-parts.mjs` has eight vent families, six wheel families, hung or floor-hinged pedals, four gear selectors and four knob styles, chosen by profile layout or by explicit profile fields. Wheels now rake like real columns. |
| Body colour inside the roof and A pillars | All road vehicles | Every car material is double-sided, so the inside of the painted shell showed from the seat. | `addCabinLiner`: painted triangles above the belt inside the cabin are copied, faced in and set 8 mm inboard as a headliner and pillar trim. The profile's `headliner` field overrides its colour. |
| White canopy bows and sills | Fighters, helicopters, light aircraft | The exterior paint of frames the crew sees directly, with no glass between. | `lineSeatFrames` (in `cockpit-fit.mjs`) lines those triangles in dark cockpit trim. The cockpit finisher runs it from every crew eye, including a tandem rear seat. Rules:<ul><li>A triangle is lined only if the eye can see it: rays are tested against every opaque face in reach, the cockpit's own liners included.</li><li>Seals within 6 mm, a pane set into its frame and culled back faces do not count as hiding it.</li><li>Dark parts, interior nodes and rotors are skipped.</li><li>Each lining is set toward the eye that sees it and parented with its frame, so it opens with the canopy.</li></ul>It costs about 500–1,300 triangles per aircraft. |
| Car cabins over their triangle budgets | Most road vehicles, after the new parts | The first parts were too fine for a traffic model: about 920 triangles for a slat vent, 2,600 for a turbine vent, 3,000 for a wheel, 820 for a pedal. The median car grew 9,000 triangles and 160 tests failed their 26,000–32,000 caps. | <ul><li>Each vent bezel is one chamfered sweep.</li><li>Vanes and fins are plain boxes.</li><li>Wheel rims use 8×40 sides; the old rim used 5×24.</li><li>Pedals, gauge ticks and speaker bars are boxes.</li><li>Liner slivers under 2 cm² are dropped.</li></ul>Every car is back under its cap; a vent now costs 160–630 triangles. |
| Stack switchgear stood proud | Every road vehicle with a centre stack | The stack plate's face sat 1 cm behind the fascia line, while knobs, switch rows and vents were drawn 2.5–3.5 cm in front of it. From the seat at an angle they floated 2–4 cm off the stack. | The plate's face meets the backs of the parts it carries; knobs and switches are based on it. A climate bar carries them where a layout has no stack. |
| Shapes the profile could not express | Mustang, Colorado, F-150, Sierra, Silverado, Tundra, Ford GT, i3, Seagull | No profile field for a joined driver-and-centre display, vents beside the screen in one bezel, a toggle bank, or a smooth shelf. | <ul><li>`panel: 'joined'`: one gloss-black panel carries both displays.</li><li>`centerVents: 'flank'`: tall vents beside the screen in a dark bezel edged in bright trim.</li><li>`centerVents: 'none'`: no vents on the stack.</li><li>The GT's eight-toggle bank and red start button.</li><li>The i3's and Seagull's swept shelf, straight or waved, replaces the stepped blocks.</li></ul> |
| Digital clusters lost the speed needle | 16 cars given `cluster: digital` | The authored `speed-needle` binding had no node to drive. | A stated digital cluster draws a virtual dial on its screen, with a live needle. |
| Layout faults in car dashboards | Most road vehicles | Several defects in the dashboard builder: <ul><li>right-hand-drive cabins put the glove box and grab handle on the driver's side;</li><li>centre vents straddled their stack plate or cut into an embedded screen;</li><li>twin dials overlapped at their bezels;</li><li>demister slots were bright;</li><li>wipers parked a fixed run back in z, which put them halfway up upright windscreens;</li><li>floating screens stood on a trim slab;</li><li>push-button selectors lay on the tunnel floor;</li><li>auxiliary gauges stood on posts.</li></ul> | <ul><li>Passenger furniture mirrors to the side opposite the driver.</li><li>The stack plate is sized to frame its vents.</li><li>Dials are spaced by bezel.</li><li>Demister slots are dark.</li><li>Wipers park 3 cm up the glass.</li><li>Floating screens sit on a neck.</li><li>Selectors are a P/R/N/D column on the stack.</li><li>Gauge pods are moulded humps.</li></ul> |

The 54 cockpits were reworked by aircraft family against Commons and US-government photographs.
Each was checked from every seat, by an exterior poke scan, and by a controls check: every
supported control is modelled, none is left to the switch-strip fallback, and every control can
be reached from the eye. Triangle growth was held to the baseline plus 12,000 per aircraft. The
vehicle console now lifts each aircraft's own stick, pedals, throttle, gear, flaps, engine master
and parking brake: across the fleet none falls back to the console's generic kit. The interactions
test fails any aircraft that brings back the bolted switch module. The cockpit finisher drops
triangles under 0.1 mm across: the import's quantization collapses them, which leaves them with
no UV frame.

All 125 road vehicles were reviewed against their cited interior photograph, or a newly found
licensed one: 17 references were added to [the ledger](source/INTERIORS.md). The reviewers
proposed profile fields: `vents`, `wheel`, `shifter`, `knobs`, `dash`, `stack`, `band`,
`headliner`, `cluster`, `screen`, `dials` and `centerVents`. They also listed builder faults;
the recurring ones were fixed in code (see the table above). On 2026-11-27 the 15 cars still
without a photo were searched again. Six were then matched; for the Model Y, R1T and View the
photo shows a sister model with the same dashboard. Their profiles and the builder were
corrected:
- the Polo's screen is joined to its cluster;
- the Tesla's wood strip is a band of its own;
- the Transit's tall vents keep their slats (as do the CTS's chrome ones);
- the Sprinter's round vents flank its screen.

The other nine have no licensed photo of their generation. They were compared with public press
imagery instead (GM, Fiat, Ford, Geely, Honda, Renault and Toyota media, and a Revista Carro road
test), studied only. All nine were corrected:
- the Traverse's 17.7 in screen and vent rail;
- the Explorer's free-standing screen;
- the Kwid's touchscreen in place of the radio;
- the Element's large centre speedometer;
- the xB's single speedometer pod;
- stack colours and vent families on the Onix, Trax, Strada and Monjaro.

The ledger notes each source.

A final per-model pass, also on 2026-11-27, compared every real car's finished dashboard with its
own photo. Of 108 cars, 55 were fixed and 35 already matched. All 18 that needed a builder change got one. The last was the Saab 9-3's stack: it is now turned
toward the driver, with a silver outline round one wide grid vent and the radio
(`stackAngle`, `stackFrame`, `railWidth`). The most common fault was a centre
stack drawn in the seat-trim colour where the car has a black one. Next came panoramic Hyundai
and Kia displays drawn as two screens.

Those builder changes added:
- `dashTop`, `bandHeight`, `clusterHood`, `pod`, `screenBezel`, `selectorSide` and `stackWidth`;
- the auto-rickshaw's painted dash and headset speedometer pod; the MDX's vents at its lower
  screen, the Fiat 500's horizontal vent pair, the GT's toggle
  bank over its radio, the Jimny's twin dial hoods, black dial faces on coloured dashboards, and
  a passenger grab handle in rugged layouts.

The fleet's own designs, boats, transit and two-wheelers were compared with licensed photos of
their class, or with their cited photo. Results:
- 23 fixed, among them sloped merchant-ship consoles, a wooden fishing-boat wheel, tug azimuth
  heads, a speedboat chartplotter, the bus wheel's rake, and a snowmobile's dash and thumb
  throttle;
- the Class A coaches' keypad moved to the driver's side;
- the car ferry also gained its window-head repeater dials (rudder angle, engine revolutions,
  speed), as in the Seikan ferry wheelhouse photographs, and a white deckhead where its green
  roof paint had shown overhead.

Bicycles, skateboards, skis, the snowboard and the kick scooter have no dashboard. The generic
Bendy cars, the fleet's own designs, have no real counterpart, so they were judged for
plausibility. After the
last builder change, every dashboard was rendered again from the driver's seat and at the centre
stack, and checked sheet by sheet.

Rules that came out of it:

- **Every control has a place.** A control the simulation supports is modelled where the real
  type has it, as a part of that type. A generic switch strip is a fallback, never a design.
- **From the seat, nothing is exterior paint.** Bulkheads, liners and frame linings close every
  view of the skin's inside, including canopy bows and car pillars.
- **Round things are round.** Near controls use 12–24 sides. Small switches stay cheap, with
  one chamfer. A row of bars on a box reads as a vent, so don't draw pedals or treads that way.
- **A car is a traffic model too.** Car parts repeat in every car on the street, so count their
  triangles. Use one swept bezel, not four rounded bars, and plain boxes for anything thinner
  than a few millimetres.
- **Variety comes from the type, not from noise.** Pick the real family (a Hornet grip, a
  Cessna ram's horn, a Boeing thrust lever, turbine vents in a TT) before adding detail.

Tools (local, `.artifacts/cockpit-pass/`):

- `check-controls.mjs`: the interactions test for one aircraft. Its triangle count includes the
  runtime's propeller-blur discs.
- `console-sheet.mjs`: each aircraft's console parts. A red corner marks the console's own kit.
- `car-cabin.mjs` and `shot.mjs`: driver, dash and centre views of any road vehicle, bus or helm.
- `parts-sheet.mjs` and `car-parts-sheet.mjs`: every part style on one board.
- `apply-car-review.mjs`: merges reviewer proposals into the profiles and the reference ledger.
- `car-cost.mjs` and `car-part-tris.mjs`: a car's triangles by source line, and each part style's
  cost.
- `lining-count.mjs`, `lining-tint.mjs` and `lining-rays.mjs`: what the frame lining adds, a magenta
  render of it, and the bare frame faces a fan of rays from a seat still finds.

Left for later:

- A follow-up on 2026-11-27 checked against licensed photographs the cockpits first laid out
  from manuals or memory (Commons had rate-limited the review), and fixed what differed. Fixes:
  - OV-10A: flight group, caution grid, pedestal and parking brake.
  - Typhoon: panel grey.
  - F-16B: the U grab handle, and a black auxiliary console.
  - Bell 206B and 407: the fuel valve moved from the overhead to the panel.
  - MV-22B: engine control levers on the overhead with the fire panel; gear, flaps and parking
    brake at the foot of the pedestal.
  - H125: light grey cabin.
  - OH-6 and Bell 206: panel hoods.
  - R44: carpet and seat greys.
  - G650ER: the PlaneView II overhead, glareshield, gear handle, fuel levers, pedestal and yokes.
  - Beechcraft: the molded yoke and white gear knob.

  The [ledger](source/interior-references.json) now cites each photo used. Where Commons had no
  licensed photo, other public imagery was studied, never shipped:
  - Rafale C: a Flickr photo and The Aviationist. Stick and throttle blocks raised, near-black tub,
    bare combiner.
  - H145: a CC Flickr photo and Vertical Magazine. Broad Helionix visor.
  - G36 and G58: Textron press photos, FLYING and Plane & Pilot. Grey molded yokes, T/P/M quadrant,
    climate panel, glareshield lip, ivory sidewalls.

  A last pass compared the four remaining areas with real photographs:
  - **AV-8B:** left display strip, master-arm plate, armament panel and black lower-left panel,
    from Spanish Navy AV-8B+ photos; the nozzle lever now sits inboard of the throttle.
  - **Rafale C:** the housing under the head-level display, and the lower strips with jettison,
    hook, the red gear knob and the engine levers.
  - **H145:** the moulded overhead with breaker blocks; engine main switches as yellow guarded
    levers; the rotor brake on the floor; a light grey cabin lining with dark posts, as in the
    UH-72 and H145M photos.
  - **G650:** the full aft pedestal, with the fuel control toggles (the red L/R handles are the
    fire handles), flap gate, speed brake, RAT, park brake and trim.

  The AV-8B consoles, pedestal and throttle and nozzle quadrant were then laid out from the public
  NATOPS flight manual's cockpit foldout (FO-2) and quadrant figure. The fuel shutoff handle
  moved to the left wall and the parking brake outboard of the throttle. The Rafale's parking
  brake is a grooved grip inboard of the canopy switch, from its manual and Rafale B photos. No
  photograph of the AV-8B's consoles was found, so those follow the manual's drawings. A Harrier
  II GR9 cockpit photograph (MOD, OGL) shows both consoles' forward ends and matches them; the
  right sill's TAKEOFF checklist plate, the LANDING plate's seven checks and a white ring fitting
  on each wall were taken from it. Aft of those stations the photograph shows only the pilot's
  legs and the canopy frame, so the aft console panels rest on the manual's foldout alone. The
  H145 pedestal's generic radio stack became the ELT strip and twin audio panels in the
  Heli-Expo 2019 D3 photograph.

  A final side-by-side sweep set each current render against its reference photographs: all 54
  aircraft (from the photographers' centreline viewpoint, fighters from the eye), 125 road
  vehicles, 8 boats and 2 transit cabs. What it changed:
  - **OV-10:** square instrument cases round every front dial, a turn-and-slip above the VSI and
    the test-switch strip over the ADI (CHECO fig. 10: the real panel reads full).
  - **Bell 407:** the wine-red paint showed inside the posts because a colour that dark passes
    for trim in the frame lining; `material.userData.paint` now marks it as paint to line.
  - **A320neo:** the panel moved from grey toward the Airbus blue-grey of its reference.
  - **Fighters:** displays that showed only an amber INOP (F-14D, F-15C, F-16B, F-22A, F-35A,
    F/A-18C) now show their green format, blank (radar scope frame, threat or tactical rings,
    stores planform, navigation rose; live pages since 2026-12-22). No contact, threat, range or
    heading is drawn, so the rule that unsimulated quantities are never invented still holds. Small "NAV
    INOP" and "SENSORS INOP" sub-labels on otherwise live displays stay.
  - **Golf GTI:** the stack trim darkened to the Mk7's gloss black.
  - **Bell 412EP:** the light grey panel face (from the copyright N7506M photograph) became
    charcoal: both open photographs, the cited INAER EC-IPM and an AB-412 Griffon, show it dark.
  - **Cars at full size:** every road vehicle's driver, dash and stack renders were checked
    at full resolution against its photograph (one verdict per car in
    `.artifacts/cockpit-pass/sweep/car-verdicts/`). The clear mismatches were fixed through
    profile fields: Acura TL parchment cabin, Chrysler 300 dark framed stack, Fiat 500 tall
    body-colour fascia, Honda N-Box and Wuling black bezels, Hyundai Casper pale cabin, Camry
    joined display band, Tacoma dark framed stack, Countryman black switch stack (the Mini
    switch stack now takes `stack`), Solstice and Smart light dials, Smart dark stack,
    Sportage tall outer vents, and the Kia Soul's dash-corner speaker pods (new `cornerPods`).
    Also: i3 grey dash top, Corvette stack turned to the driver. Three recurring notes got
    fields: `lowerDash` (a light lower fascia under a dark top: Genesis, Odyssey, Palisade,
    Tucson, Explorer), `railWidth` over 0.5 m running across the fascia (Genesis, Palisade,
    Tucson, Grand Cherokee) and `grabHandle: false` (Bronco, Hummer EV). The other minor notes
    stay in the verdicts.
  - **Aircraft at full size:** every aircraft's compare and seat renders were checked at full
    resolution against all its reference images (verdicts in
    `.artifacts/cockpit-pass/sweep/aircraft-verdicts/`). Fixed: the A220 panel to its light grey,
    the H125 board run on under the hood's left third (clock, radio head, ELT plate), the P-51's
    coaming checklist card removed (it hid the K-14 sight), the Twin Otter panel to near-black.
    Two reported faults were capture artefacts: G1000 and King Air speed-tape rows hide by
    per-row visibility bindings the review harness does not apply, and transport overheads sit
    above the seats, out of the forward views.
  - **Aircraft minor notes:** 23 aircraft then had their verdicts' minor differences fixed in
    their own builders (each change recorded as `applied` in its verdict): glareshields and hoods
    (F-22A, A400M, Q400, CH-47F, OH-6), panel colours (F-15C, F/A-18C, MiG-29A, An-124, PC-6,
    PC-12 overhead, C-17A liner, airliner), missing parts (KAP 140 and compass in the 172S/182T,
    Caravan trim wheel, Beaver MP/RPM dials, F-15C jettison controls, CH-47F fire handles, Q400
    fuel handles, 737 and airliner trim wheels, C-5M throttle box, 412EP radio heads) and
    proportions (MV-22B bezels, Typhoon rim and bezels, C-130J tiller). Left: window posts and
    glareshield heights set in the shared transport kit.
  - **Window posts:** the shared transport kit's window members were smooth-shaded boxes that
    read as round tubes from the seats (737, CJ4, Q400, E175, A320neo, A220, G650ER). They are now
    wider, shallower and flat-faced (creased normals).
  - **Car minor notes:** 35 more cars took documented profile fields sampled from their photos
    (lower dashes, vent rails, band heights and colours, stack frames and colours, screen sizes);
    each is recorded as `applied` in its verdict. The rest need a builder feature the profiles do
    not have (vents above a screen, twin dial cowls, a stack-less console, wave bands) or are
    generic class designs.
  - **Standby compass case:** the shared heading drum (`instrument-geometry.mjs`) had only a
    flat face over its 45 mm-deep card, so a compass standing clear of the panel (the Bonanza's
    on the glareshield) showed its card band past the face. It now has a round two-sided case,
    open at the face and capped behind; 13 aircraft use it.
  Checked and left alone: AW139 and UH-60M display sizes (real 8x10 and 8x6 inch). A further
  Openverse search for AV-8B consoles found only exteriors and a display cockpit seen from outside.

  The Beechcraft builders model a 2015 G36 (E-4063–4080) and a 2016 G58 (TH-2453 onward). Their
  factory G1000 panel is the layout modelled and photographed. The 2022+ optimized NXi panel
  (autopilot above the audio panel, a GI 275 standby) belongs to later serials, not these
  variants.
- The automatic flaps of the F-22, F-35, Gripen, Rafale and Typhoon have toggles only because the
  simulation has a flaps control.
- The console's throttle now prefers the common power control's own levers. Before, a
  per-engine lever nearer the eye (a condition lever, an overhead engine lever) could stand in.
  With that fixed, the MV-22's engine control levers went back to the forward overhead console.
- `cockpit-controls.mjs` keeps the switch module as a fallback for a new aircraft, placed by
  `frame.controlModule`. The 38 old per-aircraft placements were removed.
- `interior-review.json` still pins October hashes; it was not re-stamped.

## The aircraft fidelity review of 2026-11-25

The owner flew the fleet in the World Explorer and found faults no earlier review had caught.

- **UH-60M:** round engine pods, a boxy fuselage, odd door windows, and a wiper that crossed the pilot's view.
- **Bonanza G36:** the propeller showed between the panel and the glareshield, and retracted gear showed through the wing.
- **F/A-18C:** a speed brake that looked half open at rest.

Every one of the 54 aircraft was then reviewed. Each was rendered from outside and from every
seat (the explorer's 60° vertical field of view, entry pitch -0.18 rad), with gear down and up
and with brakes, canopies and doors closed and open. The renders were compared with Commons
photographs of the type.

Each render was also scanned with an ID buffer, which flags three kinds of pixel:

- **From a seat:** a pixel showing sky, a propeller or rotor, gear, or the outside of the skin,
  with no glass in between. A dark disc stands in where a propeller or rotor spins, so a slot
  that would show the blur disc in flight is caught.
- **From outside:** a pixel showing a cockpit part with no glass in between.
- **With the gear up:** a pixel showing any gear part.

The baseline scan flagged about 40 aircraft. After the pass, every seat view of every type is
closed:

- No sky or propeller shows from any seat; the transport flight decks used to show over half
  their view as open sky.
- Interior parts no longer show from outside, except slivers of a few pixels.
- Retracted gear is hidden or flush, except where the real aircraft shows it (DC-3, Beech 18 and
  CJ4 tyres) and the closed strut doors.

| Fault | Where | Cause | Fix |
| --- | --- | --- | --- |
| Engine bay seen from the seat | Bonanza, OV-10, P-51, CH-47, H145, UH-1H/412 | The Bonanza's glareshield ended 3 cm under the windscreen base. Behind it the cowl was open all the way to the inlet, so the eye looked through the engine bay at the propeller. Elsewhere, roof quarters stopped short of curved headers, canopy bases bulged past the last nose ring, and one-sided glare shields and nose caps were culled from inside. | A firewall and a glareshield tucked under the cowl skin. Roof quarters follow the header curve. Frames close the coaming corners. Inward faces added where a surface is seen from inside. |
| No windscreen glass from the flight deck | The seven transport-kit types and the generic airliner | The panes faced outward only, so from the seat the deck looked out through open frames. | An inward glass layer, faint from inside and culled outside, plus lined pillars, sill and header inside the skin (`transport-kit.mjs`). |
| Retracted gear outside the skin | Bonanza, Baron, DA42, King Air, PC-12, AW139, F-14, F-15, the transport-kit types, the airliner, OV-10 | GA wing roots were 9–12% thick against 14–17% on the real aircraft, so a stowed wheel lay on top of the skin. Drag braces inboard of a leg swung up through the upper skin. Nose wheels stowed below the belly. The generic fallback swung a leg 90° wherever it stood. | Roots thickened to the real airfoils. Hinges re-set so the stowed wheel sits mid-depth. Braces fold in the leg's plane, and strut doors are shaped to lie on the lower skin. The AW139 and the kit types author their own rigs (side stays that fold, nose doors). The F-14 and F-15 have no bay that fits their gear, so it is hidden by `visible`. The Beech 18 mains fold aft as the real ones do. |
| Interior through the skin | Cessnas, Caravan, Cirrus, Beaver, PC-6, PC-12, Twin Otter, DC-3, Beech 18, F-16, MiG-29, F-22, F-35, Bell 412, R44, ATR 72, MV-22 | Flat floor and liner boxes, seats and tubs were sized to the cabin's widest section. Where the belly rose and the fuselage tapered, they cut through it. | Floors and liners are sampled from the skin rings (`fittedFloor`, builder `ringAt`/`skinHalfWidth` helpers). Tubs stop above the lower fuselage, and seats are clamped inside. |
| Cabin open to the tail or engines | All the helicopters, AV-8B, UH-1H, Gripen | No aft wall: from the seat the eye looked down the tail boom (9 m on the AW139), into the engine bay, or at a fan disc. From behind, the cabin showed past the Bell 206/407 boom roots (the aft frame was an open octagon) and up the Gripen's hollow fuselage around its nozzle. | Bulkheads and firewalls. An aft closing sheet around each Bell boom; a ring and an aft face around the Gripen nozzle. |
| Surfaces not flush at rest | F/A-18, Typhoon, Gripen, F-14, F-16, AV-8B | Speed brakes were flat plates at a fixed height on curved or sloping skin. Buried at the hinge and proud aft, they read as half open; some sat inside the fuselage and broke out through the skin when opened. | `conformPanel` lays each panel on the skin from above, from the side (`sideBrakes`: the Gripen's side panels swing outward) or from below (the AV-8B ventral brake). Panel sizes follow photographs. |
| Canopies and brake mixing | F-22, Typhoon, Rafale, Gripen, F-16, AV-8B, F-35 | The opening was cut 0.4 m ahead of the eye, splitting the glass. Every canopy rotated about a rear hinge. Both F-35 rudders deflected one way for braking (a yaw), and the Rafale's single rudder yawed. | Per-type cut points: the F-22 bubble lifts whole. The Gripen swings to port, the AV-8B slides aft, and the F-16 hood opens about 30°. Paired rudders splay; a centreline rudder stays out of the mix. |
| Recognizable shape | UH-60, A400M, C-17A, C-5M, An-124, CH-47, UH-1H, Gripen, Rafale, F-16, AV-8B, CJ4, Caravan, Beaver, PC-12, H145, Bell 407, AW139, Baron, King Air | Examples: UH-60 nacelles as free pods overhanging the cabin, a square tail tube, and a wall where the cabin met the tail; a pointed A400M radome with its refuelling probe lying flat; a Gripen canopy a metre too long; a stubby CH-47 forward pylon; window layouts that did not match the type. | Rebuilt against photographs. UH-60: faired nacelles beside the transmission, an oval tail cone and taper, rounded windows, upright pitch links. Also new A400M, C-17A and C-5M windscreens and nose, CJ4/Caravan/Beaver/PC-12 windows, H145 Fenestron, 407 endplates, AW139 exhausts and Baron nacelles. |
| Oversized or misplaced details | UH-60, UH-1H, C-130J, An-124, MV-22, Cessnas, Caravan, many wipers | Wipers 2–2.4 cm thick: the UH-60's ran inside the glass to eye height and folded into a Z, and the UH-1H's sat inside the cabin. Also sun visors at forehead height, a glareshield that hid the An-124's attitude indicators, and black horizon backing squares standing over panel tops (MV-22, Caravan). | Wipers parked on the outside of the glass at 1 cm or less. Visors stowed. Masks trimmed under the brow. |
| Markings off the skin | UH-60 stencil, Gripen/Typhoon/Rafale panel lines, Bonanza and Baron wing details | Flat lettering and lines on tapering or curved skin. "UNITED STATES ARMY" read "TATES ARMY". | Text turned with the taper. Panel lines cast onto the actual triangles. Fuel caps, vortex generators and wing walks laid on the surface. |

Rules that came out of it:

- **A seat view must be closed.** From the eye, every ray ends on glass, a cockpit part or the
  inside of the skin. A slot a few centimetres high under a glareshield shows the whole engine
  bay. Check with the propeller disc present, because the disc is what shows in flight.
- **A one-sided surface is invisible from behind.** Anything seen from inside the cabin (glare
  shields, nose caps, the skin past a lining edge) needs an inward face.
- **Check stowed gear against the wing section.** Real light-aircraft roots are 14–17% thick; a
  wheel stowed in a 10% root lies on top of it.
- **Fit interior parts to the skin.** A box sized to the cabin's widest section cuts through a
  tapering belly.
- **Lay moving panels on the surface.** A flat plate on a sloping or curved spine reads as
  partly open.
- **Wipers, visors and handles belong outside the line of sight**, or outside the glass, at real
  thickness.

Left for later:

- 737 main wheels are hidden in flight; real ones show in their wells, which needs well
  cut-outs.
- Main-gear doors are not modelled on the A320, A220, E175, G650 and Q400.
- The A400M side windows sit high (glazePatch cannot bend over the roof shoulder).
- The UH-1H crew door is about 0.3 m aft of the TM figure.
- The OH-6 transmission base shows when looking aft.
- The H145 has a broad opaque band between the windscreen and the front-door window.
- The Beech 18 nacelles end mid-chord, and its tailwheel shows when stowed.
- The C-130J's lower cockpit side window is missing.
- The F-14 mains swing inboard (a test pins it); the real ones retract forward.
- One spoiler panel per wing (real types have 4–5).
- `horizon()` in instrument-geometry draws a backing square larger than its aperture. Builders
  near a panel top trim it locally; a shared `maskTop` option would remove the workarounds.

The renderer, the scan, reference fetching and the per-family evidence stayed local to the
session, as the see-through scan's did. The scan is the "interior-clearance check" listed under
"Worth adding next" below, extended to the exterior and to stowed gear.

### Lettering and liveries (same day)

**Real-font lettering.** The detail kit's `text()` lost its hand-built 3x5 dot glyphs. It now
outlines Overpass, Overpass Mono and Jost through `lettering-outlines.mjs`. Every road vehicle,
motorhome, cycle, watercraft, rail, transit and aircraft model was regenerated and imported.

**Operator markings moved into liveries.** Builders no longer bake in markings that belong to
one operator, or that contradict other operators' schemes:
- national titles: UNITED STATES ARMY on the UH-60, CH-47 and OH-6, and MARINES on the AV-8B;
- national roundels on the Gripen, Rafale and Typhoon;
- the P-51's star-and-bar;
- the MiG-29's nose number;
- the An-124's blue cheatline and the Bell 412's red stripes;
- type designations that took the accent color in every scheme: R44, H125, H145, AW139, 206B,
  407 GX, 412 EP, DHC 2, PC 6, PC-12 NGX, DHC 6, D 18 S, DOUGLAS DC-3, KING AIR 350i, AN-124,
  MV-22B and ATR 72 600;
- BENDY on the generic airliner.

Generic stencils (RESCUE, NO STEP, warning arrows) stay in the geometry.

**The liveries.** Every aircraft has 3–7 real operators' liveries, 264 in all, authored as design
modules in `packages/entities/scripts/liveries/`. Their authoring guide is the README there. The
civil models' unpainted masters are now plainer than before, since the color now comes from the
liveries.

### AV-8B nozzles (2026-11-26)

The owner saw the Harrier's nozzles as much larger than the real ones. They were long round pipes
reaching 0.5 m out from the skin before turning aft, with black discs for exits. Each front pipe
sat behind a fixed pod 0.6 m wide and 0.86 m tall, and each rear one behind a dark pod of the same
size. The rear pair stood 3.1 m behind the front pair. In flight, from above and behind, they read
as four large drums.

Checked against side, head-on and close-up photographs of the AV-8B and Harrier GR.9, and against
museum Pegasus 11 and 103 engines:
- **Shape:** each nozzle is now a compact elbow. A round bearing collar eases into a
  rounded-rectangle outlet: 0.50 by 0.36 m at the front, 0.42 by 0.30 m at the rear. The outlet
  shows a grey duct and turning vanes (two at the front, one at the rear), and its outer face is
  about 0.2 m outboard of the intake cowl.
- **Positions:** the front bearings keep the drawing's station (z 1.13). The rear bearings now sit
  1.9 m behind them, the spacing of the nozzle rings on the Pegasus. Two side photographs disagree
  by 0.5 m on the front station, so it was left at the drawing's value.
- **Fairings:** a fixed pod 1.1 m long and 0.44 m tall sits ahead of each front nozzle; every
  service's insignia sits on it. The intake cowl now fairs into the body behind the nozzles; the
  old pods had closed it.
- **Materials:** the front nozzles take the livery. The rear nozzles and a heat shield on the body
  behind them are bare metal under every livery.
- **Insignia:** the livery anchors moved from the intake trunk onto the pods: the US
  star-and-bar, the Spanish roundel and the Italian anchor badge.

Still open: the same photographs put the intake lip and the pod 0.2–0.5 m further aft than the
drawing-based layout. That has not been reconciled, and the intakes are unchanged.

### AV-8B wing root, strakes and antennas (2026-11-27)

In flight, seen from below and behind, the owner saw the wing standing off the fuselage, the
plates under the belly hanging clear of it, and a small rectangle floating over the tail. Each was
a part placed at a fixed position near a skin it never met:

- **Wing root:** the root rib ended 0.45 m from the centre line, but the body is only 0.27–0.29 m
  wide at that height, so sky showed along the root from above and below. The one-piece wing now
  carries through over the body, as on the aircraft. A fixed trailing-edge section stands inboard
  of each flap, and a root fairing drops from the wing's lower skin into the body side and runs
  out 0.85 m aft of the trailing edge onto the boom.
- **Leading-edge root extension:** its root also ended clear of the body, and its trailing edge
  stood 2–6 cm above the wing's leading edge. It now runs in under the canopy shoulder and ends
  inside the wing's leading edge.
- **Strakes:** the lift-improvement strakes (fitted when the gun pods are off; no gun pods or
  stores are modelled) were flat plates 4.4 m long and 0.5 m deep whose top edge hung 0.1–0.2 m
  below the belly. They also ran past the main gear to the speed brake. Side and underside
  photographs show the pods and strakes between the nose-gear bay and the main wheels. They are
  now thin fences 2.35 m long and about 0.35 m deep, canted a little outboard and rooted inside
  the belly skin.
- **Blade antennas:** both were set at fixed heights. The aft one hung 0.2 m above the drooped
  boom and the forward one was half buried. Both now stand 0.2 m out of the spine.
- **Wing panel lines:** the dark lines on the upper wing hovered 2–8 cm above the skin and showed
  as wires at low angles. They now lie on the wing section's two ridges.

The builder now has `bodyRing`, `bodyHalfWidth` and `bodyY`, which sample the lofted body skin at
any station; the parts above are seated with them. Node names and bindings are unchanged. The
livery anchors were rebuilt, because the paint slots' bounds changed with the strakes and the
extension.

Left as built: the bare heat shield behind each rear nozzle is a hard-edged rectangle of five flat
bands, which can read as a pasted panel.

Later the same day the outrigger pods (3 cm under the wing), the twin main wheels (no axle), the
gear doors, the spine vents and the fin's foot (up to 10 cm above the drooped spine) were seated
the same way, found by the checks below.

### Attachment checks and the fleet pass (2026-11-27)

The Harrier's faults were all one kind: a part placed at fixed coordinates beside a skin it never
met. Nothing measured that, so two checks now do, and every aircraft was put through them.

**The contact scan** (`packages/entities/scripts/model-contact.mjs`) splits a model into surface
islands, joins the islands whose surfaces cross or come within 2 cm, and reports every cluster of
6 cm or more that is not joined to the main airframe, with its exact gap. A hovering antenna is
one cluster; so is a whole wing whose root stops short of the body. It is geometry only, with
exact triangle distances, and takes about a second per aircraft.

**The daylight scan** (`model-daylight.mjs`) finds what the contact scan cannot: a part that
touches at one place and stands off elsewhere. It draws the aircraft as a depth image from 42
directions, posed as it flies (gear up), and reports slits: a run of background up to 25 cm wide
between two surfaces at about the same depth, at least 40 cm long and somewhere 3 cm wide. The
notch where two surfaces meet at an open angle is not a slit; a long sliver that closes at one
end is. It is a software rasteriser, so the answer is the same on every machine.

Both read each bundle's `source.glb`. The imported model is the same shape rounded to the
millimetre, which is enough to tip a 2 cm gap either way.

**The lists.** `content/entities/source/aircraft-contact.json` and `aircraft-daylight.json` hold
what each scan still finds, one entry to a line. An entry is `open` (known, not yet fixed or
reviewed) or `intended` with a note saying why it stays. `test/aircraft-attachment.test.mjs`
fails when a scan finds something that is not listed, when a listed entry has gone (take it off,
so a list only shrinks), and when the count of open entries rises above the number pinned in the
test. To work on one aircraft:

```sh
node packages/entities/scripts/check-aircraft-contact.mjs --ids=<slug> --report
node packages/entities/scripts/check-aircraft-daylight.mjs --ids=<slug> --report
# a candidate from generate-aircraft.mjs --out, before the bundle is written:
node packages/entities/scripts/check-aircraft-contact.mjs --ids=<slug> --glb=<file>
# after a fix, or after reviewing a new entry:
node packages/entities/scripts/check-aircraft-contact.mjs --ids=<slug> --update
```

The daylight report gives each slit's position and the directions that see it as
azimuth/elevation (0 from ahead of the nose, 90 from the aircraft's left, positive from above).

**The pass.** Before it the fleet had 677 floating parts and 413 slits. After it:

| | Before | After | Of those after |
|---|---|---|---|
| Floating parts | 677 | 307 | 16 intended (cabin and hold liners set in from the skin), 291 open |
| See-through slits | 413 | 191 | 150 intended (gaps the aircraft has), 41 open |

Every exterior floating part is attached. The 291 open parts are all inside cockpits and cabins
(pedals, seat fittings, consoles, trim), which were left for the cockpit work. The 41 open slits
are short ones nobody has looked at closely, a few real gaps that are modelled too wide (the
F-15 and F-22 stabilator roots, the King Air rudder foot), and the C-17's fan blades, which sit
level with the intake lip.

The same few causes account for nearly all of it:

| Cause | Examples | Fix |
|---|---|---|
| A lifting surface's root rib stops short of a narrower body | ATR 72 wing (0.16 m over the cabin roof), PC-6, Twin Otter, Beaver and C-130 wing roots, G650 and CJ4 engine pylons (0.14–0.24 m off the fuselage), Twin Otter tailplane, F-16 stabilators and ventral fins, Gripen canards | The surface carries through the body, or a root fairing joins it. A moving surface keeps a 1.5 cm clearance and gets a pivot fairing. |
| The fixed surface stops short of what hangs behind it | ATR 72 (a slit 6.4 m long ahead of the outer flap and aileron), An-124, C-17, C-5, PC-12, Baron tailplane tips, Cherokee and F-14 rudders | The fixed trailing edge follows each hinge line, with a fixed panel inboard of the flap. |
| A foot at one height on a body that falls away | Fin and rudder feet on the ATR 72, A400M, An-124, C-17, F-16, F-22 and Rafale; blade antennas and beacons on a dozen types | The foot follows the crown, a few centimetres inside it. |
| Detail drawn on the drawn curve, not the built skin | Door outlines and seams on the ATR 72, C-130, Caravan, UH-60, CH-47 ramp; cheat lines on the Beaver and Twin Otter; stencils on the F-14, F-35, MiG-29 and Typhoon; wing seam lines and rivet rows on the Harrier, ATR 72, F-14, F-16 and the four big transports | Laid on the skin's own facets, with a point at each facet edge. |
| Accessories of a hinged surface at one height in the hinge frame | Flap track fairings on the ATR 72, A400M and C-17; hinge fairings on the DA42; stiffener beads on the Beaver; static wicks | They follow the surface's dihedral, or ride on the surface itself. |
| Landing gear joined to nothing | Twin wheels with no axle (AV-8B, A400M), legs short of the wing or belly (Baron, Cherokee, King Air), doors beside the leg (F-15, MiG-29, Gripen, C-5) | Axles, legs run into the structure, doors linked to the leg or hung from the belly. |
| Rotor and engine parts hanging free | Tail rotor blades short of the hub on five helicopters, swashplate rings round a bare mast, engine cores and exhaust plugs loose inside seven airliner and business-jet nacelles, the A400M's nacelles 0.2 m under the wing | Yokes, plates on the mast, dark closing walls in the nozzles, saddle fairings. |

Changes that alter how an aircraft looks, beyond closing a gap:

- **ATR 72:** the window belt is one facet of the round barrel (it was a flat strip up to 11 cm
  inside it), and each door shows a complete outline (the uprights used to cut through the body).
- **CH-47F:** sixteen louvre slats show on the aft pylon's leading face (they had been built
  inside the pylon), and a small cone fairs the forward rotor head into its pylon.
- **F-16B:** the aft-body shelf between the wing's trailing edge and the speed-brake housing is
  modelled, and the stabilators pivot beside it.
- **Beaver:** the stiffener beads on the flaps and ailerons are visible on top of the surfaces.
- **An-124:** the red beacon moved from a blade antenna to the wing centre section.
- **C-17A:** the slot between the two flaps is 3 cm (it was 10 cm).
- **UH-60M:** the drawn door tops sit at the eave line and the bottoms at the sill line.

Each builder that needed one has a function that answers where its skin is (`bodyY`, `wingTop`,
`skinX`, `facetPt` and the like); new detail should be placed with it. Node names, materials and
bindings are unchanged except for a few derived lining meshes. Livery anchors were rebuilt for
every aircraft.

### F-35A aft body, nozzle and detail (2026-11-26)

The owner saw the F-35A as fat and chunky from behind, more than the real one. The model was
checked against the public-domain three-view, Komatsu photographs from the rear and low rear, and
photographs from a tanker boom.

The side profile and the front silhouette already agreed within about 0.15 m. The difference was
in the aft body:
- It kept a round belly 2.6 m wide to within 0.65 m of the nozzle, then pinched into it, which
  read as a bomb shape from behind.
- The real engine bay is a tube about 1.5 m across that runs almost parallel to the nozzle. Above
  it a thin shelf carries the fins and the stabilator booms, and under it the belly narrows to a
  shallow keel.

What changed:
- **Aft body:** two new sections at z −3.2 and −3.75 build the fin-root shelf, the keel and a
  collar just outside the nozzle. The booms widen so the fin roots sit on them.
- **Nozzle:** 1.25 m across at the base, down from 1.36 m, and 0.92 m at the exit. It has 15 flat
  flaps with dark seams, a hinge band and a saw-toothed exit lip. The body overlaps the nozzle
  with 24 saw teeth where there used to be a line. Inside are an exhaust cone, spray bars and a
  flame-holder ring behind the turbine disc.
- **Detail:**
  - Gun: the GAU-22/A fairing on the left shoulder, with its port door and gas louvres.
  - Vents: two louvred grilles on the right shoulder.
  - Bays: weapons-bay door outlines with saw-toothed ends.
  - Sensors: six EO-DAS windows (above and below the nose, behind the canopy, under the aft body,
    and one on each side of the nose).
  - Lights: formation-light strips on the fins.
- **Livery:** the RAAF serial anchor moved 0.35 m forward onto the full-depth aft side.

### F-35A nose, intakes and aft body (2026-11-28)

The owner still saw the back as bloated, the nose as oddly upturned and the intakes as wrong. The
outlines were close, so this pass compared sections. It used per-station profiles measured from
the same three-view (side, plan and front at equal scale), the Komatsu, RIAT and tanker-boom
photographs, and a Tindal elephant-walk photograph taken from behind and above. The faults:
- **Intakes.** The mouth was raked the wrong way: its inner corner was foremost and its outer wall
  stood vertical, 1.56 m out at the bottom. On the real inlet the outer top corner is the apex,
  at z 4.86 and 1.46 m out. The top lip sweeps back and inboard to the bump crest (1.0 m out,
  z 4.45). The outer lip leans in to 1.22 m at the bottom, and the bottom lip runs back to the
  forebody. A large, smooth bump fills the inner side of the mouth and is widest at the top.
- **Nose.** Below the chine the section was a round tub as wide as the chine. With the EOTS
  fairing hanging 12 to 18 cm too low, it read as a chin under an upturned bill.
- **Back.** Aft of the wing the top was one broad slope from the spine down to the fins, and it
  closed onto the nozzle in a long cone. The plan view shows an engine tube about 1.3 m wide, as
  wide as the nozzle base, on flat shelves that carry the fins and booms.
- **Smaller faults.** The dorsal spine behind the canopy sat 10 to 18 cm low. The leading-edge
  extension flared 0.3 m past the body edge. The stabilators spanned 3.43 m instead of 3.6 m.
  The wing-root leading edge sat 0.15 m aft. The belly was a wide flat about 0.1 m too low under
  the intakes.

What changed (`packages/entities/scripts/aircraft/f-35a.mjs`):
- **Forebody.** It keeps a broad crown over a crisp chine; the two halves are shaded apart. Below
  the chine the nose is a rounded V, squaring out under the bumps. The tip is a point and the
  EOTS fairing hangs 8 to 14 cm.
- **Bumps, cowls and duct.** These are new skins:
  - The bump grows out of the forebody from z 6.3 to the crest at the top lip.
  - The cowl runs from the swept lip back to the body. Its chine flares to the body's parallel
    edge by z 4.4.
  - A dark duct and end wall sit inside, and the lip has the edge treatment.
- **Body.** It is now one set of skins from the lip to the nozzle collar: crown, shoulder deck,
  flank and belly. They meet on shared crease lines and are shaded together with 40° creases, so
  the chine and the bump crest stay sharp.
  - Stations at z 2.9 to −4.15 follow the three-view.
  - The collar closes radially onto the nozzle and is shaded on its own.
  - `topPoint` and `bottomPoint` now read this skin, so the bay outlines, gun fairing, grilles
    and EO-DAS windows sit on it.
- **Canopy.** It runs back level to a point at z 4.45 on the spine. The windscreen stays 6 cm
  over the design eye; the three-view has it 5 cm lower, which would put the bow across the
  pilot's view. The sill rails now follow the canopy at every station, and the sill liner uses
  finer rows. Together these closed a cockpit-panel slit that the poke scan found under the
  canopy edge.
- **Wing and tail.** The inner wing panel starts at the body chine (1.8 m out at z 1.48), and
  the wing-root leading edge moved 0.15 m forward. The stabilators span 3.6 m, with their leading
  edge 0.15 to 0.25 m further forward.

Checks:
- **Three-view.** The side and plan profiles agree within about 6 cm at every station, apart
  from the windscreen (kept 6 cm high) and the nozzle bottom. The front silhouette matches.
- **Scans.** Contact and daylight lists are unchanged: the seat lamp, and the two
  nozzle-to-boom slits. The exterior poke scan is clean except a one-pixel line seen head-on,
  which was there before.
- **Livery.** The anchors are unchanged in model coordinates.

### F-14D intake mouth, glove underside and spoilers (2026-11-26)

The owner reported two things on the F-14.

**"Transparency" where the glove meets the wing.** Nothing was open. The raked, tilted intake
mouth had an all-black duct behind it. Seen from low ahead, the lit outboard intake wall crossed a
black parallelogram, which read as a hole through the airframe. The fix:
- The front 40% of the duct and the variable ramp take a light interior paint, as on the real
  Tomcat, whose intakes are white inside near the mouth.
- The deep duct stays dark.
- The ramp no longer uses F14-upper, so the livery module drops the nacelles' F14-upper slots.

The glove also gained its lower skin, from the swept leading edge down into the nacelle side and
the lower lip. Until then the upper glove overhung an open pocket.

**Slats that looked "all up".** These were the spoilers, not slats. The F-14 model has no slats.
The spoilers were level slabs floating 4–7 cm above the drooping wing, stepped from panel to
panel, so they read as deployed at rest. Each is now a flush panel 4 mm above the skin, following
the wing's surface and its swept hinge line. They still rise with roll input.

The seat and exterior leak scans are unchanged under the baseline's conditions.

### F-14D glove, overwing fairings and second gray (2026-12-22)

The owner said the swing-wing gloves beside the intakes looked detached and off color.

**Detached.** The upper glove was a closed airfoil slab lying on the deck. It stood 2 to 11 cm proud,
with a step along the fuselage and across its trailing edge at z 0.82, and it overhung the intake lip.
- One skin now runs from the intake's upper lip, over the nacelle and deck, to the leading edge.
- Aft of the seam at z 0.82 the same skin goes on as the overwing fairings of the SAC plan view, down
  onto the nacelles at z -1.86. The model had none, so the wing root was open from above.
- The wing's trailing edge now runs inboard of the flaps to the fairing. This closed the two
  wing-root slits on the daylight list.
- The notch between the intake lip and the fuselage is real (SAC plan view) and is listed as intended.

The wing stays under the skin at every sweep, except the fairing's last 0.5 m: at 68 degrees the flap
rides up to 7 cm through its outer corner, where the real fairing rests on the wing.

**Off color.** The gloves, spoilers, chin pods and ventral fins use the F14-upper material, and no
livery painted those slots, so they kept the base gray under every scheme. The gloves are now body
paint and the livery module paints the rest. The spoilers show by the gap lines around them. The
ventral fins are black for VF-103 and orange for VF-2, as in the referenced photographs.

### UH-1H shading and nose (2026-11-26)

The owner said the UH-1H looked a little boxy and its nose was not quite right. Against the TM
fig 2-2 overlay, the outline already matched. The causes were shading and the lower nose.

**Boxy:**
- The cowling's section had 11 points. The loft smooths normals only from 12, so it rendered as
  flat chamfers.
- The cabin's rounded corners had four points each, so the roof and belly corners showed as
  bands.

The crown now has nine points and each corner seven. A closing sheet beside the corner pane had
hard-coded the old corner's indices; with the new count it left a gap that showed sky and the
rotor from the seat. It now derives them from the corner count.

**Nose:** below the tip, the rows fell steadily back, leaving a long sloping chin under the upper
nose, a duck bill. In the JGSDF 41659 side photograph and the TM side view, the chin face stays
within about 6 cm of the tip 0.4 m lower, then rounds into a broad underside. The lower rows are
now fuller and slightly wider.

The chin windows also changed. Their glass is now tinted (70% opacity), because clear glass over
the dark footwell read as an open mouth. Their frame is slimmer: a 9 mm tube in place of 16 mm.

**Scans:** the seat scans match the baseline, except the chin-window view. It shows more of the
dark footwell lining through the fuller nose, plus a 2-pixel seam.

### DA42 cockpit fit (2026-11-28)

The owner said the DA42 cockpit did not look right and did not fit the plane. Seen from outside,
the instrument panel was a thin slab, the photo's 0.98 m outline, standing free about 6 cm short
of each wall. Nothing lay between it and the windshield, so the canopy showed the empty bay in
front of the panel. Rails also ran through the canopy glass along the seam between its top and
side panes. The OY-LHK photograph (Commons, CC BY-SA 2.0) shows the canopy raised: one frameless
molding with no frame members under it.

The fix, all in `diamond-da42.mjs`:
- The rails through the glass are gone. The sill, the front frame and the roll bar stay.
- The panel runs wall to wall. Its ends follow the cabin side from the sill to the shoulders,
  under the photographed arch, and the padded brow runs down both ends to the sill rails.
- A black glareshield deck (`glareshield()`) runs from the brow forward to the windshield's base
  at the canopy's front frame. It is clamped inside the skin and under the glass. From outside it
  now reads as the black mass under the windshield in the D-GOMH photo. From the seat, the brow
  hides it.
- The firewall and molded side panels are trimmed to the belly's curve; the square firewall's
  lower corners came through the nose skin.
- The floor runs under the firewall, and the sidewall liner starts below the floor. Each closed
  a bright slit of bare belly skin beside the pedals.
- A pedestal carries the parking-brake plate down to the floor. The plate hung 2 cm short of
  everything (the attachment list's only DA42 entry, now removed; ceiling 291 → 290).
- The rear seats moved 2 cm inboard; their backs grazed through the flat rear side windows.

**Scans:** outside views show no poke (the rear seats showed 6–92 px before). Bare exterior seen
from the seats fell from 13–49k px to 85–1,090 px, nearly all of it dark frame lining. The
contact and daylight checks find nothing on the DA42.

### Helicopter flight displays (2026-11-28)

The owner asked for the speed, altitude, heading and ground on the H145's flight display to work.
The display was a printed picture: sky and ground that never moved, "100" and "1200" on blank
tapes, "HDG 000", and a compass rose that never turned. Only a separate amber line turned with
roll. The same page (then `glassDisplay(…, 'attitude')` in `glass-display.mjs`; painted by the client since
2026-12-22) is on 15 screens: the
H125, H145, AW139, Bell 407, CH-47F and UH-60M flight displays and their standbys.

The page is now a live flight display. It reads the client's built-in telemetry, so it needs no
sources:
- A sky and ground card banks with roll and slides with pitch, stopping at ±15° on the main
  screens. It carries the pitch ladder and a sky pointer under a fixed bank scale, behind an amber
  aircraft symbol. The six aircraft's separate amber roll lines are gone.
- Speed (knots) and altitude (geometric feet) tapes scroll their ticks, every 10 kt and 100 ft,
  past boxed readouts. A minus shows below sea level.
- A heading readout, and a compass rose that turns with true heading.
- A radar-altitude box (RA) over the ground, shown below 2,500 ft, as radio altimeters are.

Bindings cannot clip, so the card can show only where nothing hides it. The card is a stadium
just big enough to cover the window at any bank. The bezel's face comes forward to the mask in
front of the card, and every point the card can reach stays inside the bezel. A window too large
for that shrinks; only the Bell 407's wide screen does (to 0.8). The H125's flight page shares its
unit with the map 5 mm away, so its frame stops 2 mm short on that side (the `bezel` option).

Digits are one printed glyph per value, lit by visibility keys: one draw call per lit digit.
Equal glyphs share a geometry. Costs on the H145 (three screens):
- source GLB: 189 to 726 nodes, 39,780 to 40,227 triangles;
- runtime GLB: 1,442 to 1,514 KB;
- `entity.types.json`: 29 to 684 KB, from 481 interior bindings and 79 derived signals. The glyph
  keys have the 11-entry shape of the G1000 cockpits' readouts, whose files are 550–810 KB.

`types/aircraft.types.json` grew from 14.6 to 16.1 MB. The chase-view instrument panel now finds
each helicopter's speed and altitude readouts. The Bell 407 shows its flight display there, no
longer its standby dials.

**Checks:** every screen was rendered in cruise, at 69° of bank and 26° nose down, and inverted.
No sky or ground showed past a bezel. The readouts gave 120 kt, 1,250 ft, HDG 274 and RA 499 for
those inputs. The explorer and Earth aircraft tests pass. In the entities suite, three files timed
out in a run that overlapped another session's browser captures; alone, they pass.

### Fighter HUD combiners (2026-11-28)

The owner asked for working HUDs on the fighters. They said the F-22's combiner looked too small
and the F/A-18's too tall, and later the F-16's comically narrow, and asked for every frame to be
checked. The client now draws collimated symbology through each combiner (`aircraft-hud.ts`; see
the aircraft guide), so a combiner's shape and size as seen from the pilot's eye decide what shows.

The first pass sized combiners by angle alone. That got shapes wrong, so every type was then
compared with photographs from or near the seat (kept under `.artifacts/hud-pass/refs/`, studied
only, never shipped). Measured from `pilotEye`, degrees across × high:

| Type | Was | Now | Evidence and change |
| --- | --- | --- | --- |
| F-16 | 11 × 17, top below the boresight | 19 × 15 | Marconi's in-flight photograph from the seat (Rochester Avionic Archives): wider than tall, a rounded pillow in a heavy frame on corner brackets. The A/B field is a 20° circle; the reclined seat limits the instantaneous field to 9° by 13.4° |
| F/A-18C | 12 × 21 | 21.5 × 23.5 | VFA-151 pilot's photograph on the catapult (US Navy): a dual-combiner house shape, chamfers a third of the width each, down to the coaming on heavy black posts with only the camera dome below. The old glass was too narrow rather than too tall |
| AV-8B | 19 × 27 | 22.5 × 22 | DVIDS canopy-rail video; NATOPS gives the field as +5° to −17°: a square dual combiner on black X-braced truss brackets beside the UFC |
| MiG-29A | 19 × 24 | 21.5 × 19 | Ukrainian Air Force in-flight frames (CC BY 4.0): a glass a little wider than tall under a wide drooping hood, lattice side frames, the lens below |
| Rafale C | 32 × 27 | 27 × 24 | EC 1/7 in-flight photograph, scaled by its pitch ladder: about a fifth smaller, a narrow top and heavy black brackets on the lower sides; the refuelling probe now stands outside the glass |
| Typhoon | 19 × 14 ellipse | 22 × 17 cushion | Walkaround and RAF video frames (no seat photo): a rounded cushion with a clear edge and wire struts clamping at half height, grown downward because its top is at the windscreen arch |
| F-22A | 16 × 16 trapezoid | 22.5 × 18 arched | Head-on and side photographs (no seat photo): an arched top over near-vertical sides in a heavy frame. A taller arch would show through the canopy from outside |
| F-15C | 20 × 26 | 20 × 20 | Front views and the bench unit (no seat photo): about square, two plates, bare edges, thin brackets |
| F-14D | 17.5 × 21 | unchanged | Front and above-seat views: shape right; a thin rim and brackets now, which also seat the glass on the HUD body (it had floated 9 cm in front of it) |
| Gripen C | 23 × 19 | 23 × 19, new shape | A Czech pilot's calibrated in-flight photograph: a shield with an arched top and tapered foot, gold-edged. It looks about 37° × 29° from the real eye; ours is far smaller (see below) |

**Open: eye position.** The Gripen's glass, its windscreen arch and the Typhoon's suggest our eye
sits about 0.4 m too far back (glass about 1.0 m away against roughly 0.6 m): the arch also stands
far higher in the photographs than in our seat view. The F/A-18 and F-15 photographs put the
glareshield about 6° higher than ours, suggesting a high eye. These are cockpit-layout changes
(eye, seat and figure), left for the owner.

Every type declares `visual.hud`: its combiner outline in model coordinates (`hudSpec()` in
`hud-combiner.mjs`), a profile, its total field of view and the field's center. The client places
its readouts inside what the design eye sees through each combiner. Exterior scans show no HUD
part poking out (the F-22 and Typhoon tops were trimmed for that); the remaining pixels are
existing cockpit tub and trim, below the 2026-11-25 baseline. The F-14's seating took its entry
off the attachment list (ceiling 288 → 287).

### HUD fit at the pilot eye (2026-12-12)

The F-15C seat capture showed the heading scale, both boxes and the bank scale escaping the
glass. Its builder took the outline before shifting the body 0.22 m forward. The earlier 20°
measurement described that outline. The imported glass actually spanned 14°. Resolve the
outline after the shift, bring the plates aft on a deeper housing and widen them under the bow.
The imported-aircraft test now matches every outline corner to transparent geometry within
1 mm and checks angular size from the seat.

These are fits to the existing cockpits and the reference observations above. The pilot eyes,
seats, shared materials and textures stay in place. Dimensions are estimates. The first two
numeric columns give the outer glass angles in degrees, before and after, measured horizontally
and vertically from the design eye. A round optical field or a hood can hide some of the glass.

| Aircraft | Before | After | Fit | Source / runtime SHA-256 prefixes |
| --- | --- | --- | --- | --- |
| F-15C | 14 × 14 | 23 × 19 | Lower chamfered crown clear of bow, brackets meet lens housing | 4efa58483b9d / 5dc632a92e66 |
| F-14D | 17.5 × 21.4 | 22.2 × 23.1 | Wider dual plates on splayed feet between windscreen posts | 95e2c699a7ef / 8adc574f17a3 |
| F-16B | 18.9 × 14.8 | 23.3 × 18.6 | Rounded frame closer to pilot, open above projector | 3d99d35413dd / 85383b7240c9 |
| F/A-18C | 21.5 × 23.5 | 24.8 × 26 | Broader chamfered plates, posts and camera on one base | d087573f44d7 / 8ef21498e695 |
| F-22A | 22.5 × 18.1 | 27.1 × 21.8 | Arch moved aft on the hood. The panel still hides the bottom | fcd45cb961f1 / 0c3cc6b07d6e |
| Gripen C | 22.6 × 19.3 | 28.3 × 19.1 | Raked supports bring the shield aft. The bow and keypad limit its height | e1dad9bd00b6 / cc6a9a067e4c |
| Typhoon | 21.9 × 15.8 | 28.1 × 20.4 | Projector seated above the keypad, clamps kept at mid-height | 008eeede9690 / c2f33d37e46b |
| MiG-29A | 21.5 × 18.7 | 24.9 × 21.4 | Hood, posts and switch box moved aft together | 883aa5ae41ee / f0ce05fe83d0 |
| AV-8B | 22.5 × 22 | 24.9 × 23.7 | Room around the circular field, seam between rows | 5cfeb9e3dab8 / 1408e13bcc9a |

The Rafale retained its 26.8° × 24° outline. The F-35A has no glass. Reviewed all eleven in the
Molen WebGL renderer with live flight symbols at 960 × 720, 40° vertical field, looking down
0.065 rad. Compared the F-15C at 75° straight ahead and from both sides of the seat, and the
F-35A looking 1.5 rad to the side. Checked the assemblies from ahead and to one side through
the canopy. The heading digits fit under the crowns. Moving the eye left clips the left column
as the rim moves right across the symbols. The visor keeps the
readouts in view and shows the horizon over the wing. Local evidence is in
`.artifacts/hud-fit/`. Recheck using `node packages/entities/scripts/cockpit-sweep.mjs --runtime`
and the aircraft expansion and client HUD tests. The F-22A's existing short panel distance
remains flagged.

### Dashboard covers and Citation CJ4 flight displays (2026-12-13)

The CJ4 seat view showed the inside of the nose past a 20 cm shelf. Reviewed all 54 imported
aircraft from the pilot's eye at 14° down and checked shallow forward rays for the inside of
exterior paint. The CJ4, A220, Q400 and G650 now have a padded hood shaped to the inner glazing
from the rolled lip to the centre post. The A400M, Baron, Beech 18, Twin Otter and King Air
needed a strip following both the panel arch and the bends of the lower window frame. The dark
grey and blue-black surfaces match each model's existing glare shield. The nine seat views,
repeated 6 cm higher, show continuous covers with the horizon clear. The original window
openings, pilot positions and exterior finishes are unchanged. These are fit checks against
the reported views and model geometry, without a new photographic overlay.

The four shared decks now use the live attitude page on both primary displays and the standby.
The external camera crops the primary digit frames, including their KT and FT labels and the
altitude sign. At 62.25 m/s, 661.42 m elevation and 7.62 m ground clearance the CJ4 showed
121 kt true airspeed, 2,170 ft geometric altitude and a separate 25 ft RA. The scene renderer
and aircraft renderer agree. The displays use simulation telemetry without pressure correction.

| Model | Source SHA-256 prefix | Imported SHA-256 prefix | Imported triangles |
| --- | --- | --- | ---: |
| citation-cj4 | 169976fdea89 | f7552814f1fa | 33,372 |
| a220-300 | 5babec5edc85 | ac4f899895ee | 38,622 |
| dash-8-q400 | e309805fd4fe | b0e9d120b755 | 39,399 |
| gulfstream-g650er | f5fd1902b17e | 54f5013a7d63 | 44,931 |
| a400m | 5a125440ff0c | fafd893c1856 | 61,729 |
| baron-g58 | f9cec4318827 | 7cbee1799e99 | 51,861 |
| beech-18 | 2aa927ba37da | ce291ba16bf7 | 55,269 |
| dhc-6 | 3f95c838f097 | 6e2553695e50 | 41,877 |
| king-air-350i | 5f0fb0b06730 | ac6067bf427e | 59,679 |

Rebuild with `generate-aircraft.mjs --ids=<slugs>`, import and verify each bundle, then run
`generate-models.mjs`, `capture-fleet.mjs --ids=<slugs>` and `preview-fleet.mjs --ids=<slugs>`.
The source and imported contact checks and the source daylight check passed. Imported daylight
sites matched the previous imports exactly, including the A400M wing site that differs from the
source list. The scene passed validation and a 30-tick run. See `transport-enclosure.test.mjs`
for the seat, chase and scene readings and `aircraft-joins.test.mjs` for the sill rays.

### Windscreen floor and frames (2026-12-01)

The owner flew the F/A-18 in the Earth view and asked why the cockpit came to a point ahead of
the pilot. They expected the instrument panel and glareshield to fill more of the view, with no
tubing meeting in the middle. All 54 seat views were rendered at the design eye and again with
the head 6 cm higher. Two had the fault; the photographs (kept under `.artifacts/hud-pass/refs/`,
studied only) show neither aircraft that way.

| Type | What showed | Evidence | Change |
| --- | --- | --- | --- |
| F/A-18C | The FO-5 brow stood 17° below the eye, the windscreen tip 11°. Over the brow showed the sill rails meeting at the tip, the dark nose deck between them, and a pale band where the open cockpit cut-out showed the inside of the fuselage. From the front the same band filled the windscreen floor. | The VFA-151 catapult photograph: a flat glareshield edge with the deck straight beyond it, and only the HUD camera on it. The US Navy head-on photograph: the black hood fills the windscreen to the sill. | A black hood (`windscreenHood` in `cockpit-fit.mjs`) from the brow over the whole windscreen floor to the glass. Its crest, 2.80 m at z 6.85, hides the tip from the eye with 6 cm of head room. A face joins it to the FO-5 brow. The visible glareshield edge is now about 7° higher, the "about 6° higher" noted above. |
| F-14D | The windscreen posts followed ring points into the windscreen tip, so they crossed in an X behind the HUD. Behind the HUD body the sill rails made a shallow V. | The head-on photograph: the posts stand parallel about 0.22 m either side of the centreline. The VF-33 seat view: an upright aperture, the outside visible down to the HUD unit. | The posts run on the glass at x = ±0.218 from the bow to the sill (z 8.84). A hood like the Hornet's sits on the pilot's panel. |

The AV-8B's sill rails meet in a V behind its HUD body, but only with the head well above the
design eye; no photograph shows that area, so it is unchanged. The F-15C, F-16B, MiG-29A, Gripen,
Rafale, Typhoon, F-22A and F-35A seat views show no windscreen floor. The pale shapes ahead of
some of them are real: the Typhoon's PIRATE IRST, the Rafale's OSF heads, the MiG-29's IRST ball
and the AV-8B's FLIR hump.

The F/A-18 combiner is unchanged, so its lower 8° now stands in front of the hood. That follows
from the open eye question above: with this eye and windscreen, no hood that hides the tip can
also sit at the combiner's base.

## The human review of 2026-11-23

Seen in the world explorer's designer, the twelve faces looked like one person, braids and locks
hung free of the hair, the beard was a dark panel on the cheek, and the legs read as too long.
Every change was judged in rendered sheets (faces from the front, three-quarters and the side;
every hair style from three sides; the nine body shapes; walk and run at 16 phases a cycle) at
all three tiers, then in the designer itself.

| Part | What was wrong | What changed |
| --- | --- | --- |
| Head | The face stood 0.43 of a head width in front of the neck's axis (a head is about 0.6), so the chin barely cleared the throat and there was no jawline. Features were Gaussian bumps on a 40 x 30 grid: a nose without a bridge or wings, flat white eyes with the iris laid on top, two thin ribbons for lips, ears as upright sausages 18 mm deep. The head shape's fourteen parameters moved those bumps by a few millimeters. | A skull as deep in front as behind, so the jaw overhangs the throat by about 3 cm. The nose is its own planes (ridge, walls, wings, underside with nostrils); the eye is an almond under a lid that stands over it, with a lash line and an iris the lids cut off; lips have a bow, a fuller lower lip and a dark parting; brows taper; ears are shallow shells angled off the head. Five more head parameters (`faceLength`, `noseLength`, `mouthWidth`, `browArch`, `eyeLid`) and stronger effects for the first fourteen. The eleven presets keep their old values and take the new five by the same Latin-hypercube rule. Age shapes any face: softer and fuller on a child, thinner on an elder. |
| Facial hair | The beard was a flat grid across the front of the face that stopped short of the ears and had no underside. | It wraps the jaw from sideburn to sideburn on the head's own angles, thins to nothing at its ends, hangs from the jaw's outline and tucks under the chin. The mustache is a shaped piece over the lip. |
| Hair | Braids started 1.2 cm outside the skull behind the ear and hung straight down some centimeters behind the back; locks were ten sticks starting below a helmet; the skull showed through close shells in diamonds; the balding fringe ended on a square edge. | Braids start inside the shell low behind the ear, drop past the nape and lie on the back surface the body hands over, with crossed facets and a tie. Locks rise out of the shell at the crown, run down it as ridges and hang to the shoulders, at medium detail too. The skull above a full shell's hairline is no longer drawn (about 800 triangles near), so nothing can show through. Ears stand off the skull by the thickness of close-cut hair and hide under hair that covers them. The ponytail lies flat against the nape. |
| Body | Each trouser leg grew out of half the waistband, so the legs appeared to start at the belt, 0.6 of the height. Knee at 0.25 over an ankle at 0.02; hips 0.223 across; no seat (0.107 deep); a flat board in profile; legs as thin as leggings (0.068 through at the knee); shoes 0.154 long with the ankle a third of the way along. | One hip block from the waistband (0.578) to the crotch (0.475), splitting into two legs. Hip joint 0.52, knee 0.275, ankle 0.04; hips 0.199 across and 0.132 deep; rows with their own front and back depths make the chest, shoulder blades, hollow back and seat; trousers cut as cloth (0.081 at the knee, 0.073 at the hem) with crisp hems; set-in sleeves under a deltoid cap; shoes 0.166 long with the ankle 27% from the heel. Hip to ankle stays 0.48, so riders reach what they reached. |
| Motion | The walk swung the hips as a cosine, so stance feet slid and the stride ignored speed; feet stayed level; standing figures only breathed. | Walk and run are solved from foot paths by two-bone IK with the stride `speed / strideRate`: worst stance slip 0.0002 mm over seven bodies and nine speeds. Heel strike, heel-off and toe-off; pelvis height from what the legs reach; shoulders against the pelvis; arms with a lagging elbow; a flight phase in the run. People take 2.7 leg lengths a stride at Froude 1 (`figureStrideRate`): 112 steps a minute at 1.35 m/s, where the cross-species 2.3 gave 134. Idle shifts weight between the legs with the feet planted. Arms hang clear of hips wider than the shoulders (`FigureMetrics.hipOutline`). |

Triangles fell: the default adult is 5,620 / 1,858 / 964 (was 7,500 / 2,234 / 1,088) and the
heaviest styling (locs, a beard, a coat over a skirt) 7,352 / 2,388 / 1,072 against caps of
9,000 / 2,600 / 1,200. The ears went from 576 triangles to 96 and the hidden scalp is gone.

Things that looked right by the numbers and wrong on screen:

- **The legs were not long.** Hip, knee and crotch heights were at or below adult means. What
  read as length was where the legs appeared to begin. Measure a complaint, then look for what
  the eye is using as the landmark.
- **An iris laid on the face's surface sinks.** The socket is hollow, so the white stretched
  between the lid margins sits in front of an iris placed on the surface under it. The eye has
  its own surface between the lids, and a ray test pins it.
- **A coarser shell needs more room.** A hair shell spanning the skull's curve in fewer rows
  cuts under it: medium and distant shells stand 1.3 and 2.5 mm further off.
- **Flat shading was tried and not adopted.** On the near tier's 40 x 30 head it reads as
  noise; the planes come from features with their own vertices (the nose, the lids, hems).

The pinned state hashes in `examples/figures-gallery` and `examples/dioramas` moved with the
rig and the stride rate. Five landmarks carve their statues from this body (Louisville Water
Tower, the New York Stock Exchange pediment, the Empress Joséphine, the Trevi Fountain and
Antigua Guatemala Cathedral), and the asset key does not cover the figures package's build
output: their GLBs stay as they are until their generators next run, and change then (they pose
with `mode: 'custom'`, so only the geometry moves).

That next run was the first source build in CI, and it failed: `louisville_water_tower:
degenerate Float32 triangle`. Lips and eyelids taper to a point at their corners, and each cell
there kept a second triangle with two corners on that point: 12, 8 and 4 triangles without area
per body at the three tiers. They draw nothing, but the landmark exporter rejects a mesh that
holds one. The face patches no longer emit them (`spansNoArea`), a test pins it for every head,
age and tier, and the five landmarks were regenerated, imported and given their levels of detail
to check the rest of the build: 97,915 triangles for Louisville (102,479 from the body before
this review), the Trevi's street level 15,560 of its 16,000. Long hair, hair under a hat and the
open fronts of coats and jackets still hold such triangles, as they did before this review; no
statue wears them. Check a figure change against the statues before calling it done:
`node packages/worldgen/scripts/generate-authored-places.mjs --ids=<the five> --check` must stop
at "Stale generated output", which is past the mesh checks.

## The figure review of 2026-11-08

Humans still read wrong in the world explorer (long neck, broad chest), and every pedestrian wore
the same short hair, shirt and trousers. The human mesh was sliced at landmark heights (exact
triangle-plane intersections of the bind pose, not vertex bands) and compared with adult
anthropometric means as fractions of stature; the animals were compared with side and front
photographs. Every change was then checked in lineups from the front, profile, rear and
three-quarters, idle and walking, with `scripts/review-humans.mjs` and the model sheets.

| Family | What was wrong | What changed |
| --- | --- | --- |
| Human proportions | Neck base at 0.80 of stature and chin at 0.856 under a head 0.144 tall: 12 cm of 0.10 m-wide neck under a large head. A 1.75 m adult measured 0.42 × 0.30 m through the chest (adults: about 0.33 × 0.24) and 0.57 m across the arms (about 0.47). The sleeve cap ran straight from neck to arm with a bulge added, which read as shoulder pads. The jaw was as wide as the cheekbones. | Neck base 0.825, chin 0.87, head 0.13 (7.5 heads); neck radius 0.036 of stature (feminine 0.9 of it); shoulder joints 0.2 apart; chest 0.19 × 0.135; upper arms 0.84 of the leg radius; the cap is a cubic that slopes off the neck, crests over the acromion and rounds the deltoid; a pectoral or bust row; jaw 0.83 of the cheekbones; deeper skull. Now 0.34 × 0.24 m chest, 0.32 × 0.21 m waist, 0.48 m across the arms, 0.126 m neck. |
| Human variety | One hair style per age; long hair was a flat panel the width of the head; no facial hair, body forms or skirts. | `form` (neutral, masculine, feminine), ten hair styles (shells lift at the crown instead of only widening), stubble, mustache and beard, a skirt. Long hair drapes down the back about 1 cm off the torso; it and the ponytail blend from head to chest. The ambient wardrobe has 31 outfits across skin tones. |
| Quadrupeds | Dog, cat and sheep heads at or below the back line; one head-droop formula for every species; horse and cow heads about twice real width and depth (the horse 0.51 m across); the top neck section stood behind the skull as a ridge; a dachshund-length dog; thick horse cannons; a high, leggy cat. | Steeper necks (dog 45°, cat 60°, sheep 42°) that stay full through the middle; per-species head width, depth, droop and limb radius; neck sections turn into the head's axis; dog body 1.2 withers heights; slim cannons on horses and deer; a lower, deeper cat with a thicker tail that lifts at the tip; a 0.6 m horse head. |

Triangle budgets are unchanged: the default human is 7,500 / 2,234 / 1,088 and the most detailed
combination (long hair, beard, skirt) 8,460 / 2,570 / 1,188 against 8,500 / 2,600 / 1,200. The
medium tier keeps the chest row only for a bust; the distant tier also drops the hairline lip and
the eyelid rims.

Four landmarks carve statues from the shared human and horse bodies (Trevi Fountain, the New
York Stock Exchange pediment, the Louisville water statuary and the Joséphine monument), so they
follow the new anatomy. Their `headScale` values were divided by the head change (0.145 / 0.16)
to keep the carved head sizes. Trevi's street level now reduces each figure to its error floor
(`simplifyStaticSculpture` takes an optional cap): people at 8.5 cm (was 380 triangles at 8 cm),
horses at 4 cm, 15,911 triangles against the 16,000 cap (15,980 before). The four models'
GLBs change and need the next asset batch rebuild and review.

A second look the same day found the necks still long and unnatural. The proportions were close
to anatomy (about 6 cm of throat between collar and chin), but the shape was not:

- **A level neck base.** The shirt's top ring was flat, so behind the head a 9 cm column, about
  45% of head height, stood between the collar and the skull. On a person the trapezius rises
  to the seventh vertebra, about level with the chin, and 3 to 5 cm show. The neck line now
  slants: 0.83 of stature at the notch, 0.85 at the sides and 0.865 behind. The collar, the
  sleeve-cap seam and the long-hair drape follow it.
- **A vertical stalk under the middle of the head.** The neck is now 0.072 of stature across
  (0.065 feminine). It is set back on the shoulders by 0.011 of stature and leans forward to the
  skull, and it tapers to 0.88 under the jaw. The trapezius curve is concave, falling steeply off
  the neck and then flattening toward the shoulder.
- **Knock-on effects on hair.** The set-back collar pushed the long-hair drape out past the head's
  shell as a visible ledge. The drape now starts inside the shell. It is thin and close over the
  collar and clears the body below it within a cone (slope 0.75), so it fans out gradually. The
  shell flares a little below the skull. Buzz and balding shells moved to about 3 mm off the
  scalp: at 1.4 mm the skull, which bulges about 2 mm between the shell's coarser rows, showed
  through in blotches.
- **Quadrupeds.** The dog's raised head sat on a long, thin neck, and the horse's crest ran about
  1.6 head lengths. The dog neck is now 0.34 of withers height at 45° (was 0.42 at 50°) and the
  horse's 0.44 (was 0.5). Every species tapers its neck as t^1.3, so it stays full through the
  middle.

The triangle counts did not change.

## The look review of 2026-10-29

Proportions passed, but side-profile landmarks miss what people see from the three-quarter
views, so every model was then graded on overall "look" by reviewers who had not built it. Each
grader compares the model with photographs of the right generation at matched cameras (front
3/4, rear 3/4, side, front, rear; aircraft also from below) and scores five criteria
(silhouette, glass, front, rear, details), each 100 minus listed deductions: trivial −1,
minor −2 to −3, noticeable −4 to −6, major −8 to −15. Flat colours, absent small details and
faceting within the polygon budget are not deducted. A model passes at a mean of 96 or more
with every criterion at 92 or more and no major deduction. First-pass grades: cars 74–89 (mean
83), aircraft 86–92, boats 86–91, cycles 91–94, transit 89–90; no model passed.

| Family | What was wrong | What changed |
| --- | --- | --- |
| F-14 and other fighters | The F-14's "flattened" nozzles were open single-sided shells (`caps: false`, front faces only) seen from inside and culled from behind; the F-16 intake duct had the same defect. Thin same-grey canards, plain box intakes, low canopies, a flat AV-8B spine. | Double-sided nozzles with a closed lip; thin F-14 beaver tail; raked F-15 ramps; dark F-16 smile; thicker canards; split Typhoon intake; rounded F-35 forebody; F-22 wedge nozzle flaps; AV-8B humpback and drooped nose. |
| Road-vehicle builder | The side fit had no landmark for the rear-header height or where the side glass ends, so a fastback K5 scored 98 while reading as a shooting brake. In 3/4 views bodies read as a soap bar: section widest at mid-door, glass on the body edge, pillow hood, rounded slab tails. Fixed-size tail lamps that vanished on red paint, one headlamp vocabulary, stud-mesh grilles, chrome-disc wheels, a see-through slot on raised-roof vans. | Five builder rounds (see the keys below): flat doors to a crisp crease and shoulder, glass inset to 0.43 W, a crowned hood with a crisp edge and fender peaks, 0.18–0.24 m tail corners and narrowing tailgates; independent rear roof fall and blind quarters; tail and head lamps with size, wrap, shape and graphics; intakes, grille bars and frames, fog lamps, skids, diffusers; alloy, steel, mesh and aero wheels; flares, cladding and trim finishes; commercial bumpers and dual wheels. Every recipe refitted at matched cameras with the two new landmarks. |
| Airliners and bizjets | Every type shared one nose, windscreen and small round window. | Per-type radomes, pane layouts, windows (G650 ovals), nacelle sections (737 flat lip), winglets (sharklets, canted E1), flap-track fairings, measured turboprop blades. |
| Helicopters and GA | Cabins built from vertical flat sides with small roof chamfers: boxes head-on. | A curved cabin shell (`cabinShell` in `robinson-r44.mjs`, used by six helicopters) with glazing cut into the curved skin; GA cabins with tumblehome; fins and rudders as tapered airfoils; bulky DA42 diesels, 208B cargo pod. |
| Boats, cycles, transit | Merchant houses read as office blocks; glass-box wheelhouses; a tender-like speedboat; boxy cruiser and scooter; an upright tram cab. | Stepped houses with bridge wings and funnels; raked flared wheelhouses; higher tug and ferry bridges (helm eyes raised); a bowrider hull; V-twin, Vespa-style scooter, current road frame; S70-style LRV cab with skirts; a modern bus front. |

Status at the end of the day (independent graders, latest grade per model; the record is in
[proportion-review-2026-10-29.json](source/proportion-review-2026-10-29.json) under
`finalGrade`):

| Group | Graded | Pass | Notes |
| --- | ---: | ---: | --- |
| Aircraft (53) | 46 | 38 | A400M and H145 noses fail a criterion; R44, C-17A, CH-47F, MV-22B miss by under 1 point. AV-8B and Bell 412EP were fixed after their failing grade. Not yet graded at their final builds: H125, Bell 206B/407, King Air, Beech 18, DC-3, P-51. |
| Watercraft (8) | 8 | 5 | Bulk carrier, container ship and speedboat at 95.4–95.8 (square sterns, short bridge wings, speedboat sheer). |
| Cycles (6) | 6 | 3 | Cruiser, scooter and standard motorcycle were reworked after their failing grade. |
| Transit (2) | 2 | 0 | Both reworked after their failing grade (bus front, LRV cab). |
| Road vehicles (116) and motorhomes (7) | 0 | – | Refit self-grades 82–94 (mean 89.5, from an independent 83); motorhomes 95.4–96.2. None is at 96 yet; the remaining gap is listed in the backlog. |

Graders disagree by 1–2 points, so a model fixed to exactly 96 often fails the next grader: aim
for 97 or more.

## The proportion review of 2026-10-29

The 2026-10-26 pass fixed construction; this one fixed proportion. Every vehicle model (111
recipe road vehicles, the five Bendy generics, six motorhomes, the box truck, bus, light rail,
six cycles, eight boats and 53 aircraft) was compared with public-domain or Creative Commons
photographs and, for aircraft, three-view drawings, using calibrated overlays: the model is
rendered with a camera matched to the photograph (perspective) or drawing (orthographic),
aligned by two known points (the near-side wheel hubs, or nose and tail), and landmarks are read
in metres. The proportion score is 100 × (1 − mean relative landmark error), with heights
relative to overall height and lengthwise positions relative to length; the bar is 96 with no
single landmark above 6 %. After a final verification pass on the finished builder, all 192
models meet it: scores 97.4–100 (mean 99.1, from 95.1) and no landmark worse than 5.9 %.
Per-model references, scores, changes and remaining gaps are in
[proportion-review-2026-10-29.json](source/proportion-review-2026-10-29.json).

| Family | What was wrong | What changed |
| --- | --- | --- |
| Road vehicles (shared builder) | Every body was a vertical slab: flat vertical fascias, a straight hood falling to a high blunt nose, a flat roof and a trapezoid greenhouse. | Rounded body section (rocker tuck, fullest at mid-door, shoulder roll-in); fascias lean back above the bumper line and tuck under below it, with lamps, grilles and plates following; the hood rolls over at the front; the belt rises toward the C pillar; windshield and backlight bow and wrap, with pillars and side glass sharing their edge; the greenhouse narrows toward the rear header. |
| Road vehicles (recipes) | Templated forms (belt about 0.61 of height): belts 5–25 cm too low, which is what made every cabin look tall; windshield bases 0.2–0.5 m too far forward; hoods, trunk decks and SUV sills too low; several cabs (Hilux, D-Max) too far forward. | Each recipe refitted to a side profile of its generation. Typical modern belts are now 0.66–0.72 of height. |
| Bendy generics | The five original masters were boxy hand-built GLBs; the SUV read as a sedan and the pickup as a sedan with a tub. | Rebuilt on the road-vehicle builder (`"output": "detailed.glb"`; the tracked `source.glb` masters are now unused legacy files) and fitted to class exemplars. |
| Fighters | Boxy aft nacelles ending in small rings (F-14, F-15), squashed oval nozzles (MiG-29), needle radomes (F-14, F-16, AV-8B), zero-thickness fins (F-22, F-35). | Round engine bays and nozzles, ogive radomes, fins with thickness, nozzle spacing from rear photographs. |
| Transports and airliners | Gear at fixed fractions of fuselage length; wings, nacelles and tails 2–4 m out of place; untapered tail cones; tailplanes without dihedral. | Per-type gear, wing, nacelle and tail stations from three-views; upswept tail cones, kinked trailing edges, tailplane dihedral; the C-130J ramp upsweep and beaver tail; the An-124 anhedral. |
| General aviation | Greenhouses and wings a hand-width too tall (Cessnas); faceted wedge or pyramid noses (Baron, DA42, King Air, Twin Otter, SR22T). | Lowered roofs and wings; rounded noses joined to the windshield section; tail cones ending under the rudder. |
| Helicopters | Wedge tail cone (UH-60), V-wedge cabin (R44), oversized egg (OH-6), pointed noses. | Rebuilt noses, booms and cabins against three-views. (This review also moved the AW139's tail rotor to the port side of the fin, which was wrong: photos from both sides show it to starboard, where it now is, as on the Bell 412.) |
| Cycles and boats | Road bike bars above the saddle, cruiser footpegs behind the seat, cargo bike on a city-bike layout; slab hulls with generic superstructures. | Cycle builder rewritten around measured frame geometry with real steering axes; hulls and superstructures per vessel type. |

New road-vehicle form keys (defaults keep older recipes valid): `beltRise`, `deck` (tail or bed
rail height), `hoodCurve`, `tuck`, `shoulder`, `noseSlope`, `chin`, `bumperLine`, `tailSlope`,
`tailTuck`, `rearBumperLine`, `windshieldBow`, `rearBow`, `windshieldWrap`, `rearWrap`,
`roofPeak`, `roofTaper`, `cowlRise` (raises the hood's rear centre and windshield base above
the belt, a truck power dome), `dloDrop` (paints a band between the side glass and the roof
edge on vans and off-roaders) and `railsInHeight` (the quoted height includes the roof rails).

Keys added in the look review (all default to the previous output unless noted; ranges and
meanings are in the comments beside each key in `road-vehicle-geometry.mjs`):

- Roof and glass: `roofDropRear`, `dloEnd`, `dloEndTop`, `dloEndBulge`, `dloFall`, `dloSplit`,
  `beltKink`, `beltDip`, `glassBase`, `rearGlassBase`, `rearGlassWidth`, `rearPanel`, `capRun`
  (default on cargo vans), `aPillar`, `frameRadius`, `frameFinish`, `tridion`, `alpine`.
- Body: `crease` (now a default flat door to a crisp crease), `noseCorner`, `tailCorner`
  (default 0.18–0.24 m), `tailLip`, `rearShoulder`, `noseShape`, `tailShape`, `fenderPeak`,
  `deckPeak`, `hoodEdge`, `hoodDome`, `hoodDrop`, `ducktail`, `doorCrease`, `engineLid`,
  `cabRake`, `bedRail`, `tonneau`.
- Cladding and trim: `flare`, `flareTop`, `flareShape`, `flareDepth`, `flareFinish`, `rocker`,
  `rockerFinish`, `rockerStrip`, `bumperTrim`, `bumperFinish`, `bumperIntake`, `bumperWrap`,
  `railStyle` (flush by default), `blackRails`, `sideSteps`, `rollBar`, `spareCover`,
  `mirrorScale`.
- Fascia: `intake` styles with `intakeWidth/Height/Y`; grille `band`, `twin`, `tall`,
  `three-port`, `grilleTrim`, `grilleFill`, `grilleMesh`, `grilleBars`, `grilleBar`,
  `grilleFrame`; `lampShape`, `lampDrl`, `lampX/Y/Width/Height/Sweep/Drop`, `lampLens`; tail
  styles `boomerang`, `racetrack`, `twin-line`, `pixel-band`, `black-panel`, `band-l`,
  `round-wrap`, `slashes`, a real `c`, with `tailX/Y/Width/Height/Wrap/Bezel/Count/Band`,
  `tailHousing`, `tailStack`, `tailNotch`; `fogLamps`, `skid`, `garnish`, `diffuser`,
  `tailgateCap`, `deckGrille`, `hoodVents`, `sideIntakeZ`, `exhaust`; `spoiler` is a lip
  (`'wing'` for a raised wing). `road-fascia.test.mjs` rejects unknown style values.
- Wheels: `wheelStyle` (`alloy`, `split`, `multi`, `mesh`, `dial`, `aero`, `steel`, `hubcap`),
  `wheelFinish`, `dually`, `tread` (`road` by default, `at` on off-roaders, `mt`), `ventWindow`.

Keys added in the likeness pass of 2026-12-07. They are all opt-in, and a recipe without them
builds as before. Each is described beside its code in `road-vehicle-geometry.mjs`, and every
enumerated value is in `ROAD_FASCIA_STYLES`.
- Paint: `paint` (`metallic`, `pearl`, `solid`, `matte`).
- Grille and intake fill:
  - `grilleFill` gains `hex`, `studs`, `blocks` and `grid`, tuned by `grilleCell`,
    `grilleStagger` and `grilleSlats`.
  - `grilleMesh` gains `body`.
  - Intakes take `intakeFill`, `intakeBars`, `intakeCell` and `intakeMesh`.
  - Slot grilles take `grillePanel` and `grilleSlotTrim`.
  - Light bars take `grilleBarSegments` and `lightBarWidth`.
- Grille outline and bars: `grilleTaper`, `grilleChamfer`, `grilleRadius`, `grilleLowerWidth`
  with `grilleStepY`, `grilleSplit`, `grilleFlare`, `badgeY`. `grilleBarShape` gains `frame`,
  `bracket` and `dip`; with them come `grilleBarReturn`, `grilleBarDip`, `grilleBarReach`,
  `grilleBarRise` and `grilleBar` `red`.
- Front corners and intakes: `cornerVent` (`slot`, `pocket`, `notch`) with its size, position,
  slant, taper, fill, trim, fog and DRL keys, plus `intakeTrim` and `intakeTaper`.
- Rear: `rearPlateY`, `frontPlateY`, `plateSize` (`us`, `eu`), `plateRecess`, `lidShut`,
  `rearReflectors`, `exhaustShape` (`pipe`, `rect`, `trapezoid`) and `highStop`.
- Tail lamps:
  - `tailClear` and `tailClearFinish`;
  - `tailGraphic` (`c`, `l`, `line`, `chevron`, `ring`);
  - `tailPillar`, `tailLeg`, `tailHook`, `tailTaper`, `tailFang` and `tailBarLean`;
  - `tailInner` and `tailRim`;
  - `tailBezelFinish`, `tailTrim` and `tailCentre`.
- Side trim:
  - `mirrorFinish`, `mirrorShape` and `handleFinish`;
  - `cPillar`, `dPillar`, `quarterApplique` and `dPillarFin`;
  - `spoilerFinish`;
  - `beltTrim`, `beltStep`, `beltDart` and `dloSabre`;
  - `fuelDoor`;
  - `stripes` `full`, `sideStripe` and `garnish` `accent`;
  - `roofFrame`.
- Lower body:
  - `rockerRise`, `bumperRise` and `rubStrip`;
  - `flareProfile` `trapezoid`;
  - `fenderVent`, with shapes for `sideIntakes`;
  - `hoodShut`;
  - `doorHinges`, `hoodLatches`, `fenderTabs`, `towHooks` and `gearTunnel`.
- Hood and lamps:
  - `hoodVents` `cowl`, with `hoodVentZ`, `hoodVentX`, `hoodVentSize` and `hoodVentStyle`;
  - `hoodFinish`;
  - `lampLowSize`, `lampLowX`, `lampLowTrim` and `lampLowDrl` for GM split lamps;
  - `cornerLamp`;
  - `lampDrl` `bracket`, `slashes` and `zigzag`, plus `lampDropSide`;
  - `lampMount` `fender` with `lampRake`, and `lampShape` `teardrop`;
  - `fogLamps` `stack`;
  - `noseLid`, `bandPixels` and `lampPixels`.
- Body and wheels:
  - `pontoon`, `pontoonSweep`, `runningBoard` and `pontoonTop`;
  - `cowlHeight` and `roofBubble`;
  - `deckFairings`;
  - `wingHeight`, `wingWidth` and `wingZ`;
  - `tridionShape` `sweep` and `coachDoors`;
  - `spokeTwist`;
  - `wheelStyle` `propeller` and `cover`, and `wheelFinish` `chrome`;
  - `caliper`.
- Cabin profiles (`interiors.json`):
  - `seatInsert`, `seatAccent` and `seatStitch`;
  - `console` and `consoleTop`;
  - `ventTrim` and `wheelColor`;
  - `panel` `curved`;
  - the `bendy-family` layout;
  - `centerVents` `pod` and `dashClock`.

## The review of 2026-10-26

Every model was rendered from the same calibrated views (below), first family by family, then
one by one where a family sheet showed a problem. The defects were rarely in one model: most
came from a shared builder or a shared recipe habit, so one fix improved dozens of models.

| Family | Models | What was wrong | What changed |
| --- | ---: | --- | --- |
| Road vehicles (`road-vehicle-geometry.mjs`) | 106 + 6 motorhomes on its cab | SUVs, hatchbacks, wagons, vans and off-roaders had a sedan's raked rear glass and trunk deck. Every body sat at a car's sill height; pickups had no frame, a raked cab back, round car arches and a bed as deep as the sills. Rear doors and C pillars were placed from the rear glass, not the rear axle. Wheels detailed both faces and carried a 4 mm sidewall ring. | Rear glass base and run corrected per model (the [proportions test](../../packages/entities/test/vehicle-proportions.test.mjs) now guards it). Ride height and arch gap by body style; squared truck arches; frame rails, crossmembers, live rear axle and undertray; realistic bed floor; cab/bed shut line; rear doors and C pillars follow the axle; two-door cars get one long door; spare tires mounted on the tailgate. Inboard wheel faces are a dark disc (about 4,000 fewer drawn triangles per car). |
| Bendy generics (`fleet-geometry.mjs`) | 6 | Glass boxes on slabs: 24%-opacity greenhouses, a roof slab covering half the cabin, wheels outside the body. | Station wagon, taxi (with roof sign), electric hatchback, off-roader and sports coupe rebuilt on the road-vehicle builder; the box truck has its own builder (`box-truck-geometry.mjs`): shared cab, chassis, dual rear wheels, framed dry-freight box. |
| Watercraft | 8 | One slab-sided wedge hull for every boat; flat sheer, vertical stem; ships without funnels; hull lettering standing off the flared topsides (its shadow read as doubled text). | Lofted hulls per type: plan-view bow fullness, transom, raked stem, flare, deadrise, bilge, sheer rising to the bow, bulwarks with a cap rail, boot-top, antifouling, a sailboat fin keel and bulb. Ships gain funnels, accommodation windows and bridge wings; tugs a fender belt and hull-mounted tires. Fittings and lettering query the hull. |
| Cycles | 6 | The scooter was a motorcycle with a panel; brick saddles; motorcycles drawn on a scaled-up bicycle frame; box headlamps. | Step-through scooter (floorboard, leg shield, engine cowl, bar-mounted lamp); tapered saddles and seat posts; drop bars; a motorcycle chassis (backbone, down tube, swingarm, twin shocks); round headlamps. Rider contacts are unchanged except the scooter's floorboard stance. |
| Transit | 2 | Pure-white bodies; the bus hid its wheels behind flat panels. | Off-white paint (liveries still recolor it); bus wheel openings with arch lips and wells; tinted side glass. |
| Aircraft | 53 | Silhouettes and planforms were sound; the PA-28's wing used the stripe color while its flaps and ailerons were white. | PA-28 wing painted to match. Other aircraft unchanged (see backlog). |
| Wildlife (`wildlife-geometry.ts`) | 90 | Inflated ovoid bodies on straight stick legs; one template for every ungulate; flat-sheet bird wings; zebra stripes as floating rods; squirrel tails as upright eggs. | Jointed legs (stifle, hock, knee, fetlock); chest and rump masses; dark hooves; moose hump, bell and palmate antlers, oryx spear horns, lyre horns, zebra mane (new detail tags `palmate`, `straight-horns`, `mane`); stripes built into the body surface; bent bird wings; a squirrel plume. |
| Figures | 9 | The cat read as a small dog. | Cat preset: shorter legs, larger head. |
| Dioramas | 6 | The carousel was a disc over a platform. | Peaked canopy, valance, rounding board and twelve horses (six ridden). |

## Guidelines

These follow from the defects above. The [medium-fi style guide](../../docs-src/guide/medium-fi.md)
remains the standard; these are the checks that most often fail in practice.

### Review families side by side, not models one at a time

A shared builder fails the same way in every model it builds, and a single preview hides it.
Render a family as a grid of orthographic side views at one scale: identical silhouettes,
identical stances or a whole class with the wrong rear are obvious there and invisible in a
three-quarter preview. Name the object from the clay silhouette alone before judging detail.

### Proportion archetypes for road vehicles

| Body | Rear glass base from the rear end | Rear glass horizontal run | Sill height | Arch gap |
| --- | --- | --- | --- | --- |
| Sedan, coupe | trunk deck behind (about 0.35 L) | 0.5–0.9 m | about 0.48 × wheel radius | 4–5 cm, round |
| Hatchback, wagon, SUV, van | 0.10–0.25 m | 0.1–0.5 m (coupe-SUVs up to 1 m) | 0.6 × radius for SUVs | 6 cm |
| Off-roader | 0.08–0.12 m, spare on the tailgate | 0.1–0.2 m | 0.68 × radius, frame visible | 8 cm, squared |
| Pickup | cab back nearly vertical (under 0.15 m of rake) | — | about the wheel radius, frame visible; bed floor 0.55 m below the rail | 8 cm, squared |

Rear doors end over the rear wheel whatever the rear glass does; a long-roof body shows a C
pillar and a quarter window behind them. A two-door car has one door of about 1.2 m.

Heights measured on the 2026-10-29 profiles (fractions of overall height; check each vehicle):

| Body | Belt (side glass bottom) | Hood leading edge | Deck / tail top | Sill |
| --- | --- | --- | --- | --- |
| Sedan, fastback | 0.67–0.72, rising 3–8 cm to the C pillar | 0.50–0.60 | 0.65–0.76 (high, short trunk) | 0.13–0.19 m |
| Coupe, roadster | 0.68–0.72 | 0.50–0.56 | 0.67–0.76 | 0.12–0.15 m |
| Hatchback, city car | 0.64–0.70 | 0.54–0.60 | 0.68–0.80 | 0.16–0.22 m |
| SUV, crossover | 0.65–0.74 | 0.57–0.64 | 0.66–0.80 | 0.23–0.30 m |
| Minivan, van | 0.53–0.66 | 0.46–0.60 | — | 0.22–0.38 m |
| Pickup | 0.66–0.76 | 0.59–0.72 (rail about at the belt) | 0.69–0.77 | 0.38–0.47 m |

The windshield base usually sits 0.15–0.25 L ahead of the centre on cars and well behind the
front axle; a long-hooded profile with the base at 0.25 L or more reads as a 1980s car.

### Construction

- **Stance is a silhouette feature.** Sill height, arch gap and arch shape say "truck" or "car"
  before any detail does. Show what a raised body stands on: frame, axle, undertray, not sky.
- **Markings conform to the surface.** Lettering and decals lie on the skin and follow its
  slope; a floating letter casts a copy of itself as a shadow. Fittings query the surface they
  sit on (the boat hull's `deckAt` and `sideAt`) instead of assuming a box.
- **Interiors stay inside.** Put the driver's eye about 0.9 m behind an upright windshield's
  base, or the full-depth dashboard pierces the glass onto the hood.
- **Spend triangles where they are seen.** The inboard face of a wheel, the inside of a closed
  box, a 4 mm ring: none reach the screen. A body shell of 1,300 triangles beside wheels of
  8,000 is the wrong way round. Remember that import de-duplicates identical meshes, so the
  sidecar's triangle count can hide a drawn-triangle saving or cost.
- **Identity features are data.** Species and vehicle variants differ by named details
  (`palmate`, `straight-horns`, `mane`; `roofSign`, `spare`, `cargoVan`), not by a model-name
  switch inside a generator. What makes one car itself goes in its own module
  (`scripts/road/cars/<slug>.mjs`), never in the shared builder.
- **Stripes and liveries belong in the surface.** Build stripes into the mesh's own bands or
  vertex colors; never stack proud rings around a faceted body.
- **No pure white or black on a large surface.** Use off-whites and let liveries color.

### Contracts a model must keep

- Liveries bind by node name and material (`source/liveries.json`): a generator's node names
  and its paint material are part of its interface. Keep one node per livery slot when
  restructuring geometry.
- Named pivots (`wheel-*`, `-spin`, `-brakes`, `handlebar`, pedals, steering wheel, needles)
  and the spec's driver eye, grips, footrests and seats must still match the geometry.
- Number plates are blank dark holders with recorded mounts (`scripts/plate-mounts.mjs`); never
  bake a plate face or lettering. `test/plate-mounts.test.mjs` checks every vehicle's mounts.
- Generators stay byte-deterministic: `Math.pow` rather than `**`, no clocks, no randomness.

## Tools

- **Review sheets:** `node packages/entities/scripts/model-sheet.mjs` renders any source GLB,
  figure preset or wildlife recipe from calibrated views under an Earth-like rig: walk-around
  three-quarters, orthographic side, front, rear and top at one scale with the recipe's declared
  dimensions and wheel centers drawn on them, a clay silhouette and a traffic-distance view.
  `--compare=<dir>` stacks before and after; `--family=<name> --grid=N` builds a family grid;
  `--figures=all` and `--wildlife=base` bake procedural bodies first. Output goes to ignored
  `shots/model-sheets/`. Use `--gpu` on a machine with a GPU; the default is SwiftShader.
- **Proportions test:** `packages/entities/test/vehicle-proportions.test.mjs` fails a recipe
  with a sedan rear on a tailgate body, a pickup without frame-height sills, or a dashboard ahead
  of its windshield base.

Worth adding next:

- A family silhouette check: render each family's clay side views and flag pairs whose
  silhouettes overlap almost completely, so a template reused without its proportions is
  caught automatically.
- A floating-marking check: raycast each lettering and decal mesh onto its parent surface and
  fail gaps over a centimeter.
- An entity budget audit beside `check-medium-fi.mjs`: runtime draw calls (many aircraft run
  100–330 against the guide's "roughly eight batches"), drawn rather than unique triangles,
  and large near-white or near-black materials.
- An interior-clearance check that rays from the driver's eye through the glazing and fails
  cabin geometry outside the body shell.

## Backlog

- Flaps and ailerons built with `wing()` (Cessna 172S and others) close both the structure and
  the moving surface to a knife edge at the hinge, which reads as a groove along the trailing
  edge, and a flat cap ends the tip. The PA-28-180 moved to `airfoil()` and `skin()` in
  `aircraft/mesh-kit.mjs`: one section across the hinge, rounded noses in a flat rear spar, a
  closed tip, and ribs square to the dihedral so the surfaces turn about their own hinge lines.
  Port the other light aircraft the same way.
- Elephants are blocky; birds at rest could use more shape.
- Figures: a skirt shows specks of thigh at the highest knee lift of a run and slivers of seat
  from a rear three-quarter view when seated; long hair and a ponytail twist where a look-at
  turns the head past about 60 degrees; long hair over a hoodie stands off the back as a slab;
  shoes are rounded forms without a separate heel and stay rigid at toe-off; the distant tier's
  temple hairline is one diagonal between two columns and its crotch a visible notch; short
  hair styles differ little in silhouette; eyes do not blink. Walking backward steps forward
  (`state.travel` is not read), a walk above about 2.4 m/s or a run above 5.4 leg lengths a
  stride slips, elders run like young adults, and seated hands rest on the thighs rather than
  on a stick or wheel. Long hair, hair tucked under a hat and the open fronts of coats and
  jackets hold triangles without area (two corners on one point), which a statue carved from
  such a body would be rejected for. Model sheets bake the bind pose under their own lighting,
  which makes the dog's and cat's necks look flatter than they do posed in a scene; judge necks
  in a scene render.
- Cars: the per-car bodies of 2026-12-22 have not been graded by anyone independent. Have fresh
  graders grade them. The gaps known so far are listed under that review.
- Aircraft that still fail an independent grade: A400M nose (pointed drooping ogive, larger
  windscreen), H145 nose cap, C-17A windscreen, CH-47F aft pylon and nose length, MV-22B
  nacelles, R44 fin sweep; re-grade the AV-8B and Bell 412EP (fixed after grading) and grade the
  seven not yet graded at their final builds.
- Boats: round, overhanging sterns and full-beam bridge wings on the bulk carrier and container
  ship; drop the speedboat's gunwale toward the transom and open its bow. Re-grade the cruiser,
  scooter, standard motorcycle, bus and light-rail car (reworked after their failing grade).
- Weakest references: Casper Electric, Octavia Combi, Outback and the Bendy station wagon have no
  Commons side profile and were scored from camera-matched three-quarter photographs; Ioniq 5,
  Ram 1500 and the MDX rear glass also rely on angled views. Their scores are less firm.
- Taildraggers (P-51, PC-6, DC-3, Beaver, Beech 18) are built posed in their real three-point
  attitude, because the kernel holds body pitch 0 on the ground. The same pose is drawn in
  flight, so they fly visibly nose-high (P-51 13°). A kernel rest-pitch (three-point attitude on
  the ground, level datum in the air) would fix all five; until then the P-51's tail collision
  probes stay in the flight datum so takeoff rotation does not strike the tail.
- Budgets: the look work kept plain road-vehicle builds within about +1.5k triangles each
  (most 20–27k source triangles), cycles at most 14k, boats at most 14.5k, aircraft at most
  about 90k. The articulation layer (`road-articulation.mjs`, `aircraft-articulation.mjs`)
  adds 6–9k triangles to every road vehicle; a finished car may have 30,000 (45,000 for a
  motorhome). Measure look changes with `articulate: false`.
- The tracked Bendy `source.glb` masters (compact, sedan, SUV, pickup, van) are no longer read
  by any generator and can be deleted.
- The smock windmill's skyline level shows dark, inverted-looking facets from automatic reduction.
- `molen types gen` writes `airport\scene.json` with a backslash into the generated header on
  Windows, so declarations made there differ from those made on Linux.

## Reproduce

```sh
node packages/entities/scripts/generate-fleet.mjs --ids=<slug,...>   # road, cycle, boat recipes
node packages/entities/scripts/generate-rail.mjs --ids=<slug,...>    # rail rolling stock (RAIL.md)
node content/entities/source/transit/bus/models/generate.mjs
node packages/entities/scripts/generate-aircraft.mjs --ids=pa-28-180
node content/wildlife/source/build-catalog.mjs                     # wildlife detail tags
node packages/entities/scripts/model-sheet.mjs --ids=<slug,...> --compare=<before-dir> --gpu
node packages/entities/scripts/capture-fleet.mjs --ids=<slug,...>   # then preview-fleet.mjs
```

Import each changed bundle with `pnpm assets:build --no-generate`, then run
`generate-models.mjs` and `preview-liveries.mjs --capture` (see
[repository GLBs](../ASSET-PACKS.md)).
