# AERA log-periodic radio station

Two perpendicular nine-element log-periodic antennas with a mast, electronics, solar panel and protective fence. The station belongs to an illustrative AERA layout.

![Molen preview](preview.png)

Authoring state: **review-in-qa.json**. Current completion evidence is in [qa.json](qa.json) and the [completion ledger](../../../../qualla-structures/batches/qualla-002.PROGRESS.md).

- [Pierre Auger Observatory](https://qualla.com/pierre-auger-observatory/)

The Pierre Auger Collaboration gives nine dipoles per polarization, with element lengths of 1.47 to 4.25 m. The model interpolates the intervening lengths geometrically and uses even height spacing with the nominal 3.5 m envelope and 4.5 m feed height from Holt’s thesis. The open Terrarium review fixture reaches about -0.35 m beside the representative northwest fence post. The mast and fence blocks extend to -0.45 m to meet the retained grade. The ground and the 24 illustrative placement coordinates retain their own controls.

The 5.2 m fence plan, service box, equipment placement, colors, display wire thickness, terrain contact and absolute yaw are generic estimates.

The service box and panel supports use small embedded concrete pads. The guy ends extend below the terrain fixture.

The 24 anonymous station positions follow the documented phase spacing and retained weather-site reference. They represent a procedural layout without known station coordinates or exact historical hardware condition.

The 2 m terrain fixture interpolates coarser Mapzen Terrarium elevation data for the representative model location.

Build: `node content/worldgen/source/places/63/63y/aera_log_periodic_station/models/generate-house.mjs`. Add `--check` to verify exact regeneration. 844 triangles; 5 materials; no embedded photographs.
