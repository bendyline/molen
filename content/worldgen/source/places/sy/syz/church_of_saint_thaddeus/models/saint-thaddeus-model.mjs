import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  basalt: { slot: 'wall', graph: 'stone_basalt', roughness: 0.96 },
  fieldstone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.83 },
};
const colors = {
  limestone: rgb('c7bda5'),
  basalt: rgb('676461'),
  fieldstone: rgb('958872'),
  roof: rgb('a5a49c'),
  trim: rgb('b3a088'),
  recess: rgb('4e504b'),
  darkTrim: rgb('9f8c72'),
  slateDark: rgb('7e7e77'),
};
const y = (height) => site.grade + height;
const spans = (ring) => outwardRing(ring).map((a, i, r) => wallFace(a, r[(i + 1) % r.length]));
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const inPlan = ([x, , z]) => [x, z];
const azimuth = Math.atan2(site.frame.axis[1], site.frame.axis[0]);

function niche(out, wall, u, bottom, width, height, level, dark) {
  const tint = dark ? colors.darkTrim : colors.trim;
  if (level <= 1) {
    const h = width * 0.5,
      p = (x, z) => wall.P(u + x, y(bottom + z), 0.036);
    quad4(out, 'recess', p(-h, 0), p(h, 0), p(h, height - h), p(-h, height - h), colors.recess);
    tri(out, 'recess', p(-h, height - h), p(h, height - h), p(0, height), colors.recess);
    return;
  }
  opening(out, wall, u, y(bottom), width, height, {
    head: 'round',
    glassSlot: 'recess',
    frameSlot: 'trim',
    glass: colors.recess,
    frame: tint,
    frameWidth: level === 3 ? 0.22 : 0.15,
    frameDepth: 0.125,
    d: 0.055,
    sill: level === 3,
  });
  if (level === 3) {
    const r = width * 0.5,
      base = bottom - 0.19;
    fbox(
      out,
      'trim',
      wall,
      u - r - 0.34,
      u - r - 0.23,
      y(base),
      y(bottom + height * 0.67),
      0.014,
      0.16,
      tint,
    );
    fbox(
      out,
      'trim',
      wall,
      u + r + 0.23,
      u + r + 0.34,
      y(base),
      y(bottom + height * 0.67),
      0.014,
      0.16,
      tint,
    );
  }
}

function body(out, mesh, ring, wallTop, ridge, dark, level, across = false) {
  const slot = dark ? 'basalt' : 'limestone',
    stone = colors[slot],
    tint = dark ? colors.darkTrim : colors.trim;
  extrude(mesh, slot, ring, site.foundation, y(wallTop), stone, { top: false });
  const a = across ? mix(ring[0], ring[1], 0.5) : mix(ring[0], ring[3], 0.5);
  const b = across ? mix(ring[3], ring[2], 0.5) : mix(ring[1], ring[2], 0.5);
  const width = Math.hypot(
    ...(across ? ring[0].map((x, i) => x - ring[1][i]) : ring[0].map((x, i) => x - ring[3][i])),
  );
  gableRoof(
    out,
    'roof',
    a,
    b,
    width,
    y(wallTop - 0.035),
    y(ridge),
    dark ? colors.slateDark : colors.roof,
    { overhang: level === 0 ? 0.12 : 0.27, endSlot: slot, endColor: stone },
  );
  for (const S of spans(ring)) {
    const L = S.length;
    if (level === 0) {
      niche(out, S, L * 0.5, wallTop * 0.32, 1.15, wallTop * 0.4, level, dark);
      continue;
    }
    for (const [h, thickness] of [
      [0.44, 0.28],
      [wallTop - 0.54, 0.21],
      [wallTop - 0.14, 0.22],
    ])
      fbox(out, 'trim', S, 0, L, y(h), y(h + thickness), -0.032, 0.12, tint);
    const bays = Math.max(1, Math.round(L / 4.79));
    for (let i = 0; i < bays; i++) {
      const u = (L * (i + 0.5)) / bays,
        wide = i === Math.floor(bays * 0.5);
      niche(
        out,
        S,
        u,
        wallTop * (wide ? 0.3 : 0.46),
        wide ? 1.24 : 0.7,
        wide ? wallTop * 0.42 : wallTop * 0.25,
        level,
        dark,
      );
    }
    if (level < 2) continue;
    for (const h of [0.21, 0.43, 0.66, 0.83].map((q) => wallTop * q)) {
      if (!dark && level < 3) continue;
      fbox(out, 'trim', S, 0, L, y(h), y(h + (dark ? 0.165 : 0.075)), -0.029, 0.017, tint);
    }
  }
}

function drum(out, mesh, { center, radius, body, shoulder, crest, type }, level) {
  const dark = type === 'basalt',
    slot = dark ? 'basalt' : 'limestone',
    stone = colors[slot];
  const sides = level === 0 ? 8 : 12;
  const ring = Array.from({ length: sides }, (_, i) => {
    const theta = azimuth + Math.PI / sides - (i * Math.PI * 2) / sides;
    return [center[0] + radius * Math.cos(theta), center[1] + radius * Math.sin(theta)];
  });
  extrude(mesh, slot, ring, y(body - 0.22), y(shoulder + 0.031), stone);
  const courses = dark ? 6 : 3,
    height = shoulder - body;
  for (let i = 1; i <= courses; i++) {
    const h = (i * height) / courses;
    const w = i === courses ? 0.21 : dark ? 0.27 : 0.095;
    const r = radius + (i === courses ? 0.144 : 0.024),
      tint = dark ? colors.darkTrim : colors.trim;
    lathe(
      out,
      'trim',
      center,
      [
        [y(body + h - w), r, r],
        [y(body + h + 0.006), r, r],
      ],
      sides,
      tint,
      { rotation: azimuth + Math.PI / sides, capTop: false },
    );
  }
  const faces = spans(ring);
  for (const [i, S] of faces.entries()) {
    if (i % 2 === 1) continue;
    niche(
      out,
      S,
      S.length * 0.5,
      body + height * 0.28,
      dark ? 0.59 : 0.81,
      height * 0.48,
      level,
      dark,
    );
  }
  const rotation = azimuth + Math.PI / sides;
  const profile = [
    [shoulder - 0.045, radius + 0.154],
    [shoulder + 0.32, radius + 0.155],
    [shoulder + 0.61, radius * 0.963],
    [crest - 0.386, radius * 0.072],
    [crest, 0.031],
  ];
  lathe(
    out,
    'roof',
    center,
    profile.map(([h, r]) => [y(h), r, r]),
    sides,
    dark ? colors.slateDark : colors.roof,
    { rotation },
  );
  if (level >= 2) {
    const [x, z] = center;
    for (let i = 0; i < sides; i++) {
      const a = rotation + (i * 2 * Math.PI) / sides;
      const p = (r, h, d) => [x + Math.cos(a + d) * r, y(h), z + Math.sin(a + d) * r];
      tri(
        out,
        'trim',
        p(radius * 0.981, shoulder + 0.58, -0.013),
        p(radius * 0.981, shoulder + 0.58, 0.013),
        p(radius * 0.106, crest - 0.55, 0),
        colors.trim,
      );
    }
  }
  const F = wallFace([center[0] - 0.61, center[1]], [center[0] + 0.61, center[1]]);
  fbox(
    out,
    'trim',
    F,
    0.559,
    0.659,
    y(crest - 0.012),
    y(crest + 0.78),
    -0.063,
    0.063,
    colors.trim,
    { bottom: true },
  );
  fbox(out, 'trim', F, 0.32, 0.9, y(crest + 0.435), y(crest + 0.546), -0.063, 0.063, colors.trim, {
    bottom: true,
  });
}

function porch(out, mesh, level) {
  const ring = site.church.entry;
  const F = spans(ring).reduce((west, s) =>
    s.P(s.length * 0.5, 0, 0)[0] < west.P(west.length * 0.5, 0, 0)[0] ? s : west,
  );
  const L = F.length,
    u = L * 0.5,
    w = 1.38,
    d = -5.56,
    spring = 3.12,
    roof = 6.74,
    base = -0.07;
  fbox(out, 'limestone', F, 0, u - w, y(base), y(roof), d, 0.15, colors.limestone);
  fbox(out, 'limestone', F, u + w, L, y(base), y(roof), d, 0.15, colors.limestone);
  const arc = roundArch(w, level === 0 ? 5 : 12);
  for (let i = 1; i < arc.length; i++) {
    const [a, h] = arc[i - 1],
      [b, k] = arc[i],
      p = (u, h, z) => F.P(u, y(h), z);
    quad4(
      out,
      'limestone',
      p(u + a, spring + h, 0.15),
      p(u + b, spring + k, 0.15),
      p(u + b, roof, 0.15),
      p(u + a, roof, 0.15),
      colors.limestone,
    );
    quad4(
      out,
      'limestone',
      p(u + b, spring + k, d),
      p(u + a, spring + h, d),
      p(u + a, roof, d),
      p(u + b, roof, d),
      colors.limestone,
    );
    quad4(
      out,
      'trim',
      p(u + a, spring + h, d),
      p(u + b, spring + k, d),
      p(u + b, spring + k, 0.15),
      p(u + a, spring + h, 0.15),
      colors.trim,
    );
    if (level >= 1)
      quad4(
        out,
        'trim',
        p(u + a, spring + h, 0.196),
        p(u + b, spring + k, 0.196),
        p(u + b, spring + k + 0.24, 0.196),
        p(u + a, spring + h + 0.24, 0.196),
        colors.trim,
      );
  }
  extrude(mesh, 'trim', ring, y(roof - 0.12), y(roof + 0.21), colors.trim);
  if (level >= 1)
    for (const s of [0.8, L - 0.8]) {
      fbox(out, 'trim', F, s - 0.16, s + 0.16, y(0.25), y(roof - 0.43), 0.07, 0.24, colors.trim);
      fbox(
        out,
        'trim',
        F,
        s - 0.3,
        s + 0.3,
        y(roof - 0.86),
        y(roof - 0.54),
        0.08,
        0.38,
        colors.trim,
      );
    }
}

function enclosure(out, level) {
  for (const { a, b, root, height, gate } of site.enclosure) {
    // The mapped outline is clockwise in plan, so the wall frame points into the enclosure.
    const F = wallFace(a, b),
      length = F.length;
    const grade = (u) => root[0] + ((root[1] - root[0]) * u) / length;
    const p = (u, h, d) => F.P(u, grade(u) + h, d);
    const width = level === 0 ? 0.71 : 0.94;
    const segment = (a, b, lo, hi) => {
      const inner = [p(a, lo, width), p(b, lo, width), p(b, hi, width), p(a, hi, width)];
      const outer = [p(b, lo, 0), p(a, lo, 0), p(a, hi, 0), p(b, hi, 0)];
      quad4(out, 'fieldstone', ...inner, colors.fieldstone);
      quad4(out, 'fieldstone', ...outer, colors.fieldstone);
      quad4(out, 'trim', inner[3], inner[2], outer[3], outer[2], colors.darkTrim);
      quad4(out, 'fieldstone', outer[1], inner[0], inner[3], outer[2], colors.fieldstone);
      quad4(out, 'fieldstone', inner[1], outer[0], outer[3], inner[2], colors.fieldstone);
    };
    if (gate) {
      segment(0, length * 0.26, -1.12, height);
      segment(length * 0.72, length, -1.12, height);
      segment(length * 0.26, length * 0.72, 2.73, height);
    } else segment(0, length, -1.12, height);
    if (level >= 2 && length > 11) {
      const n = Math.floor(length / 6.2);
      for (let i = 1; i < n; i++) {
        const u = (length * i) / n;
        quad4(
          out,
          'trim',
          p(u - 0.047, height - 0.29, width + 0.026),
          p(u + 0.047, height - 0.29, width + 0.026),
          p(u + 0.047, height, width + 0.026),
          p(u - 0.047, height, width + 0.026),
          colors.darkTrim,
        );
      }
    }
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out),
    { church } = site;
  enclosure(out, level);
  body(out, mesh, church.white, 10.55, 12.1, false, level);
  body(out, mesh, church.whiteCross, 9.95, 12.08, false, level, true);
  body(out, mesh, church.basalt, 8.96, 10.33, true, level);
  body(out, mesh, church.apse, 7.65, 9.11, true, level);
  porch(out, mesh, level);
  for (const spec of church.drums) drum(out, mesh, spec, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
