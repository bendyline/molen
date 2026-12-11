# New Castle, Bad Muskau

A medium-fi exterior of exact stock owner OSM way 1119215776, archive 35185491304608, with its connected building parts. This is one standing component of UNESCO 1127, Muskauer Park / Park Mużakowski. The separate Old Castle, water, bridges, park, statues and courtyard surface remain native.

The [mapped frame](map-frame.json) retains the U plan and native east-facing open court. The [reference observations](reference-observations.json) distinguish the low eastern round terraces from the two tall western towers. Raspberry-red lime render, pale ivory trim, red-brown small roof tiles and muted gray-green metal follow ordinary daylight references and the operator’s current fact sheet. Metric shared surfaces supply reusable detail; glazing is scalar PBR. No photographs are embedded.

The operator gives a 35 m southwest viewing-platform height. Remaining upper dimensions, ornament, balcony profiles and bay positions are original photo-scaled approximations. Fine sculpture, heraldry, vine distribution, furniture and unseen interiors are omitted. The lower tiers retain continuous tower silhouettes with thicker central metal supports; the close-up tier retains open lantern frames.

Stock terrain contact uses the eastern entry reference. No terrain, road or water changes are included. The stock court appears grassy with a narrow path while the photograph shows broad pale gravel; this separate landscape owner is an explicit remaining context limitation.

Rebuild the master deterministically:

```sh
node content/worldgen/source/places/u3/u34/muskau_new_castle/models/generate.mjs
node content/worldgen/source/places/u3/u34/muskau_new_castle/models/generate.mjs --check
```

The four authored tiers are capped at 1,000 / 4,000 / 16,000 / 64,000 triangles. Installed native placement, portable, shared-material and medium-fi reviews must bind the installed hashes before the model is marked reviewed.
