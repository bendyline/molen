# Lettering fonts

Host-supplied vector fonts for road signs, storefronts, labels and authored models. No OS fonts
or external font service are required. `catalog.json` names each face and its semantic roles.
The source TTFs live in `../source/fonts/`; `node scripts/build-fonts.mjs` (from the repository
root, after materials/client builds) regenerates the glyph meshes and `build.json` hashes.
`--check` verifies byte-for-byte reproducibility without fetching anything.

- Overpass regular and semibold, and Overpass Mono semibold: copyright 2021 The Overpass
  Project Authors, SIL OFL 1.1, [upstream](https://github.com/RedHatOfficial/Overpass), revision
  `c580d28bfab7f39013568e684a65eeb23eff588d`, `fonts/ttf/` and `fonts/ttf_mono/`.
  Overpass is inspired by Highway Gothic; it is not an exact FHWA alphabet or a claim of
  regulatory sign compliance. See `Overpass-OFL.txt`.
- Molen Sign Serif is a compiled outline subset derived from Libre Baskerville's default
  weight (400): copyright 2012 The Libre Baskerville Project Authors, SIL OFL 1.1.
  The derivative is renamed to respect the reserved font name. Source:
  [Google Fonts](https://github.com/google/fonts/tree/main/ofl/librebaskerville), revision
  `e7db6ca603fd4862010383ff17ffd6cc4ffac1c0`, `ofl/librebaskerville/LibreBaskerville[wght].ttf`.
  See `LibreBaskerville-OFL.txt`.

`signs.glyphs.json` and its pages `signs.glyphs.0.r8` and `signs.glyphs.1.r8` are the storefront
sign atlas (`molen/glyph-atlas@1`): ten faces and a face of pictograms as signed distance fields,
48 texels to the em with a 4-texel range, on two pages of raw bytes 2048 wide (2048 and 832 rows).
The same build writes them; `build.json` records their hashes.

`signs.outlines.json` and `signs.outlines.<face id>.json` hold the same ten faces and the
pictograms as outlines (`molen/glyph-outlines@1`, an index, and one `molen/glyph-outline-face@1`
document per face): each character's advance and filled shapes in units of 1000 to the em, the
letters keeping their fonts' quadratic curves and the pictograms traced from their distance
functions, with the atlas's kerning. They are for hosts that draw sign lettering themselves, as
SVG or polygons (`createGlyphOutlineSet` in `@bendyline/molen-materials/text`); the pack lists the
index under the `glyph-outlines` role. The same build writes them (`scripts/glyph-outlines.mjs`)
and records their hashes under `glyphOutlines`. They are outline derivatives of the same OFL
fonts, under the same names as the atlas faces.

| Role | Face id | Source |
| --- | --- | --- |
| `bold` | `overpass.semibold` | Overpass SemiBold (above) |
| `sans` | `overpass.regular` | Overpass Regular (above) |
| `serif` | `sign.serif` | Molen Sign Serif (above) |
| `script` | `pacifico.regular` | Pacifico, `ofl/pacifico/Pacifico-Regular.ttf` |
| `slab` | `sign.slab` | Molen Sign Slab, from `ofl/alfaslabone/AlfaSlabOne-Regular.ttf` |
| `condensed` | `anton.regular` | Anton, `ofl/anton/Anton-Regular.ttf` |
| `round` | `sign.round` | Molen Sign Round, from `ofl/lilitaone/LilitaOne-Regular.ttf` |
| `display` | `sign.display` | Molen Sign Display, from `ofl/abrilfatface/AbrilFatface-Regular.ttf` |
| `brush` | `caveat-brush.regular` | Caveat Brush, `ofl/caveatbrush/CaveatBrush-Regular.ttf` |
| `geometric` | `poppins.semibold` | Poppins SemiBold, `ofl/poppins/Poppins-SemiBold.ttf` |

The seven display faces are in the atlas only (no vector font). Their TTFs and OFL texts were
taken on 2026-11-28 from [Google Fonts](https://github.com/google/fonts) at revision
`5026800714d07231937d92eb4cceabf06e05d74e`, the paths above, all SIL OFL 1.1, and live in
`../source/sign-fonts/`, apart from `../source/fonts/` because the asset build reads that
directory as an input and these faces are no part of any model. `build.json` records each file's
SHA-256 under `signFaces`. Copyright lines: 2018 The Pacifico Project Authors; 2016 The Alfa Slab
One Project Authors; 2020 The Anton Project Authors; 2011 Juan Montoreano; 2011 TypeTogether;
2015 Google Inc.; 2020 The Poppins Project Authors. Alfa Slab One ("Alfa Slab"), Lilita One
("Lilita") and Abril Fatface ("Abril", "Abril Fatface") reserve their font names, so their
distance fields ship as Molen Sign Slab, Molen Sign Round and Molen Sign Display; the other four
state no reserved name and keep theirs. See the `*-OFL.txt` beside this file for each.

The pictogram face (`sign.icons`, "Molen Sign Icons") is not a font: its 63 drawings are Molen's
own, written as signed distance functions in `scripts/sign-icons.mjs` and sampled straight into
the atlas, one private-use character each (U+E000 onward, in declaration order; append new icons
so existing ones keep their characters). The last twelve, from `plane` to `tent` (U+E033 to
U+E03E), are travel pictograms for hosts' own signs and marks; no business sign rule asks for them
yet. `icons.glyphs` in the document names them. Review them with
`node scripts/sign-sheet.mjs --icons`.

The subset retains available Basic Latin, Latin-1, Latin Extended-A, typographic punctuation
and arrows (Molen Sign Round has no Latin Extended-A, and the display faces no arrows; a sign
name with a letter its face lacks is set in the default face). Unsupported characters in a
vector font use a visible replacement glyph. More scripts require
additional fonts and, for connected/complex scripts, a shaping stage; the current engine lays
out Unicode characters left to right with pair kerning. The original sources and compiled
font derivatives retain their OFL licenses; engine code is MIT.
