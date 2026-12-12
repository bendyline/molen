# Review from the pilot and driver seats

11–12 December 2026 · Medium-fidelity model review

The [aircraft follow-up](#aircraft-follow-up) covers the 24 cockpit warnings
and the 276 open attachment findings from the first review.

The review covered the 54 aircraft, 129 vehicle bundles (including the auto-rickshaw
and snowmobile), eight watercraft, two transit vehicles, five operating rail cabs
and 13 cycle and board bundles. Passenger-only and freight cars have no driving
position. Skis, boards and other open riders were checked for what is visible from
the rider position. Where there is no cab or relevant fitting, the model was left alone.

## What the comparisons support

The [interior ledger](source/interior-references.json) records the photo authors,
URLs, licenses and variant caveats. The aircraft also have individual reference
records, including the [Baron](source/aircraft/baron-g58/reference-review.json).
I compared the model views with the available photographs for all 54 aircraft,
road interiors, boat helms and public transport cabs. Some show only the front
panel, another production year or a related model. These are visual comparisons.
There was no calibrated three-dimensional survey of the real cockpits.

| Group | What was visible in the reference material | What changed and what is approximate |
| --- | --- | --- |
| Skyhawk and Skylane | Light moulded door, window reveal, separate lever and armrest. The [172S handbook, section 7](https://topflightlessons.com/wp-content/uploads/2023/06/POH-Cessna-172S.pdf#page=179) distinguishes the armrest and pull from the door latch. | Recessed wells sit behind the existing levers. The two types have different lever locations. Widths and offsets follow each model's door skin. |
| Other light aircraft | The PA-28 and Bonanza family photos show how close the seats are to the side glazing. The PA-28-151 and A36 references differ from the model variants. | Right-side entry on the PA-28, Bonanza and Baron. The opposite side has upholstery without a second latch. The DA42 gets a narrow canopy edge. Utility types use more exposed fittings. |
| Helicopters and tiltrotor | The UH-1H photo shows deep glazing beside the pilot. Window and instrument shapes differ substantially between the Bell, Robinson and Hughes families. | Fitted the rails individually. The Huey rail is at the bottom of the door glass. Large windows retain a view below elbow level. Pull shapes and fastening patterns are estimates. The OH-6 uses a Hughes 500M comparison. |
| Single and tandem jets, OV-10 | Angled sidewalls, narrow padded edges, deep consoles and much darker fittings than the bare inner skin. The F-16 reference includes an A-model panel. The Rafale reference is a partial view. | Matched the lower lining to the modelled deck heights and kept the rear stations. Adjusted the seat base separately from the back angle in the F-16B and Rafale. The duct, web, fastener, cable and storage patterns are shared interpretations. Exact switch positions remain unverified. |
| P-51D | Painted ribbed tub, trim wheels on the left and an equipment enclosure on the right. | Kept the original asymmetric structure. Added a folded edge, cover plates and collars on the right. |
| Airliners, turboprops and cargo | A320-family photos show an outboard stick and arm support. The 737-800 has a yoke and different outboard workspace. The A320 photo is an earlier generation. The [A320neo record](source/aircraft/airbus-a320neo/reference-review.json) gives the seating datum. | Aligned the A320 support behind its stick. Returned the edges of recessed screens to the glass. Added seat bolsters, lap belts, storage, work surfaces and separate cargo-side bins. Cards and cup wells are illustrative. |
| Cars, trucks and RVs | The door finish often continues the dashboard across the A-pillar. Driver and passenger switch banks differ. The [Model 3 door guide](https://www.tesla.com/ownersmanual/model3/en_us/GUID-7A32EC01-A17E-42CC-A15B-2E0A39FD07AB.html) shows the release near the grip. | Door armrests, pulls, window switches and release type follow cabin families. Stowed webbing and buckles replace diagonal rods across empty seats. Existing steering sides are retained. Switch counts are approximations where trims or markets differ. |
| Watercraft | The bulk carrier and tug references show distinct working positions and broad forward views. Open sailing helms have a narrower pedestal with instruments on the guard. | Kept those layouts. Added hoods, lever tracks, radio hardware, connected cords, arm pads and a distinct schematic chart. The generic vessels have no single hull or equipment fit to reproduce. |
| Transit and rail | The Bonn bus and Danhai cab photographs show separate driver and auxiliary control areas. The [FRA cab study, chapter 5](https://railroads.dot.gov/sites/fra.dot.gov/files/fra_net/3291/Reports2011-2013.pdf#page=111) distinguishes a side stand from a forward desk. | Supported switch panels, handset cords, lever gates and an instrument face that slopes with its displays. Kept the stand and desktop variants distinct. The monorail grip pivots now sit 0.615 m forward of the eye instead of 0.92 m. Railroad-specific refits and the historic monorail switch arrangement remain approximate. |
| Bikes and other riders | The riding position exposes the bars and levers directly. The scooter and cruiser photos are primarily instruments. | Added control housings, rocker switches, collars and cable runs to powered bars, and more complete bicycle lever mounts. Open boards have no console. |

The Cessna, Tesla and FRA publications linked above were consulted on 11 December
2026 for layout only. Respect the publishers' copyright and any third-party rights.
No reference pixels, manual pages, branding or photographs ship with the models.
New fittings are static unless attached to an existing moving part. Screen
graphics are diagrammatic. The first pass kept the existing signal bindings and
eye coordinates. The follow-up moved the crew viewpoints on four aircraft.

## Repeat the review

Run from the repository root after the source models and imported assets are current.

```sh
node packages/entities/scripts/model-sheet.mjs --ids=cessna-172s,airbus-a320neo,uh-1h,f-16b --operator --runtime --family=flight --out=.artifacts/seat-review
node packages/entities/scripts/model-sheet.mjs --ids=tesla-model-3-2025,bus,ge-es44ac,tugboat --operator --runtime --family=ground-water --out=.artifacts/seat-review
node packages/entities/scripts/cockpit-sweep.mjs --json=.artifacts/seat-review/sweep.json
node packages/entities/scripts/cockpit-sweep.mjs --runtime --json=.artifacts/seat-review/imported.json
node packages/entities/scripts/check-aircraft-contact.mjs
node packages/entities/scripts/check-aircraft-contact.mjs --runtime
node packages/entities/scripts/check-aircraft-daylight.mjs
```

Omit `--runtime` for the source. The four views use the authored eye. They look
72° left, forward at the normal entry pitch, down at the controls and 72° right.
The side views pitch down 35° to show the console and the lower edge of the glazing.
Compare against the same views after import. For actual asset hashes see each
bundle's `source.json` and its linked `asset.json`. The older
[interior report](source/interior-review.json) is a historical snapshot.

## Aircraft follow-up

12 December 2026 · 54 aircraft checked, 44 models changed

The original sweep flagged **24 aircraft** before the changes and **18** on
the new meshes. The revised sweep flagged **10** on those same meshes. The
limits stayed fixed. Seven of the original 24 cleared under the old sweep,
which also picked up a new shell warning on the F-14D when the triangle order
changed. The full vertex check found no suspect point there.

### What cleared

| Aircraft | Finding and result |
| --- | --- |
| [H145](source/aircraft/airbus-h145/reference-review.json) | The parked wiper crossed the pilot's straight-ahead sightline. Parking the arms alongside the centre post increased downward clearance from 0° to 20°. |
| OH-6 | Moved both viewpoints 13 cm forward and 5 cm inboard. The downward ray now lands on the cushion, 0.75 m below the eye. Clearance behind the shoulder increased from 0.10 to 0.23 m. Side clearance and headroom are both 0.21 m. This cost one of 41 horizon rays. |
| Bonanza G36, Caravan 208B, PC-12 | Stowed the Bonanza visor. Moved the Caravan viewpoints 1 cm inboard and 2 cm down, the PC-12 viewpoints 2.5 cm inboard and 3.5 cm down. Headroom is now 0.18, 0.18 and 0.19 m respectively. The latter two gained horizon coverage but lost 2° of downward view over the nose. |
| MiG-29A, Typhoon | Narrowed the MiG panel at the shoulders and fitted its pedals above the floor. Lowered the upper edge of the Typhoon's interior glass to clear the arch. Neither cockpit has a suspect shell point in the repeat check. |
| Bell 206B, Robinson R44 | The forward rays passed beside the shared panel and measured 1.87 and 1.58 m. The inboard instruments are 0.83 and 0.90 m away. The 206B liner also passed the denser shell check. |
| A220-300, E175, Bell 407, Bell 412EP, UH-60M | The suspect shares at frames, panel edges and liners were 0.375%, 0.153%, 0.336%, 0.040% and 0.057% respectively. All are below the 0.4% threshold. These five cleared through measurement. Small edge discrepancies remain possible. |

The old shell test sampled triangle corners at intervals and ignored surfaces
within 30 mm. The new test checked 912,829 distinct cockpit positions across
the source models, each within 3 m of its pilot eye. It counts a position as
suspect when at least three of five axial rays miss the shell, starting just
0.01 mm from the point. The JSON includes counts by part and a location to inspect.
For helicopters with an inboard display more than 12° off axis, the report keeps
the straight-ahead median in `forwardPanel` and uses the instrument range if
the median is farther away or absent. A closer obstruction still counts.

The imported models gave the same warnings on the same aircraft across
910,640 distinct positions. Rounding can move a ray across an edge. One of
41 horizon rays on the Beech 18 cleared the window edge after import. The
PA-28 downward ray hit the cushion instead of the belt buckle, a change of
38 mm in that reading.

### Ten aircraft still flagged

The normal sweep uses the parked model. For the five tailwheel types I also
rotated the viewing rays by the pitch built into each model to check visibility
relative to its own level datum. These extra readings leave the parked warnings
in place. The angles below give the downward view before the first obstruction.

| Aircraft | What still needs judgment |
| --- | --- |
| Beech 18 | Headroom is 0.148 m and the centre view clears 0° parked, 13° level. A 35 mm lower eye lost the horizon in the parked view. Retained the eye and low roof. |
| DC-3 | Parked, 35.8% of the frame is outside, 19.5% of the horizon is clear and the centre view clears 2°. With the wipers at the foot of the glass, the level check gives 59% horizon and 13° down. |
| DHC-2 | The view over the nose clears 2° parked and 11° level. The level horizon is 98% clear. |
| PC-6 | Moved the eye 6 cm forward and 8 mm down in the cabin frame. Headroom is now 0.171 m. The view clears 1° parked and 12° level. |
| P-51D | Parked horizon coverage is 19.5%, rising to 80% level. The centreline stays obstructed immediately below level. The forward median of 0.544 m is also close to the 0.55 m lower limit. |
| 737-800, F-22A | Forward medians of 0.516 and 0.545 m include the glare shield and central controls respectively. The instrument markers are farther away at 0.89 and 0.81 m. Keep the close foreground surfaces visible in the report. |
| C-17A, King Air 350i | Outside shares of 30.4% and 37.7% fall below 38%. Horizon coverage is 73% and 83%, with 10° and 6° downward view. Kept the window outlines. Fitted the C-17 overhead support and lowered the King Air's aft vents under the curved roof. |
| [An-124](source/aircraft/an-124/reference-review.json) | Raising the visor increased headroom from 0.165 to 0.194 m. The pointer-based estimate of 141 mm exceeds the 115 mm dial limit. The photograph gives no reliable scale for the case diameter, so it remains unverified. |

### Aircraft attachments

The [contact list](source/aircraft-contact.json) went from 276 open findings
across 43 aircraft to **zero**. Nine already documented cabin or hold liners
remain intentionally inset. No open finding was relabelled. The scan still
checks clusters at least 6 cm across for a connection within 2 cm at rest.
It cannot certify every small detail or every moving pose.

The main changes were seat runners and supports, belts and headrests, pedal
mounts fitted to curved floors, brackets above the crew, and connections at
desks, stairs and consoles on the cargo decks. The first import exposed seven
borderline gaps on the DC-3, F-22A and Rafale. After adjustment both the
source and imported models passed the same regression test and contact list.

The separate [daylight list](source/aircraft-daylight.json) still has 41 open
exterior observations across 15 aircraft. I compared their recorded centres
with the nearest surfaces in the gear-up pose. The nearest declared interior
was 0.14 m away. The closest cases are around the Typhoon skin and the Rafale
foreplanes. Other clusters include tails, wing roots and nacelles. These need
an exterior review of moving clearances before changing the shapes.

## 11 December snapshot

The 64 × 36 forward ray grid at each aircraft's declared eye found the same
visible exterior fraction, horizon coverage and over-nose angle before and after
on all 54. At the F-16B pilot station the vertical ray to the seat moved from
0.62 m to 0.82 m below the eye, and the aft ray from 0.19 m to 0.32 m. In the
Rafale these measurements went from 0.62 m to 0.83 m and 0.18 m to 0.30 m.
These are measurements of the meshes.

The sweep raised at least one review flag on 24 aircraft, down from 25.
Each flag prompts visual inspection. The same reach, headroom and
visibility limits flag the same models as before. Examples include the tight
OH-6 seating envelope, the forward view of the DC-3 and Mustang in ground
attitude, and the Bell 206B ray reaching beyond the main panel.

The original shell check sampled triangles at intervals that depended on mesh size. Its
warning moved off the A320 and Chinook and onto the DC-3, King Air and MiG.
The three reported points lie away from the new fittings. Sampling the new trim
separately found a fit issue at the raised rear seat of the F-16B. Narrowing
that station eliminated it on the repeat check. The checks do not certify every
surface, seat or control at every animation pose.

The contact scan removed 13 entries, including 11 open findings, after fitting
the bins, supporting the seat pans and attaching the aft fascia. It left
276 open findings for the [follow-up](#aircraft-attachments).
