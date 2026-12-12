# Review from the pilot and driver seats

11 December 2026 · Medium-fidelity model review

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
graphics are diagrammatic. Existing signal bindings and eye coordinates are unchanged.

## Repeat the review

Run from the repository root after the source models and imported assets are current.

```sh
node packages/entities/scripts/model-sheet.mjs --ids=cessna-172s,airbus-a320neo,uh-1h,f-16b --operator --runtime --family=flight --out=.artifacts/seat-review
node packages/entities/scripts/model-sheet.mjs --ids=tesla-model-3-2025,bus,ge-es44ac,tugboat --operator --runtime --family=ground-water --out=.artifacts/seat-review
node packages/entities/scripts/cockpit-sweep.mjs --json=.artifacts/seat-review/sweep.json
```

Omit `--runtime` for the source. The four views use the authored eye. They look
72° left, forward at the normal entry pitch, down at the controls and 72° right.
The side views pitch down 35° to show the console and the lower edge of the glazing.
Compare against the same views after import. For actual asset hashes see each
bundle's `source.json` and its linked `asset.json`. The older
[interior report](source/interior-review.json) is a historical snapshot.

## Measurements and open findings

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

The shell check samples triangles at intervals that depend on mesh size. Its
warning moved off the A320 and Chinook and onto the DC-3, King Air and MiG.
The three reported points lie away from the new fittings. Sampling the new trim
separately found a fit issue at the raised rear seat of the F-16B. Narrowing
that station eliminated it on the repeat check. The checks do not certify every
surface, seat or control at every animation pose.

The contact scan removed 13 entries, including 11 open findings, after fitting
the bins, supporting the seat pans and attaching the aft fascia. It still lists
276 open findings across the aircraft. This pass did not resolve the full airframe
backlog. Refer to [the contact list](source/aircraft-contact.json) for locations.
