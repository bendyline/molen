# Atal Setu (Mumbai Trans Harbour Link)

![Atal Setu in the world viewer](site-preview.png)

The two viaduct carriageways and sixteen mapped elevated ramps use 24 independently streamable sections. Three ramps merge into the middle of the viaduct and stream with the adjoining decks. The detailed source assembly preserves the geometry in a common east/south frame. The terrain-level road between the marine landing and the Chirle viaduct stays native to the viewer.

Run `node packages/worldgen/scripts/generate-mumbai-trans-harbour-link.mjs` to rebuild the detailed source. The standard landmark LOD pipeline builds the four authored viewer levels. Each section references the same shared materials.

The plan follows OpenStreetMap via Protomaps PMTiles. Elevation samples come from Terrarium. Deck profiles, steel-span stations and the individual pier locations are visualization estimates.

The viewer review covered all four detail levels for every section. The largest sampled inland approach height difference was 0.164 m. Native roads remained available on model load failure. See [the native fit report](native-fit-report.json).

On 2026-12-24 the landings of `shivaji_nagar`, `chirle`, `ramp_06` and `ramp_12` were raised above both terrains in use (planet zoom 13, Terrarium zoom 14), and 29 pier feet were taken deeper, each to 1 m below the lowest ground under its base. The mapped ground links now take over at the height of the deck.

## Levels of the Sewri interchange

No open source gives the true road heights where `ramp_01` to `ramp_04` meet the Eastern Freeway. They are an estimate by one rule, which `layout.json` keeps with its numbers under `scope.sewriLevels`:

- The order from below follows the OpenStreetMap layer tags: the freeway, `ramp_02` and `ramp_04`, then `ramp_01`, then `ramp_03`.
- Where one deck passes over another, 5.5 m stay clear above the lower road, plus the girder of the upper deck (1.52 m in concrete, 3.21 m in a steel span). `ramp_01` crosses the freeway at 21.9 m and `ramp_03` crosses both at 30.7 m.
- Each ramp starts at the height at which the world viewer draws the mapped freeway on planet terrain. On the Terrarium terrain the viewer draws the freeway 0.2 to 0.5 m higher there.
- Grades stay at or below 5.5 percent, with vertical curves between them.
- Where two decks overlap sideways at a merge they lie in one surface, the joining ramp 0.05 m over the other and level with it at the joint. They part only where their edges are clear of each other. `ramp_06` joins `ramp_05` this way from station 540 on, `ramp_07` joins `ramp_02` from station 283 on, and the parapets between them end there.

`ramp_03` passes the freeway and `ramp_01` in one steel span of 75 m, because no single pier fits between the carriageways. The span is an assumption. It also stands up to 3.75 m outside its mapped line, where the drawn freeway or `ramp_02` needs the room. Piers were moved only out of roads, tracks and other ramps, or along with the deck of `ramp_03`. Along `ramp_01` a mapped street runs lengthwise below the deck, and seven of its piers still stand in it, as does one of `ramp_03`.

`ramp_07` stands up to 0.42 m outside its mapped line, clear of `ramp_02`, until it turns in. One pier each of `ramp_05`, `ramp_06` and `ramp_07` was moved by 1.3 to 4.1 m along the ramp, out of Sewri Fort Road. `ramp_02` and `ramp_03` overlap along their common run, with at most 0.36 m between the two road surfaces.

The text of the [preparatory survey for the link](https://openjicareport.jica.go.jp/pdf/12270351_02.pdf) (JICA study team, final report, read 2026-12-24) gives no road heights for this interchange, but it does describe the design planned then: concrete box girders of about 30 m a span, 30 to 50 m and in one place 60 m at crossings, one straddle bent where its "Ramp A" passes the freeway, and at most 3.3 percent of grade on ramps. The text does not say which mapped ramp "Ramp A" is, and no source at hand shows what was built. The model therefore differs from that plan in the steel span and in the grades of `ramp_01` and `ramp_03`.
