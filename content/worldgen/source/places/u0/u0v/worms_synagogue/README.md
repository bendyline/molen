# Worms Synagogue

A medium-fi exterior reconstruction of the two attached stock-map owners: main synagogue hall with western Rashi apse (OSM way 572160405), and women’s hall/northern vestibule (way 1307190108). This is one component of UNESCO property 1636, not a reconstruction of all ShUM sites. The separate Rashi House, underground mikveh, garden/boardwalk, courtyard and nearby houses remain native. No unseen interiors are included.

The [mapped frame](map-frame.json) and [site controls](site-controls.json) preserve the exact owner outlines, anchor and directed orientation. The [draft native review](draft-native-placement-review.json) records six ordinary World Explorer views against matched stock baselines, exact two-owner replacement, preserved routes/water/landcover and the measured native paving fit. Foundation geometry remains contained in the building.

Shared sandstone, slate, painted metal and wood graphs carry the material detail. Red-brown/gray shallow rubble, dark grilles, ivory street casements and restrained conservation ties follow the recorded daylight photos, including the heritage organization’s 2025 courtyard view. Reference photos remain ignored research copies; [reference observations](reference-observations.json) retain attribution, URLs, dates, hashes and limits.

Heights, roof junctions, dormer hoods, rubble distribution and fine mouldings are photographic approximations. The temporary garden walkway and unseen stabilizing hardware are outside this scope. Stock vegetation partly hides the street doorway; it has deliberately been preserved. The three closed door bottoms differ from the visible stock paving by −0.065 to +0.075 m.

Rebuild the deterministic master:

```sh
node content/worldgen/source/places/u0/u0v/worms_synagogue/models/generate.mjs
node content/worldgen/source/places/u0/u0v/worms_synagogue/models/generate.mjs --check
```

The spec declares four authored runtime levels with caps 1,000 / 4,000 / 16,000 / 64,000 triangles. After installation, compile the geographic placement and bind current portable/shared/medium-fi and native replay reviews to the installed hashes.
