/**
 * Deterministic P-51D Mustang master with original procedural cockpit finishes.
 *
 * Frame: the nose faces +Z, +X is the pilot's left, Y is up and the origin is on the ground under
 * the main wheels. Like the repo's other taildraggers the airframe is authored in its flight datum
 * (thrust line y 1.58, wing reference (0, 1.08, 0), pilot eye (0, 2.35, 0.05) in interior.json)
 * and then posed rigidly in the real three-point attitude: pitched GROUND_ANGLE (13°) nose-up
 * about X and lifted so both main tyres and the short tail wheel touch the ground, with the
 * propeller hub 2.43 m up (the published 13 ft 4.5 in tail-down height to the upright blade tip).
 * entity.types.json holds the posed reference points (POSE in the landing gear section; the kernel
 * holds that attitude as body pitch 0). Proportions follow the real aircraft: 9.83 m long, 11.28 m
 * span, a laminar-flow wing with a forward-swept trailing edge, root glove, 5° dihedral and squared
 * tips, a teardrop canopy behind a framed three-panel windscreen, the ventral radiator scoop, a
 * dorsal fillet and a 3.4 m four-blade Hamilton Standard propeller.
 *
 * Finish: natural metal with an olive-drab anti-glare panel, a red nose band, spinner and tail and
 * yellow wing bands, all geometry lifted a few millimetres off the skin so nothing z-fights.
 * National insignia, codes and serials are livery markings (scripts/liveries/aircraft/p-51.mjs),
 * so RAF, RAAF and post-war schemes are not painted over a baked US star. Surfaces are lofted from analytic sections with smooth normals and
 * modest segment counts: crisp polygonal silhouettes, clean shading.
 *
 * Bound nodes (entity.types.json `visual`): `propeller` spins about Z; `flap±1` and `aileron±1`
 * rotate about their local X, which a parent `*-hinge` frame aligns with the hinge line. The landing
 * gear is articulated the same way and rests down: each main leg `gear±1` swings about its canted
 * trunnion, the inner well doors `wheel-door±1` about their inboard edges, `tail-gear` about X, and
 * the tail wheel doors `tail-door±1` (standing open round the strut) and `tail-bay-door±1` about the
 * slot's edges. `gear±1-leg` and `tail-gear` hide while the gear is up. `elevator±1` (local X) and
 * `rudder` (local Y) follow the controls, and the radiator exit flap `radiator-flap` turns about
 * local X under `radiator-flap-hinge`; the cockpit nodes come from interior.mjs. Generators must
 * stay byte-deterministic: use Math.pow for every exponent other than 2 or 0.5.
 */

import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { completeCockpitControls } from '../../../../../../packages/entities/scripts/aircraft/cockpit-controls.mjs';
import {
  embedCockpitTextures,
  finishAircraftCockpit,
  writeCockpitTextures,
} from '../../../../../../packages/entities/scripts/aircraft/cockpit-surfaces.mjs';
import { finishGauges } from '../../../../../../packages/entities/scripts/aircraft/gauge-atlas.mjs';
import { declareDisplays } from '../../../../../../packages/entities/scripts/aircraft/glass-screens.mjs';
import { addRivetRows } from '../../../../../../packages/entities/scripts/vehicle-detail.mjs';
import { addInterior, joinStillParts } from './interior.mjs';

// GLTFExporter uses FileReader only to pack its binary buffer in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.();
    });
  }
};
const root = dirname(fileURLToPath(import.meta.url));
const interiorLayout = JSON.parse(await readFile(resolve(root, 'interior.json'), 'utf8'));

// ------------------------------------------------------------------------------ materials
const mat = (name, color, metalness = 0, roughness = 0.6, extra = {}) =>
  new T.MeshStandardMaterial({ name, color, metalness, roughness, ...extra });
const silver = mat('natural-metal', '#c4cacf', 0.72, 0.3);
const panel = mat('natural-metal-panel', '#a9b0b6', 0.66, 0.4);
// The laminar-flow wings were filled and painted aluminium lacquer: duller than the bare fuselage.
const lacquer = mat('aluminium-lacquer', '#c2c7cb', 0.5, 0.42);
const red = mat('signal-red-paint', '#b81d18', 0.12, 0.38);
const olive = mat('olive-drab', '#4d5235', 0.04, 0.8);
const dark = mat('cockpit-charcoal', '#172026', 0.05, 0.78);
const green = mat('interior-green', '#5b6846');
const rubber = mat('rubber', '#16191a', 0, 0.9);
const white = mat('ivory-markings', '#ecebe3', 0.02, 0.45);
const blue = mat('instrument-sky', '#33729c');
const brown = mat('instrument-earth', '#79583e');
const yellow = mat('warning-yellow', '#e7b52a', 0.05, 0.42);
const blades = mat('propeller-black', '#141516', 0.25, 0.48);
const iron = mat('exhaust-iron', '#4a3d36', 0.5, 0.6);
const soot = mat('exhaust-stain', '#5d5c5a', 0.45, 0.55);
const navRed = mat('nav-light-red', '#d8261f', 0.1, 0.25, { emissive: '#8a0f0b' });
const navGreen = mat('nav-light-green', '#24b552', 0.1, 0.25, { emissive: '#0c6a2a' });
const ink = mat('luminous-instrument-ink', '#dce9cd', 0, 0.6, { emissive: '#dce9cd' });
ink.emissiveIntensity = 0.4;
const glass = new T.MeshStandardMaterial({
  name: 'clear-canopy',
  color: '#d5dfdf',
  transparent: true,
  opacity: 0.12,
  metalness: 0.05,
  roughness: 0.12,
  side: T.DoubleSide,
  depthWrite: false,
});

// ------------------------------------------------------------------------------ primitives
// The cockpit builder (interior.mjs) uses group/box/rod/sphere/mesh/lettering.
const GLYPHS = {
  A: ['010', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  S: ['111', '100', '111', '001', '111'],
  L: ['100', '100', '100', '100', '111'],
  T: ['111', '010', '010', '010', '010'],
  R: ['110', '101', '110', '101', '101'],
  P: ['110', '101', '110', '100', '100'],
  M: ['101', '111', '111', '101', '101'],
  V: ['101', '101', '101', '101', '010'],
  H: ['101', '101', '111', '101', '101'],
  D: ['110', '101', '101', '101', '110'],
  G: ['111', '100', '101', '101', '111'],
  0: ['111', '101', '101', '101', '111'],
  3: ['111', '001', '111', '001', '111'],
  6: ['111', '100', '111', '101', '111'],
  9: ['111', '101', '111', '001', '111'],
};
function lettering(parent, name, text, x, y, z, pixel = 0.0022) {
  const positions = [],
    normals = [],
    indices = [];
  [...text].forEach((char, c) => {
    (GLYPHS[char] ?? []).forEach((row, r) => {
      [...row].forEach((v, col) => {
        if (v !== '1') return;
        const px = x + ((text.length * 4) / 2 - c * 4 - col) * pixel,
          py = y + (2.5 - r) * pixel;
        const i = positions.length / 3;
        positions.push(
          px,
          py,
          z,
          px - pixel * 0.8,
          py,
          z,
          px - pixel * 0.8,
          py - pixel * 0.8,
          z,
          px,
          py - pixel * 0.8,
          z,
        );
        normals.push(0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1);
        indices.push(i, i + 2, i + 1, i, i + 3, i + 2);
      });
    });
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  mesh(parent, name, geo, ink);
}
function group(parent, name, pos = [0, 0, 0]) {
  const g = new T.Group();
  g.name = name;
  g.position.fromArray(pos);
  parent.add(g);
  return g;
}
function mesh(parent, name, geometry, material, pos = [0, 0, 0], scale = [1, 1, 1]) {
  const obj = new T.Mesh(geometry, material);
  obj.name = name;
  obj.position.fromArray(pos);
  obj.scale.fromArray(scale);
  parent.add(obj);
  return obj;
}
function box(parent, name, size, pos, material = dark) {
  return mesh(parent, name, new T.BoxGeometry(...size), material, pos);
}
function sphere(parent, name, radii, pos, material) {
  return mesh(parent, name, new T.SphereGeometry(1, 14, 8), material, pos, radii);
}
function rod(parent, name, a, b, radius, material = silver) {
  const delta = new T.Vector3(...b).sub(new T.Vector3(...a));
  const obj = mesh(
    parent,
    name,
    new T.CylinderGeometry(radius, radius, delta.length(), 8),
    material,
    a,
  );
  obj.position.addScaledVector(delta, 0.5);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
  return obj;
}

// ------------------------------------------------------------------------------ geometry kit
const DEG = Math.PI / 180;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const spow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
const vec = (p) => new T.Vector3(...p);

/** Fritsch-Carlson monotone cubic through knots (xs ascending); never overshoots. */
function monotone(xs, ys) {
  const n = xs.length;
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m = [d[0]];
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i],
      b = m[i + 1] / d[i],
      s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i],
      t = (x - xs[i]) / h,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}
/** Monotone curves for every column of a table keyed by its first column. */
function table(rows) {
  const keys = rows.map((row) => row[0]);
  const curves = rows[0].slice(1).map((_, k) =>
    monotone(
      keys,
      rows.map((row) => row[k + 1]),
    ),
  );
  return (x) => curves.map((f) => f(x));
}
/** Split [a, b] evenly into pieces no longer than `step`, endpoints included. */
function span(a, b, step) {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => (i === n ? b : a + ((b - a) * i) / n));
}
/** Concatenate spans that share endpoints. */
function spans(...parts) {
  const out = [];
  for (const part of parts) for (const v of part) if (out.at(-1) !== v) out.push(v);
  return out;
}
function geometryOf(positions, indices) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
function pushTriangle(p, out, a, b, c) {
  const ux = p[b * 3] - p[a * 3],
    uy = p[b * 3 + 1] - p[a * 3 + 1],
    uz = p[b * 3 + 2] - p[a * 3 + 2];
  const vx = p[c * 3] - p[a * 3],
    vy = p[c * 3 + 1] - p[a * 3 + 1],
    vz = p[c * 3 + 2] - p[a * 3 + 2];
  const nx = uy * vz - uz * vy,
    ny = uz * vx - ux * vz,
    nz = ux * vy - uy * vx;
  if (nx * nx + ny * ny + nz * nz > 1e-14) out.push(a, b, c);
}
/**
 * Loft rings of [x, y, z] points (equal length) into one smooth strip. `loop` closes each ring;
 * `skip(i, j)` drops the quad between rings i, i + 1 and points j, j + 1.
 */
function loft(rings, { loop = false, skip, normals } = {}) {
  const n = rings[0].length;
  const positions = [];
  for (const ring of rings) for (const p of ring) positions.push(p[0], p[1], p[2]);
  const indices = [];
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < (loop ? n : n - 1); j++) {
      if (skip?.(i, j)) continue;
      const j1 = (j + 1) % n;
      const a = i * n + j,
        b = (i + 1) * n + j,
        c = (i + 1) * n + j1,
        d = i * n + j1;
      pushTriangle(positions, indices, a, b, c);
      pushTriangle(positions, indices, a, c, d);
    }
  const geo = geometryOf(positions, indices);
  if (normals) {
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals.flat(2), 3));
    geo.userData.fixedNormals = true;
  }
  return geo;
}
/** Flat polygon, fanned from its centroid. */
function cap(points) {
  const c = [0, 0, 0];
  for (const p of points) for (let k = 0; k < 3; k++) c[k] += p[k] / points.length;
  const positions = [...c];
  for (const p of points) positions.push(...p);
  const indices = [];
  for (let i = 0; i < points.length; i++)
    pushTriangle(positions, indices, 0, 1 + i, 1 + ((i + 1) % points.length));
  return geometryOf(positions, indices);
}
/** Wind `geo` so most faces point away from inside(faceCentroid). */
function orient(geo, inside) {
  const pos = geo.getAttribute('position'),
    idx = geo.index.array;
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    m = new T.Vector3();
  let score = 0;
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(pos, idx[i]);
    b.fromBufferAttribute(pos, idx[i + 1]);
    c.fromBufferAttribute(pos, idx[i + 2]);
    m.copy(a).add(b).add(c).divideScalar(3);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    score += n.dot(m.clone().sub(inside(m))) >= 0 ? 1 : -1;
  }
  if (score < 0) {
    const flipped = Array.from(idx);
    for (let i = 0; i < flipped.length; i += 3)
      [flipped[i + 1], flipped[i + 2]] = [flipped[i + 2], flipped[i + 1]];
    geo.setIndex(flipped);
    if (!geo.userData.fixedNormals) geo.computeVertexNormals();
  }
  return geo;
}
const from = (point) => () => vec(point);
const ahead = (dz) => (m) => m.clone().add(new T.Vector3(0, 0, dz));

/** Static parts merge into one mesh per (parent, name, material) when the model is finished. */
const batches = new Map();
function add(parent, name, material, geometry) {
  const key = `${parent.uuid}|${name}|${material.name}`;
  if (!batches.has(key)) batches.set(key, { parent, name, material, parts: [] });
  geometry.deleteAttribute('uv');
  if (!geometry.index)
    geometry.setIndex(Array.from({ length: geometry.getAttribute('position').count }, (_, i) => i));
  batches.get(key).parts.push(geometry);
  return geometry;
}
function flush() {
  for (const { parent, name, material, parts } of batches.values())
    mesh(parent, name, parts.length === 1 ? parts[0] : mergeGeometries(parts), material);
  batches.clear();
}
/** Cylinder from a to b (radius ra at a, rb at b). */
function tubeBetween(a, b, ra, sides = 10, rb = ra) {
  const start = vec(a),
    delta = vec(b).sub(start);
  const geo = new T.CylinderGeometry(rb, ra, delta.length(), sides, 1);
  geo.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize()),
  );
  geo.translate(...start.addScaledVector(delta, 0.5).toArray());
  return geo;
}
function curveTube(points, radius, sides = 6) {
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(vec), false, 'centripetal'),
    Math.max(6, points.length * 2),
    radius,
    sides,
    false,
  );
}
/** A frame at `a` whose local +X runs toward `b` and whose local Y is as close to up as it can be. */
function hinge(parent, name, a, b) {
  const x = vec(b).sub(vec(a)).normalize();
  const z = new T.Vector3().crossVectors(x, new T.Vector3(0, 1, 0)).normalize();
  const y = new T.Vector3().crossVectors(z, x);
  const frame = group(parent, name, a);
  frame.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  return frame;
}
/** Re-express root-frame geometry in the local space of `frame` (a direct child of the root). */
function into(frame, geometry) {
  frame.updateMatrix();
  return geometry.applyMatrix4(frame.matrix.clone().invert());
}
/** Rings around a local X axle at `center`: tyre/hub profile of [radius, axial offset] pairs. */
function wheelGeometry(profile, center, sides = 28) {
  const rings = profile.map(([r, w]) =>
    Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      return [center[0] + w, center[1] + r * Math.cos(a), center[2] + r * Math.sin(a)];
    }),
  );
  return orient(loft(rings, { loop: true }), (m) => new T.Vector3(m.x, center[1], center[2]));
}

// ------------------------------------------------------------------------------ fuselage
const SILL = 2.07;
// The cockpit opening, windscreen, panel and gunsight sit 0.25 m further aft than the first
// fit: the 3-view puts the windscreen base at about z 0.82 (it was 1.1).
const COCKPIT = { front: 0.83, rear: -0.95 };
const SIDES = 40;
// Stations, tail to nose: z, top, bottom, half width, height of the widest line, superellipse
// exponents of the upper and lower halves. Cockpit stations shape the sides only: everything
// above the canopy sill is cut away there.
// The rear fuselage, the spine behind the canopy and the lower cowling follow the side elevation
// of the NAA 3-view (drawing 106-00001; see REFERENCES.md). The spine runs on nearly level from
// the canopy to the dorsal fillet and the belly sits 6-9 cm lower than the first fit, so the deep
// slab-sided rear fuselage no longer reads as a thin boom. The lower cowling swells into the
// chin behind the carburettor intake instead of running level under the engine.
const fuselageAt = table([
  [-5.3, 1.745, 1.505, 0.075, 1.63, 2.0, 2.0],
  [-5.0, 1.78, 1.43, 0.11, 1.63, 2.0, 2.0],
  [-4.4, 1.85, 1.31, 0.165, 1.635, 2.0, 2.0],
  [-3.7, 1.95, 1.2, 0.225, 1.64, 2.05, 2.0],
  [-3.0, 2.03, 1.115, 0.285, 1.65, 2.1, 2.0],
  [-2.3, 2.1, 1.04, 0.345, 1.67, 2.2, 2.1],
  [-1.6, 2.155, 0.975, 0.4, 1.69, 2.4, 2.2],
  [-1.1, 2.17, 0.935, 0.43, 1.7, 2.7, 2.3],
  [-0.7, 2.2, 0.915, 0.455, 1.7, 3.4, 2.35],
  [-0.2, 2.21, 0.905, 0.465, 1.69, 3.5, 2.4],
  [0.4, 2.2, 0.9, 0.47, 1.68, 3.5, 2.4],
  [0.85, 2.17, 0.9, 0.47, 1.67, 3.5, 2.4],
  [1.1, 2.135, 0.895, 0.468, 1.66, 3.5, 2.35],
  [1.5, 2.1, 0.875, 0.46, 1.64, 3.0, 2.3],
  [1.9, 2.08, 0.87, 0.45, 1.62, 2.7, 2.25],
  [2.3, 2.06, 0.885, 0.44, 1.6, 2.4, 2.2],
  [2.7, 2.03, 0.94, 0.43, 1.59, 2.25, 2.15],
  [3.0, 2.0, 1.065, 0.41, 1.58, 2.1, 2.1],
  [3.2, 1.965, 1.15, 0.385, 1.58, 2.0, 2.0],
  [3.32, 1.935, 1.225, 0.355, 1.58, 2.0, 2.0],
]);
function station(z) {
  const [top, bot, hw, wy, nT, nB] = fuselageAt(z);
  return { z, top, bot, hw, wy, nT, nB };
}
/** Point on a section at angle a (0 = +X, π/2 = top), on a skin grown by `inflate`. */
function sectionPoint(s, a, inflate = 0) {
  const c = Math.cos(a),
    n = Math.sin(a);
  const up = n >= 0,
    e = up ? s.nT : s.nB;
  const h = (up ? s.top - s.wy : s.wy - s.bot) + inflate;
  return [(s.hw + inflate) * spow(c, 2 / e), s.wy + h * spow(n, 2 / e), s.z];
}
/** Half width of a section at height y. */
function halfWidth(s, y, inflate = 0) {
  const up = y >= s.wy,
    e = up ? s.nT : s.nB;
  const h = (up ? s.top - s.wy : s.wy - s.bot) + inflate;
  const f = clamp01(Math.abs(y - s.wy) / h);
  return (s.hw + inflate) * Math.pow(1 - Math.pow(f, e), 1 / e);
}
/** Height of the upper skin above x (|x| inside the section). */
function topAt(s, x, inflate = 0) {
  const f = clamp01(Math.abs(x) / (s.hw + inflate));
  return s.wy + (s.top - s.wy + inflate) * Math.pow(1 - Math.pow(f, s.nT), 1 / s.nT);
}
const sillWidth = (z) => halfWidth(station(z), SILL);
/**
 * Outward unit normal of the analytic skin. Shading from the surface itself rather than from
 * neighbouring facets keeps uneven station spacing (around the cockpit cut) free of seams.
 */
function sectionNormal(z, a, inflate = 0) {
  const h = 1e-4;
  const at = (zz, aa) => vec(sectionPoint(station(zz), aa, inflate));
  const n = new T.Vector3()
    .crossVectors(at(z, a + h).sub(at(z, a - h)), at(z + h, a).sub(at(z - h, a)))
    .normalize();
  const p = at(z, a);
  if (n.x * p.x + n.y * (p.y - station(z).wy) < 0) n.negate();
  return n.toArray();
}
const ANGLES = Array.from({ length: SIDES }, (_, j) => (j / SIDES) * Math.PI * 2);
/** Skin rings; inside the cockpit opening, points above the sill fold onto the sill. */
function skinRings(zs, inflate = 0, sill = SILL) {
  const cut = [],
    normals = [];
  const rings = zs.map((z) => {
    const s = station(z),
      open = z >= COCKPIT.rear - 1e-9 && z <= COCKPIT.front + 1e-9;
    const flags = [],
      ringNormals = [];
    // Angle where the side meets the sill: folded points take the side wall's normal there.
    const rise = clamp01((sill - s.wy) / (s.top - s.wy + inflate));
    const sillAngle = Math.asin(Math.pow(rise, s.nT / 2));
    const ring = ANGLES.map((a) => {
      const p = sectionPoint(s, a, inflate);
      const folded = open && p[1] > sill;
      flags.push(folded);
      const left = p[0] < 0;
      ringNormals.push(
        sectionNormal(z, folded ? (left ? Math.PI - sillAngle : sillAngle) : a, inflate),
      );
      return folded ? [(left ? -1 : 1) * halfWidth(s, sill, inflate), sill, z] : p;
    });
    cut.push(flags);
    normals.push(ringNormals);
    return ring;
  });
  const skip = (i, j) => {
    const j1 = (j + 1) % SIDES;
    return cut[i][j] && cut[i][j1] && cut[i + 1][j] && cut[i + 1][j1];
  };
  return { rings, skip, normals };
}
const fuselageAxis = (m) => new T.Vector3(0, station(m.z).wy, m.z);

function buildFuselage(g) {
  const zs = spans(
    span(-5.3, -1.0, 0.22),
    [-1.0, COCKPIT.rear],
    span(COCKPIT.rear, COCKPIT.front, 0.16),
    [COCKPIT.front, 0.85, 1.1],
    span(1.1, 2.95, 0.2),
  );
  const skin = skinRings(zs);
  const fuselage = orient(
    loft(skin.rings, { loop: true, skip: skin.skip, normals: skin.normals }),
    fuselageAxis,
  );
  mesh(g, 'fuselage', fuselage, silver);
  const band = skinRings(span(2.95, 3.32, 0.1));
  mesh(
    g,
    'red-engine-cowl',
    orient(loft(band.rings, { loop: true, normals: band.normals }), fuselageAxis),
    red,
  );
  const tail = station(-5.3);
  add(
    g,
    'fuselage',
    silver,
    orient(cap(ANGLES.map((a) => sectionPoint(tail, a))), from([0, 1.63, -4])),
  );
  const face = station(3.32);
  add(
    g,
    'engine-face',
    dark,
    orient(cap(ANGLES.map((a) => sectionPoint(face, a))), from([0, 1.58, 3])),
  );

  // Cockpit tub lining (facing inward) and the sill ledge joining it to the skin. It runs on
  // under the hood to the old panel station, closing the footwells below the windscreen.
  const liningZ = spans(span(COCKPIT.rear, COCKPIT.front, 0.16), [0.85, 1.1]);
  const lining = skinRings(liningZ, -0.018, SILL - 0.004);
  const liningGeo = loft(lining.rings, {
    loop: true,
    skip: lining.skip,
    normals: lining.normals.map((ring) => ring.map(([x, y, z]) => [-x, -y, -z])),
  });
  mesh(
    g,
    'fuselage-interior',
    // orient() points away from its reference. Reflect the axis beyond the skin so the
    // winding, like the supplied normals, faces into the cockpit instead of being culled.
    orient(liningGeo, (m) => m.clone().multiplyScalar(2).sub(fuselageAxis(m))),
    green,
  );
  for (const side of [-1, 1]) {
    const rings = liningZ.map((z) => [
      [side * sillWidth(z), SILL, z],
      [side * halfWidth(station(z), SILL - 0.004, -0.018), SILL - 0.004, z],
    ]);
    add(g, 'cockpit-sill', silver, orient(loft(rings), from([0, 1.2, 0])));
  }
}

// ------------------------------------------------------------------------------ lifting surfaces
/** Laminar-style half thickness: 0.5 at 40% chord, round nose, thin trailing edge. */
function halfThickness(u) {
  if (u <= 0.4) {
    const v = u / 0.4;
    return 0.5 * Math.sqrt(Math.max(0, 2 * v - v * v));
  }
  const w = (u - 0.4) / 0.6;
  return 0.5 * (0.02 + 0.98 * Math.pow(Math.cos((w * Math.PI) / 2), 1.15));
}
// Chordwise samples: fractions of the chord ahead of the hinge, and of the chord behind it.
const FORE = [0, 0.004, 0.016, 0.04, 0.08, 0.13, 0.2, 0.29, 0.39, 0.5, 0.62, 0.74, 0.87, 1];
const AFT = [0, 0.33, 0.67, 1];
const foreU = (st) => FORE.map((f) => f * st.hinge);
const aftU = (st) => AFT.map((f) => st.hinge + f * (1 - st.hinge));
/**
 * Builders for a lifting surface whose `point(station, u, face)` maps chord fraction u
 * (0 = leading edge) and face (+1 upper/left, -1 lower/right, 0 camber line) to [x, y, z].
 */
function airfoil(point) {
  const loop = (st, us) => [
    ...us
      .slice()
      .reverse()
      .map((u) => point(st, u, 1)),
    ...us.slice(1).map((u) => point(st, u, -1)),
  ];
  const fullU = (st) => [...foreU(st), ...aftU(st).slice(1)];
  return {
    fore: (sts) => loft(sts.map((st) => loop(st, foreU(st)))),
    full: (sts) => loft(sts.map((st) => loop(st, fullU(st)))),
    hingeFace: (sts) => loft(sts.map((st) => [point(st, st.hinge, 1), point(st, st.hinge, -1)])),
    aftFace: (sts, face) => loft(sts.map((st) => aftU(st).map((u) => point(st, u, face)))),
    trailing: (sts) => loft(sts.map((st) => [point(st, 1, 1), point(st, 1, -1)])),
    aftCap: (st) =>
      cap([
        ...aftU(st).map((u) => point(st, u, 1)),
        ...aftU(st)
          .reverse()
          .map((u) => point(st, u, -1)),
      ]),
    fullCap: (st) => cap(loop(st, fullU(st))),
  };
}
/** Geometry of the aft (control-surface) part between stations, every face oriented. */
function aftPart(af, sts, inside) {
  return [
    orient(af.aftFace(sts, 1), inside),
    orient(af.aftFace(sts, -1), inside),
    orient(af.trailing(sts), ahead(0.3)),
    orient(af.hingeFace(sts), ahead(-0.3)),
  ];
}

// Wing: the laminar-flow planform keeps its quarter-chord line nearly unswept, so the straight
// leading edge sweeps back about 4° and the straight trailing edge forward about 10° (as the
// 3-views and underside photographs show), with a leading-edge root glove and squared tips.
const WING = {
  le: 1.28,
  leTip: 0.85,
  root: 2.65,
  tip: 1.27,
  semi: 5.64,
  y0: 1.1,
  dihedral: 5 * DEG,
};
const BAND = [2.7, 3.05];
const FLAP = [0.3, 3.25];
const AILERON = [3.25, 5.33];
const wingLE = (s) => WING.le + ((WING.leTip - WING.le) * s) / WING.semi;
const wingTE = (s) => wingLE(s) - WING.root + ((WING.root - WING.tip) * s) / WING.semi;
const wingChordY = (s) => WING.y0 + s * Math.tan(WING.dihedral);
// Squared tip with rounded corners: leading/trailing edge pull-in and thickness scale.
const WING_TIP = [
  [5.33, 0, 0, 1],
  [5.45, 0.012, 0.002, 0.97],
  [5.53, 0.045, 0.01, 0.9],
  [5.59, 0.11, 0.03, 0.78],
  [5.625, 0.22, 0.075, 0.6],
  [5.64, 0.4, 0.15, 0.3],
];
const wingTip = table(WING_TIP);
function wingStation(s) {
  const [inLE, inTE, scale] = s > WING_TIP[0][0] ? wingTip(s) : [0, 0, 1];
  const le = wingLE(s) - inLE,
    te = wingTE(s) + inTE;
  const glove = Math.max(0, 1.56 - 0.26 * s - wingLE(s));
  return { s, le, chord: le - te, glove, t: (0.155 - (0.04 * s) / WING.semi) * scale, hinge: 0.76 };
}
const wingPoint = (side) => (st, u, face) => {
  const z = st.le - u * st.chord + (u < 0.4 ? st.glove * (1 - u / 0.4) : 0);
  const camber = 0.048 * u * (1 - u);
  const y =
    wingChordY(st.s) + st.chord * (camber + face * st.t * halfThickness(u) * (1 + st.glove * 0.35));
  return [side * st.s, y, z];
};
const wingInside = (m) => new T.Vector3(m.x, wingChordY(Math.abs(m.x)) + 0.012, m.z);

function buildWings(g) {
  const fore = spans(
    span(0, 1.43, 0.36),
    span(1.43, BAND[0], 0.42),
    [BAND[0], BAND[1]],
    span(BAND[1], AILERON[1], 0.46),
  );
  const tip = WING_TIP.map((row) => row[0]);
  for (const side of [-1, 1]) {
    const af = airfoil(wingPoint(side));
    const name = `wing-${side}`;
    const forward = (list, material, label) => {
      const sts = list.map(wingStation);
      add(g, label, material, orient(af.fore(sts), wingInside));
      add(g, label, material, orient(af.hingeFace(sts), ahead(0.3)));
    };
    forward(
      fore.filter((s) => s <= BAND[0]),
      lacquer,
      name,
    );
    forward(BAND, yellow, `${name}-band`);
    forward(
      fore.filter((s) => s >= BAND[1]),
      lacquer,
      name,
    );
    const tipSts = tip.map(wingStation);
    add(g, name, lacquer, orient(af.full(tipSts), wingInside));
    add(g, name, lacquer, orient(af.trailing(tipSts), ahead(0.3)));
    add(g, name, lacquer, orient(af.aftCap(tipSts[0]), from([side * 7, 1.5, -0.7])));
    add(g, name, lacquer, orient(af.fullCap(tipSts.at(-1)), from([side * 4, 1.5, -0.2])));

    // Control surfaces: frames along the hinge lines, so local X rotation deflects them.
    const control = (label, range, cuts) => {
      const a = wingPoint(side)(wingStation(range[0]), 0.76, 0);
      const b = wingPoint(side)(wingStation(range[1]), 0.76, 0);
      const frame = hinge(g, `${label}-${side}-hinge`, side > 0 ? a : b, side > 0 ? b : a);
      const moving = group(frame, `${label}-${side}`);
      for (const [lo, hi, paint] of cuts) {
        const sts = span(lo, hi, 0.46).map(wingStation);
        const part = paint === yellow ? `${label}-band` : `${label}-surface`;
        for (const geo of aftPart(af, sts, wingInside)) add(moving, part, paint, into(frame, geo));
      }
      for (const [s, out] of [
        [range[0], -1],
        [range[1], 1],
      ])
        add(
          moving,
          `${label}-surface`,
          panel,
          into(frame, orient(af.aftCap(wingStation(s)), from([side * (s - out), 1.3, -0.7]))),
        );
    };
    control('flap', FLAP, [
      [FLAP[0], BAND[0], panel],
      [BAND[0], BAND[1], yellow],
      [BAND[1], FLAP[1], panel],
    ]);
    control('aileron', AILERON, [[AILERON[0], AILERON[1], panel]]);

    // Gun muzzles in the leading edge, wingtip navigation light, pitot under the right wing.
    for (const s of [2.18, 2.4, 2.62]) {
      const lead = wingPoint(side)(wingStation(s), 0, 0);
      add(
        g,
        'gun-muzzles',
        dark,
        tubeBetween(
          [lead[0], lead[1] - 0.01, lead[2] - 0.12],
          [lead[0], lead[1] - 0.01, lead[2] + 0.035],
          0.022,
          8,
        ),
      );
    }
    const end = wingStation(5.64);
    const light = wingPoint(side)(end, 0.2, 0);
    add(
      g,
      'nav-light',
      side > 0 ? navRed : navGreen,
      new T.SphereGeometry(0.03, 10, 6).translate(side * (WING.semi - 0.015), light[1], light[2]),
    );
    if (side < 0) {
      const st = wingStation(4.85),
        root = wingPoint(side)(st, 0.25, -1);
      add(
        g,
        'pitot',
        silver,
        tubeBetween(
          [root[0], root[1] + 0.03, root[2]],
          [root[0], root[1] - 0.13, root[2] + 0.04],
          0.012,
          6,
        ),
      );
      add(
        g,
        'pitot',
        silver,
        tubeBetween(
          [root[0], root[1] - 0.13, root[2] + 0.04],
          [root[0], root[1] - 0.13, root[2] + 0.46],
          0.011,
          6,
        ),
      );
    }
  }
}

// ------------------------------------------------------------------------------ empennage
const RUDDER_HINGE = -5.13;
// The elevators end just ahead of the rudder hinge, so the full-depth rudder swings clear of them.
const ELEVATOR_HINGE = -4.55;
const TAIL_Y = 1.76;
// Vertical tail, by height: y, leading edge z, trailing edge z, thickness ratio.
// The rudder's trailing edge is nearly straight, leaning forward toward the squared tip.
const VTAIL = [
  [1.52, -5.13, -5.72, 0.09],
  [1.62, -3.72, -5.78, 0.09],
  [1.95, -3.72, -5.76, 0.09],
  [2.28, -4.03, -5.725, 0.088],
  [2.63, -4.35, -5.685, 0.086],
  [2.93, -4.64, -5.64, 0.084],
  [3.08, -4.8, -5.6, 0.08],
  [3.155, -4.92, -5.54, 0.072],
  [3.198, -5.04, -5.44, 0.06],
  [3.217, -5.17, -5.3, 0.035],
];
// Horizontal tail, by span: s, leading edge z, trailing edge z, thickness ratio.
// Its leading edge sweeps back slightly and its trailing edge forward, like the wing's.
const HTAIL = [
  [0, -3.78, -5.06, 0.11],
  [0.5, -3.83, -5.0, 0.106],
  [1.0, -3.9, -4.94, 0.102],
  [1.5, -3.97, -4.88, 0.098],
  [1.8, -4.02, -4.84, 0.094],
  [1.93, -4.06, -4.82, 0.09],
  [1.995, -4.11, -4.795, 0.086],
  [2.03, -4.18, -4.75, 0.074],
  [2.045, -4.28, -4.67, 0.05],
];
const vtailAt = table(VTAIL);
const htailAt = table(HTAIL);
function tailStation(at, key, hingeZ) {
  const [le, te, t] = at(key);
  return { key, le, chord: le - te, t, hinge: clamp01((le - hingeZ) / (le - te)) };
}
const finPoint = (st, u, face) => [
  face * st.t * st.chord * halfThickness(u),
  st.key,
  st.le - u * st.chord,
];
const stabPoint = (side) => (st, u, face) => [
  side * st.key,
  TAIL_Y + face * st.t * st.chord * halfThickness(u),
  st.le - u * st.chord,
];

function buildTail(g) {
  // Fin and dorsal fillet (fixed), rudder on a vertical hinge.
  const fin = airfoil(finPoint);
  const finInside = (m) => new T.Vector3(0, m.y, m.z);
  const heights = spans(
    span(1.62, VTAIL[5][0], 0.34),
    VTAIL.slice(5).map((row) => row[0]),
  );
  const finSts = heights.map((y) => tailStation(vtailAt, y, RUDDER_HINGE));
  add(g, 'vertical-fin', red, orient(fin.fore(finSts), finInside));
  add(g, 'vertical-fin', red, orient(fin.hingeFace(finSts), ahead(0.3)));
  const rudder = group(g, 'rudder', [0, 2.4, RUDDER_HINGE]);
  const rudderSts = [VTAIL[0][0], ...heights].map((y) => tailStation(vtailAt, y, RUDDER_HINGE));
  for (const geo of aftPart(fin, rudderSts, finInside))
    add(rudder, 'rudder-surface', red, into(rudder, geo));
  add(
    rudder,
    'rudder-surface',
    red,
    into(rudder, orient(fin.aftCap(rudderSts[0]), from([0, 2.5, -5.4]))),
  );
  const top = rudderSts.at(-1);
  add(
    rudder,
    'rudder-surface',
    red,
    into(rudder, orient(cap(airfoilLoop(finPoint, top)), from([0, 2.5, -5.2]))),
  );

  // Ridge height and half width; the ridge stays 1.5-7 cm proud of the level spine ahead of the fin.
  const fillet = table([
    [-3.95, 2.24, 0.075],
    [-3.72, 2.18, 0.07],
    [-3.4, 2.14, 0.06],
    [-3.0, 2.105, 0.045],
    [-2.55, 2.095, 0.02],
  ]);
  const filletRings = span(-3.95, -2.55, 0.18).map((z) => {
    const [ridge, hw] = fillet(z),
      base = station(z).top - 0.05;
    return [
      [-hw, base, z],
      [-hw * 0.55, lerpY(base, ridge, 0.72), z],
      [0, ridge, z],
      [hw * 0.55, lerpY(base, ridge, 0.72), z],
      [hw, base, z],
    ];
  });
  add(g, 'vertical-fin', red, orient(loft(filletRings), finInside));

  // Stabilisers (fixed) and elevators on a hinge along X.
  for (const side of [-1, 1]) {
    const af = airfoil(stabPoint(side));
    const inside = (m) => new T.Vector3(m.x, TAIL_Y, m.z);
    const spanS = spans(
      span(0, 1.8, 0.45),
      HTAIL.slice(5).map((row) => row[0]),
    );
    const sts = spanS.map((s) => tailStation(htailAt, s, ELEVATOR_HINGE));
    const elevatorEnd = HTAIL[5][0];
    add(g, `tailplane-${side}`, red, orient(af.fore(sts), inside));
    add(g, `tailplane-${side}`, red, orient(af.hingeFace(sts), ahead(0.3)));
    const tipSts = sts.filter((st) => st.key >= elevatorEnd);
    for (const geo of aftPart(af, tipSts, inside)) add(g, `tailplane-${side}`, red, geo);
    add(
      g,
      `tailplane-${side}`,
      red,
      orient(af.fullCap(sts.at(-1)), from([side * 1.5, TAIL_Y, -4.45])),
    );
    const elevator = group(g, `elevator-${side}`, [side * 0.12, TAIL_Y, ELEVATOR_HINGE]);
    const elevSts = spans([0.12], span(0.5, 1.8, 0.45), [elevatorEnd]).map((s) =>
      tailStation(htailAt, s, ELEVATOR_HINGE),
    );
    for (const geo of aftPart(af, elevSts, inside))
      add(elevator, 'elevator-surface', red, into(elevator, geo));
    for (const [st, out] of [
      [elevSts[0], -1],
      [elevSts.at(-1), 1],
    ])
      add(
        elevator,
        'elevator-surface',
        red,
        into(elevator, orient(af.aftCap(st), from([side * (st.key - out), TAIL_Y, -4.8]))),
      );
  }
}
const lerpY = (a, b, t) => a + (b - a) * t;
function airfoilLoop(point, st) {
  const us = [...foreU(st), ...aftU(st).slice(1)];
  return [
    ...us.map((u) => point(st, u, 1)),
    ...us
      .slice(1, -1)
      .reverse()
      .map((u) => point(st, u, -1)),
  ];
}

// ------------------------------------------------------------------------------ belly scoops
/** Rounded-rectangle ring: z, bottom y, half width, top y, lower/upper exponents. */
function scoopRing(z, bottom, hw, top, nLow, nHigh, count = 28, inset = 0) {
  const cy = (top + bottom) / 2,
    hh = (top - bottom) / 2 - inset;
  return Array.from({ length: count }, (_, k) => {
    const a = (k / count) * Math.PI * 2,
      s = Math.sin(a),
      e = s >= 0 ? nHigh : nLow;
    return [(hw - inset) * spow(Math.cos(a), 2 / e), cy + hh * spow(s, 2 / e), z];
  });
}
/** Point at angle a (0 = +X side mid, π/2 top, -π/2 bottom) on a scoop section row, shrunk by inset. */
function scoopPoint(z, [bottom, hw, top, nLow, nHigh], a, inset = 0) {
  const cy = (top + bottom) / 2,
    hh = (top - bottom) / 2 - inset,
    s = Math.sin(a),
    e = s >= 0 ? nHigh : nLow;
  return [(hw - inset) * spow(Math.cos(a), 2 / e), cy + hh * spow(s, 2 / e), z];
}
// Ventral radiator scoop, from the 3-view's side elevation: the inlet lip stands 5 cm below the
// belly under the wing (the boundary-layer gap), the duct runs 0.42 m deep under the belly behind
// the wing and fairs back up into it at the exit, 2.7 m aft of the lip. The rear 0.66 m of its
// floor is the coolant radiator exit flap, hinged inside the duct at its forward edge and
// electrically driven (thermostatic or manual): closed, it continues the scoop's line and leaves a
// 4.5 cm exit slot under the belly; the master rests it 9° open for ground running, the trailing
// edge 0.1 m down (well short of the 10-14 in quoted for wide open), and entity.types.json closes
// it toward a cruise setting as airspeed builds. Fixed cheeks carry the scoop's side walls into
// the fuselage beside the flap, and the duct behind the radiator face is lined dark, so the exit
// reads as a slot under a flap rather than a hollow tube.
const SCOOP = { lip: 0.12, radiator: -1.8, hinge: -1.92, exit: -2.58, gap: 0.045, lining: 0.014 };
const RADIATOR_FLAP_OPEN = 0.157;
function buildScoops(g) {
  // Section rows by station: bottom, half width, top, lower/upper exponents. The exit row's
  // bottom is the closed flap's trailing edge, the exit slot's height under the belly.
  const radiator = table([
    [SCOOP.exit, station(SCOOP.exit).bot - SCOOP.gap, 0.212, 1.28, 3.0, 8],
    [-2.4, 0.95, 0.224, 1.28, 3.0, 8],
    [-2.2, 0.86, 0.238, 1.27, 3.0, 8],
    [SCOOP.hinge, 0.735, 0.258, 1.24, 3.1, 8],
    [-1.5, 0.61, 0.282, 1.2, 3.3, 8],
    [-1.1, 0.53, 0.296, 1.16, 3.4, 8],
    [-0.7, 0.48, 0.3, 1.1, 3.4, 8],
    [-0.3, 0.47, 0.29, 1.02, 3.4, 6],
    [0.0, 0.488, 0.272, 0.93, 3.2, 6],
    [SCOOP.lip, 0.51, 0.25, 0.845, 3.0, 3.0],
  ]);
  const ring = (z, inset = 0) => scoopRing(z, ...radiator(z), 28, inset);
  const point = (z, a, inset = 0) => scoopPoint(z, radiator(z), a, inset);
  const mid = (z) => {
    const [bottom, , top] = radiator(z);
    return (bottom + top) / 2;
  };
  const center = (m) => new T.Vector3(0, mid(m.z), m.z);
  // Reflect the reference point beyond the surface so orient() turns faces toward it.
  const toward = (target) => (m) => m.clone().multiplyScalar(2).sub(target(m));

  // Fixed duct from the inlet lip to the flap hinge; behind it only the side cheeks are fixed.
  const bodyZ = spans(span(SCOOP.hinge, -0.3, 0.2), span(-0.3, SCOOP.lip, 0.07));
  add(
    g,
    'ventral-radiator',
    silver,
    orient(
      loft(
        bodyZ.map((z) => ring(z)),
        { loop: true },
      ),
      center,
    ),
  );
  // Inlet: a rolled lip, a short dark duct facing inward, then the oil cooler and radiator face.
  const lipBack = SCOOP.lip - 0.05,
    ductEnd = SCOOP.lip - 0.19;
  const inner = (at) => ring(SCOOP.lip, 0.028).map(([x, y]) => [x, y, at]);
  const lip = [ring(SCOOP.lip), inner(lipBack)];
  add(
    g,
    'ventral-radiator',
    silver,
    orient(loft(lip, { loop: true }), (m) => center(m).setZ(SCOOP.lip - 1)),
  );
  add(
    g,
    'radiator-duct',
    dark,
    orient(loft([lip[1], inner(ductEnd)], { loop: true }), toward(center)),
  );
  add(g, 'radiator-inlet', dark, orient(cap(inner(ductEnd)), from([0, 0.75, -1])));

  // Cheek side walls behind the hinge, from the flap's edge (the section's side mid) up into the
  // fuselage, following the section's upper flank; and the dark duct lining inside them: walls,
  // and a roof 1 cm under the belly skin so the fuselage's underside never shows inside the duct.
  const cheekZ = span(SCOOP.hinge, SCOOP.exit, 0.11);
  const liningZ = spans([SCOOP.radiator], cheekZ);
  const flank = (z, y) => {
    const [bottom, hw, top, , nHigh] = radiator(z);
    const f = clamp01((y - (top + bottom) / 2) / ((top - bottom) / 2));
    return hw * Math.pow(1 - Math.pow(f, nHigh), 1 / nHigh);
  };
  /** Height where the fuselage's lower skin reaches half width x at station z. */
  const skinAt = (z, x) => {
    const s = station(z);
    const f = Math.pow(1 - Math.pow(clamp01(Math.abs(x) / s.hw), s.nB), 1 / s.nB);
    return s.wy - (s.wy - s.bot) * f;
  };
  const CHEEK = 5;
  const cheekTop = (z) => Math.min(skinAt(z, radiator(z)[1]) + 0.03, radiator(z)[2] - 0.004);
  const cheekLine = (z, side) =>
    Array.from({ length: CHEEK }, (_, k) => {
      const y = mid(z) + ((cheekTop(z) - mid(z)) * k) / (CHEEK - 1);
      return [side * flank(z, y), y, z];
    });
  const ROOF = 8;
  const liningWall = (z) => radiator(z)[1] - SCOOP.lining;
  const roofLine = (z, lift = 0) =>
    Array.from({ length: ROOF + 1 }, (_, k) => {
      const x = liningWall(z) * (1 - (2 * k) / ROOF);
      return [x, bottomSkin(x, z) - 0.01 + lift, z];
    });
  const wallLine = (z, side) =>
    Array.from({ length: CHEEK }, (_, k) => {
      const top = bottomSkin(liningWall(z), z) - 0.01;
      return [side * liningWall(z), mid(z) + ((top - mid(z)) * k) / (CHEEK - 1), z];
    });
  // The lining profile runs up the left wall, across the roof and down the right wall.
  const liningProfile = (z) => [
    ...wallLine(z, 1),
    ...roofLine(z).slice(1, -1),
    ...wallLine(z, -1).reverse(),
  ];
  const duct = (m) => new T.Vector3(0, (mid(m.z) + bottomSkin(0, m.z)) / 2, m.z);
  add(g, 'radiator-duct', dark, orient(loft(liningZ.map(liningProfile)), toward(duct)));
  for (const side of [-1, 1]) {
    const lateral = (m) => new T.Vector3(0, m.y, m.z);
    add(
      g,
      'ventral-radiator',
      silver,
      orient(loft(cheekZ.map((z) => cheekLine(z, side))), lateral),
    );
    // The cheek's lower edge, closing the gap between its skin and the lining wall.
    add(
      g,
      'ventral-radiator',
      silver,
      orient(
        loft(
          cheekZ.map((z) => [
            [side * radiator(z)[1], mid(z), z],
            [side * liningWall(z), mid(z), z],
          ]),
        ),
        (m) => m.clone().add(new T.Vector3(0, 1, 0)),
      ),
    );
    // Trailing edge of the cheek at the exit.
    add(
      g,
      'ventral-radiator',
      silver,
      orient(loft([cheekLine(SCOOP.exit, side), wallLine(SCOOP.exit, side)]), ahead(0.3)),
    );
  }
  // The roof lining's trailing edge meets the belly skin at the exit.
  add(
    g,
    'radiator-duct',
    dark,
    orient(loft([roofLine(SCOOP.exit), roofLine(SCOOP.exit, 0.012)]), ahead(0.3)),
  );
  // Radiator face: closes the duct ahead of the flap's leading edge.
  const ARC = 12;
  const lowerArc = (z, inset) =>
    Array.from({ length: ARC + 1 }, (_, k) => point(z, -(Math.PI * k) / ARC, inset));
  add(
    g,
    'radiator-duct',
    dark,
    orient(
      cap([...liningProfile(SCOOP.radiator), ...lowerArc(SCOOP.radiator, 0.008).reverse()]),
      from([0, mid(SCOOP.radiator), SCOOP.radiator + 1]),
    ),
  );

  // The exit flap: the lower half of the section from just behind the radiator face to the exit,
  // a skin over a dark inner face, with side plates that rise inside the cheeks far enough to stay
  // overlapped up to 0.2 rad open. It swings about a hinge across the duct at the section's side
  // mid at the hinge station, so its forward end tucks up under the fixed duct as it opens.
  const flapZ = spans([SCOOP.radiator - 0.003], span(SCOOP.hinge, SCOOP.exit, 0.11));
  const plate = (z) => 0.02 + Math.max(0, SCOOP.hinge - z) * 0.2;
  const flapProfile = (z, inset) => {
    const arc = lowerArc(z, inset);
    const top = mid(z) + plate(z);
    return [[arc[0][0], top, z], ...arc, [arc.at(-1)[0], top, z]];
  };
  const frame = group(g, 'radiator-flap-hinge', [0, mid(SCOOP.hinge), SCOOP.hinge]);
  const flap = group(frame, 'radiator-flap');
  flap.rotation.x = -RADIATOR_FLAP_OPEN;
  const putFlap = (name, material, geo) => add(flap, name, material, into(frame, geo));
  putFlap(
    'radiator-flap-skin',
    silver,
    orient(loft(flapZ.map((z) => flapProfile(z, 0.004))), center),
  );
  putFlap(
    'radiator-flap-duct',
    dark,
    orient(loft(flapZ.map((z) => flapProfile(z, 0.01))), toward(center)),
  );
  putFlap(
    'radiator-flap-skin',
    silver,
    orient(loft([flapProfile(SCOOP.exit, 0.004), flapProfile(SCOOP.exit, 0.01)]), ahead(0.3)),
  );
  const front = flapZ[0];
  putFlap(
    'radiator-flap-duct',
    dark,
    orient(loft([flapProfile(front, 0.004), flapProfile(front, 0.01)]), ahead(-0.3)),
  );

  // Carburettor air intake under the spinner; behind the mouth it fairs into the deep chin.
  const chin = table([
    [2.55, 0.925, 0.115, 1.1, 3, 3],
    [2.75, 0.94, 0.13, 1.14, 3, 3],
    [3.05, 0.99, 0.135, 1.2, 3, 3],
    [3.22, 1.03, 0.125, 1.26, 3, 3],
  ]);
  const chinRings = span(2.55, 3.22, 0.17).map((z) => scoopRing(z, ...chin(z), 20));
  add(
    g,
    'carburettor-intake',
    silver,
    orient(loft(chinRings, { loop: true }), (m) => new T.Vector3(0, 1.1, m.z)),
  );
  add(
    g,
    'carburettor-intake',
    dark,
    orient(cap(scoopRing(3.225, ...chin(3.22), 20, 0.018)), from([0, 1.1, 3])),
  );
}

// ------------------------------------------------------------------------------ canopy
const WINDSCREEN = { base: 0.85, top: 0.37 };
// Bubble sections: z, height above the sill, superellipse exponent, base half width (0 = sill).
// The crown sits low over the pilot's head and the long tail fades into the spine behind the
// cockpit, as on the real hood; the windscreen top is held by the gunsight and coaming behind it.
// The crown is 4-5 cm lower than the first fit (side photos: the hood stood proud of the spine
// line), still 0.13 m clear of the headrest. The tail ends 1.5-2 cm above the level spine behind
// the cockpit (3-view), so the hood still fades onto the deck there and clears it slid open.
const bubbleAt = table([
  [-1.5, 0.105, 2.2, 0.03],
  [-1.4, 0.135, 2.3, 0.1],
  [-1.28, 0.18, 2.45, 0.2],
  [-1.14, 0.24, 2.55, 0.29],
  [-1.0, 0.305, 2.55, 0.345],
  [-0.85, 0.375, 2.45, 0.36],
  [-0.62, 0.46, 2.35, 0.37],
  [-0.35, 0.515, 2.3, 0.37],
  [-0.08, 0.53, 2.3, 0.37],
  [0.2, 0.527, 2.35, 0.37],
  [0.37, 0.495, 2.6, 0.37],
]);
/** Behind the cockpit opening the hood sits on the closed turtle deck rather than on the sill. */
const onSill = (z) => z >= COCKPIT.rear - 1e-9;
// The hood and the windscreen's rear edges lap 8 mm below the sill: level with it, a hairline of
// sky showed between the glass and the sill ledge from the seat.
const HOOD_DROP = 0.008;
function bubblePoint(z, a, drop = HOOD_DROP) {
  const [hc, n, override] = bubbleAt(z);
  const wc = onSill(z) ? sillWidth(z) + 0.004 : override;
  return [
    wc * spow(Math.cos(a), 2 / n),
    SILL - drop + (hc + drop) * Math.pow(Math.sin(a), 2 / n),
    z,
  ];
}
function buildCanopy(g) {
  const slider = new T.Group();
  slider.name = 'canopy-opening';
  g.add(slider);
  const arch = span(0, Math.PI, Math.PI / 20);
  const zs = spans(span(-1.5, COCKPIT.rear, 0.11), span(COCKPIT.rear, WINDSCREEN.top, 0.13));
  const rings = zs.map((z) => arch.map((a) => bubblePoint(z, a)));
  add(
    slider,
    'bubble-canopy',
    glass,
    orient(loft(rings), (m) => new T.Vector3(0, SILL, m.z)),
  );

  // Three-panel windscreen: flat bullet-resistant centre panel, two-facet side panels.
  const topCorners = [0, 50 * DEG, 72 * DEG].map((a) => bubblePoint(WINDSCREEN.top, a));
  const base = station(WINDSCREEN.base);
  const baseX = [sillWidth(WINDSCREEN.base), sillWidth(WINDSCREEN.base) * 0.8, 0.19];
  const baseCorners = baseX.map((x, i) => [
    x,
    i === 0 ? SILL - HOOD_DROP : topAt(base, x) + 0.004,
    WINDSCREEN.base,
  ]);
  const mirror = (p) => [-p[0], p[1], p[2]];
  const top = [...topCorners, ...topCorners.slice().reverse().map(mirror)];
  const bottom = [...baseCorners, ...baseCorners.slice().reverse().map(mirror)];
  for (let k = 0; k < top.length - 1; k++)
    add(
      g,
      'canopy-windscreen',
      glass,
      orient(
        loft([
          [bottom[k], bottom[k + 1]],
          [top[k], top[k + 1]],
        ]),
        from([0, 2.1, 0.4]),
      ),
    );
  // The flat side panels' top edges are chords of the hood's front arch: close the thin lens
  // between each chord and the arch so nothing sees out past the windscreen frame.
  for (const side of [-1, 1])
    for (const [a0, a1] of [
      [0, 50 * DEG],
      [50 * DEG, 72 * DEG],
    ]) {
      const lens = span(a0, a1, (a1 - a0) / 6).map((a) => {
        const [x, y, z] = bubblePoint(WINDSCREEN.top, a);
        return [side * x, y, z];
      });
      add(g, 'canopy-windscreen', glass, orient(cap(lens), from([0, SILL, WINDSCREEN.top - 1])));
    }
  const frame = (points, r = 0.016, parent = g) =>
    add(parent, 'canopy-frame', silver, curveTube(points, r));
  frame(bottom, 0.018);
  for (const k of [2, 3]) frame([bottom[k], top[k]]);
  frame([top[2], top[3]], 0.02);
  frame(
    arch.map((a) => bubblePoint(WINDSCREEN.top - 0.01, a)),
    0.024,
    slider,
  );
  for (const side of [-1, 1])
    frame(
      span(WINDSCREEN.top, -1.0, 0.1).map((z) => [
        side * (onSill(z) ? sillWidth(z) + 0.008 : bubbleAt(z)[2] + 0.008),
        SILL + 0.006,
        z,
      ]),
      0.017,
      slider,
    );
}

// ------------------------------------------------------------------------------ nose
const PROP_Z = 3.5;
const SPINNER = { base: 3.32, length: 0.73, radius: 0.355 };
function buildNose(g) {
  // Spinner: ogive cone.
  const ts = [0, 0.08, 0.18, 0.3, 0.42, 0.54, 0.65, 0.75, 0.84, 0.91, 0.96, 0.99];
  const rings = ts.map((t) => {
    const r = SPINNER.radius * Math.pow(1 - Math.pow(t, 1.35), 0.75);
    return Array.from({ length: 28 }, (_, k) => {
      const a = (k / 28) * Math.PI * 2;
      return [r * Math.cos(a), 1.58 + r * Math.sin(a), SPINNER.base + t * SPINNER.length];
    });
  });
  const spinnerGeo = orient(loft(rings, { loop: true }), (m) => new T.Vector3(0, 1.58, m.z));
  const tip = orient(cap(rings.at(-1)), from([0, 1.58, 3.6]));
  mesh(g, 'spinner', mergeGeometries([spinnerGeo, tip]), red);

  // Hamilton Standard paddle blades: r, chord, thickness, blade angle (degrees).
  const BLADE = [
    [0.26, 0.1, 0.085, 62],
    [0.4, 0.13, 0.062, 55],
    [0.55, 0.205, 0.042, 47],
    [0.75, 0.262, 0.032, 40],
    [1.0, 0.287, 0.026, 33],
    [1.25, 0.28, 0.021, 28],
    [1.45, 0.255, 0.017, 25],
    [1.58, 0.215, 0.014, 23],
    [1.66, 0.16, 0.011, 22],
    [1.7, 0.075, 0.007, 21],
  ];
  const section = ([r, chord, thick, beta]) => {
    const b = beta * DEG,
      cb = Math.cos(b),
      sb = Math.sin(b);
    return Array.from({ length: 12 }, (_, k) => {
      const phi = (k / 12) * Math.PI * 2;
      const u = (chord / 2) * Math.cos(phi),
        w = (thick / 2) * Math.sin(phi) * (Math.sin(phi) > 0 ? 1 : 0.45);
      return [-u * cb + w * sb, r, u * sb + w * cb];
    });
  };
  const bladeAxis = (m) => new T.Vector3(0, m.y, 0);
  const inner = BLADE.filter((row) => row[0] <= 1.58).map(section);
  const outer = BLADE.filter((row) => row[0] >= 1.58).map(section);
  const bladeGeo = orient(loft(inner, { loop: true }), bladeAxis);
  bladeGeo.deleteAttribute('uv');
  const tipGeo = mergeGeometries([
    orient(loft(outer, { loop: true }), bladeAxis),
    orient(cap(outer.at(-1)), from([0, 1.5, 0])),
  ]);
  const prop = group(g, 'propeller', [0, 1.58, PROP_Z]);
  for (let i = 0; i < 4; i++) {
    const blade = group(prop, `prop-blade-${i}`);
    blade.rotation.z = Math.PI / 4 + (i * Math.PI) / 2;
    mesh(blade, 'blade', bladeGeo, blades);
    mesh(blade, 'blade-tip', tipGeo, yellow);
  }

  // Six ejector stacks a side in a dark slot in the cowling side panel: short stubs turned aft
  // and a little down, clamped where they leave the slot and standing 3-4 cm proud of the skin
  // (3-view; American Beauty and NACA 127 photographs). The first fit stood round drums 10 cm out.
  for (const side of [-1, 1]) {
    add(
      g,
      'exhaust-recess',
      dark,
      sidePatch(side, span(1.985, 2.94, 0.08), () => [1.732, 1.828], 0.0025),
    );
    for (let i = 0; i < 6; i++) {
      const z = 2.84 - i * 0.162,
        y = 1.78,
        x = side * halfWidth(station(z), y);
      const root = vec([x - side * 0.02, y + 0.006, z + 0.035]);
      const tip = vec([x + side * 0.032, y - 0.012, z - 0.07]);
      const along = tip.clone().sub(root).normalize();
      const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), along);
      add(g, 'exhaust-stacks', iron, tubeBetween(root.toArray(), tip.toArray(), 0.031, 12, 0.027));
      // The stack clamp, just outside the skin.
      const clamp = root.clone().addScaledVector(along, 0.04);
      add(
        g,
        'exhaust-clamps',
        soot,
        new T.TorusGeometry(0.031, 0.0055, 5, 12)
          .applyQuaternion(turn)
          .translate(...clamp.toArray()),
      );
      // The sooty bore inside the outlet.
      const bore = tip.clone().addScaledVector(along, 0.002);
      add(
        g,
        'exhaust-bores',
        dark,
        new T.CircleGeometry(0.02, 12).applyQuaternion(turn).translate(...bore.toArray()),
      );
    }
  }
}

// ------------------------------------------------------------------------------ landing gear
// The gear retracts as the real one does: each main leg swings inboard on a canted trunnion and
// lays its wheel flat in a well in the wing root ahead of the spar; the inner well doors open for
// the swing and close again behind it, and the strut fairing door rides on the leg to close the
// strut channel. The tail wheel swings forward into the rear fuselage. The axes and angles were
// solved against this file's own wing and fuselage so every part ends up inside the skin with a
// few centimetres to spare; entity.types.json sequences them over the gear position.
const TYRE = [
  [0.2, -0.07],
  [0.27, -0.094],
  [0.318, -0.088],
  [0.339, -0.058],
  [0.345, 0],
  [0.339, 0.058],
  [0.318, 0.088],
  [0.27, 0.094],
  [0.2, 0.07],
];
// Left-side main gear (mirrored for the right): trunnion pivot, strut end at the axle when down,
// wheel hub inboard of the strut, trunnion axis (tilted 25° inboard and 20° down from aft) and
// the swing about it.
// Three-point stance. The main axle height in the flight datum follows from the published
// tail-down hub height; the ground offset puts the main tyres on the ground and the tail axle
// height puts the tail tyre there too, on its real short strut under the dorsal fin.
const GROUND_ANGLE = 13 * DEG;
const HUB_HEIGHT = 2.43;
const THRUST_Y = 1.58;
const MAIN_TYRE_R = 0.345;
const TAIL_TYRE_R = 0.155;
const MAIN_AXLE_Z = 1.08;
const TAIL_AXLE_Z = -3.62;
const cosG = Math.cos(GROUND_ANGLE),
  sinG = Math.sin(GROUND_ANGLE);
const MAIN_AXLE_Y =
  (THRUST_Y * cosG + (PROP_Z - MAIN_AXLE_Z) * sinG + MAIN_TYRE_R - HUB_HEIGHT) / cosG;
const GROUND_OFFSET = MAIN_TYRE_R - (MAIN_AXLE_Y * cosG + MAIN_AXLE_Z * sinG);
const TAIL_AXLE_Y = (TAIL_TYRE_R - GROUND_OFFSET - TAIL_AXLE_Z * sinG) / cosG;
/** The posed airframe's matrix: pitch nose-up about X, then lift onto the ground. */
const POSE = new T.Matrix4()
  .makeTranslation(0, GROUND_OFFSET, 0)
  .multiply(new T.Matrix4().makeRotationX(-GROUND_ANGLE));
const MAIN_GEAR = {
  trunnion: [1.93, 1.23, 0.88],
  axle: [1.93, MAIN_AXLE_Y, MAIN_AXLE_Z],
  hub: 1.83,
  axis: [Math.tan(25 * DEG), -Math.tan(20 * DEG), -1],
  swing: Math.PI / 2,
};
/** Where the retracted main wheel's hub lies (left side), from the trunnion swing itself. */
function retractedHub() {
  const top = vec(MAIN_GEAR.trunnion);
  const turn = new T.Matrix4()
    .makeTranslation(top.x, top.y, top.z)
    .multiply(new T.Matrix4().makeRotationAxis(vec(MAIN_GEAR.axis).normalize(), MAIN_GEAR.swing))
    .multiply(new T.Matrix4().makeTranslation(-top.x, -top.y, -top.z));
  return vec([MAIN_GEAR.hub, MAIN_GEAR.axle[1], MAIN_GEAR.axle[2]]).applyMatrix4(turn);
}
// The wheel well in plan (x, z), centred just behind the stowed wheel, and the strut channel's
// half width.
const stowed = retractedHub();
const WELL = { center: [stowed.x - 0.01, stowed.z + 0.058], radius: 0.39, channel: 0.12 };
const TAIL_GEAR = { pivot: [0, 1.6, -3.42], axle: [0, TAIL_AXLE_Y, TAIL_AXLE_Z] };
// Tail wheel slot in the belly: half width and its aft, door-split and forward stations.
const TAIL_SLOT = { half: 0.085, aft: -3.66, split: -3.36, fore: -2.6 };
const TAIL_DOOR_OPEN = 1.4;

/** Height of the wing's lower skin at plan point (x, z), from its analytic section. */
function lowerSkin(x, z) {
  const st = wingStation(Math.abs(x));
  const point = wingPoint(1);
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (point(st, mid, 0)[2] > z) lo = mid;
    else hi = mid;
  }
  return point(st, (lo + hi) / 2, -1)[1];
}
/** Height of the fuselage's bottom skin at plan point (x, z). */
function bottomSkin(x, z) {
  const s = station(z);
  const f = Math.pow(clamp01(Math.abs(x) / s.hw), s.nB);
  return s.wy - (s.wy - s.bot) * Math.pow(1 - f, 1 / s.nB);
}
/** Plan-view triangles [[x, z] × 3] wound counter-clockwise. */
function planCCW(tris) {
  return tris.map(([p, q, r]) =>
    (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) >= 0 ? [p, q, r] : [p, r, q],
  );
}
/** One surface over plan triangles, each point placed by `place(x, z)`. */
function planSurface(tris, place) {
  const keyed = new Map(),
    positions = [],
    indices = [];
  const at = ([x, z]) => {
    const key = `${x.toFixed(5)},${z.toFixed(5)}`;
    if (!keyed.has(key)) {
      positions.push(...place(x, z));
      keyed.set(key, positions.length / 3 - 1);
    }
    return keyed.get(key);
  };
  for (const [p, q, r] of tris) pushTriangle(positions, indices, at(p), at(q), at(r));
  return geometryOf(positions, indices);
}
/**
 * A door panel under a skin: plan triangles placed by `skin(x, z)`, its outer face `outer`
 * metres below the skin and its inner face `inner` above it, closed by walls round the edge.
 */
function skinPanel(tris, skin, outer = 0.009, inner = 0.003) {
  const ccw = planCCW(tris);
  const down = (m) => m.clone().add(new T.Vector3(0, 1, 0));
  const up = (m) => m.clone().add(new T.Vector3(0, -1, 0));
  const parts = [
    orient(
      planSurface(ccw, (x, z) => [x, skin(x, z) - outer, z]),
      down,
    ),
    orient(
      planSurface(ccw, (x, z) => [x, skin(x, z) + inner, z]),
      up,
    ),
  ];
  // Boundary edges belong to one triangle; the plan centroid tells the walls which way is out.
  const key = (p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`;
  const edges = new Map();
  for (const tri of ccw)
    for (let i = 0; i < 3; i++) {
      const a = tri[i],
        b = tri[(i + 1) % 3];
      const id = [key(a), key(b)].sort().join('|');
      edges.set(id, edges.has(id) ? null : [a, b]);
    }
  const rim = [...edges.values()].filter(Boolean);
  const cx = rim.reduce((sum, [a]) => sum + a[0], 0) / rim.length;
  const cz = rim.reduce((sum, [a]) => sum + a[1], 0) / rim.length;
  const positions = [],
    indices = [];
  for (const [a, b] of rim) {
    const base = positions.length / 3;
    for (const [x, z] of [a, b]) positions.push(x, skin(x, z) - outer, z);
    for (const [x, z] of [b, a]) positions.push(x, skin(x, z) + inner, z);
    pushTriangle(positions, indices, base, base + 1, base + 2);
    pushTriangle(positions, indices, base, base + 2, base + 3);
  }
  parts.push(orient(geometryOf(positions, indices), (m) => new T.Vector3(cx, m.y, cz)));
  return parts;
}
/** Plan triangles of a polar fan between angles a0..a1 (radians) round `center`. */
function fan(center, radius, a0, a1, rings = 4, sectors = 20) {
  const p = (i, k) => {
    const r = (radius * i) / rings,
      a = a0 + ((a1 - a0) * k) / sectors;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  };
  const tris = [];
  for (let i = 0; i < rings; i++)
    for (let k = 0; k < sectors; k++)
      if (i === 0) tris.push([p(0, 0), p(1, k), p(1, k + 1)]);
      else
        tris.push([p(i, k), p(i + 1, k), p(i + 1, k + 1)], [p(i, k), p(i + 1, k + 1), p(i, k + 1)]);
  return tris;
}
/** Plan triangles of a grid over a parallelogram: origin plus i/nu of `u` and k/nv of `v`. */
function grid(origin, u, v, nu, nv) {
  const p = (i, k) => [
    origin[0] + (u[0] * i) / nu + (v[0] * k) / nv,
    origin[1] + (u[1] * i) / nu + (v[1] * k) / nv,
  ];
  const tris = [];
  for (let i = 0; i < nu; i++)
    for (let k = 0; k < nv; k++)
      tris.push([p(i, k), p(i + 1, k), p(i + 1, k + 1)], [p(i, k), p(i + 1, k + 1), p(i, k + 1)]);
  return tris;
}
/** Rotation by `angle` about the unit `axis` through `pivot`. */
function turnAbout(pivot, axis, angle) {
  const to = new T.Matrix4().makeTranslation(...pivot);
  const back = new T.Matrix4().makeTranslation(-pivot[0], -pivot[1], -pivot[2]);
  return to.multiply(new T.Matrix4().makeRotationAxis(vec(axis), angle)).multiply(back);
}
function buildMainGear(g, side) {
  const m = (p) => [side * p[0], p[1], p[2]];
  const top = m(MAIN_GEAR.trunnion),
    axle = m(MAIN_GEAR.axle);
  // Mirroring flips an axis of rotation's handedness: negate it in the mirror, then reflect.
  const base = vec(MAIN_GEAR.axis).normalize();
  const axis = side > 0 ? base : new T.Vector3(base.x, -base.y, -base.z);
  const frame = hinge(g, `gear-${side}-hinge`, top, vec(top).add(axis).toArray());
  const gear = group(frame, `gear-${side}`);
  const leg = group(gear, `gear-${side}-leg`);
  const put = (parent, name, material, geo) => add(parent, name, material, into(frame, geo));

  const kneeY = axle[1] + 0.315;
  const knee = [axle[0], kneeY, lerpY(top[2], axle[2], (top[1] - kneeY) / (top[1] - axle[1]))];
  put(leg, 'oleo-strut', silver, tubeBetween(top, knee, 0.058, 12));
  put(leg, 'oleo-strut', panel, tubeBetween(knee, [axle[0], axle[1] + 0.02, axle[2]], 0.042, 12));
  put(
    leg,
    'oleo-strut',
    dark,
    tubeBetween(
      [knee[0], knee[1] - 0.06, knee[2] + 0.06],
      [axle[0], axle[1] + 0.095, axle[2] + 0.08],
      0.016,
      6,
    ),
  );
  const hubX = side * MAIN_GEAR.hub;
  put(leg, 'oleo-strut', silver, tubeBetween(axle, [hubX, axle[1], axle[2]], 0.034, 10));
  put(leg, 'main-wheel', rubber, wheelGeometry(TYRE, [hubX, axle[1], axle[2]]));
  for (const face of [-1, 1])
    put(
      leg,
      'wheel-hub',
      panel,
      wheelGeometry(
        [
          [0.2, face * 0.07],
          [0.13, face * 0.082],
          [0.05, face * 0.09],
          [0.001, face * 0.092],
        ],
        [hubX, axle[1], axle[2]],
        20,
      ),
    );

  // The strut channel runs in plan from the trunnion toward where the retracted strut ends.
  const retract = turnAbout(top, axis.toArray(), MAIN_GEAR.swing);
  const end = vec(axle).applyMatrix4(retract);
  const dir = [end.x - top[0], end.z - top[2]];
  const length = Math.hypot(...dir);
  dir[0] /= length;
  dir[1] /= length;
  const across = [-dir[1], dir[0]];
  const well = [side * WELL.center[0], WELL.center[1]];
  // Distance along the channel at which it enters the wheel well.
  const ox = top[0] - well[0],
    oz = top[2] - well[1];
  const b = ox * dir[0] + oz * dir[1];
  const entry = -b - Math.sqrt(b * b - (ox * ox + oz * oz - WELL.radius * WELL.radius));
  const channel = (from, to, half) =>
    grid(
      [top[0] + dir[0] * from - across[0] * half, top[2] + dir[1] * from - across[1] * half],
      [dir[0] * (to - from), dir[1] * (to - from)],
      [across[0] * 2 * half, across[1] * 2 * half],
      8,
      2,
    );
  // Fairing door: shaped flush with the lower skin over the channel when retracted, then turned
  // back down with the leg (the master's rest pose is gear down).
  const lower = retract.clone().invert();
  for (const geo of skinPanel(channel(-0.13, entry - 0.01, WELL.channel), lowerSkin))
    put(gear, 'gear-door', lacquer, geo.applyMatrix4(lower));

  // The well and channel openings, as a dark lining just under the skin.
  const opening = [
    ...fan(well, WELL.radius - 0.005, 0, Math.PI * 2, 4, 36),
    ...channel(-0.12, entry + 0.01, WELL.channel - 0.005),
  ];
  add(
    g,
    'wheel-well',
    dark,
    orient(
      planSurface(planCCW(opening), (x, z) => [x, lowerSkin(x, z) - 0.002, z]),
      (p) => p.clone().add(new T.Vector3(0, 1, 0)),
    ),
  );

  // Inner well door: D-shaped, hinged along its inboard edge, swinging down to hang vertical.
  const r = WELL.radius,
    hingeX = side * (WELL.center[0] - r),
    front = well[1] + r,
    back = well[1] - r;
  const doorPlan = [
    ...grid([hingeX, back], [well[0] - hingeX, 0], [0, 2 * r], 3, 8),
    ...fan(
      well,
      r,
      side > 0 ? -Math.PI / 2 : Math.PI / 2,
      side > 0 ? Math.PI / 2 : 1.5 * Math.PI,
      4,
      20,
    ),
  ];
  const ends = side > 0 ? [front, back] : [back, front];
  const doorFrame = hinge(
    g,
    `wheel-door-${side}-hinge`,
    [hingeX, lowerSkin(hingeX, ends[0]) - 0.003, ends[0]],
    [hingeX, lowerSkin(hingeX, ends[1]) - 0.003, ends[1]],
  );
  const door = group(doorFrame, `wheel-door-${side}`);
  for (const geo of skinPanel(doorPlan, lowerSkin))
    add(door, 'wheel-door', lacquer, into(doorFrame, geo));
}
function buildTailGear(g) {
  const { pivot, axle } = TAIL_GEAR;
  const tail = group(g, 'tail-gear', pivot);
  const put = (name, material, geo) => add(tail, name, material, into(tail, geo));
  const fork = axle[1] + 0.245;
  const forkZ = axle[2] + 0.14;
  put('tail-strut', silver, tubeBetween(pivot, [0, fork - 0.03, forkZ + 0.01], 0.034, 10));
  for (const x of [-0.06, 0.06])
    put('tail-strut', silver, tubeBetween([x, fork, forkZ], [x, axle[1], axle[2]], 0.016, 6));
  put('tail-strut', silver, tubeBetween([-0.07, fork, forkZ], [0.07, fork, forkZ], 0.02, 6));
  put(
    'tail-wheel',
    rubber,
    wheelGeometry(
      TYRE.map(([r, w]) => [r * 0.45, w * 0.5]),
      axle,
      20,
    ),
  );
  // Slot lining, and two pairs of doors hinged on its edges: the aft pair stands open round the
  // strut while the gear is down; the forward pair opens only while the wheel swings through.
  const { half, aft, split, fore } = TAIL_SLOT;
  add(
    g,
    'tail-wheel-well',
    dark,
    orient(
      planSurface(
        planCCW(
          grid([-half + 0.005, aft + 0.01], [2 * half - 0.01, 0], [0, fore - aft - 0.02], 4, 16),
        ),
        (x, z) => [x, bottomSkin(x, z) - 0.002, z],
      ),
      (p) => p.clone().add(new T.Vector3(0, 1, 0)),
    ),
  );
  for (const side of [-1, 1])
    for (const [name, z0, z1, open] of [
      [`tail-door-${side}`, aft, split, TAIL_DOOR_OPEN],
      [`tail-bay-door-${side}`, split, fore, 0],
    ]) {
      const x = side * half;
      const ends = side > 0 ? [z0, z1] : [z1, z0];
      const frame = hinge(
        g,
        `${name}-hinge`,
        [x, bottomSkin(x, ends[0]) - 0.003, ends[0]],
        [x, bottomSkin(x, ends[1]) - 0.003, ends[1]],
      );
      const door = group(frame, name);
      const plan = grid([0, z0], [x, 0], [0, z1 - z0], 2, Math.max(2, Math.round((z1 - z0) / 0.1)));
      for (const geo of skinPanel(plan, bottomSkin))
        add(door, 'tail-wheel-door', panel, into(frame, geo));
      door.rotation.x = open;
    }
}
function buildGear(g) {
  for (const side of [-1, 1]) buildMainGear(g, side);
  buildTailGear(g);
}

// ------------------------------------------------------------------------------ markings
/** A strip of the fuselage skin, lifted by `lift`: rows of [z, [x...]] samples on the top. */
function topPatch(zs, halfWidthAt, lift, count = 8) {
  const rings = zs.map((z) => {
    const s = station(z),
      w = halfWidthAt(z);
    return Array.from({ length: count + 1 }, (_, k) => {
      const x = -w + (2 * w * k) / count;
      return [x, topAt(s, x, lift), z];
    });
  });
  return orient(loft(rings), fuselageAxis);
}
/** A strip of the fuselage side skin between heights lo(z)..hi(z), lifted by `lift`. */
function sidePatch(side, zs, band, lift, count = 4) {
  const rings = zs.map((z) => {
    const s = station(z),
      [lo, hi] = band(z);
    return Array.from({ length: count + 1 }, (_, k) => {
      const y = lo + ((hi - lo) * k) / count;
      return [side * halfWidth(s, y, lift), y, z];
    });
  });
  return orient(loft(rings), fuselageAxis);
}
function buildMarkings(g) {
  // Olive-drab anti-glare panel from the windscreen to the red nose band.
  add(
    g,
    'anti-glare-panel',
    olive,
    topPatch(
      span(WINDSCREEN.base, 2.95, 0.15),
      (z) => 0.33 - ((z - WINDSCREEN.base) * 0.1) / 1.85,
      0.004,
    ),
  );
  // Exhaust staining streaming back from the stacks, tapering out over the cowling.
  for (const side of [-1, 1])
    add(
      g,
      'exhaust-stain',
      soot,
      sidePatch(
        side,
        span(1.3, 1.98, 0.085),
        (z) => {
          const t = (1.98 - z) / 0.68,
            mid = 1.78 - 0.035 * t,
            half = 0.045 * (1 - t * t) + 0.004;
          return [mid - half, mid + half];
        },
        0.003,
      ),
    );
  // Radio mast behind the canopy.
  const mast = station(-1.75).top;
  add(
    g,
    'antenna-mast',
    dark,
    tubeBetween([0, mast - 0.02, -1.72], [0, mast + 0.4, -1.94], 0.022, 6, 0.01),
  );
}

/** Close-view fuel caps; flush fuselage fasteners are added after the skin batches are flushed.
 * Keep the filled/lacquered laminar-flow wing smooth, rather than riveting it indiscriminately.
 */
function buildSurfaceDetail(g) {
  for (const side of [-1, 1]) {
    const center = wingPoint(side)(wingStation(1.65), 0.39, 1);
    add(
      g,
      'wing-fuel-cap',
      panel,
      new T.TorusGeometry(0.058, 0.004, 5, 24)
        .rotateX(Math.PI / 2)
        .translate(center[0], center[1] + 0.007, center[2]),
    );
    add(
      g,
      'wing-fuel-cap',
      red,
      new T.BoxGeometry(0.046, 0.009, 0.013).translate(center[0], center[1] + 0.008, center[2]),
    );
  }
}

// ------------------------------------------------------------------------------ assembly
function mustang() {
  const g = new T.Group();
  g.name = 'P-51D-Mustang';
  buildFuselage(g);
  buildScoops(g);
  buildWings(g);
  buildTail(g);
  buildCanopy(g);
  buildNose(g);
  buildGear(g);
  buildMarkings(g);
  buildSurfaceDetail(g);
  flush();
  const rows = [];
  // Transverse skin attachments and cowling fastener rows; an illustrative restoration layout,
  // not a serial-specific engineering rivet schedule.
  for (const z of [-4.1, -3.65, -3.2, -2.75, -2.3, -1.85, -1.4, -0.9, 0.7, 1.3, 2, 2.65, 3.1]) {
    const row = [];
    for (let k = 0; k < 60; k++) {
      const a = (k * Math.PI * 2) / 60,
        point = sectionPoint(station(z), a);
      if (z > COCKPIT.rear && z < COCKPIT.front && point[1] > SILL - 0.02) continue;
      row.push({ point, normal: sectionNormal(z, a) });
    }
    rows.push(row);
  }
  for (const a of [0, Math.PI, -0.5, Math.PI + 0.5]) {
    const row = [];
    for (let z = -4.3; z < 3.15; z += 0.065)
      row.push({ point: sectionPoint(station(z), a), normal: sectionNormal(z, a) });
    rows.push(row);
  }
  addRivetRows(g, [g.getObjectByName('fuselage')], rows);
  const interior = addInterior(g, interiorLayout, {
    // Sidewall fittings follow the inner skin, including the narrowing below the canopy rail.
    cabinWidth: (y, z) => halfWidth(station(z), y, -0.018),
    sill: SILL,
    // The deck ahead of the cockpit, where the panel hood meets it under the windscreen.
    deckTop: (x, z) => topAt(station(z), x),
    group,
    box,
    rod,
    sphere,
    mesh,
    lettering,
    silver,
    dark,
    white,
    yellow,
    blue,
    brown,
    green,
    rubber,
    olive,
    red,
    glass,
  });
  return { model: g, interior };
}
/** Pose the flight-datum airframe in its three-point ground attitude. */
function standUp(model) {
  for (const child of model.children) child.applyMatrix4(POSE);
  return model;
}

// source.json pins the master this generator last wrote. A master that matches neither the pin
// nor this run's output was edited by hand, and regenerating would discard that work.
const sourcePath = resolve(root, '../source.json');
const sourceText = await readFile(sourcePath, 'utf8');
const pinned = JSON.parse(sourceText).files.models.find(
  (model) => model.path === 'models/source.glb',
)?.sha256;
if (!pinned) throw new Error(`${sourcePath}: models/source.glb has no sha256 pin`);
const definition = JSON.parse(await readFile(resolve(root, '../entity.types.json'), 'utf8'));
const controlSpec = Object.values(definition.types)[0].components.aircraft.spec;
// The shared control builder mounts the Mustang's added switch module at fixed flight-datum
// coordinates, so it runs in that frame (interior.json's eye) before the airframe is posed.
const authoredSpec = { ...controlSpec, pilotEye: interiorLayout.eye };
const { model, interior } = mustang();
// The builder owns the gauges and what turns them, so the definition follows it.
controlSpec.visual.interior = interior;
const controlledModel = standUp(
  completeCockpitControls(model, authoredSpec, {
    panelZ: interiorLayout.panelZ,
    letteringFont: 'period',
  }),
);
declareDisplays(controlledModel, controlSpec);
await finishGauges(controlledModel, controlSpec);
finishAircraftCockpit(controlledModel, controlSpec, 'p-51');
const { completeAircraftArticulation } = await import(
  '../../../../../../packages/entities/scripts/aircraft-articulation.mjs'
);
completeAircraftArticulation(controlledModel, controlSpec, { slug: 'p-51' });
joinStillParts(
  controlledModel.getObjectByName(interiorLayout.root),
  new Set(
    [
      ...controlSpec.visual.interior.bindings,
      ...(controlSpec.visual.animation?.bindings ?? []),
    ].map(({ node }) => node),
  ),
);
const bytes = embedCockpitTextures(
  Buffer.from(
    await new GLTFExporter().parseAsync(controlledModel, { binary: true, onlyVisible: false }),
  ),
);
const path = resolve(root, 'source.glb');
const current = await readFile(path).catch(() => undefined);
const hash = (buffer) => `sha256:${createHash('sha256').update(buffer).digest('hex')}`;
const generatedHash = hash(bytes);
const outIndex = process.argv.indexOf('--out');
if (outIndex !== -1) {
  const argument = process.argv[outIndex + 1];
  if (!argument || argument.startsWith('--'))
    throw new Error('--out requires a candidate GLB path');
  const candidate = resolve(argument);
  if (candidate === path || candidate === sourcePath) {
    throw new Error('--out must be separate from the source master and its source.json');
  }
  await mkdir(dirname(candidate), { recursive: true });
  await writeFile(candidate, bytes);
  console.log(`Candidate: ${candidate} ${generatedHash}`);
  process.exit(0);
}
if (current && hash(current) !== pinned && !current.equals(bytes)) {
  throw new Error(`Preserving artist edits in ${path}; move the master before regenerating.`);
}
await mkdir(root, { recursive: true });
if (!current?.equals(bytes)) await writeFile(path, bytes);
const source = JSON.parse(sourceText);
source.files.models.find((model) => model.path === 'models/source.glb').sha256 = generatedHash;
source.files.textures = await writeCockpitTextures(resolve(root, '..'), bytes);
await writeMetadata(sourcePath, source);
await writeMetadata(resolve(root, '../entity.types.json'), definition);
console.log(`p51d: ${bytes.length} bytes, ${generatedHash}`);

async function writeMetadata(path, value) {
  const temporary = `${path}.animation.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, path);
}
