/** pale walls and carved light wells around the central open court */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.79, metallic: 0.1 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.12 },
};

const stone = rgb('d9d8cb');
const edge = rgb('cecec1');
const light = rgb('e1dfd3');
const roof = rgb('adada3');
const shade = rgb('b6b7ae');
const pave = rgb('aead9f');
const dark = rgb('505a59');
const inner = rgb('647471');
const seam = rgb('bcbdb3');
const levels = {
  skyline: { bays: 5, bands: 0, glass: 4, spokes: 0 },
  district: { bays: 8, bands: 2, glass: 6, spokes: 0 },
  street: { bays: 14, bands: 5, glass: 8, spokes: 8 },
  closeup: { bays: 20, bands: 7, glass: 12, spokes: 14 },
};

const c = { loX: -9.8, hiX: 7.4, loZ: -7.6, hiZ: 7.0, eave: 14.26 };

function gallery(out) {
  abox(out, 'paving', [-40.9, 0, -27.4], [40.9, 0.51, 27.5], pave);
  abox(out, 'stone', [-40.5, 0.5, -27], [c.loX, c.eave, 19.64], stone);
  abox(out, 'stone', [c.hiX, 0.5, -27], [40.5, c.eave, 19.64], edge);
  abox(out, 'stone', [c.loX, 0.5, -27], [c.hiX, c.eave, c.loZ], stone);
  abox(out, 'stone', [c.loX, 0.5, c.hiZ], [c.hiX, c.eave, 19.65], stone);
  abox(out, 'stone', [-40.5, 0.49, 19.64], [-10.82, c.eave, 27], light);
  abox(out, 'stone', [12.68, 0.49, 19.64], [40.5, 14.75, 27], stone);
  abox(out, 'stone', [-10.82, 9.13, 19.64], [12.68, c.eave, 27], stone);
  abox(out, 'roof', [-39.99, 14.25, -26.57], [39.92, 14.43, -8.15], roof);
  abox(out, 'roof', [8.18, 14.25, -8.16], [39.89, 14.43, 18.37], roof);
  abox(out, 'roof', [-39.82, 14.25, -8.16], [-10.66, 14.43, 18.63], roof);
  abox(out, 'roof', [-10.67, 14.25, 7.53], [8.2, 14.43, 18.37], roof);
  for (const x of [c.loX, c.hiX]) {
    abox(out, 'stone', [x - 0.32, 14.23, c.loZ - 0.26], [x + 0.32, 14.78, c.hiZ + 0.26], stone);
  }
  for (const z of [c.loZ, c.hiZ]) {
    abox(out, 'stone', [c.loX, 14.23, z - 0.3], [c.hiX, 14.78, z + 0.3], stone);
  }
}

function courtyard(out, options) {
  const faces = [
    [facade([c.loX, c.loZ], [1, 0]), c.hiX - c.loX],
    [facade([c.hiX, c.loZ], [0, 1]), c.hiZ - c.loZ],
    [facade([c.hiX, c.hiZ], [-1, 0]), c.hiX - c.loX],
    [facade([c.loX, c.hiZ], [0, -1]), c.hiZ - c.loZ],
  ];
  for (const [F, w] of faces) {
    fbox(out, 'glass', F, 0.02, w - 0.02, 0.69, 14.1, 0.01, 0.063, inner);
    const pitch = w / options.glass;
    for (let i = 0; i <= options.glass; i++) {
      const x = i * pitch;
      fbox(out, 'trim', F, x - 0.045, x + 0.045, 0.7, 14.15, 0.068, 0.13, shade);
    }
    for (const y of [3.6, 8.75]) {
      fbox(out, 'stone', F, 0, w, y - 0.049, y + 0.049, 0.063, 0.121, shade);
    }
    if (options.spokes) {
      for (let i = 0; i < options.spokes; i++) {
        const x = ((i + 0.5) * w) / options.spokes;
        const y = 6.25 + ((7 * i) % 5) * 1.26;
        quad4(
          out,
          'trim',
          F.P(x - 0.28, y, 0.14),
          F.P(x, y - 0.19, 0.14),
          F.P(x + 0.28, y, 0.14),
          F.P(x, y + 0.19, 0.14),
          seam,
        );
      }
    }
  }
  abox(out, 'paving', [c.loX, 0.51, c.loZ], [c.hiX, 0.57, c.hiZ], pave);
}

function arrival(out, options) {
  abox(out, 'paving', [-19, 0, 26.4], [19, 0.32, 36.0], pave);
  const P = (x, y, z) => [x, y, z];
  const x0 = -10.71;
  const x1 = 12.58;
  quad4(
    out,
    'stone',
    P(x0, 8.0, 22.1),
    P(x1, 8.0, 22.1),
    P(x1, 7.8, 28.4),
    P(x0, 7.8, 29.2),
    shade,
  );
  quad4(
    out,
    'stone',
    P(x0, 7.8, 29.2),
    P(x1, 7.8, 28.4),
    P(x1, 9.27, 28.4),
    P(x0, 9.27, 29.2),
    light,
  );
  quad4(
    out,
    'stone',
    P(x0, 9.27, 29.2),
    P(x1, 9.27, 28.4),
    P(x1, 9.27, 22.0),
    P(x0, 9.27, 22.0),
    stone,
  );
  quad4(
    out,
    'stone',
    P(x0, 8.0, 22.1),
    P(x0, 7.8, 29.2),
    P(x0, 9.27, 29.2),
    P(x0, 9.27, 22.0),
    edge,
  );
  quad4(
    out,
    'stone',
    P(x1, 7.8, 28.4),
    P(x1, 8.0, 22.1),
    P(x1, 9.27, 22.0),
    P(x1, 9.27, 28.4),
    edge,
  );
  const F = facade([x0, 20.2], [1, 0]);
  const width = x1 - x0;
  fbox(out, 'glass', F, 0.05, width - 0.05, 0.55, 8.42, 0.04, 0.13, dark);
  for (const y of [2.8, 5.34]) {
    fbox(out, 'trim', F, 0, width, y - 0.043, y + 0.043, 0.134, 0.212, shade);
  }
  const pitch = width / options.glass;
  for (let i = 0; i < options.glass; i++) {
    const x = (i + 0.54) * pitch;
    fbox(out, 'trim', F, x - 0.055, x + 0.055, 0.54, 8.42, 0.136, 0.2, seam);
  }
}

function roofForms(out, options) {
  const a = [-32.5, 14.3, 10.32];
  const b = [-12.7, 14.3, 14.9];
  const c = [-12.2, 14.3, 25.39];
  const d = [-40.4, 14.3, 25.39];
  const ridge = [-27.4, 17.9, 22.8];
  tri(out, 'stone', a, d, ridge, edge);
  tri(out, 'roof', a, ridge, b, roof);
  tri(out, 'stone', b, ridge, c, stone);
  tri(out, 'stone', d, c, ridge, light);

  for (const side of [-1, 1]) {
    const F = side > 0 ? facade([40.51, 22.4], [0, -1]) : facade([34.5, -27.015], [-1, 0]);
    for (let i = 0; i < 3; i++) {
      const x = 8.55 + i * 8.51;
      const y = 12.85 - 0.22 * (i % 2);
      quad4(
        out,
        'glass',
        F.P(x, y, 0.026),
        F.P(x + 3.4, y + 0.17, 0.026),
        F.P(x + 3.65, 14.16, 0.026),
        F.P(x - 0.45, 14.16, 0.026),
        dark,
      );
      tri(out, 'stone', F.P(x - 0.9, y, 0.024), F.P(x, y, 0.27), F.P(x - 0.45, 14.14, 0.27), light);
      fbox(out, 'stone', F, x - 0.77, x + 3.93, 14.12, 14.33, 0, 0.27, stone);
    }
  }
  const rear = facade([-40.51, -26.9], [0, 1]);
  for (const x of [7.4, 23.94, 36.3]) {
    fbox(out, 'glass', rear, x, x + 0.47, 3.09, 11.93, 0.025, 0.069, dark);
  }

  if (!options.bands) return;
  const facades = [
    [facade([-40.5, 27], [1, 0]), 81, 30.0, 53.1],
    [facade([40.5, 26.99], [0, -1]), 54, 0, 0],
    [facade([40.5, -27], [-1, 0]), 81, 0, 0],
    [facade([-40.5, -27], [0, 1]), 54, 0, 0],
  ];
  for (const [F, run, left, right] of facades) {
    for (let i = 1; i <= options.bands; i++) {
      const y = (12.53 * i) / (options.bands + 1);
      if (left > 0 && y < 9.13) {
        fbox(out, 'stone', F, 0, left, y, y + 0.014, 0.004, 0.025, seam);
        fbox(out, 'stone', F, right, run, y, y + 0.014, 0.004, 0.025, seam);
      } else fbox(out, 'stone', F, 0, run, y, y + 0.014, 0.003, 0.025, seam);
    }
    for (let i = 1; i < options.bays; i++) {
      const x = (run * i) / options.bays;
      const y = x >= left && x <= right && left > 0 ? 9.29 : 0.63;
      fbox(out, 'stone', F, x - 0.012, x + 0.012, y, 13.8, 0.006, 0.026, seam);
    }
  }
}

function build(out, options) {
  gallery(out);
  courtyard(out, options);
  roofForms(out, options);
  arrival(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
