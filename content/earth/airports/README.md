# Airports

`index.json` addresses small, lazily read level-4 geographic cells. The public-domain
OurAirports snapshot contains 10,746 airports and 14,142 open land runways with observed
endpoints and widths. It was imported from the Qualla cache; there is no runtime Qualla
dependency. `provenance.json` records the input digest. Missing endpoints, water runways,
closed runways and invalid dimensions are omitted, never reconstructed from airport centres.

`layouts/kbfi.json` adds Boeing Field's mapped airport boundary, 12 aprons, 73 taxiways/stand
lines and 141 buildings. This separate OpenStreetMap extract is ODbL-1.0, © OpenStreetMap
contributors: https://www.openstreetmap.org/copyright and
https://opendatacommons.org/licenses/odbl/1-0/ . Source IDs, tags and geometry are retained in
`../source/airports/`. The Overpass geometry snapshot is dated 2026-07-24; the aerodrome
boundary was retrieved from https://api.openstreetmap.org/api/0.6/relation/537472/full.json .
It is a visualization dataset, not a navigation database. Building heights and untagged
taxiway widths are interpreted; aircraft traffic is simulated, not live flight tracking.

`layouts/cells/` adds the mapped aprons of the catalog's other large and medium airports, which
the Protomaps basemap does not carry (it has their runways, taxiways and buildings, and at most
an apron's label point). Each layout draws its paved aprons and keeps, undrawn, the buildings
overlapping them and the taxiway runs beside them, as clearance for parked aircraft. An apron
belongs to the catalog airport with the nearest runway, within 3 km; unpaved aprons are left
out. Layouts are sharded by Web Mercator tile at `index.json`'s `layoutLevel` (`layoutCells`)
and read when the view first nears one. `apron-provenance.json` records the OSM snapshot
times, the input digest and the counts. Same ODbL-1.0 terms as above.

`facilities/cells/` says what stands at an airport, which the basemap does not: which of its
buildings are terminals, piers, hangars, cargo sheds, garages and control towers and how tall they
are, the halls standing out of a terminal's roof, jet bridges from the wall to the cab, aircraft
stands (where the nose stops, the heading, the wingspan there is room for), floodlight masts,
windsocks, and the apron round the stands that the map leaves out. The records are inferred from
OpenStreetMap by `build-airport-facilities.mjs`; its header gives the rules. A building's height is
the map's where it has one, else from the size and kind of its footprint. Stands with clear ground
on the aircraft's right are marked, for the scenes of an airliner being turned round. Sharded like
the layouts at `index.json`'s `facilityLevel` (`facilityCells`), and read the same way;
`facilities-provenance.json` records the OSM snapshot times, the input digest and the counts. Same
ODbL-1.0 terms as above. These are generic buildings on mapped footprints, not models of the real
terminals, and which stands are taken is invented.

In the engine repository:

```sh
node packages/earth/scripts/import-airports.mjs ../qualla-internal/_c/airports
node packages/earth/scripts/build-airport-layouts.mjs
node packages/earth/scripts/fetch-airport-aprons.mjs   # Overpass → .artifacts/airports/osm
node packages/earth/scripts/build-airport-aprons.mjs
node packages/earth/scripts/fetch-airport-facilities.mjs   # Overpass → .artifacts/airports/osm-facilities
node packages/earth/scripts/build-airport-facilities.mjs
```

The second command is offline and reproduces the Boeing Field layout from retained OSM inputs.
The third asks the public Overpass servers for each batch of airports (about 450 batches, a
few hours) into an ignored cache, resuming where it stopped; the fourth builds the apron
layouts from that cache offline. Run `build-airport-aprons.mjs` after the first two, since the
catalog and the hand-built layouts decide which airports it covers. The fifth resumes like the
third (about 650 batches, largest airports first), and the sixth builds what has been fetched so
far, so it can be run at any point; an airport without a record keeps the map's own buildings. Airport
data ships in `molen.earth`, outside npm packages. Both Earth hosts enrich the same semantic
tiles before surface workers, buildings, vegetation exclusions and ambient traffic consume them.

The catalog retains OurAirports' small/medium/large classification. Layouts can override the
operating profile (`general-aviation`, `regional`, `airline`, `mixed`); Boeing Field is mixed.
`planAirportApron` chooses flyable types from the entities pack, filters by runway length, and
fits aircraft inside mapped apron polygons, away from buildings, taxiways, runways, other aircraft
and the layout's reserved `activityZones`. It tries conservative clearance circles first: the
fleet in turn, then the space left with the largest airframe that fits. Last it fills by each
airframe's real footprint on the shared parked heading, which fits terminal aprons between a
building line and a taxilane that a 737's circle would not. Up to eight aircraft per apron.
Where an airport has mapped stands, aircraft park at those instead (`planAirportStands`).
Parking positions and fleet mix are illustrative, not a record of actual based aircraft or
marked parking stands. Of the 4,248 airports with apron layouts, about 300 still park none: their
mapped aprons are crossed by taxilanes or too small for the fleet.

`EarthAirportPopulation` admits at most twelve unclaimed aircraft within 1.8 km of the observer;
the other taken stands within 6 km show a plain shape nobody can board.
It uses the host's normal aircraft world; boarding transfers ownership of the same entity and
keeps its original stand empty for that session. Large and medium airports with mapped aprons
are populated; runway-only airport records never invent apron space.
