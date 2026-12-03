# Ponte Scaligero

Three unequal limestone-rimmed arches support the red-brick fortified public footbridge over the Adige. Two pointed cutwaters, shallow pier turrets and swallowtail battlements distinguish its silhouette. [Reference observations](reference-observations.json)

The source generator rebuilds the master GLB. Four authored detail levels use the shared material library. [Site controls](site-controls.json)

This placement remains a draft. The stock Terrarium elevation flattens the river and approaches near 57 m; those samples are not measured deck heights. A targeted review with the official Veneto 5 m LiDAR tile recovers the channel around 54.3 m and the north public path around 62.3 m. [Terrain and placement review](terrain-placement-review.json)

The revised source and runtime now share a descending north deck, corrected pale pier-course heights and grade breaks preserved at every detail level. The nearby public path and raised castle passage still do not meet the rendered deck: the final diagnostic measures about 1.95 m at the north contact and 6.87 m at the south contact. No raised ground pad, invented staircase or river-stage patch was used to hide those seams. The canonical placement remains draft; shared terrain and water are unchanged. [Original stock-water evidence](stock-water-fit.json)

The updated daylight preview shows pale ashlar below red brick and the descending northern approach. Ten current runtime views were inspected, with the previous 16 diagnostic views retained in the review history. Six current GLBs pass validation; the placed fixture preserves mapped roads, neighboring castle shells and model-load failure fallback. The four authored levels contain 994 / 2,450 / 6,614 / 7,512 triangles. The local review heightfield uses the cached LiDAR diagnostic, not a published world-terrain correction. [Draft review](draft-review.json)
