/** International Style cruciform office tower above its immediate esplanade frontage. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skin: { graph: 'metal_stainless_beadblasted', slot: 'wall', roughness: 0.53, metallic: 0.25 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.19 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.87, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.81, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray office glazing',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.09,
  },
};
const pane = [0.19, 0.29, 0.32];
const pale = [0.63, 0.65, 0.635];
const trim = [0.49, 0.53, 0.53];
const stone = [0.55, 0.53, 0.49];
const roof = [0.25, 0.27, 0.27];
const wing = 39;
const arm = 12.75;
const top = 188;

function crossBox(out, slot, span, stem, bottom, upper, tint) {
  box(out, slot, [-span, bottom, -stem], [span, upper, stem], tint);
  box(out, slot, [-stem, bottom, -span], [stem, upper, -stem], tint);
  box(out, slot, [-stem, bottom, stem], [stem, upper, span], tint);
}
function facing(out, slot, a, b, low, high, tint) {
  const points = [
    [b[0], low, b[1]],
    [a[0], low, a[1]],
    [a[0], high, a[1]],
    [b[0], high, b[1]],
  ];
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function envelope(out, level) {
  const heightStart = 8.4,
    heightEnd = 182.3;
  const floors = level === 'master' ? 46 : level === 'district' ? 24 : 9;
  const perimeter = [
    [-arm, -wing],
    [arm, -wing],
    [arm, -arm],
    [wing, -arm],
    [wing, arm],
    [arm, arm],
    [arm, wing],
    [-arm, wing],
    [-arm, arm],
    [-wing, arm],
    [-wing, -arm],
    [-arm, -arm],
  ];
  crossBox(out, 'glass', wing, arm, heightStart, heightEnd, pane);
  for (let side = 0; side < perimeter.length; side++) {
    const [a, b] = [perimeter[side], perimeter[(side + 1) % perimeter.length]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const normal = [dz / length, -dx / length];
    const line = (t, offset = 0.055) => [
      a[0] + dx * t + normal[0] * offset,
      a[1] + dz * t + normal[1] * offset,
    ];
    const bays = level === 'master' ? 13 : level === 'district' ? 9 : 4;
    for (let i = 0; i <= bays; i++) {
      const t = i / bays,
        width = (i === 0 || i === bays ? 0.36 : 0.13) / length;
      facing(
        out,
        'skin',
        line(Math.max(0, t - width)),
        line(Math.min(1, t + width)),
        heightStart,
        heightEnd,
        pale,
      );
    }
    for (let row = 1; row < floors; row++) {
      const y = heightStart + ((heightEnd - heightStart) * row) / floors;
      facing(out, 'frame', line(0, 0.03), line(1, 0.03), y - 0.19, y + 0.19, trim);
    }
    facing(out, 'frame', line(0, 0.07), line(1, 0.07), 179.1, 182.6, trim);
    facing(out, 'skin', line(0, 0.07), line(1, 0.07), 182.4, 184.2, pale);
  }
  crossBox(out, 'roof', wing, arm, 182.3, 184.4, roof);
  crossBox(out, 'frame', 12.8, 5.3, 184.4, top, trim);
}

function base(out, level) {
  crossBox(out, 'plinth', 40.8, 15.2, 0, 1.4, stone);
  crossBox(out, 'glass', 38.8, 12.55, 1.4, 8.4, [0.29, 0.39, 0.41]);
  crossBox(out, 'skin', 39.3, 13.1, 7.8, 8.6, trim);
  box(out, 'plinth', [-10.5, 0, 37], [10.5, 0.4, 43], stone);
  box(out, 'frame', [-9.5, 5.7, 37], [9.5, 6.05, 43.5], trim);
  for (const x of [-12.2, -8.5, -5.3, -2.7, 2.7, 5.3, 8.5, 12.2])
    box(out, 'skin', [x - 0.13, 1.2, 39], [x + 0.13, 7.9, 39.34], pale);
  if (level === 'master')
    for (const x of [-6, -2.1, 2.1, 6]) {
      box(out, 'frame', [x - 0.9, 1.4, 40.01], [x + 0.9, 4.3, 40.15], trim);
      box(out, 'glass', [x - 0.78, 1.52, 40.15], [x + 0.78, 4.13, 40.22], pane);
    }
}
function build(out, level) {
  envelope(out, level);
  base(out, level);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
