# Burj Al Arab exterior review

Reviewed on December 10, 2026. The earlier draft faced the sail away from the mainland approach. The retained triangular hotel plan, the independently mapped helipad and the original lighting designer’s approach-side projection position support the corrected southeast facing. The rebuilt footing is a slightly inset version of the mapped plan, and the helipad projects on the approach side, opposite the restaurant. [Hotel outline](https://www.openstreetmap.org/way/12700546) · [Helipad outline](https://www.openstreetmap.org/way/202638340) · [Project lighting design](https://www.speirsandmajor.com/projects/506/burj-al-arab)

The operator’s exterior reference and the façade contractor’s description call for a white sail and white cladding. The sail now uses a smooth near-neutral material in place of the gray, seamed roof material. Blue glazing, three white diagonal braces on each flank, a pale limestone base and the muted green helipad remain distinct in the current captures. The detail view shows the white H, attached floor bands and blue glazing around the rear restaurant. Skyline and district preserve the mast, sail, disk and major braces, with fewer facets and no fine railing detail. [Operator press kit](https://www.tourguidetraining.ae/pluginfile.php/1/block_exalib/item_file/7/Burj%20Al%20Arab%20Jumeirah%20-%20Press%20Kit.pdf#page=11) · [Façade contractor](https://www.alabbargroup.com/projects/burj-al-arab/)

Inspected all 16 portable turntable views across the four runtime levels, the neutral lit scene and seven shared-material WebGL views. These include both flanks, the approach-side sail, the rear spine and the restaurant and helipad detail. The reverse close overview crops the mast tip. The full-angle views cover it. Source rebuild, runtime hash verification, scene validation, headless simulation and shared material unload all passed.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 884 |
| District | 1,080 |
| Street | 2,164 |
| Closeup | 2,164 |

Source hash `sha256:7555832c71b16b5a7ec5edd685e98b6e1dd940f4fdee2507df25edd830bf91f9`.

Runtime master hash `sha256:f7cd00822accbcfa41292eaeb4cb70483bd3bcba72a307de066651447de2442e`.

The footing sits inside the 4,449.84 m² retained hotel outline. Its closest mapped minor-service centerline is 8.93 m away and the causeway centerline is 37.49 m away. The replacement mask covers the target outline, with no intersection with independently mapped above-grade buildings. The Mapzen DEM samples around the island are near sea level. They provide a rendering datum without a surveyed foundation or entrance height. The model covers the medium-fi exterior. The island, causeway and paths use native map features, and the detailed entrance, internal layout and exterior terrace furniture are outside the modeled scope. The arrival, seaward and north-up images confirm the fit in World Explorer. [Native placement review](native-placement-review.json).
