# World Heritage coverage

[WORLD-HERITAGE.json](WORLD-HERITAGE.json) tracks all 1,273 properties in the UNESCO extract dated
2026-11-21. The manifest records the snapshot URL and SHA-256. The original XML is a local
reference under `.artifacts/unesco-heritage/`. The repository inventory carries names, IDs,
categories and Molen's coverage decisions. [Official list and downloads](https://whc.unesco.org/en/syndication)

The comparison uses Molen's source and runtime registries, Earth placements, the original
structure catalog, the 500-landmark backlog and Qualla's production queues. It links properties
by Wikidata heritage IDs, source citations, exact names near UNESCO reference points, and explicit
member confirmations. A reference point identifies a place for review. The host map supplies the
model's placement and heading.

| Property status | Meaning |
| --- | --- |
| `modelEvidence` | The catalog has at least one associated model. `placed` lists the models with placement records. Other members may still need models. |
| `existingQueue` | Another backlog already reserves a matching place. Use its existing work item. |
| `needsFeatureReview` | The scan found no confirmed catalog or queue match. Identify a physical structure and check aliases, nearby models and property membership before claiming it. |
| `natural` | The property belongs in terrain and landscape coverage. Model identifiable structures there when their scope warrants it. |

Terrain review records in `terrainReviews` identify the part of a natural or mixed property that
was rendered and checked. Each report records the host data, geographic extent, views and known
resolution limits. Further terrain or structure work can remain open for the same property.

## Modeling queue

The `targets` and `targetCounts` fields in [WORLD-HERITAGE.json](WORLD-HERITAGE.json) hold
the current queue, claims and reviewed placements. The [geographic gallery](../places/gallery.html)
shows reviewed World Heritage features alongside the other Molen models. The first source bundles include the
[Manaca Iznaga Tower](../places/d5/d5z/manaca_iznaga_tower/README.md),
[Sixty Dome Mosque](../places/tu/tup/sixty_dome_mosque/README.md),
[Prasat Prang](../places/w6/w66/koh_ker_prasat_prang/README.md),
[Grand Aghlabid Basin](../places/sn/snr/grand_aghlabid_basin/README.md),
[Small Aghlabid Basin](../places/sn/snr/small_aghlabid_basin/README.md),
[Independence Hall](../places/dr/dr4/independence_hall_philadelphia/README.md),
[Fiat Tagliero Building](../places/sf/sfe/fiat_tagliero_building/README.md),
[Lamu Fort](../places/kz/kzt/lamu_fort/README.md),
[Fagus Factory](../places/u1/u1n/fagus_factory_main_building/README.md),
[Royal Exhibition Building](../places/r1/r1r/royal_exhibition_building_melbourne/README.md),
[Statue of Liberty](../places/dr/dr5/statue_of_liberty/README.md),
[Arch of Trajan at Timgad](../places/sn/snk/timgad_arch_of_trajan/README.md),
[Prasat Tao Lion Temple](../places/w6/w66/sambor_prei_kuk_prasat_tao/README.md),
[Great Mosque of Kilwa](../places/ky/kyk/great_mosque_of_kilwa/README.md), and the
[Zollverein Shaft XII headframe](../places/u1/u1j/zollverein_shaft_xii_headframe/README.md).

Sync the manifest before starting on another device. Claim an entry under `targets` using its
existing ID and set `owner` before work starts. Keep separately located members independent. Once
the normal import, placement and render checks pass, record the asset, bundle, placement and QA
paths and set the target to `reviewed`. The refresh checks the recorded model and review hashes
against the runtime sidecar.

For parallel authoring, keep each new `source.json` in the worker's local draft until its model
is ready for registration. Add the finished bundles together, refresh the source index, then
import and capture the selected IDs. A new manifest makes the shared source index stale until
it is refreshed, including for capture jobs for other models.

## Refresh the comparison

Download the English XML export from the [World Heritage Centre](https://whc.unesco.org/en/syndication)
into the ignored local artifacts directory. Update its snapshot date and SHA-256 in the manifest
when using a different extract. The scan reads minimal facts from that XML and a Wikidata JSON
query for `SELECT ?item ?unesco WHERE { ?item wdt:P757 ?unesco }`. The identity supplement is
optional in substance. A partial query result can leave a property or member unrecognized.

Extract the planning fields with Python's standard library from the repository root.

```python
import json
from pathlib import Path
from xml.etree import ElementTree

directory = Path('.artifacts/unesco-heritage')
root = ElementTree.parse(directory / 'world-heritage-list.xml').getroot()
facts = []
for row in root.findall('row'):
    points = [[float(p.findtext('longitude')), float(p.findtext('latitude'))]
              for p in row.findall('./geolocations/poi')
              if p.findtext('longitude') and p.findtext('latitude')]
    facts.append(dict(id=row.findtext('id_number'), title=row.findtext('site'),
                      category=row.findtext('category'), coordinates=points))
assert len(facts) == int(root.attrib['rows'])
(directory / 'properties.json').write_text(json.dumps(facts, ensure_ascii=False), encoding='utf-8')
```

Run the refresh with the local file paths. `--check` verifies an existing comparison. The
refresh preserves target claims and the manually confirmed memberships.

```sh
node content/worldgen/source/structure-catalog/refresh-world-heritage-backlog.mjs .artifacts/unesco-heritage/properties.json .artifacts/important-landmarks-unesco-wikidata.json
```
