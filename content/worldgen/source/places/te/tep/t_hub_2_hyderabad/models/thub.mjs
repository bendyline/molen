/** Steel cantilevers and checker-panel rainscreen on Hyderabad's Phase II incubator. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.59 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.16, roughness: 0.36 },
  pavement: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.84 },
};

const light = rgb('b6bcbc');
const concrete = rgb('a7aeb1');
const soffit = rgb('7d8587');
const glazing = rgb('415960');
const mullion = rgb('8c989b');
const darkerGlass = rgb('354a52');
const roof = rgb('7d8683');
const paving = rgb('a6a69b');
const panels = ['b0b5b6', 'bbc0be', 'a9b1b1', 'c5c7c2', '95a1a2', 'bdc6c3'].map(rgb);

function faceAt(out, slot, frame, from, to, bottom, top, offset, tint) {
  const [isEnd, positive, center, plane] = frame;
  const sign = positive ? 1 : -1;
  const p = (u, y) =>
    isEnd ? [center + u, y, plane + sign * offset] : [plane + sign * offset, y, center + u];
  const loop = [p(from, bottom), p(to, bottom), p(to, top), p(from, top)];
  if (isEnd !== positive) loop.reverse();
  quad(out, slot, loop, normalFor(loop[0], loop[1], loop[2]), tint);
}

function wrap(width, x, z0, z1) {
  const z = (z0 + z1) * 0.5;
  return [
    { frame: [true, true, x, z1], span: width },
    { frame: [true, false, x, z0], span: width },
    { frame: [false, true, z, x + width / 2], span: z1 - z0 },
    { frame: [false, false, z, x - width / 2], span: z1 - z0 },
  ];
}

function core(out, detail) {
  box(out, 'pavement', [-30.4, 0, -26], [30.4, 0.62, 28.5], paving);
  box(out, 'pavement', [-13.1, 0.07, 24.68], [13.1, 0.51, 33.35], paving);
  box(out, 'glass', [-18.55, 0.55, -16.5], [18.55, 20.8, 18.1], glazing);
  for (const x of [-16.5, 16.5]) {
    for (const z of [-13.5, 13.5]) {
      box(out, 'concrete', [x - 3.7, 0.54, z - 3.0], [x + 3.7, 34.7, z + 3.0], concrete);
    }
  }
  for (const { frame, span } of wrap(37.12, 0, -16.52, 18.12)) {
    for (let y = 5.1; y < 19; y += 4.38)
      faceAt(out, 'metal', frame, -span / 2, span / 2, y, y + 0.35, 0.04, soffit);
    for (let x = -span / 2 + 0.2; x < span / 2 - 0.2; x += detail.pitch * 1.4) {
      faceAt(out, 'metal', frame, x, x + 0.095, 0.8, 19.15, 0.06, mullion);
    }
  }
  if (detail.pitch <= 4.5) {
    for (const x of [-9.8, -3.3, 3.3, 9.8])
      box(out, 'concrete', [x - 0.34, 0.62, 20.42], [x + 0.34, 8.2, 21.08], concrete);
    box(out, 'metal', [-12, 7.83, 16.2], [12, 8.32, 25.0], soffit);
  }
}

function wing(out, detail, data) {
  const { width, x, z0, z1, base, height, band, phase } = data;
  const top = base + height;
  const half = width / 2;
  box(out, 'metal', [x - half, base, z0], [x + half, base + 0.85, z1], soffit);
  box(
    out,
    'glass',
    [x - half + 0.16, base + 0.81, z0 + 0.16],
    [x + half - 0.16, top - 0.84, z1 - 0.16],
    band ? glazing : darkerGlass,
  );
  box(out, 'concrete', [x - half, top - 0.9, z0], [x + half, top, z1], light);
  for (const { frame, span } of wrap(width, x, z0, z1)) {
    const margin = 0.2;
    const from = -span / 2 + margin;
    const to = span / 2 - margin;
    const y0 = base + 0.55;
    const y1 = top - 0.58;
    if (!detail.cladding) {
      faceAt(out, 'metal', frame, from, to, y0, y0 + height * 0.32, -0.1, light);
      faceAt(out, 'metal', frame, from, to, y1 - height * 0.24, y1, -0.1, concrete);
      continue;
    }
    const columns = Math.round(span / detail.pitch);
    const step = (to - from) / columns;
    for (let i = 0; i < columns; i++) {
      const u = from + i * step;
      const n = (i + phase * 2) % panels.length;
      const gap = detail.pitch <= 3.3 ? 0.085 : 0.035;
      faceAt(
        out,
        'metal',
        frame,
        u + gap,
        u + step - gap,
        y0,
        y0 + height * 0.28,
        0.023,
        panels[n],
      );
      faceAt(
        out,
        'metal',
        frame,
        u + gap,
        u + step - gap,
        y1 - height * 0.26,
        y1,
        0.035,
        panels[(n + 2) % panels.length],
      );
      if ((i + phase) % 3 !== 0) {
        faceAt(
          out,
          'metal',
          frame,
          u + gap,
          u + step * 0.42,
          y0 + height * 0.28,
          y0 + height * 0.44,
          0.023,
          panels[(n + 3) % panels.length],
        );
      }
      faceAt(
        out,
        'metal',
        frame,
        u,
        u + 0.085,
        y0 + height * 0.26,
        y1 - height * 0.24,
        -0.09,
        mullion,
      );
    }
    faceAt(
      out,
      'metal',
      frame,
      from,
      to,
      base + height * 0.51,
      base + height * 0.51 + 0.28,
      -0.1,
      soffit,
    );
  }
  if (detail.pitch <= 4.5) {
    for (let u = -half + 2.2; u < half - 1.5; u += detail.pitch * 1.2) {
      beam(out, 'metal', [u + x, base, z0], [u + x, base, z1], 0.17, 0.12, soffit);
    }
  }
}

function rooftop(out, detail) {
  box(out, 'roof', [-24, 43.99, -17.0], [24.2, 44.12, 16.3], roof);
  box(out, 'concrete', [-9.5, 44.0, -12.5], [2.8, 45.6, -5.95], concrete);
  box(out, 'glass', [5.3, 43.99, -14.9], [16.4, 45, 9.5], darkerGlass);
  if (detail.pitch > 4.5) return;
  for (let z = -13; z <= 8; z += 3.2)
    box(out, 'metal', [5.1, 44.96, z], [16.55, 45.06, z + 0.14], soffit);
  for (const x of [-23.68, 23.98])
    box(out, 'metal', [x, 44.03, -17.09], [x + 0.12, 44.82, 16.29], mullion);
}

function build(out, detail) {
  core(out, detail);
  wing(out, detail, {
    width: 46,
    x: -0.5,
    z0: -49.5,
    z1: 44.1,
    base: 11.7,
    height: 8.8,
    band: true,
    phase: 0,
  });
  wing(out, detail, {
    width: 58,
    x: 0.5,
    z0: -22.5,
    z1: 25.2,
    base: 19.9,
    height: 8.9,
    band: true,
    phase: 1,
  });
  wing(out, detail, {
    width: 42,
    x: 2.0,
    z0: -50.8,
    z1: 41.4,
    base: 27.8,
    height: 9.1,
    band: false,
    phase: 2,
  });
  wing(out, detail, {
    width: 48.5,
    x: 0.225,
    z0: -17.1,
    z1: 16.5,
    base: 36.2,
    height: 7.8,
    band: true,
    phase: 3,
  });
  rooftop(out, detail);
}

export const buildSkyline = (out) => build(out, { pitch: 11, cladding: false });
export const buildDistrict = (out) => build(out, { pitch: 8.4, cladding: true });
export const buildStreet = (out) => build(out, { pitch: 4.4, cladding: true });
export const buildCloseup = (out) => build(out, { pitch: 2.9, cladding: true });
