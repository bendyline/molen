# Sky data and mathematical references

This package contains no star data. The clear-sky renderer draws stars from a catalog the app
supplies, usually the `molen.sky` content pack, which is extracted from Hoffleit and Warren's
Bright Star Catalogue (CDS V/50) and carries that attribution in its own NOTICE.

Sun and Moon orbital formula reference: Paul Schlyter, **How to compute planetary positions**,
https://www.stjarnhimlen.se/comp/ppcomp.html. Molen implements the formulas independently.

Regression position fixtures were generated with Don Cross's MIT-licensed **Astronomy Engine**,
https://github.com/cosinekitty/astronomy. Astronomy Engine is not bundled or required at runtime.

# Video encoder

The MP4 encoder and muxer behind `@bendyline/molen-client/video` (`src/video/`) are adapted from
`@bendyline/squisq-video-react` 2.5.41 and `@bendyline/squisq-video` 2.4.31
(https://github.com/bendyline/squisq), MIT-licensed, by Bendyline. They mux with `mp4-muxer`
5.2.2 by Vanilagy (https://github.com/Vanilagy/mp4-muxer), MIT-licensed, a runtime dependency.
