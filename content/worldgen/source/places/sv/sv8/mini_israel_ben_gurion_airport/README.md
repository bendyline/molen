# Mini Israel · Ben Gurion Airport exhibit

The model is a generic version of the Mini Israel airport exhibit. No open plan or photograph measures the apron, so a stated stand rule sets the layout: eight miniature airliners in two rows on an 18 m by 12 m pale apron, nose-in toward a low visitor rail, with yellow taxi and lead-in lines. A yellow DHL freighter stands on a raised post, as in the 2024 apron walk. The other airframes use generic white and grey paint, and their lengths are 1:25 of representative types. [Generic layout](archive-apron-layout.json)

All four levels use the shared painted metal and concrete graphs. The street and close-up levels add safety rails, windows, and lettering as geometry. The retained early model shows the El Al and Arkia Boeing 747 miniatures with raised upper decks, four engines, and recessed guide tracks. The generator's `--early` option rebuilds that source master byte for byte. [Early El Al photograph](https://jr.co.il/pictures/israel/mini-israel/mi046.htm) · [Early Arkia photograph](https://jr.co.il/pictures/israel/mini-israel/mi047.htm)

The apron is centred on the point farthest from every mapped OpenStreetMap footway in the lawn of the earlier record, 16.5 m from the nearest footway centreline, with its sides north–south and east–west. Which side visitors use is not known. A shallow grade supports the apron in the nominal 17 May 2012 display window kept from the earlier record. Platform dimensions and grade remain estimates. [Placement review](placement-report.json) · [Reference observations](reference-observations.json)

A walk uploaded in January 2024 shows the grey apron, yellow freighter, raised aircraft and the neighboring service display. OpenStreetMap gives the nearby path layout. The platform's position, grade and present condition remain open. Commercial imagery references were removed on 2026-12-15, and the earlier photo-projected layout was replaced by the generic one. [Apron walk](https://www.youtube.com/watch?v=15fXr5yu1c8&t=2680s)

```powershell
node content/worldgen/source/places/sv/sv8/mini_israel_ben_gurion_airport/models/generate-ben-gurion-exhibit.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=mini_israel_ben_gurion_airport
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=mini_israel_ben_gurion_airport
```
