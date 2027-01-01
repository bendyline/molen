# Reusable landmark library

These JSON files are the authored source for recognizable storefronts and mapped street furniture.
The [catalog](catalog.json) maps stable model IDs to individual `molen/landmark@1` files.

- [Burger restaurant](burger_restaurant.landmark.json): a generic restaurant wordmark with an
  initial-based `BR` emblem.
- [Grocery](grocery.landmark.json): the generic grocery treatment.
- Other mapped-business descriptors: [Mart Store](mart_store.landmark.json),
  [Grocery Market](grocery_market.landmark.json),
  [Neighborhood Grocery](neighborhood_grocery.landmark.json),
  [Coffee Shop](coffee_shop.landmark.json), [Food Market](food_market.landmark.json),
  [Pharmacy Store](pharmacy_store.landmark.json), and
  [General Merchandise](general_merchandise.landmark.json).
- Other categories: [restaurant](restaurant.landmark.json), [cafe](cafe.landmark.json),
  [pharmacy](pharmacy.landmark.json), [shop](shop.landmark.json).
- Furniture: [mast-arm lamp](street_lamp.landmark.json) for arterials,
  [post-top lamp](street_lamp.post.landmark.json) for other streets, paths and plazas,
  [bench](bench.landmark.json),
  [bike rack](bike_rack.landmark.json), [charger](charger.landmark.json),
  [fast charger](charger.fast.landmark.json).
- Park, garden and market furniture, for hosts that build their own places (map override props,
  `builtin:<id>`): [picnic table](picnic_table.landmark.json),
  [market stall](market_stall.landmark.json), [produce crates](produce_crates.landmark.json),
  [planter box](planter_box.landmark.json), [raised garden bed](raised_bed.landmark.json) and a
  [food truck](food_truck.landmark.json) whose white body takes a prop's `color` tint.
- Sport, pool and farm furniture, for the same hosts: a [football goal](football_goal.landmark.json)
  (its mouth toward +Z), a [basketball hoop](basketball_hoop.landmark.json) (its board facing +Z),
  a [tennis net](tennis_net.landmark.json) along X, a [sun lounger](sun_lounger.landmark.json), a
  [parasol](parasol.landmark.json), [hay bales](hay_bales.landmark.json), a
  [water trough](water_trough.landmark.json) and a [hay feeder](feed_rack.landmark.json).
- Roof furniture, placed by regional building styles on flat roofs (`builtin:rooftop.tank`,
  `builtin:rooftop.solar`): a [water tank](rooftop.tank.landmark.json) on its stand, white so a
  style's palette can tint it, and a [solar water heater](rooftop.solar.landmark.json).

Sign recipes include the mark, text, colors, facade appearance and requested storefront widths.
The shared generator adapts these to the building footprint. Box recipes contain ordered
`center`, `size`, `color`, optional `yaw` (radians), and optional `tiers` (0 near, 1 medium,
2 distant). Positions and sizes are meters, +Y up; ground props have their base at Y=0.
Signs have a canonical 4 × 1.35 m panel and face +Z.

Add a file and catalog entry to reuse an existing generator; the build generates imports and
builtin registrations. A new geometric mark requires a generator/schema extension.
The runtime bundles these sources, so rebuild and reload after editing.

Source-ID and name matching lives separately in the
[Earth business catalog](../../earth/businesses/catalog.json).
Base envelopes use the [architectural styles](../styles/generic/store.archstyle.json);
surface patterns use the [material library](../materials/README.md).
Mapped trees currently reuse the existing vegetation generators.

See the [recognizable places guide](../../../../../docs-src/guide/recognizable-places.md)
for loading, validation and extension, and the
[3D art guidelines](../../../../../docs-src/guide/3d-art-guidelines.md) for the shared fidelity baseline.

## Mapped-business descriptors

The library contains 44 generic descriptor signs used when the Earth adapter recognizes a mapped
business, plus nine generic commercial fallbacks. See the
[complete source-to-model mapping](../../earth/businesses/README.md).
The model-facing filenames, IDs, titles and wordmarks are category descriptions such as
`electronics_store`, `hardware_store`, `taco_place` and `pizza_delivery`. Their emblems use the
descriptor's initials through `symbol: "letters"`; no source-business name or shaped logo is part
of these model manifests. Source-inspired palettes remain as visual variants.

An optional `storefront.style` names a reusable architectural envelope; only directly identified
hosts use it, and custom packs without that style keep their normal fallback.

The [review fixture](../../../../worldgen-earth/test/fixtures/us-retail-library.batch.json) covers
the expanded mapped-descriptor set, including shared tenants and a courtyard.

## Airside models

The 30 `airside.*` files are what stands on an airport's apron: jet bridge parts (rotunda, tunnels
in three lengths, wheels, cabs and links, with a higher set for wide-bodies), control tower shaft
and cab, hangar doors, floodlight mast, windsock, and ground vehicles (belt and container loaders,
baggage and container trains, fuel, hydrant and catering trucks, stairs, bus, tug, power unit,
cones, fuel tank). They are box models like the street furniture here, placed as
`builtin:airside.<name>` by worldgen-earth's `airside-kit.ts` and written by
`packages/worldgen/scripts/generate-airside-models.mjs`: edit that and rerun it rather than the
files. Liveries are invented; none is an airline's or a handler's.

## Source-business matching

Real source names and stable source IDs live only in the separate
[Earth business catalog](../../earth/businesses/catalog.json), where
they are used to recognize mapped data and select one of these generic visual descriptors. This
directory intentionally contains no source-business filenames, model IDs, titles, wordmarks or
logo emblems. The generators never invent a mapped source identity for an unidentified building.

Signs that show a place's mapped name are not models in this library: the Earth adapter sets the
name from a glyph atlas on a plain plate, in a look from the business catalog's
[sign looks](../../earth/businesses/sign-looks.json), and these descriptors stand in for places
without a name or when a host asks for generic signs. A chain's descriptor palette here is also
the palette its named signs take.

The nine broad commercial fallbacks (`grocery`, `restaurant`, `cafe`, `pharmacy`, `shop`, `mall`,
`department_store`, `outlet_mall`, `strip_mall`) and five street-furniture models remain available
for unidentified places and ordinary scene authoring.
