# Grand-Pré Memorial Church

A medium-fi exterior of the named stock-map church (OSM way 673185904, archive feature 35185045274736, Wikidata Q117825653). It is one standing component of UNESCO property 1404, Landscape of Grand Pré. The Evangeline statue, visitor centre, gardens, cemetery and polder landscape remain separate; this does not complete the entire property.

The [mapped frame](map-frame.json) retains the exact main footprint and directs the entrance toward the mapped southern approach. The photo-visible lower rear sacristy and west-facing side porch are attached parts, scaled from ordinary photographs without replacing any other building owner. The [site controls](site-controls.json) and [draft review](draft-native-placement-review.json) record unchanged stock terrain, matched native views, exact owner replacement, preserved roads/water/landcover and physical contact checks.

Gray/brown fine fieldstone, gray small-course roof, red timber trim, pale open belfry and closed oak doors follow [the recorded daylight references](reference-observations.json). Historical prose calls the roof copper; this asset follows the visibly gray finish without claiming its construction material. Shared material graphs supply metric detail; dark glazing uses an image-free scalar PBR surface. No photo textures, new material graphs or unseen interiors are included.

Upper dimensions, attached parts, rubble positions, fine joinery and the cross/weathercock are original photo-scaled approximations. Stock plants and their exact distribution are retained. Low stairs and the sloping west access ramp follow the site fit, with foundation/ground-reaching posts below the visible surface.

Rebuild the deterministic master:

```sh
node content/worldgen/source/places/f8/f84/grand_pre_memorial_church/models/generate.mjs
node content/worldgen/source/places/f8/f84/grand_pre_memorial_church/models/generate.mjs --check
```

Four authored tiers respect caps of 1,000 / 4,000 / 16,000 / 64,000 triangles. After installation, replay canonical placement and bind portable, shared-material and medium-fi review reports to the installed hashes.
