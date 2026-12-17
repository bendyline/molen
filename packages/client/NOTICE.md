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

# Hash without Sine

The shaders' cell hashes (`molenSnowHash` and its TSL twin in `src/weather/snow-cover.ts`) are Dave
Hoskins' "Hash without Sine" (https://www.shadertoy.com/view/4djSRW), used under the MIT License:

```text
Copyright (c)2014 David Hoskins.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
