// Logarithmic depth that stays valid on edge pixels of surfaces seen edge-on (WebGL). three writes
// a logarithmic fragment depth from the varying `vFragDepth`, one plus the clip-space w of the
// vertices. A multisampled canvas shades a fragment once per pixel at the pixel's center, also on
// an edge pixel whose center lies outside the triangle, so its varyings are extrapolated to that
// center. 1/w is linear across the screen, and on a surface seen nearly edge-on it changes steeply.
// Two ways that went wrong, both on surfaces near the camera's own height (distant sea, a plain, a
// flat roof as high as the eye), both drawing a faint line across bushes, walls and trees on the
// horizon (Pandawa Beach in Bali and the lanes of Singaraja, on foot, NVIDIA):
// - Past the plane's vanishing line, the horizon, 1/w changes sign. vFragDepth came out below one,
//   its logarithm negative or NaN, and the fragment won the depth test in front of everything.
// - Toward the camera, a plane within centimeters of eye height gains 1/w so fast that half a pixel
//   brought a surface from far behind a wall to in front of it: above one, valid-looking, too near.
//
// So each fragment also gets `vFragDepthCentroid`, the same varying interpolated with `centroid`:
// at a point inside the covered part of the triangle, so the depth is the triangle's own. The
// fragment keeps the pixel-center depth unless that is below one or differs from the centroid one
// by more than 5% of w (`CENTROID_AFTER`); then it takes the centroid depth. If both are below one
// it goes to the back. Inside a triangle the two are equal, and on an ordinary edge they differ by
// half a pixel of depth gradient: a few percent only within about a quarter of a degree of edge-on.
//
// Close surfaces need the pixel center. Each one extrapolates its own plane to that one point, so
// the nearer one wins. Centroid depth for every fragment (2026-11-27, briefly) speckled the P-51's
// livery markings and anti-glare panel and showed its retracted gear through the wing in dots: two
// surfaces' depths came from points up to half a pixel apart, centimeters on a surface seen at an
// angle, more than a marking's 2 mm lift (`MARKING_LIFT` in livery.ts). Taking the centroid only
// below one (the next version, the same day) brought the Singaraja line back: the toward-the-camera
// case stays above one.
//
// Measured in a headless D3D11 probe with 4x multisampling (pixels leaked, center / centroid /
// below-one fallback / this): a lifted copy of a finely meshed curved skin, 3848 / 7215 / 3848 /
// 3848; a sea 40 km across past a wall 50 m away, 20,497 / 34 / 0 / 0 (48 frames); a plane 5 mm
// above eye height behind a wall 8 m away, 21,510 / 0 / 8315 / 0 (24 frames). A 25% threshold
// still leaked 197 there; 2% began to change the skin. In qualla's Singaraja lane the wall line went
// from 109 pixels to 2.
//
// GLSL ES 3.00 requires centroid support, and three's WebGL2 prefix turns `varying` into `out` and
// `in`, so the declarations read `centroid out` and `centroid in`. Vertex and fragment
// declarations must agree or the program fails to link, and the fragment chunk must not call what
// the declarations lack, so all four chunks change or none does.
//
// three's shader chunks are module state, shared by every WebGLRenderer on the page. The rewrite
// matters only where USE_LOGARITHMIC_DEPTH_BUFFER is defined, and it must land before such a
// renderer builds its first program: three's program cache does not key on chunk text.
//
// Related: renderer.ts (`createWebGlRenderer`, the only caller: logarithmic depth is what WebGL
// draws with where it can have no float depth buffer, or when a host asks for it), canvas-depth.ts
// and depth-target.ts (how it gets one on most GPUs), docs-src/guide/terrain.md.

import * as THREE from 'three';

type LogDepthChunks = Pick<
  typeof THREE.ShaderChunk,
  | 'logdepthbuf_pars_vertex'
  | 'logdepthbuf_pars_fragment'
  | 'logdepthbuf_vertex'
  | 'logdepthbuf_fragment'
>;

/** Fraction of w by which pixel-center and centroid depth may differ before the centroid wins. */
const CENTROID_AFTER = '0.05';

const DECLARATION = /^([ \t]*)varying float vFragDepth;/m;
const CENTROID = 'centroid varying float vFragDepthCentroid;';
const ASSIGNMENT = 'vFragDepth = 1.0 + gl_Position.w;';
const DEPTH = 'log2( vFragDepth )';
const CHOSEN = 'log2( logDepthOnePlusW() )';

/** One plus w for the logarithm: the pixel center's, the centroid's, or the back of the range. */
const CHOOSE = [
  'float logDepthOnePlusW() {',
  '\tfloat center = vFragDepth, inside = vFragDepthCentroid;',
  `\tif ( center > 1.0 && ( inside <= 1.0 || abs( center - inside ) <= ${CENTROID_AFTER} * ( inside - 1.0 ) ) ) return center;`,
  '\treturn inside > 1.0 ? inside : 1e30;',
  '}',
];

/**
 * Give fragments whose pixel-center logarithmic depth is invalid (below one, past a surface's
 * horizon) or far from the depth inside their triangle (a surface edge-on near eye height) the
 * depth at the centroid of their covered samples; every other fragment keeps three's pixel-center
 * depth (see the file comment). Idempotent; call it before creating a WebGLRenderer with
 * `logarithmicDepthBuffer`.
 */
export function centroidLogDepth(chunks: LogDepthChunks = THREE.ShaderChunk): void {
  const {
    logdepthbuf_pars_vertex: parsVertex,
    logdepthbuf_pars_fragment: parsFragment,
    logdepthbuf_vertex: vertex,
    logdepthbuf_fragment: fragment,
  } = chunks;
  // Once rewritten, the fragment chunk no longer holds DEPTH, so a second call changes nothing.
  if (
    !DECLARATION.test(parsVertex) ||
    !DECLARATION.test(parsFragment) ||
    !vertex.includes(ASSIGNMENT) ||
    !fragment.includes(DEPTH)
  )
    return;
  chunks.logdepthbuf_pars_vertex = parsVertex.replace(DECLARATION, `$&\n$1${CENTROID}`);
  chunks.logdepthbuf_pars_fragment = parsFragment.replace(DECLARATION, (line, indent: string) =>
    [line, CENTROID, ...CHOOSE].join(`\n${indent}`),
  );
  chunks.logdepthbuf_vertex = vertex.replace(
    ASSIGNMENT,
    `${ASSIGNMENT}\n\tvFragDepthCentroid = vFragDepth;`,
  );
  chunks.logdepthbuf_fragment = fragment.replace(DEPTH, CHOSEN);
}
