# Canada Aviation and Space Museum

Canada Aviation and Space Museum at Rockcliffe Airport in April 2024, with its delta exhibition hangar, low visitor and theater addition and separate curved-roof aircraft reserve hangar.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-003.PROGRESS.md).

- [Canada Aviation and Space Museum](https://qualla.com/canada-aviation-and-space-museum/)

OpenStreetMap sets four current envelopes including the auditorium part. The hall is taken as the right-angled triangle that its mapped edges describe; the strips that the map adds outside it are low wings and the office strip on the runway side.

The entrance side follows open photographs of 2014, 2017 and 2019, the runway side one of 2006: heights are right within about 1 m. The long wall toward the reserve hangar is known from inside the hall only; its panel joints and the place of the one door are estimates. The rear of the lobby, the roofs behind it, the back and the northeast end of the reserve hangar are estimates as well.

The authoring model represents April 2024. Aircraft, parking and airfield vehicles, signs, lettering, exhibition banners, interior exhibitions and neighboring airfield buildings are outside its scope.

The frozen airport terrain establishes local contact. It falls about 3 m from the entrance to the runway side, where the photograph shows level ground, so walls there stand on a plain base; foundations bridge the grade differences. Floor elevations and access apron grades are approximate.

Build: `node content/worldgen/source/places/f2/f24/canada_aviation_and_space_museum/models/generate-canada-aviation-and-space-museum.mjs`. Add `--check` to verify exact regeneration. 2213 triangles; 5 materials; no embedded photographs.
