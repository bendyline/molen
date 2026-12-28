# Singapore National Stadium geometry review

## Preview checked on 26 December 2026

The two raised leaves frame the open southwest view. A wide concrete base and paired stair runs support the lower side bays. The continuous light bands now follow the dark edge of the dome, without the draft’s angular color shifts. The pale diagonal stays, slender runners, tiered seating and exterior stairs are schematic. The field view shows a simple dark soffit in place of the complete roof truss network.

The silver-gray steel dome, lighter moving leaves and pale rails contrast with the slate openings in daylight. The muted brick seating and green pitch stay distinct from the warm gray base. The palette keeps sunlit metal below white while preserving the dark side bays seen in the basin photo.

The center is within 0.5 m of the bounds center of OSM way 182827369. A 155 m disk covers 95.2% of the mapped block on a 1 m grid. The facing edges of parts 530727673 and 530727676 put the 82 m opening toward Kallang Basin at −0.86 radians. The computed replacement includes the stadium and 21 mapped roof parts, with no mall, indoor arena or aquatic center. Both grids seat all 1,944 low vertices within 1 mm of the estimated 5.3 m terrace. The stairs land on the apron, and the waterfront samples are unchanged. The approaching paths and exact panel positions are approximate.

The master now has 33,904 triangles. The four runtime levels have 1,000, 3,740, 13,886 and 33,904 triangles. The skyline simplifies the shell to broad facets and drops the fine rails. The district view restores the two main bands, and street and closeup show the smaller stripes and diagonal stays. The synthetic street fixture adds unrelated roofs near the pitch edge that are absent from both placed and portable renders. The optional builder diagnostic reports 3, 3 and 26 one-sided faces at district, street and closeup, with no reversed faces. No corresponding open gaps are visible on the checked approaches.

See [qa.json](qa.json) for frame and photograph references and [placement-report.json](placement-report.json) for the two terrain checks.

## Earlier draft

Reviewed offline on 2026-12-01. The oblique views show the broad circular steel dome, parted roof opening, seating and broad open southwest end. The closer views show the roof underside and the steps beside the view toward Kallang Basin. The foundation contacts local Y=0. The outer seat height follows the fixed roof clearance.

| Level | Triangles | Observed detail |
| --- | ---: | --- |
| Skyline | 718 | Broad dome silhouette, open view and two seating tiers |
| District | 3,564 | Denser canopy surface and seating, rail outline and entrance stairs |
| Street | 10,004 | Roof underside, segmented rail courses and field lines |
| Closeup | 23,256 | Finer bowl tiers, rail supports and grid panels along the dome |

The master regenerates byte-for-byte. The master and four tiers passed import and hash verification. The isolated scene validates and runs for 30 ticks. Painted metal and concrete use shared surface graphs. Browser material evaluation remains open.

The draft uses the named stadium center and the southwest opening documented in the engineering report. The nearby mall and indoor stadium are separate. Exact roof heading, footprint fit and terrain grade remain open.
