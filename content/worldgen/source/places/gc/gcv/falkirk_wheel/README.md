# Falkirk Wheel

The rotating boat lift that joins the Forth and Clyde Canal to the Union Canal: two white steel arms shaped like double-headed Celtic axes on one thick axle, parked upright, with a water-filled gondola in the round opening at each end; the ring gears on the south arm; the north pier with its arch for the boats, round sign and bearing; the tower clad in pale panels; and the concrete aqueduct with curved railing posts that runs back into the hillside through a row of rings. The dry dock under the wheel, the trip boat and the canal basin at the top of the hill are drawn as well.

## Dimensions and sources

- Overall diameter of the arms 35 m; arms reach 15 m beyond the axle; axle 3.8 m across and 28 m long; lift 24 m; each gondola holds 250,000 litres (https://en.wikipedia.org/wiki/Falkirk_Wheel)
- Plan of the mapped OpenStreetMap piers and water: tower and north pier 24 m apart, dry dock 20.8 x 19.7 m, aqueduct 7.4 m wide and 109 m long on piers 26 m apart that are 12.1, 10.4 and 8.8 m wide at the ground, upper basin 145 m long (footprint.json)
- Outline of the arms, openings 8.4 m across, 11.5 m heads, waists 6 m: read from the front view, scaled to the 35 m diameter (https://commons.wikimedia.org/wiki/File:FalkirikWheelFront_2004_SeanMcClean.jpg)
- Ground 43-48 m above sea level at the lower basin, 57 m at the end of the aqueduct, 57-72 m along the upper basin (terrain package)

## References

- https://commons.wikimedia.org/wiki/File:FalkirikWheelFront_2004_SeanMcClean.jpg: Sean Mack, CC BY-SA 3.0, 2004. Outline of the arms, north pier, sign, bearing, boat in the lower gondola.
- https://commons.wikimedia.org/wiki/File:FalkirkWheelSide_2004_SeanMcClean.jpg: Sean Mack, CC BY 2.5, 2004. Length of the wheel, gondola sides, tower cladding, rings and piers up the hill.
- https://commons.wikimedia.org/wiki/File:Falkirk_wheel.jpg: unknown, Public domain, 2010. South side: piers, rings, railing posts, ring gears, dry dock.
- https://commons.wikimedia.org/wiki/File:Falkirk_Wheel_(17272988469).jpg: S. Alexander Gilmour, CC BY 2.0, 2015. Axle, underside of the gondola, dry dock.
- https://commons.wikimedia.org/wiki/File:Falkirk_Wheel_upper_aqueduct_door.jpg: Z22, CC BY-SA 4.0. Gate at the end of the aqueduct and its frame.
- https://commons.wikimedia.org/wiki/File:Cog_mechanism_falkirk.jpg: Lowattboy, Public domain. Ring gears and pinions.

## Limitations

- The wheel stands still, parked with its arms upright.
- Heights of the piers and shapes of the arms are read from photographs, not surveyed.
- Pipes, bolts, stairs and the machinery behind the gates are left out; lettering on the sign is three plain bars.
- The World's elevation is much smoother than the real hillside, so the ground is levelled at both basins and the upper basin is drawn by the model.

The standalone scene lowers the heightmap to 6.8 m below the water datum inside the authored dock outline to clear the turning arms. This allows 0.2 m below the model base. The placed and medium-fi views use the original terrain with the model opening applied directly.

## Review terrain

The 513 by 513 review heightmap samples [Qualla world 2026-10](https://qualla.com/_data/terrain/qualla-world/2026-10/terrain-package.g2-20261127.json) at zoom 15 with the water stage after applying Falkirk Wheel lower basin and Falkirk Wheel upper basin. The grid follows the model axes and measures metres relative to 45 m. This is a local check of the slope, without road grading. Elevations between samples are interpolated. See the tile hashes in placement-report.json and the 26 December 2026 British and Irish source record under placement-reviews/reference-rights.

The local water polygons come from the [Qualla map archive](https://qualla.com/_data/tiles/archive-set.json), © OpenStreetMap contributors, ODbL 1.0. Read 26 December 2026. Their clipped outlines and Earth water levels show the mapped water near the site.
