/**
 * Car cabin forms: the seats, dashboard body, instrument hood, door cards and centre console in
 * distinct real-world families. vehicle-interiors.mjs places instruments, vents, screens and
 * controls on them; a car's profile (interiors.json) picks each family, and without a choice its
 * body and dashboard layout do.
 *
 * Metres in the car's frame: +X the driver's left, +Z forward. Every part is a few flat facets
 * drawn into a detail kit, so it batches with the cabin's materials.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import * as T from 'three';
import { fillPolygon } from './coachwork.mjs';

export const CABIN_FORMS = {
  // Dashboard bodies: 'shelf' a slim level pad (EVs), 'cockpit' one swell over the driver, 'twin'
  // matching cowls either side of the centre, 'wave' sweeping up into the doors, 'upright' a tall
  // squared pickup fascia, 'plank' a flat board (old off-roaders), 'roll' a padded tube (retro
  // cars), 'sweep' high at the driver and falling away, 'arch' highest at the centre.
  dashForm: ['shelf', 'cockpit', 'twin', 'wave', 'upright', 'plank', 'roll', 'sweep', 'arch'],
  // Instrument hoods: 'visor' a flattened arch, 'box' squared, 'twin' two brows, 'round' one
  // semicircle, 'blade' a thin canopy over a screen.
  clusterForm: ['visor', 'box', 'twin', 'round', 'blade'],
  seats: ['bucket', 'sport', 'shell', 'comfort', 'lounge', 'truck', 'slim', 'retro', 'utility'],
  rearSeats: ['bench', 'split', 'captain'],
  doorCard: ['sweep', 'slab', 'sport', 'retro', 'minimal', 'utility', 'luxury'],
  consoleForm: ['tunnel', 'sport', 'bridge', 'truck', 'bench', 'low', 'walk'],
};

const inSet = (value, list) => list.split(' ').includes(value);
/** A profile's choice for `key`, checked, or the fallback. */
export function cabinForm(profile, key, fallback) {
  const value = profile[key] ?? fallback;
  if (!CABIN_FORMS[key].includes(value))
    throw new Error(`${profile.slug}: unknown ${key} ${value}`);
  return value;
}
export function dashFormFor(p) {
  const l = p.layout;
  return cabinForm(
    p,
    'dashForm',
    inSet(l, 'tesla-highland tesla-y ioniq lucid rivian i3 bendy-ev bendy-family byd')
      ? 'shelf'
      : inSet(l, 'jimny wrangler fj bronco defender rugged-radio')
        ? 'plank'
        : inSet(l, 'mini-r56 mini-r60 fiat retro-triple wuling soul smart')
          ? 'roll'
          : inSet(
                l,
                'f150 ram gm-wide toyota-truck worktruck truck-tablet hilux e-series hummer-ev transit-van sprinter camper-van hiace',
              )
            ? 'upright'
            : inSet(l, 'corvette mustang muscle golf volvo honda-suv toyota-shelf')
              ? 'twin'
              : inSet(l, 'porsche z34 brz miata solstice supra saab alfa cts tt')
                ? 'cockpit'
                : inSet(l, 'prius yaris scion-center kei-high staria leaf element byd-wave casper')
                  ? 'arch'
                  : inSet(l, 'jaguar genesis lincoln luxury-clock jeep-luxury alphard acura-dual')
                    ? 'wave'
                    : 'sweep',
  );
}
export function seatsFor(p, s) {
  const l = p.layout,
    body = s.bodyStyle;
  return cabinForm(
    p,
    'seats',
    ['coupe', 'roadster'].includes(body)
      ? 'sport'
      : inSet(l, 'tesla-highland tesla-y ioniq lucid rivian i3 bendy-ev')
        ? 'shell'
        : inSet(l, 'fiat mini-r56 mini-r60 retro-triple wuling')
          ? 'retro'
          : inSet(l, 'economy smart kei-high casper byd-wave')
            ? 'slim'
            : inSet(l, 'e-series transit-van worktruck hiace sprinter camper-van worktaxi')
              ? 'utility'
              : body === 'pickup' || body === 'offroad'
                ? 'truck'
                : inSet(l, 'genesis lincoln alphard luxury-clock jaguar jeep-luxury')
                  ? 'lounge'
                  : body === 'van' || body === 'suv'
                    ? 'comfort'
                    : 'bucket',
  );
}
export function rearSeatsFor(p, s) {
  return cabinForm(
    p,
    'rearSeats',
    ['coupe', 'roadster'].includes(s.bodyStyle) || s.form?.twoDoor
      ? 'split'
      : s.bodyStyle === 'van' && !s.form?.cargoVan
        ? 'captain'
        : 'bench',
  );
}
export function doorCardFor(p, s) {
  const l = p.layout,
    body = s.bodyStyle;
  return cabinForm(
    p,
    'doorCard',
    inSet(l, 'tesla-highland tesla-y ioniq i3 rivian bendy-ev bendy-family byd casper')
      ? 'minimal'
      : inSet(l, 'fiat wuling retro-triple smart mini-r56 mini-r60')
        ? 'retro'
        : inSet(
              l,
              'e-series transit-van worktruck hiace sprinter camper-van jimny wrangler economy',
            )
          ? 'utility'
          : inSet(l, 'genesis lincoln alphard luxury-clock jaguar jeep-luxury lucid acura-dual')
            ? 'luxury'
            : ['coupe', 'roadster'].includes(body)
              ? 'sport'
              : body === 'pickup' || body === 'offroad'
                ? 'slab'
                : 'sweep',
  );
}
export function consoleFormFor(p, s) {
  const l = p.layout,
    body = s.bodyStyle;
  return cabinForm(
    p,
    'consoleForm',
    inSet(p.selector ?? '', 'column open') &&
      inSet(l, 'i3 ioniq casper staria wuling hiace scion-center')
      ? 'walk'
      : ['coupe', 'roadster'].includes(body)
        ? 'sport'
        : body === 'pickup'
          ? 'truck'
          : inSet(l, 'economy jimny fiat smart polo suzuki yaris clio utility-tablet duster')
            ? 'low'
            : inSet(l, 'volvo rivian lucid tesla-y honda-suv kia-bridge hyundai-bridge')
              ? 'bridge'
              : 'tunnel',
  );
}

// ---------------------------------------------------------------------------------------------
// Facets.

const v3 = (p) => new T.Vector3(...p);
/** Triangles as one flat-shaded mesh, each facing `toward` (a direction or a function of its middle). */
export function facets(triangles, toward) {
  const positions = [];
  for (const [a, b, c] of triangles) {
    const n = v3(b)
      .sub(v3(a))
      .cross(v3(c).sub(v3(a)));
    if (n.lengthSq() < 1e-16) continue;
    const mid = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3),
      want = typeof toward === 'function' ? toward(mid) : toward;
    positions.push(...a, ...(n.dot(v3(want)) < 0 ? [...c, ...b] : [...b, ...c]));
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}
const quads = (rows) =>
  rows.slice(1).flatMap((row, i) =>
    row.slice(1).flatMap((p, j) => [
      [rows[i][j], rows[i][j + 1], p],
      [rows[i][j], p, row[j]],
    ]),
  );
const fan = (ring) => ring.slice(2).map((p, i) => [ring[0], ring[i + 1], p]);
const away = (c) => (m) => m.map((v, k) => v - c[k]);
/** A flat ring facing along `axis`: a bright edge for a fraction of a torus's triangles. */
const annulus = (d, r, w, at, material, axis, sign = 1, steps = 18) => {
  const point = (k, radius) => {
    const a = (k * 2 * Math.PI) / steps,
      [u, v] = [Math.cos(a) * radius, Math.sin(a) * radius];
    return axis === 'x' ? [at[0], at[1] + v, at[2] + u] : [at[0] + u, at[1], at[2] + v];
  };
  const ring = (radius) => Array.from({ length: steps + 1 }, (_, k) => point(k % steps, radius));
  d.add(
    facets(quads([ring(r - w), ring(r + w)]), axis === 'x' ? [sign, 0, 0] : [0, 1, 0]),
    material,
  );
};
/** cos-squared swell of half-width w about c. */
const swell = (u, c, w) => {
  const k = Math.min(1, Math.abs(u - c) / w);
  return Math.cos((k * Math.PI) / 2) ** 2;
};
const ease = (k) => {
  const t = Math.max(0, Math.min(1, k));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------------------------------------
// Dashboard body.

const DASH = {
  // lift(u, driver) raises the pad's crest, brow(u, driver) carries its lip toward the seats,
  // lip is the lip's thickness and foot how far the lower fascia tucks away under it.
  shelf: { lift: () => -0.004, brow: () => 0.05, lip: 0.016, foot: 0.05 },
  cockpit: {
    lift: (u, c) => 0.034 * swell(u, c, 0.62),
    brow: (u, c) => 0.012 + 0.03 * swell(u, c, 0.62),
    lip: 0.03,
    foot: 0.03,
  },
  twin: {
    lift: (u) => 0.03 * Math.max(swell(u, 0.52, 0.42), swell(u, -0.52, 0.42)),
    brow: (u) => 0.01 + 0.03 * Math.max(swell(u, 0.52, 0.42), swell(u, -0.52, 0.42)),
    lip: 0.026,
    foot: 0.03,
  },
  wave: {
    lift: (u) => 0.03 * Math.pow(Math.abs(u), 3),
    brow: (u) => 0.036 - 0.026 * Math.abs(u) ** 2,
    lip: 0.028,
    foot: 0.035,
  },
  upright: { lift: () => 0.01, brow: () => 0.012, lip: 0.05, foot: 0 },
  plank: { lift: () => -0.008, brow: () => 0.002, lip: 0.02, foot: 0.045 },
  roll: { lift: () => 0.012, brow: () => 0.04, lip: 0.062, foot: 0.06 },
  sweep: {
    lift: (u, c) => 0.03 * ease(0.5 + (u * Math.sign(c)) / 1.3) - 0.004,
    brow: (u, c) => 0.018 + 0.022 * ease(0.5 + (u * Math.sign(c)) / 1.3),
    lip: 0.024,
    foot: 0.03,
  },
  arch: {
    lift: (u) => 0.032 * (1 - u * u),
    brow: (u) => 0.012 + 0.026 * (1 - u * u),
    lip: 0.028,
    foot: 0.045,
  },
};
/**
 * The dashboard's own mass between the doors: a fascia face at `z`, its lower edge tucked toward
 * the firewall, and a pad over it whose lip and crest give the family its shape.
 */
export function dashBody(d, form, { W, y, z, dashZ, dx, shallow, dark, pad }) {
  const { lift, brow, lip, foot } = DASH[form],
    half = W * 0.425,
    c = dx / half,
    rear = shallow ? dashZ - 0.075 : dashZ,
    columns = form === 'plank' || form === 'upright' || form === 'shelf' ? 8 : 16,
    us = Array.from({ length: columns + 1 }, (_, i) => -1 + (2 * i) / columns);
  const middle = [0, y - 0.03, dashZ - (shallow ? 0.09 : 0.02)];
  const face = us.map((u) => [
    [u * half, y - 0.105, z + 0.07 + foot],
    [u * half, y - 0.105, z + 0.022 + foot * 0.5],
    [u * half, y - 0.02, z + 0.022],
    [u * half, y + 0.05 + lift(u, c) * 0.4, z + 0.022],
  ]);
  d.add(
    facets(quads(face), (m) => [0, m[1] < y - 0.1 ? -1 : -0.2, -1]),
    dark,
  );
  const top = us.map((u) => {
    const h = lift(u, c),
      b = brow(u, c),
      low = y + 0.05 + h * 0.4,
      high = Math.max(low + lip * 0.55, y + 0.062 + h);
    return [
      [u * half, low, z + 0.022],
      [u * half, low + 0.001, z + 0.02 - b * 0.7],
      [u * half, low + lip * 0.4, z + 0.018 - b],
      [u * half, high - lip * 0.12, z + 0.03 - b * 0.55],
      [u * half, high + 0.004, z + 0.085],
      [u * half, y + 0.066 + h * 0.55, Math.max(z + 0.1, rear - 0.015)],
      [u * half, y + 0.052, rear + 0.03],
    ];
  });
  d.add(facets(quads(top), away(middle)), pad);
  for (const i of [0, us.length - 1])
    d.add(facets([...fan(face[i]), ...fan(top[i])], [us[i], 0, 0]), dark);
}

/** The instrument hood over the driver display: an open-fronted brow with the gauges inside. */
export function clusterHood(d, form, { x, y, z, w, h, material, reach = 0.034 }) {
  const n = form === 'box' || form === 'blade' ? 0 : 12;
  const outline =
    form === 'box'
      ? [
          [-1, 0],
          [-1, 0.82],
          [-0.9, 1],
          [0.9, 1],
          [1, 0.82],
          [1, 0],
        ]
      : form === 'blade'
        ? [
            [-1.04, 0.9],
            [-1, 1],
            [1, 1],
            [1.04, 0.9],
          ]
        : Array.from({ length: n + 1 }, (_, i) => {
            const u = -1 + (2 * i) / n,
              e = form === 'round' ? 2 : 3.4,
              arch = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), e)), 1 / e);
            return [
              u,
              form === 'twin' ? 0.72 * arch + 0.28 * arch * swell(Math.abs(u), 0.5, 0.5) : arch,
            ];
          });
  const thick = 0.011,
    at = ([u, v], shrink, zz) => [
      x + u * (w / 2 - shrink),
      y + v * (h - shrink) + (form === 'blade' ? -shrink * 0.6 : 0),
      zz,
    ];
  // The lip rakes forward at its foot, like a peak.
  const front = (p) => z - reach * (0.35 + 0.65 * Math.max(0, p[1]));
  const outer = outline.map((p) => at(p, 0, front(p))),
    inner = outline.map((p) => at(p, thick, front(p) + 0.002)),
    back = outline.map((p) => at(p, 0.004, z + 0.095)),
    deep = outline.map((p) => at(p, thick, z + 0.002));
  const centre = [x, y + h * 0.3, z + 0.03];
  d.add(facets(quads([outer, back]), away(centre)), material);
  d.add(facets(quads([outer, inner]), [0, 0, -1]), material);
  d.add(
    facets(quads([inner, deep]), (m) => away(centre)(m).map((v) => -v)),
    material,
  );
  if (form !== 'blade') d.add(facets(fan(deep), [0, 0, -1]), material);
}

// ---------------------------------------------------------------------------------------------
// Seats.

// width (m), cushion length, bolster height at the cushion and backrest, how far the shoulders
// draw in, the backrest's height, its headrest and how thick the pads are.
const SEATS = {
  bucket: {
    w: 0.5,
    len: 0.5,
    bolster: [0.026, 0.034],
    shoulder: 0.84,
    back: 0.53,
    head: 'posts',
    thick: 0.1,
  },
  sport: {
    w: 0.5,
    len: 0.5,
    bolster: [0.05, 0.064],
    shoulder: 0.8,
    back: 0.55,
    head: 'fixed',
    thick: 0.1,
  },
  shell: {
    w: 0.49,
    len: 0.5,
    bolster: [0.022, 0.032],
    shoulder: 0.78,
    back: 0.54,
    head: 'integral',
    thick: 0.085,
  },
  comfort: {
    w: 0.52,
    len: 0.51,
    bolster: [0.018, 0.024],
    shoulder: 0.88,
    back: 0.54,
    head: 'posts',
    thick: 0.12,
  },
  lounge: {
    w: 0.53,
    len: 0.53,
    bolster: [0.022, 0.03],
    shoulder: 0.9,
    back: 0.54,
    head: 'wing',
    thick: 0.12,
  },
  truck: {
    w: 0.55,
    len: 0.52,
    bolster: [0.016, 0.02],
    shoulder: 0.92,
    back: 0.54,
    head: 'wide',
    thick: 0.13,
  },
  slim: {
    w: 0.46,
    len: 0.47,
    bolster: [0.014, 0.018],
    shoulder: 0.78,
    back: 0.54,
    head: 'integral',
    thick: 0.07,
  },
  retro: {
    w: 0.48,
    len: 0.48,
    bolster: [0.018, 0.024],
    shoulder: 0.94,
    back: 0.5,
    head: 'round',
    thick: 0.1,
  },
  utility: {
    w: 0.5,
    len: 0.48,
    bolster: [0.008, 0.01],
    shoulder: 0.94,
    back: 0.52,
    head: 'posts',
    thick: 0.11,
  },
};
const RECLINE = 0.13;
/**
 * A padded panel: `across` columns of [u, height, role] between u -1 and 1, swept along `rows` of
 * [v, width scale, height scale, drop]. Roles 'bolster', 'seat' and 'insert' pick the material.
 */
function padded(d, { w, len, thick, columns, rows, place, materials }) {
  const at = (row, col) => {
      const [v, k, lift, drop] = row,
        [u, up] = col;
      return place(u * (w / 2) * k, thick / 2 + up * lift - drop, v * len);
    },
    grid = rows.map((row) => columns.map((col) => at(row, col)));
  const faces = new Map();
  const put = (role, ...triangles) => {
    const m = materials[role] ?? materials.seat;
    faces.set(m, [...(faces.get(m) ?? []), ...triangles]);
  };
  for (let j = 1; j < columns.length; j++)
    for (let i = 1; i < rows.length; i++)
      put(
        columns[j][2],
        [grid[i - 1][j - 1], grid[i - 1][j], grid[i][j]],
        [grid[i - 1][j - 1], grid[i][j], grid[i][j - 1]],
      );
  // Skirts down to the pad's base, following its outline.
  const ring = [
    ...grid[0].map((p, j) => [p, rows[0], columns[j]]),
    ...grid.slice(1, -1).map((row, i) => [row.at(-1), rows[i + 1], columns.at(-1)]),
    ...grid
      .at(-1)
      .map((p, j) => [p, rows.at(-1), columns[j]])
      .reverse(),
    ...grid
      .slice(1, -1)
      .map((row, i) => [row[0], rows[i + 1], columns[0]])
      .reverse(),
  ];
  const base = ring.map(([, [v, k], [u]]) =>
    place(u * (w / 2) * k * 0.95, -thick / 2, v * len * 0.98),
  );
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    put('bolster', [ring[i][0], ring[j][0], base[j]], [ring[i][0], base[j], base[i]]);
  }
  put('bolster', ...fan(base));
  const centre = place(0, -thick * 0.1, len * (rows[0][0] + rows.at(-1)[0]) * 0.5);
  for (const [m, triangles] of faces) d.add(facets(triangles, away(centre)), m);
}
/** Columns of a seat pad: raised side bolsters, a seam, and a centre panel in `panels` flutes. */
const padColumns = (bolster, insert) => {
  const role = insert ? 'insert' : 'seat';
  return [
    [-1, bolster * 0.25, 'bolster'],
    [-0.84, bolster, 'bolster'],
    [-0.62, 0.002, 'bolster'],
    [-0.3, 0.008, role],
    [0, 0.004, role],
    [0.3, 0.008, role],
    [0.62, 0.002, role],
    [0.84, bolster, 'bolster'],
    [1, bolster * 0.25, 'bolster'],
  ];
};
/** Backrest frame: local x across, y out of the pad toward the front, z up its length. */
const onBack = (x, y0, z0) => (px, py, pz) => [
  x + px,
  y0 + pz * Math.cos(RECLINE) + py * Math.sin(RECLINE),
  z0 + py * Math.cos(RECLINE) - pz * Math.sin(RECLINE),
];
function headrest(d, kind, place, { seat, insert, bolster, post, up }) {
  const block = (w, h, t, z, curve = 0.012, material = seat) => {
    const cols = [
        [-1, 0],
        [-0.72, 1],
        [0, 1.1],
        [0.72, 1],
        [1, 0],
      ],
      rows = [
        [-0.5, 0.86],
        [-0.3, 1],
        [0.28, 0.98],
        [0.5, 0.78],
      ];
    const front = rows.map(([v, k]) =>
        cols.map(([u, c]) => place((u * w * k) / 2, t / 2 + curve * c, z + v * h)),
      ),
      back = rows.map(([v, k]) =>
        cols.map(([u]) => place((u * w * k * 0.94) / 2, -t / 2, z + v * h)),
      );
    const edge = (g) => [
      ...g[0],
      ...g.slice(1).map((r) => r.at(-1)),
      ...g.at(-1).slice(0, -1).reverse(),
      ...g
        .slice(1, -1)
        .map((r) => r[0])
        .reverse(),
    ];
    const [a, b] = [edge(front), edge(back)];
    d.add(
      facets(
        [
          ...quads(front),
          ...fan(b),
          ...quads([
            [...a, a[0]],
            [...b, b[0]],
          ]),
        ],
        away(place(0, 0, z)),
      ),
      material,
    );
  };
  const posts = (z0, z1, x = 0.062) => {
    for (const side of [-x, x]) d.rod(place(side, 0, z0), place(side, 0, z1), 0.0065, post);
  };
  if (kind === 'posts') {
    posts(up - 0.02, up + 0.05);
    block(0.255, 0.15, 0.075, up + 0.085);
  } else if (kind === 'wide') {
    posts(up - 0.02, up + 0.04, 0.075);
    block(0.31, 0.14, 0.085, up + 0.08, 0.008);
  } else if (kind === 'wing') {
    posts(up - 0.02, up + 0.04);
    block(0.285, 0.165, 0.07, up + 0.09, 0.02);
    for (const side of [-1, 1]) {
      const p = (px, py, pz) => place(side * px, py, pz);
      d.add(
        facets(
          [
            [p(0.12, 0.035, up + 0.02), p(0.155, 0.075, up + 0.04), p(0.155, 0.07, up + 0.13)],
            [p(0.12, 0.035, up + 0.02), p(0.155, 0.07, up + 0.13), p(0.12, 0.035, up + 0.15)],
          ],
          (m) => [-side, 0.3, 0.2 + m[2] * 0],
        ),
        bolster ?? seat,
      );
    }
  } else if (kind === 'round') {
    posts(up - 0.02, up + 0.045, 0.045);
    const steps = 14,
      r = 0.088,
      ring = (k, y) =>
        Array.from({ length: steps }, (_, i) => {
          const a = (i * 2 * Math.PI) / steps;
          return place(Math.cos(a) * r * k, y, up + 0.095 + Math.sin(a) * r * k * 0.92);
        }),
      [rim, front, back] = [ring(1, 0), ring(0.72, 0.04), ring(0.72, -0.035)];
    d.add(
      facets(
        [
          ...quads([
            [...rim, rim[0]],
            [...front, front[0]],
          ]),
          ...quads([
            [...rim, rim[0]],
            [...back, back[0]],
          ]),
          ...fan(back),
        ],
        away(place(0, 0, up + 0.095)),
      ),
      seat,
    );
    d.add(facets(fan(front), away(place(0, 0, up + 0.095))), insert ?? seat);
  } else if (kind === 'fixed') {
    // A sports seat's head runs straight up out of the shoulders with a belt slot under it.
    block(0.27, 0.19, 0.075, up + 0.06, 0.014);
    for (const side of [-0.055, 0.055]) {
      const p = place(side, 0.052, up - 0.005);
      d.box([0.06, 0.02, 0.006], p, post).rotation.x = -RECLINE;
    }
  } else block(0.25, 0.19, 0.06, up + 0.05, 0.012);
}
/**
 * One seat of a family at x, its cushion's middle at height y and depth z. Returns the shoulder
 * point the belt runs from.
 */
export function carSeat(
  d,
  style,
  { x, y, z, side, black, metal, buckle, seat, insert, accent, stitch },
) {
  const { w, len, bolster, shoulder, back, head, thick } = SEATS[style],
    materials = { seat, insert, bolster: accent ?? seat };
  padded(d, {
    w,
    len,
    thick,
    columns: padColumns(bolster[0], insert),
    rows: [
      [-0.5, 0.92, 0.5, 0.012],
      [-0.2, 0.98, 1, 0.004],
      [0.28, 1, 1, 0],
      [0.44, 0.97, 0.7, 0.012],
      [0.5, 0.92, 0.15, 0.04],
    ],
    place: (px, py, pz) => [x + px, y + py, z + pz + 0.012],
    materials,
  });
  const place = onBack(x, y + 0.02, z - len * 0.5 + 0.045);
  const integral = head === 'integral';
  padded(d, {
    w: w * 0.98,
    len: back,
    thick: thick * 0.8,
    columns: padColumns(bolster[1], insert),
    rows: [
      [0, 0.86, 0.6, 0.01],
      [0.28, 0.98, 1, 0],
      [0.66, 1, 1, 0.002],
      [0.88, shoulder, 0.6, 0.008],
      [1, integral ? 0.56 : shoulder * 0.8, 0.2, 0.024],
    ],
    place,
    materials,
  });
  headrest(d, head, place, {
    seat: accent ?? seat,
    insert,
    bolster: accent,
    post: metal,
    up: back,
  });
  if (stitch)
    for (const u of [-1, 1]) {
      const at = u * w * 0.31;
      d.box([0.004, 0.004, len * 0.7], [x + at, y + thick / 2 + 0.004, z + 0.01], stitch);
      const p = place(at * 0.98, thick * 0.4 + 0.004, back * 0.45);
      d.box([0.004, back * 0.62, 0.005], p, stitch).rotation.x = -RECLINE;
    }
  // Stowed webbing down the outer shoulder, its sliding tongue, the buckle on the tunnel side.
  const px = side * w * 0.42;
  d.box([0.013, back * 0.78, 0.044], place(px, thick * 0.42, back * 0.42), black).rotation.x =
    -RECLINE;
  d.box([0.024, 0.034, 0.058], place(px, thick * 0.4, back * 0.8), black);
  d.box([0.02, 0.028, 0.046], place(px, thick * 0.46, back * 0.5), metal);
  const bx = x - side * (w * 0.5 + 0.012);
  d.box([0.028, 0.074, 0.046], [bx, y + 0.075, z - 0.09], black).rotation.x = 0.25;
  d.box([0.021, 0.009, 0.03], [bx, y + 0.112, z - 0.081], buckle).rotation.x = 0.25;
  // Seat base on its rails.
  d.box([w * 0.8, 0.05, len * 0.8], [x, y - thick / 2 - 0.024, z], black);
  if (style === 'lounge' || style === 'captain') return;
}
/** An armrest folded down beside a captain's chair. */
export function seatArm(d, { x, y, z, material }) {
  d.box([0.06, 0.045, 0.3], [x, y + 0.2, z - 0.02], material);
}
/** A rear bench across the cabin: a shared cushion, one backrest with raised places, headrests. */
export function rearBench(
  d,
  { half, y, z, places, black, metal, buckle, seat, insert, accent, stitch },
) {
  const w = half * 2,
    thick = 0.11,
    back = 0.52,
    materials = { seat, insert, bolster: accent ?? seat },
    role = insert ? 'insert' : 'seat';
  // Two sculpted places either side of a flatter middle.
  const columns = (b) => [
    [-1, 0, 'bolster'],
    [-0.93, b, 'bolster'],
    [-0.82, 0, 'bolster'],
    [-0.36, 0, role],
    [-0.25, b * 0.7, 'bolster'],
    [-0.17, b * 0.5, 'bolster'],
    [0.17, b * 0.5, 'seat'],
    [0.25, b * 0.7, 'bolster'],
    [0.36, 0, 'bolster'],
    [0.82, 0, role],
    [0.93, b, 'bolster'],
    [1, 0, 'bolster'],
  ];
  padded(d, {
    w,
    len: 0.47,
    thick,
    columns: columns(0.024),
    rows: [
      [-0.5, 1, 0.6, 0.01],
      [0.3, 1, 1, 0],
      [0.5, 0.99, 0.2, 0.03],
    ],
    place: (px, py, pz) => [px, y + py, z + pz],
    materials,
  });
  const place = onBack(0, y + 0.02, z - 0.2);
  padded(d, {
    w,
    len: back,
    thick: thick * 0.7,
    columns: columns(0.03),
    rows: [
      [0, 0.98, 0.7, 0.006],
      [0.7, 1, 1, 0],
      [1, 0.96, 0.2, 0.016],
    ],
    place,
    materials,
  });
  for (const x of places) {
    const at = (px, py, pz) => place(px + x, py, pz);
    headrest(d, 'posts', at, { seat: accent ?? seat, post: metal, up: back - 0.045 });
    const side = Math.sign(x);
    if (!side) continue;
    if (stitch)
      d.box(
        [0.004, back * 0.6, 0.005],
        at(-side * 0.14, thick * 0.36 + 0.004, back * 0.42),
        stitch,
      ).rotation.x = -RECLINE;
    d.box(
      [0.013, back * 0.74, 0.044],
      place(side * half * 0.93, thick * 0.4, back * 0.44),
      black,
    ).rotation.x = -RECLINE;
    d.box([0.026, 0.06, 0.044], [x - side * 0.2, y + 0.075, z - 0.12], black);
    d.box([0.02, 0.008, 0.03], [x - side * 0.2, y + 0.107, z - 0.12], buckle);
  }
}

// ---------------------------------------------------------------------------------------------
// Door cards.

/** A plate lying on a door card: a [z, y] outline `t` m thick, its face toward the cabin. */
function plate(d, side, x, outline, t, material, bevel = 0.004) {
  const cz = outline.reduce((s, p) => s + p[0], 0) / outline.length,
    cy = outline.reduce((s, p) => s + p[1], 0) / outline.length,
    shrink = ([z, y]) => {
      const r = Math.hypot(z - cz, y - cy) || 1;
      return [z - ((z - cz) / r) * bevel, y - ((y - cy) / r) * bevel];
    },
    on =
      (t0) =>
      ([z, y]) => [x - side * t0, y, z],
    ring = outline.map(on(0)),
    top = outline.map(shrink).map(on(t));
  d.add(
    facets(
      [
        ...fillPolygon(outline.map(shrink)).map((tri) => tri.map(on(t))),
        ...quads([
          [...ring, ring[0]],
          [...top, top[0]],
        ]),
      ],
      (m) => [-side * 0.6, m[1] - cy, m[2] - cz],
    ),
    material,
  );
}
const round = (outline, r) => {
  const out = [];
  outline.forEach((b, i) => {
    const a = outline[(i + outline.length - 1) % outline.length],
      c = outline[(i + 1) % outline.length];
    for (const q of [a, c]) {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1,
        k = Math.min(r, l * 0.45) / l;
      out.push([b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]);
    }
  });
  return out;
};
/**
 * The lining of one front door. `x` its plane, `top`/`floor` its edges, `front`/`rear` its ends;
 * `eye` places the armrest for the driver. The card itself is flat; the family draws what lies on
 * it: insert, armrest and pull, release, speaker, pocket and switches.
 */
export function doorCard(d, form, c) {
  const { side, x, top, floor, front, rear, eye, seatY, trim, band, dark, metal, body, black } = c;
  const L = (z, y) => [eye[2] + z, y],
    face = x - side * 0.0175,
    arm = Math.min(top - 0.1, seatY + 0.2),
    put = (outline, t, m, r = 0.02) => plate(d, side, face, round(outline, r), t, m),
    at = (z, y, off) => [face - side * off, y, eye[2] + z],
    f = front - eye[2],
    b = rear - eye[2],
    speaker = (z, y, r, ring) => {
      d.add(new T.CylinderGeometry(r, r, 0.006, 18).rotateZ(Math.PI / 2), black, at(z, y, 0.004));
      if (ring) annulus(d, r * 1.04, 0.005, at(z, y, 0.0085), ring, 'x', -side);
      for (const k of [-0.5, 0, 0.5])
        d.box([0.003, 0.004, r * 1.6 * Math.sqrt(1 - k * k)], at(z, y + r * k, 0.0085), black);
    },
    release = (z, y, m, long = 0.105) => {
      put(
        [
          L(z - long * 0.62, y - 0.024),
          L(z + long * 0.62, y - 0.024),
          L(z + long * 0.62, y + 0.024),
          L(z - long * 0.62, y + 0.024),
        ],
        0.003,
        black,
      );
      d.box([0.013, 0.015, long], at(z, y, 0.014), m).rotation.y = side * 0.12;
    },
    // Window rockers on the armrest: a pair or four for the driver.
    rockers = (z, y, off) => {
      if (!c.rockers) return;
      d.box([0.046, 0.006, 0.1], at(z, y + 0.003, off), black);
      for (let i = 0; i < c.rockers; i++) {
        const u = c.rockers === 1 ? 0 : i % 2 ? 0.011 : -0.011,
          v = c.rockers === 4 ? (i < 2 ? 0.025 : -0.022) : 0;
        d.box([0.017, 0.01, 0.03], at(z + v, y + 0.01, off + u), black).rotation.x = 0.14;
      }
    },
    // An armrest shelf: plan outline [[z, depth], ...] at height y, `t` thick.
    shelf = (points, y, t, m, rise = 0) => {
      const upper = points.map(([z, off]) => at(z, y + rise * (z - points[0][0]), off)),
        lower = points.map(([z, off]) => at(z, y + rise * (z - points[0][0]) - t, off * 0.82)),
        wall = points.map(([z]) => at(z, y + rise * (z - points[0][0]), 0));
      d.add(facets(quads([wall, upper]), [0, 1, 0]), m);
      d.add(facets(quads([upper, lower]), [-side, -0.2, 0]), m);
      d.add(
        facets(
          quads([lower, points.map(([z]) => at(z, y + rise * (z - points[0][0]) - t, 0))]),
          [0, -1, 0],
        ),
        m,
      );
    };
  // The window seal along the top, and the card's plane, shared by all.
  d.box([0.021, 0.013, front - rear], [x - side * 0.013, top - 0.006, (front + rear) / 2], black);
  if (form === 'sweep') {
    put(
      [
        L(b + 0.03, arm - 0.05),
        L(0.1, arm + 0.02),
        L(f - 0.02, top - 0.075),
        L(f - 0.02, top - 0.022),
        L(b + 0.03, top - 0.022),
      ],
      0.012,
      band,
    );
    shelf(
      [
        [b + 0.05, 0.028],
        [-0.12, 0.066],
        [0.14, 0.062],
        [0.27, 0.02],
      ],
      arm,
      0.05,
      trim,
      0.08,
    );
    put(
      [L(b + 0.05, arm - 0.05), L(0.3, arm - 0.03), L(0.2, arm - 0.13), L(b + 0.05, arm - 0.15)],
      0.014,
      dark,
    );
    release(0.2, arm + 0.085, metal);
    rockers(0.13, arm + 0.018, 0.04);
    speaker(f - 0.11, floor + 0.14, 0.066);
    put(
      [
        L(b + 0.06, floor + 0.05),
        L(0.2, floor + 0.05),
        L(0.14, floor + 0.15),
        L(b + 0.06, floor + 0.13),
      ],
      0.034,
      dark,
    );
  } else if (form === 'slab') {
    put(
      [
        L(b + 0.03, top - 0.13),
        L(f - 0.05, top - 0.13),
        L(f - 0.05, top - 0.03),
        L(b + 0.03, top - 0.03),
      ],
      0.01,
      band,
      0.012,
    );
    shelf(
      [
        [b + 0.05, 0.075],
        [0.12, 0.08],
        [0.17, 0.05],
      ],
      arm + 0.01,
      0.07,
      trim,
    );
    d.path(
      [
        at(0.17, arm + 0.02, 0.028),
        at(0.2, arm + 0.05, 0.05),
        at(0.22, top - 0.07, 0.05),
        at(0.23, top - 0.04, 0.02),
      ],
      0.015,
      black,
    );
    release(0.08, top - 0.08, metal, 0.12);
    rockers(0.05, arm + 0.01, 0.05);
    speaker(f - 0.12, floor + 0.13, 0.076, black);
    for (const y of [floor + 0.05, floor + 0.16])
      put(
        [L(b + 0.05, y), L(0.16, y), L(0.16, y + 0.075), L(b + 0.05, y + 0.075)],
        0.04,
        dark,
        0.012,
      );
  } else if (form === 'sport') {
    put(
      [
        L(b + 0.03, arm - 0.02),
        L(-0.05, arm - 0.02),
        L(0.2, top - 0.06),
        L(f - 0.03, top - 0.06),
        L(f - 0.03, top - 0.018),
        L(b + 0.03, top - 0.018),
      ],
      0.014,
      band,
    );
    shelf(
      [
        [b + 0.05, 0.04],
        [-0.1, 0.056],
        [0.08, 0.044],
      ],
      arm - 0.01,
      0.036,
      trim,
      0.1,
    );
    d.path(
      [
        at(-0.04, arm + 0.012, 0.03),
        at(0.03, arm + 0.03, 0.055),
        at(0.18, top - 0.07, 0.05),
        at(0.23, top - 0.045, 0.016),
      ],
      0.011,
      metal,
    );
    release(0.12, arm + 0.02, metal, 0.08);
    rockers(-0.05, arm + 0.004, 0.034);
    speaker(f - 0.13, floor + 0.16, 0.08, metal);
    put(
      [
        L(b + 0.05, floor + 0.06),
        L(0.02, floor + 0.06),
        L(0.02, floor + 0.12),
        L(b + 0.05, floor + 0.12),
      ],
      0.024,
      dark,
      0.012,
    );
  } else if (form === 'retro') {
    // Painted steel above a padded lower card, a strap-like pull and a wound-down simplicity.
    put(
      [
        L(b + 0.02, top - 0.105),
        L(f - 0.02, top - 0.105),
        L(f - 0.02, top - 0.014),
        L(b + 0.02, top - 0.014),
      ],
      0.006,
      body,
      0.012,
    );
    put(
      [
        L(b + 0.03, floor + 0.17),
        L(f - 0.09, floor + 0.17),
        L(f - 0.05, top - 0.125),
        L(b + 0.03, top - 0.125),
      ],
      0.016,
      band,
      0.05,
    );
    shelf(
      [
        [b + 0.06, 0.044],
        [-0.08, 0.06],
        [0.1, 0.05],
        [0.16, 0.02],
      ],
      arm - 0.02,
      0.045,
      trim,
    );
    d.path(
      [
        at(-0.02, arm + 0.02, 0.018),
        at(0.01, arm + 0.045, 0.044),
        at(0.13, arm + 0.045, 0.044),
        at(0.16, arm + 0.02, 0.018),
      ],
      0.01,
      metal,
    );
    release(0.2, top - 0.06, metal, 0.07);
    speaker(f - 0.12, floor + 0.11, 0.06, metal);
    put(
      [
        L(b + 0.05, floor + 0.05),
        L(0.12, floor + 0.05),
        L(0.12, floor + 0.12),
        L(b + 0.05, floor + 0.12),
      ],
      0.034,
      dark,
      0.03,
    );
  } else if (form === 'minimal') {
    put(
      [
        L(b + 0.03, arm + 0.03),
        L(f - 0.03, arm + 0.055),
        L(f - 0.03, top - 0.05),
        L(b + 0.03, top - 0.05),
      ],
      0.008,
      band,
      0.01,
    );
    shelf(
      [
        [b + 0.05, 0.05],
        [0.2, 0.058],
        [0.28, 0.04],
      ],
      arm,
      0.03,
      trim,
    );
    d.box([0.02, 0.012, 0.05], at(0.2, arm + 0.006, 0.03), black);
    rockers(0.1, arm, 0.034);
    put(
      [
        L(b + 0.05, floor + 0.04),
        L(0.24, floor + 0.04),
        L(0.24, floor + 0.15),
        L(b + 0.05, floor + 0.15),
      ],
      0.042,
      dark,
      0.014,
    );
    speaker(f - 0.1, floor + 0.2, 0.05);
  } else if (form === 'utility') {
    // A flat hardboard card on painted metal, a moulded grab and a deep bin.
    put(
      [
        L(b + 0.02, top - 0.06),
        L(f - 0.02, top - 0.06),
        L(f - 0.02, top - 0.014),
        L(b + 0.02, top - 0.014),
      ],
      0.004,
      body,
      0.008,
    );
    put(
      [
        L(b + 0.04, floor + 0.2),
        L(f - 0.05, floor + 0.2),
        L(f - 0.05, top - 0.085),
        L(b + 0.04, top - 0.085),
      ],
      0.006,
      band,
      0.02,
    );
    d.path(
      [
        at(-0.16, arm + 0.01, 0.01),
        at(-0.14, arm + 0.01, 0.05),
        at(0.08, arm + 0.01, 0.05),
        at(0.1, arm + 0.01, 0.01),
      ],
      0.014,
      black,
    );
    release(0.19, arm + 0.05, black, 0.08);
    rockers(0.03, arm + 0.012, 0.05);
    put(
      [
        L(b + 0.04, floor + 0.03),
        L(f - 0.12, floor + 0.03),
        L(f - 0.12, floor + 0.15),
        L(b + 0.04, floor + 0.15),
      ],
      0.06,
      dark,
      0.014,
    );
    speaker(f - 0.07, floor + 0.09, 0.05);
  } else {
    // 'luxury': a wood or metal spear over a quilted panel, a long padded rest, a metal grille.
    put(
      [
        L(b + 0.03, arm + 0.01),
        L(0.12, arm + 0.05),
        L(f - 0.02, top - 0.1),
        L(f - 0.02, top - 0.06),
        L(b + 0.03, top - 0.06),
      ],
      0.01,
      band,
    );
    d.box([0.004, 0.006, f - b - 0.06], at((f + b) / 2, top - 0.05, 0.004), metal);
    shelf(
      [
        [b + 0.04, 0.06],
        [0.02, 0.074],
        [0.2, 0.056],
        [0.28, 0.016],
      ],
      arm - 0.005,
      0.055,
      trim,
      0.05,
    );
    for (let i = 0; i < 5; i++)
      put(
        [
          L(b + 0.05 + i * 0.09, arm - 0.18),
          L(b + 0.13 + i * 0.09, arm - 0.18),
          L(b + 0.13 + i * 0.09, arm - 0.075),
          L(b + 0.05 + i * 0.09, arm - 0.075),
        ],
        0.012,
        trim,
        0.016,
      );
    release(0.2, arm + 0.075, metal);
    rockers(0.1, arm + 0.014, 0.042);
    speaker(f - 0.13, floor + 0.14, 0.06, metal);
    put(
      [
        L(b + 0.05, floor + 0.03),
        L(0.08, floor + 0.03),
        L(0.05, floor + 0.1),
        L(b + 0.05, floor + 0.1),
      ],
      0.03,
      dark,
      0.02,
    );
  }
}

// ---------------------------------------------------------------------------------------------
// Centre consoles. The deck under the selector stays at `deck`; `eye` is the driver's.

export function consoleBody(
  d,
  form,
  { eye, y: tunnelY, seatY, floor, dash, z, W, passenger, side, top, black, metal, seat },
) {
  const e = eye[2],
    deck = tunnelY + 0.088;
  const block = (rows, material) => {
    // Rows of [z, half-width at the foot, half-width at the top, foot y, top y].
    const ring = ([zz, a, b, lo, hi]) => [
        [-a, lo, zz],
        [-b, hi - 0.012, zz],
        [-b + 0.012, hi, zz],
        [b - 0.012, hi, zz],
        [b, hi - 0.012, zz],
        [a, lo, zz],
      ],
      rings = rows.map(ring),
      mid = rows[Math.floor(rows.length / 2)];
    d.add(
      facets(
        [...quads(rings), ...fan(rings[0]), ...fan(rings.at(-1))],
        away([0, (mid[3] + mid[4]) / 2, mid[0]]),
      ),
      material,
    );
  };
  const cups = (points, r = 0.037) => {
    for (const [x, zz] of points) {
      d.add(new T.CylinderGeometry(r, r, 0.004, 16), black, [x, deck + 0.002, zz]);
      annulus(d, r, 0.0028, [x, deck + 0.0045, zz], metal, 'y');
    }
  };
  if (form === 'walk') return;
  if (form === 'bench') {
    // A column-shift truck's folded middle seat: a wide pad with a cup tray let into it.
    block(
      [
        [e - 0.42, 0.17, 0.165, seatY - 0.09, seatY + 0.13],
        [e - 0.1, 0.175, 0.17, seatY - 0.09, seatY + 0.14],
        [e + 0.08, 0.17, 0.16, seatY - 0.09, seatY + 0.1],
      ],
      seat ?? side,
    );
    d.box([0.22, 0.008, 0.12], [0, seatY + 0.142, e - 0.06], black);
    for (const x of [-0.055, 0.055])
      annulus(d, 0.038, 0.003, [x, seatY + 0.147, e - 0.06], metal, 'y');
    return;
  }
  if (form === 'tunnel') {
    block(
      [
        [e - 0.32, 0.105, 0.1, floor, deck + 0.052],
        [e - 0.16, 0.112, 0.105, floor, deck + 0.055],
        [e - 0.12, 0.112, 0.108, floor, deck],
      ],
      side,
    );
    block(
      [
        [e - 0.12, 0.115, 0.11, floor, deck - 0.004],
        [e + 0.27, 0.12, 0.112, floor, deck - 0.004],
        [e + 0.36, 0.125, 0.118, floor, deck + 0.02],
      ],
      side,
    );
    d.box([0.2, 0.006, 0.4], [0, deck - 0.002, e + 0.1], top);
    block(
      [
        [e - 0.33, 0.1, 0.098, deck + 0.045, deck + 0.075],
        [e - 0.18, 0.104, 0.1, deck + 0.045, deck + 0.08],
        [e - 0.115, 0.1, 0.09, deck + 0.045, deck + 0.07],
      ],
      seat ?? side,
    );
    cups([
      [0, e - 0.03],
      [0, e + 0.075],
    ]);
  } else if (form === 'sport') {
    // High and narrow, climbing to the stack.
    block(
      [
        [e - 0.32, 0.088, 0.08, floor, deck + 0.03],
        [e - 0.08, 0.092, 0.083, floor, deck + 0.02],
        [e + 0.12, 0.096, 0.088, floor, deck],
        [e + 0.28, 0.105, 0.1, floor, deck + 0.03],
        [z + 0.02, 0.12, 0.118, floor, Math.min(dash - 0.2, deck + 0.11)],
      ],
      side,
    );
    d.box([0.15, 0.006, 0.3], [0, deck + 0.002, e + 0.17], top);
    block(
      [
        [e - 0.33, 0.078, 0.074, deck + 0.026, deck + 0.052],
        [e - 0.1, 0.082, 0.076, deck + 0.018, deck + 0.048],
      ],
      seat ?? side,
    );
    cups([[passenger * 0.03, e + 0.02]], 0.034);
    // The handbrake lies along the driver's side of it.
    d.rod(
      [-passenger * 0.055, deck + 0.03, e - 0.13],
      [-passenger * 0.055, deck + 0.075, e + 0.06],
      0.012,
      black,
    );
    d.box([0.006, 0.006, 0.02], [-passenger * 0.055, deck + 0.081, e + 0.07], metal);
  } else if (form === 'bridge') {
    // A deck on struts over an open tray.
    block(
      [
        [e - 0.32, 0.112, 0.108, floor + 0.02, deck + 0.05],
        [e - 0.14, 0.116, 0.11, floor + 0.02, deck + 0.055],
      ],
      side,
    );
    block(
      [
        [e - 0.14, 0.118, 0.114, deck - 0.045, deck],
        [e + 0.3, 0.122, 0.118, deck - 0.035, deck + 0.012],
        [z + 0.015, 0.125, 0.12, deck + 0.02, deck + 0.06],
      ],
      side,
    );
    d.box([0.21, 0.006, 0.38], [0, deck + 0.002, e + 0.07], top);
    d.box([0.23, 0.02, 0.62], [0, floor + 0.03, e + 0.14], black);
    for (const x of [-0.108, 0.108]) d.box([0.012, 0.03, 0.6], [x, floor + 0.05, e + 0.14], side);
    block(
      [
        [e - 0.33, 0.108, 0.105, deck + 0.044, deck + 0.072],
        [e - 0.13, 0.112, 0.106, deck + 0.044, deck + 0.074],
      ],
      seat ?? side,
    );
    cups([
      [-0.045, e + 0.0],
      [0.045, e + 0.0],
    ]);
  } else if (form === 'truck') {
    const w = Math.min(0.175, W * 0.1 + 0.02);
    block(
      [
        [e - 0.4, w, w, floor, deck + 0.07],
        [e - 0.1, w, w, floor, deck + 0.075],
        [e - 0.07, w, w, floor, deck],
      ],
      side,
    );
    block(
      [
        [e - 0.07, w, w, floor, deck - 0.004],
        [e + 0.34, w, w * 0.97, floor, deck - 0.004],
      ],
      side,
    );
    d.box([w * 1.8, 0.006, 0.36], [0, deck - 0.001, e + 0.13], top);
    block(
      [
        [e - 0.41, w * 0.98, w * 0.96, deck + 0.066, deck + 0.098],
        [e - 0.075, w * 0.98, w * 0.94, deck + 0.07, deck + 0.1],
      ],
      seat ?? side,
    );
    d.box([0.05, 0.012, 0.014], [0, deck + 0.07, e - 0.068], metal);
    cups(
      [
        [-w * 0.5, e + 0.005],
        [w * 0.5, e + 0.005],
      ],
      0.041,
    );
  } else {
    // 'low': a moulded tray between the seats with a lever handbrake.
    block(
      [
        [e - 0.3, 0.075, 0.066, floor, deck - 0.04],
        [e + 0.1, 0.085, 0.076, floor, deck - 0.03],
        [e + 0.2, 0.09, 0.082, floor, deck],
        [e + 0.34, 0.1, 0.09, floor, deck + 0.01],
      ],
      side,
    );
    d.box([0.13, 0.006, 0.15], [0, deck + 0.002, e + 0.26], top);
    for (const zz of [e - 0.2, e + 0.12]) {
      d.add(new T.CylinderGeometry(0.034, 0.034, 0.004, 14), black, [0, deck - 0.031, zz]);
      annulus(d, 0.035, 0.0025, [0, deck - 0.0285, zz], metal, 'y');
    }
    d.box([0.034, 0.05, 0.05], [0.018, deck - 0.025, e - 0.12], black);
    d.rod([0.018, deck - 0.01, e - 0.12], [0.018, deck + 0.06, e + 0.06], 0.0125, black);
    d.box([0.007, 0.007, 0.018], [0.018, deck + 0.064, e + 0.071], metal);
  }
}
