# Brunei Energy Hub — former Royal Customs House

The former Royal Customs and Excise building on the Royal Wharf as the Brunei Energy Hub of 2022 and 2023: a long cream block of two storeys with pilasters, bay-wide windows upstairs, closed panels below and a wide flat roof; a street lobby of glass in bronze frames with a dark screen and four turquoise panels; and a deep entrance box under two canopies on the wharf.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [From Customs House to Energy Story](https://qualla.com/brunei-energy-hub/)

The model covers the whole long building with its street lobby and its wharf entrance. The wharf, the road and its curbs, the cafés, the exhibits, flags and the pictures and lettering of the panels are left out.

The outline is mapped. Storey heights, 26 bays a side, the size of the windows and panels and the reach of the roof are read from three photographs, good to about half a meter. The bays of the short ends and the order of the ground-floor bays outside the photographs are estimates.

The wharf entrance is known from one night photograph seen along the wall: its depth and canopies are read from it, its width is an estimate. The old customs sign is known from a text only; its place and its plain letters are estimates.

The ground around the building is flat in the photographs. The open terrain slopes and has a deep false pit at the river, so the ground needs a site grade.

Build: `node content/worldgen/source/places/w8/w8c/brunei_energy_hub/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 9260 triangles; 6 materials; no embedded photographs.
