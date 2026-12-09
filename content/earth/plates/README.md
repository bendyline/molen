# Vehicle number plates

`catalog.json` (`molen/vehicle-plates@1`, provided as `vehicle-plates`) holds the plate designs the
Earth view draws on the cars it shows with full models, and the regions that take them. A region
id is one of the road-sign regions in `../signs/regions.atlas.json`: a lowercase ISO country code,
or `us-xx` for a U.S. state. A car takes its region's design, else its country's (`us` for a state
without one), else `generic`. Its serial is drawn from the car's seed, so a car reads the same each
time it is drawn.

Vehicle models carry blank dark holders only (`vehicle.visual.plates`); without this document, or
with `plates: 'off'`, the holders stay blank.

## How designs are made

A design is flat shapes on a field (boxes, or simple polygons in plate units, (0, 0) the lower left
and (1, 1) the upper right) and lines set from the shared glyph atlas by font role, plus the
serial's box, ink and formats. `extends` takes every field a design leaves out from another design;
`border: null` takes an inherited border away, and `rear` changes what the rear plate shows.

- Designs are drawn from written descriptions and photographs of each plate, never traced or copied
  from official artwork. Seals, registration stickers, county names, specialty-plate art and slogans
  other than a plate's own standard legend are left out.
- Serials follow each format (`A` a letter, `#` a digit, `[...]` one of the characters listed) but
  are made up. Any likeness to a real registration is chance. `banned` lists letter runs never
  drawn, after the screening issuers apply to their own sequences.
- Medium-fi: a plate is a few flat colours and letters, no texture of its own.

## Designs

| Design | Regions | Sources | Approximations |
| --- | --- | --- | --- |
| `us-wa` Washington | `us-wa` | [Wikipedia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Washington_(state)) (read 2026-12-08: formats, issue ranges, the 1998 design's legends, front and rear plates); [WA DOL](https://dol.wa.gov/vehicles-and-boats/vehicles/license-plates/personalized-plates) (standard plate has the mountain background) | Mount Rainier as a flat pale-blue silhouette with a lighter cap; WASHINGTON centred in the bold sans; serial in the condensed face; I, O and Q omitted in every letter position (Washington omits them from the third); 80% current `ABC1234` serials beginning A–C, 20% `123-ABC` from 1998–2009 |
| `us` United States, plain | `us` and states without a design | — | The generic plate with common state formats |
| `generic-na` | `ca`, `mx` | [Wikipedia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_the_United_States) | No provincial or state legend or artwork |
| `generic-eu` | European countries | [Wikipedia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Europe) | 520 × 110 mm; blue band without its stars and country code; formats typical rather than national |
| `generic-jp` | `jp` | [Wikipedia](https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Japan) | Region name, class number and kana left out |
| `generic` | everywhere else | — | A neutral plate between the common sizes |

## Adding a design

1. Read the jurisdiction's current standard plate: size, colours, legends and their positions, the
   serial format and the range issued now, and whether front plates are required (`front: false`
   leaves the front holder blank). Record the pages, the date read and the facts taken here.
2. Add the design (usually `extends` the country's or the generic design) and bind its region.
3. Check it in the World Explorer at the region (`?plates=off` shows the blank holders for
   comparison), close up in daylight and at traffic distance.
