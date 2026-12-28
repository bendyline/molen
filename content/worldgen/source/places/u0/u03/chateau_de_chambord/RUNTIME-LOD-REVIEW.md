# Château de Chambord — runtime detail review

The portable master, original approvals and placement are unchanged. This follow-up covers four rebuilt runtime levels.

## Geometry and terrain

The previous automatic close-up used 64,094 triangles. The new level draws the master recipe and limits added reverse faces. Its 1,398 upward courtyard triangles match the master exactly. The foundations at local height −4 m still reach below the IGN ground. At 1,558 perimeter samples spaced at most 40 cm apart, the close-up and street walls met the sampled ground within 1 mm of the mapped perimeter in local coordinates. The set includes 554 samples on the low bank side (local Z below −18 m). These figures describe the fit to the stored grid. Its survey accuracy remains unspecified.

The three lower levels previously lost roughly 30–32% of the master silhouette in the overhead comparison where courtyard paving disappeared. Street and district now sample the same IGN surface at 9 m and 12 m spacing along the court outline. The skyline uses a simplified court rim and a flat surface 5 cm above the highest retained court sample. Simplified chimneys now start at their mapped shaft or lower paired shaft height. The earlier 30 m base left daylight beneath some of them.

## Inspection

The four transitions keep the pale court and low perimeter visible around the keep. At district and skyline distances the simplified shafts connect to the roof and the slate silhouettes remain distinct from the light walls. The skyline omits individual window panes and simplifies the round towers. The garden front, portal and stair views retain light mullions against dark glazing, open arch and stair treads at close range. In the low bank views the gray stone band meets the slope. Fine joints appear along some courtyard triangles at low angles, and the footings remain in contact. The medium-fi neighbors are synthetic. The IGN views check terrain contact only.

The geometry controls remain in [map-frame.json](map-frame.json), with [placement checks](placement-report.json) against OpenStreetMap ways 446330002, 240990589 and 963301092 (© OpenStreetMap contributors, ODbL). The ground comes from [the retained 2 m grid](terrain-grid.json) (© IGN, RGE ALTI, Licence Ouverte 2.0). The reference inputs in [imagery-evidence.json](imagery-evidence.json) include Hermann Luyken’s two CC0 northwest views from October 2022. Both files matched the recorded hashes. They show pale masonry, dark windows and steep slate roofs. The temporary scaffolds in those views are excluded. Hidden roof joints, decorative stonework and stair finishes remain approximate.

## Verified files

| Level | Triangles | Limit | SHA-256 |
| --- | ---: | ---: | --- |
| skyline | 1000 | 1000 | 2b7871609183c528db260f5ec60122fa17bf743dca46224f456a5dbd6247a543 |
| district | 3784 | 4000 | bcd7fbc581710ef1184a49e0e7343aaa89a170873dfce095e813ecffb71c703b |
| street | 15999 | 16000 | bfbd148b011dd80674d238db943a9bf248b8cc61f8fecb46ecf5dfd9d6974604 |
| closeup | 63999 | 64000 | 7ea2bd7c7a68343776f3f5ff250954c63c58f00796b0fc4b9588cc701c8459c3 |

- Input sha256:7fe0c7b821b95074923584ea6e954721ec815c23a87810a5f9a7fb6deb63d5a9
- Source sha256:7e6f25725b50a948a35984939ebf085fffc6bb69bd98a318017d09642f920ef3
- Runtime master sha256:14c08ff8b6bb5dc89b540296a8c8651c1b8fdd413dafbb8049cc159e34f42c93
- Detail recipe sha256:f70471a5e5140bbcebaec921871aef3d86e595ba3f8c96d710ce09a26ec6d641
- Medium-fi capture report sha256:930ce5551d03c4b04f57859842b59a186f967eb4966c1e71890b339b7f2bf470
- IGN test camera manifest sha256:e981b94851f333ea75773e2a845ec2a551a98b79f54304df9b4135bbd57d06de

The model checker and strict medium-fi audit passed. The local medium-fi report covers three distances in both modes under two light settings, the silhouette, eight detail cameras and the four transitions. The 22 additional front-face renders use the retained height samples under the model. They test the bank, garden front and overhead approach at every level and five detail angles at street and close-up.
