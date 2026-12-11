/** Measured masses and an original medium-fi façade for the Aché Cultural complex. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import authoring from '../authoring.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.82 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.62 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.52, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.24 },
  colored: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.68 },
};

const colors = {
  concrete: rgb('b6b4ac'), shadow: rgb('3f5056'), panel: rgb('c6c3b9'), soffit: rgb('85827e'),
  red: rgb('88595d'), cool: rgb('46626c'), dark: rgb('383c46'), steel: rgb('b5b0ab'),
  blue: rgb('655aaa'), violet: rgb('956989'), wine: rgb('984a56'), roof: rgb('6a6a67'),
};
const [main, gallery, cultural, lower] = authoring.layout.parts;

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function scale(part, factor, stride) {
  const [cx, cz] = part.centroid;
  const selected = part.ring.filter((_, index) => index % stride === 0);
  const area = selected.reduce((sum, [x, z], i) => {
    const [nx, nz] = selected[(i + 1) % selected.length];
    return sum + x * nz - nx * z;
  }, 0);
  const ring = area < 0 ? selected.reverse() : selected;
  return ring.map(([x, z]) => [cx + (x - cx) * factor, cz + (z - cz) * factor]);
}

function skin(out, slot, below, above, bottom, top, colorAt) {
  for (let i = 0; i < below.length; i++) {
    const next = (i + 1) % below.length;
    const point = ([x, z], y) => [x, y, z];
    const points = [point(below[next], bottom), point(below[i], bottom), point(above[i], top), point(above[next], top)];
    const normal = normalFor(...points.slice(0, 3));
    quad(out, slot, points, normal, colorAt(normal, i));
  }
}

function office(out, detail) {
  const stride = detail === 'skyline' ? 3 : detail === 'district' ? 2 : 1;
  prism(out, 'concrete', scale(main, 1.0, stride), -4.5, 5.15, colors.dark);
  prism(out, 'colored', scale(main, 1.0, stride), 5.13, 25.7, colors.blue);
  const baseFaces = scale(main, 1.018, stride);
  for (const [bottom, top, tint] of [[9.1, 12.2, colors.wine], [14.0, 17.1, colors.dark], [19.4, 22.5, colors.violet]]) {
    skin(out, 'colored', baseFaces, baseFaces, bottom, top,
      ([nx, , nz]) => nz > 0.15 || nx > 0.4 ? tint : colors.blue);
  }
  const glassStart = 25.65;
  const glassTop = main.height - 2.15;
  const floors = detail === 'skyline' ? 4 : detail === 'district' ? 11 : 22;
  const shell = t => scale(main, 0.885 - t * 0.045, stride);
  const facade = ([nx, , nz], index) => {
    const warm = nz > 0.22 || nx < -0.6;
    const tint = warm ? colors.red : colors.cool;
    return tint.map(value => value * (0.83 + (index % 5) * 0.049));
  };
  for (let i = 0; i < floors; i++) {
    const t = i / floors, next = (i + 1) / floors;
    const y = glassStart + t * (glassTop - glassStart);
    const top = glassStart + next * (glassTop - glassStart);
    const ring = shell(t), upper = shell(next);
    skin(out, 'glass', ring, upper, y + 0.17, top, facade);
    prism(out, 'steel', scale(main, 0.889 - t * 0.045, stride), y, y + 0.19, colors.steel,
      { top: false, bottom: false });
  }
  prism(out, 'roof', shell(1), glassTop, main.height - 0.65, colors.roof);
  const [x, z] = main.centroid;
  box(out, 'steel', [x - 5.2, main.height - 0.69, z + 6.3], [x + 5.2, main.height, z + 17], colors.steel);
}

function smallerTower(out, detail) {
  const stride = detail === 'skyline' ? 2 : 1;
  prism(out, 'concrete', scale(lower, 0.96, stride), -4.5, 7.55, colors.concrete);
  const floors = detail === 'skyline' ? 3 : 6;
  const bottom = 7.5, top = lower.height - 0.48;
  const ring = t => scale(lower, 0.68 + t * 0.32, stride);
  for (let floor = 0; floor < floors; floor++) {
    const a = floor / floors, b = (floor + 1) / floors;
    const y = bottom + (top - bottom) * a;
    const height = (top - bottom) / floors;
    skin(out, 'panel', ring(a), ring(b), y, y + height, () => colors.panel);
    const band = scale(lower, 0.691 + a * 0.32 + 0.12 / floors, stride);
    skin(out, 'glass', band, scale(lower, 0.691 + a * 0.32 + 0.29 / floors, stride),
      y + height * 0.34, y + height * 0.85, ([nx, , nz]) => nz > 0.1 || nx < 0 ? colors.shadow : colors.concrete);
  }
  prism(out, 'roof', ring(1), top, lower.height, colors.roof);
}

function auditorium(out, detail) {
  const stride = detail === 'skyline' ? 2 : 1;
  prism(out, 'panel', scale(gallery, 1, stride), -4.5, gallery.height, colors.panel);
  prism(out, 'colored', scale(cultural, 1, stride), -4.5, cultural.height, colors.blue);
  const frontColor = ([nx, , nz], tint) => nx > 0.08 || nz > 0.15 ? tint : colors.blue;
  for (const [bottom, top, tint] of [[8.1, 12.2, colors.wine], [13.8, 16.9, colors.blue], [19.7, 23.7, colors.violet]]) {
    const wall = scale(cultural, 1.012, stride);
    skin(out, 'colored', wall, scale(cultural, 1.016, stride), bottom, top, normal => frontColor(normal, tint));
  }
}

function entrance(out, detail) {
  const count = detail === 'skyline' ? 12 : detail === 'district' ? 24 : 46;
  const data = x => {
    const t = (x + 33.5) / 48;
    const z = 21.6 + 2.5 * Math.sin(t * Math.PI);
    const arch = 5.35 * Math.sqrt(Math.max(0, 1 - (x / 8.45) ** 2));
    const wave = Math.max(arch + 1.05, 5.9 + 3.6 * Math.sin(t * 1.43 * Math.PI + 0.22));
    return { x, z, wave, arch };
  };
  for (let i = 0; i < count; i++) {
    const a = data(-33.5 + 48 * i / count);
    const b = data(-33.5 + 48 * (i + 1) / count);
    const rim = item => [item.x, item.wave, item.z];
    const bottom = item => [item.x, item.arch || -4.2, item.z];
    const under = item => [item.x, item.arch || -4.2, item.z - 2.2];
    face(out, 'concrete', [bottom(a), bottom(b), rim(b), rim(a)], colors.concrete);
    face(out, 'base', [under(a), under(b), bottom(b), bottom(a)], colors.soffit);
    face(out, 'concrete', [rim(a), rim(b), [b.x,b.wave,b.z-2.2], [a.x,a.wave,a.z-2.2]], colors.panel);
  }
  box(out, 'glass', [-8.5, -4.2, 15.1], [8.5, 5.75, 15.23], colors.shadow);
  if (detail === 'skyline') return;
  for (const x of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) {
    box(out, 'steel', [x, 0.13, 15.2], [x + 0.09, 4.6, 15.36], colors.steel);
  }
}

function complex(out, detail) {
  auditorium(out, detail);
  office(out, detail);
  smallerTower(out, detail);
  entrance(out, detail);
}

export const buildModel = out => complex(out, 'master');
export const buildDistrict = out => complex(out, 'district');
export const buildSkyline = out => complex(out, 'skyline');
