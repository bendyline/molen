/**
 * The low buildings of Jodrell Bank Observatory east of the Lovell Telescope: the control building of the
 * 1950s and 60s in brick, white panels and dark boards, the grey Space and Star pavilions of the visitor
 * centre and the glazed horseshoe of the SKA Observatory's headquarters. One and two storeys, flat roofs.
 *
 * Frame: +X east, +Z south, Y = 0 at 78.5 m. Each part is a mapped outline with a style: a list of bands up
 * the wall, some of them glazed. `detail`: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const BRICK = rgb('9c5b45'),
  WHITE = rgb('e6e5df'),
  BOARDS = rgb('4b3f38'),
  GREY = rgb('4a4d50'),
  FRAME = rgb('5a5e61'),
  BLUE = rgb('2f63b0'),
  PANE = rgb('46565f'),
  FELT = rgb('8f9290'),
  PALE = rgb('c9c9c3');

/** Bands from the ground: [height it reaches, slot, colour, pane width where it is glazed]. */
const STYLES = {
  brick: [
    [1.0, 'brick', BRICK],
    [2.8, 'glass', PANE, 1.7, WHITE],
    [3.5, 'brick', BRICK],
    [4.2, 'panel', WHITE],
  ],
  white: [
    [0.9, 'panel', WHITE],
    [2.7, 'glass', PANE, 1.9, WHITE],
    [3.6, 'panel', WHITE],
  ],
  tall: [
    [1.0, 'brick', BRICK],
    [2.9, 'glass', PANE, 1.6, WHITE],
    [3.5, 'brick', BRICK],
    [5.0, 'panel', BOARDS],
    [6.7, 'glass', PANE, 1.9, WHITE],
    [7.4, 'panel', WHITE],
  ],
  control: [
    [4.1, 'brick', BRICK],
    [7.6, 'glass', PANE, 2.4, WHITE],
    [8.3, 'brick', BRICK],
  ],
  pavilion: [
    [0.4, 'panel', GREY],
    [3.2, 'glass', PANE, 2.6, GREY],
    [5.4, 'panel', GREY],
  ],
  ska: [
    [0.35, 'panel', FRAME],
    [3.7, 'glass', PANE, 1.5, FRAME],
    [4.2, 'panel', FRAME],
    [7.3, 'glass', PANE, 1.5, FRAME],
    [8.0, 'panel', PALE],
  ],
};

const PARTS = [
  ['brick', FELT, [[-12.5, -52.7], [4.4, -57], [8.4, -41.8], [10.3, -42.3], [15.2, -23.6], [5.7, -21.1], [1.4, -37.7], [-8.1, -35.2]]],
  ['white', FELT, [[-9, -39.1], [-8.1, -35.2], [1.4, -37.7], [2.8, -32.3], [-19.5, -26.6], [-21.8, -35.7]]],
  ['brick', PALE, [[9.6, 9.9], [-0.6, 5.9], [6, -19.6], [5.7, -21.1], [15.2, -23.6], [16.8, -22.3], [18.7, -15]]],
  ['white', PALE, [[-7.5, 18.1], [-15.4, 15.2], [-8.8, -2.8], [-0.9, 0], [-2.9, 5.2], [-6.3, 4], [-9.2, 11.5], [-5.6, 12.7]]],
  ['white', FELT, [[-2.9, 5.2], [-0.9, 0], [-4.3, -1.2], [-3.4, -3.5], [2.1, -1.6], [-0.6, 5.9]]],
  ['control', FELT, [[-9.2, 11.5], [-6.3, 4], [10.9, 10.2], [8, 17.9]]],
  ['tall', FELT, [[-3.4, 13.6], [6.9, 17.4], [1.4, 32.4], [-0.2, 31.9], [-3.4, 41], [-12.2, 37.9]]],
  ['pavilion', WHITE, [[-6.8, -97.4], [2.1, -62.9], [-14.3, -59.6], [-22.2, -90]]],
  ['pavilion', PALE, [[-60.1, -151], [-73.7, -159], [-63.5, -181.3], [-46.3, -171.5]]],
  ['ska', PALE, [[-41.5, 34.5], [-28.4, 39.2], [-31.8, 48.3], [-30.8, 51.1], [-28.8, 51.5], [-22, 41.5], [-11.8, 45.2], [-15.2, 55.4], [-14, 57], [-12, 57.6], [-5.4, 47.6], [5, 51.1], [1.6, 60.3], [2.6, 63.1], [4.6, 63.7], [11.4, 53.5], [18, 56], [33.4, 52.6], [45.2, 107.1], [24.3, 118.7], [16.6, 83.1], [-22, 69.2], [-40.6, 98.9], [-8.1, 128.5], [-20.2, 135.7], [-50.8, 107.6], [-73, 111.9], [-72.4, 97.3], [-51.5, 93.2], [-33.6, 65.1], [-50.4, 59]]],
];

function part(out, detail, [style, roof, outline]) {
  const bands = STYLES[style],
    top = bands.at(-1)[0],
    ring = outwardRing(outline);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]),
      L = F.length;
    const face = (slot, u0, u1, y0, y1, d, color) =>
      quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    if (detail === 0) {
      face(bands[0][1], 0, L, -1.2, top, 0, bands[0][2]);
      continue;
    }
    let low = -1.2;
    for (const [k, [y, slot, color, pane, frame]] of bands.entries()) {
      if (pane && L > 3.2) {
        // Glass between solid ends, its frame standing a little out of the wall.
        const solid = bands[k - 1],
          e = Math.min(1.1, L * 0.18);
        face(solid[1], 0, e, low, y, 0, solid[2]);
        face(solid[1], L - e, L, low, y, 0, solid[2]);
        face('glass', e, L - e, low, y, 0, color);
        if (detail > 1) {
          const n = Math.max(1, Math.round((L - 2 * e) / pane));
          if (detail > 2)
            for (let j = 0; j <= n; j++) {
              const u = e + ((L - 2 * e) * j) / n;
              face('panel', Math.max(e, u - 0.07), Math.min(L - e, u + 0.07), low, y, 0.05, frame);
            }
          face('panel', e, L - e, low, low + 0.14, 0.06, frame);
          face('panel', e, L - e, y - 0.14, y, 0.06, frame);
        }
      } else {
        const last = k === bands.length - 1;
        const [s, c] = pane ? [bands[k - 1][1], bands[k - 1][2]] : [slot, color];
        face(s, 0, L, low, y, last ? 0.12 : 0, c);
        if (last) quad4(out, s, F.P(0, low, 0), F.P(L, low, 0), F.P(L, low, 0.12), F.P(0, low, 0.12), c);
      }
      low = y;
    }
  }
  extrude(out, 'roof', ring, top - 0.5, top, roof, { bottom: false });
}

function build(out, detail) {
  for (const p of PARTS) part(out, detail, p);
  if (detail < 2) return;
  // Blue doors of the north wing, plant and rooflights on the flat roofs.
  const F = wallFace([-19.5, -26.6], [-21.8, -35.7]);
  void F;
  const doors = wallFace([-21.8, -35.7], [-19.5, -26.6]);
  for (const u of [2.2, 5.4])
    quad4(out, 'panel', doors.P(u, 0, 0.09), doors.P(u + 1.1, 0, 0.09), doors.P(u + 1.1, 2.3, 0.09), doors.P(u, 2.3, 0.09), BLUE);
  const box = (x, z, w, d, y, h, c) =>
    abox(out, 'panel', [x - w / 2, y - 0.1, z - d / 2], [x + w / 2, y + h, z + d / 2], c, { bottom: false });
  box(8.5, -33, 1.6, 1.2, 4.2, 0.7, PALE);
  box(2, -48, 2.4, 1.4, 4.2, 0.8, FELT);
  box(-3, -46, 1.2, 1.2, 4.2, 0.4, WHITE);
  box(9.5, -8, 1.3, 1.3, 4.2, 0.4, WHITE);
  box(12, -15, 1.3, 1.3, 4.2, 0.4, WHITE);
  box(3.5, 12, 3.2, 2.2, 8.3, 1.2, FELT);
  box(-2, 27, 1.8, 1.4, 7.4, 0.8, PALE);
  box(-9.5, -78, 2.6, 2.6, 5.4, 0.5, PALE);
  box(28, 78, 9, 4, 8, 1.6, FRAME);
  box(-44, 80, 6, 3.4, 8, 1.5, FRAME);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['brick', 'roof', 'glass', 'panel'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
