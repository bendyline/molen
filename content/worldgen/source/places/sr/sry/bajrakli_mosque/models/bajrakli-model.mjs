import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  rgb,
  tower,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.76 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.81 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.85 },
};

const stone = rgb('b6a98d');
const trim = rgb('ac9a80');
const eaves = rgb('70665b');
const copper = rgb('597764');
const roof = rgb('686660');
const dark = rgb('56483b');
const door = rgb('74533b');
const y = (h) => h + site.grade;
const a = Math.atan2(site.axis[1], site.axis[0]);
const towerProfile = (profile) => profile.map(([h, r]) => [y(h), r, r]);

function minaret(out, mesh, d) {
  extrude(mesh, 'stone', site.minaret, site.foundation, y(4.91), stone);
  const center = site.shaft;
  const sides = [8, 12, 16, 24][d];
  lathe(
    out,
    'stone',
    center,
    towerProfile([
      [2.8, 1.55],
      [4.82, 1.5],
      [5.14, 1.51],
      [5.73, 1.14],
      [14.92, 1.02],
      [15.32, 1.09],
    ]),
    sides,
    stone,
    { capTop: false, rotation: a },
  );
  lathe(
    out,
    'trim',
    center,
    towerProfile([
      [15.32, 1.09],
      [15.51, 1.16],
      [15.75, 1.35],
      [16.2, 1.57],
      [16.4, 1.63],
      [17.1, 1.6],
      [17.24, 1.54],
    ]),
    sides,
    trim,
    { rotation: a },
  );
  lathe(
    out,
    'stone',
    center,
    towerProfile([
      [17.01, 0.8],
      [20.48, 0.79],
      [20.67, 0.83],
    ]),
    sides,
    stone,
    { rotation: a },
  );
  lathe(
    out,
    'copper',
    center,
    towerProfile([
      [20.65, 0.78],
      [21.24, 0.65],
      [23.42, 0.14],
      [23.76, 0],
    ]),
    sides,
    copper,
  );
  if (d > 1) {
    const points = Array.from({ length: sides }, (_, i) => [
      center[0] + 1.6 * Math.cos(a + (i * 2 * Math.PI) / sides),
      center[1] + 1.6 * Math.sin(a + (i * 2 * Math.PI) / sides),
    ]);
    for (const W of courtyardWalls(points)) {
      fbox(out, 'trim', W, 0.02, W.length - 0.02, y(16.27), y(16.47), -0.035, 0.08, eaves);
    }
    const face = facade([center[0], center[1] - 0.8], [-1, 0]);
    opening(out, face, 0, y(17.22), 0.36, 1.42, {
      head: 'pointed',
      frameWidth: 0.045,
      frame: trim,
      glass: dark,
      sill: false,
    });
  }
}

function elevations(out, d) {
  for (const W of courtyardWalls(site.outline)) {
    if (W.length < 2.6) continue;
    const entrance = W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] < -0.94;
    fbox(out, 'trim', W, 0, W.length, y(6.66), y(6.91), -0.04, 0.19, eaves);
    if (d > 1) {
      fbox(out, 'trim', W, 0, W.length, y(0.26), y(0.4), -0.04, 0.14, trim);
      fbox(out, 'trim', W, 0, W.length, y(6.4), y(6.56), -0.03, 0.105, trim);
    }
    const pane = (x, b, w, h) =>
      opening(out, W, x, y(b), w, h, {
        head: 'pointed',
        rise: w * 0.63,
        frameWidth: d > 1 ? 0.13 : 0,
        frameDepth: 0.115,
        frame: trim,
        glass: dark,
        mullions: d > 1 ? 1 : 0,
        transoms: d > 2 ? 3 : 0,
        sill: d > 1,
      });
    if (entrance) {
      const u = W.length * 0.44;
      opening(out, W, u, y(0.43), 1.36, 3.02, {
        head: 'pointed',
        rise: 0.63,
        glassSlot: 'timber',
        glass: door,
        frameWidth: d > 1 ? 0.17 : 0,
        frame: trim,
        mullions: d > 1 ? 1 : 0,
        sill: false,
      });
      pane(u - 2.23, 1.44, 0.94, 2.72);
      pane(u + 2.23, 1.44, 0.94, 2.72);
      for (let i = 0; i < 3; i++)
        fbox(
          out,
          'trim',
          W,
          u - 1.18 - i * 0.1,
          u + 1.18 + i * 0.1,
          y(0),
          y(0.43 - 0.121 * i),
          i * 0.25,
          (i + 1) * 0.25,
          rgb('72786a'),
        );
    } else {
      pane(W.length * 0.39, 2.16, 1.03, 2.65);
      pane(W.length * 0.61, 2.16, 1.03, 2.65);
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'stone', site.outline, site.foundation, y(6.72), stone, {
    topSlot: 'roof',
    topColor: roof,
  });
  const drumRadius = 6.57;
  const rotation = a + Math.PI / 8;
  tower(mesh, 'stone', site.dome, drumRadius, 8, y(6.69), y(10.02), stone, { rotation });
  const profile = [
    [9.91, 6.57],
    [10.1, 6.63],
    [10.27, 6.54],
    [10.39, 6.29],
  ];
  lathe(out, 'trim', site.dome, towerProfile(profile), 8, eaves, { capTop: false, rotation });
  const top = [
    [10.38, 6.28],
    [10.77, 5.61],
    [11.51, 4.31],
    [12.11, 2.64],
    [12.42, 0.9],
    [12.47, 0],
  ];
  lathe(out, 'roof', site.dome, towerProfile(top), d < 2 ? 8 : 24, roof, { rotation });
  if (d) {
    elevations(out, d);
    const rim = Array.from({ length: 8 }, (_, i) => [
      site.dome[0] + drumRadius * Math.cos(rotation + (i * Math.PI) / 4),
      site.dome[1] + drumRadius * Math.sin(rotation + (i * Math.PI) / 4),
    ]);
    for (const W of courtyardWalls(rim))
      opening(out, W, W.length / 2, y(7.43), 0.83, 1.94, {
        head: 'pointed',
        rise: 0.48,
        glass: dark,
        frame: trim,
        frameWidth: d > 1 ? 0.114 : 0,
        sill: d > 1,
      });
  }
  minaret(out, mesh, d);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
