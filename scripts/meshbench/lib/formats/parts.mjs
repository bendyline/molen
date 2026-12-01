/**
 * The parts document (`parts@1`): a model names shapes, sizes, colors and how each part relates to
 * the parts before it; this compiler does the coordinates. It grew from the removed
 * molen/structure-recipe@1 (box, beam, lathe, repeat) with the rule from Gezel's Molen exploration:
 * never ask a model for a number the runtime can work out. Every part is anchored at its
 * bottom-center, `on`/`under`/`against` place it relative to an earlier part, sizes are world-space
 * bounding boxes after `axis`, and rotations are degrees, never quaternions.
 *
 * Units are meters, +Y is up, the model's front faces +Z, right is +X. The output is one glTF node
 * per expanded part, so lint and planted defects can address parts by name.
 */
import { THREE } from '../deps.mjs';

export const PARTS_FORMAT = 'parts@1';
export const SHAPES = ['box', 'cylinder', 'cone', 'sphere', 'wedge', 'torus', 'lathe', 'beam'];
const SIDES = ['front', 'back', 'left', 'right', 'top', 'bottom'];
const PART_KEYS = new Set([
  'id',
  'shape',
  'size',
  'color',
  'axis',
  'ridge',
  'profile',
  'from',
  'to',
  'radius',
  'section',
  'at',
  'on',
  'under',
  'against',
  'offset',
  'rotate',
  'repeat',
  'mirror',
  'segments',
  'note',
]);
const DOC_KEYS = new Set(['format', 'name', 'colors', 'parts', 'note']);
export const LIMITS = { parts: 300, expanded: 2000, triangles: 60_000, extent: 2000 };
const ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Words models reach for that name a shape this format spells differently. */
const SHAPE_HINTS = {
  cube: 'box',
  cuboid: 'box',
  rectangle: 'box',
  plane: 'box (a thin one)',
  slab: 'box',
  ball: 'sphere',
  ellipsoid: 'sphere',
  dome: 'sphere (half buried in the part below) or lathe',
  pyramid: 'cone with "segments": 4',
  prism: 'wedge',
  roof: 'wedge',
  triangle: 'wedge',
  ring: 'torus',
  donut: 'torus',
  tube: 'cylinder',
  pole: 'cylinder',
  disc: 'cylinder (a short one)',
  disk: 'cylinder (a short one)',
  pipe: 'beam',
  rod: 'beam',
  line: 'beam',
};

export class CompileError extends Error {
  /** @param {string[]} errors @param {string[]} [warnings] */
  constructor(errors, warnings = []) {
    super([...errors, ...warnings.map((w) => `(note) ${w}`)].join('\n'));
    this.errors = errors;
    this.warnings = warnings;
  }
}

function distance(a, b) {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/**
 * " (did you mean `x`?)" for the closest candidate within reach, else "". A shared stem of four or
 * more letters also counts: `rotation` for `rotate`, `position` for `positions`.
 */
export function didYouMean(value, candidates) {
  const text = String(value).toLowerCase();
  let best = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const other = String(candidate).toLowerCase();
    let stem = 0;
    while (stem < Math.min(text.length, other.length) && text[stem] === other[stem]) stem += 1;
    const score = stem >= 4 ? Math.min(1, distance(text, other)) : distance(text, other);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best !== null && bestScore <= Math.max(2, Math.floor(text.length / 3))
    ? ` (did you mean \`${best}\`?)`
    : '';
}

const finite = (n) => typeof n === 'number' && Number.isFinite(n);
const vec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(finite);
const positive3 = (v) => vec3(v) && v.every((n) => n > 0);

function hexToLinear(hex) {
  const color = new THREE.Color();
  color.setStyle(hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex);
  return color;
}

/** A unit-bounding-box primitive along +Y, centered at the origin. */
function canonical(part, segments) {
  switch (part.shape) {
    case 'box':
      return new THREE.BoxGeometry(1, 1, 1);
    case 'cylinder':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, segments ?? 24);
    case 'cone':
      return new THREE.ConeGeometry(0.5, 1, segments ?? 24);
    case 'sphere':
      return new THREE.SphereGeometry(
        0.5,
        segments ?? 24,
        Math.max(6, Math.round((segments ?? 24) * 0.66)),
      );
    case 'wedge': {
      // Triangle in XY (base width 1, apex at the top), extruded along Z: the ridge runs along Z.
      const shape = new THREE.Shape();
      shape.moveTo(-0.5, -0.5);
      shape.lineTo(0.5, -0.5);
      shape.lineTo(0, 0.5);
      shape.closePath();
      const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
      geometry.translate(0, 0, -0.5);
      return geometry;
    }
    default:
      throw new Error(`no canonical geometry for ${part.shape}`);
  }
}

const AXIS_ROTATION = {
  y: () => new THREE.Matrix4(),
  x: () => new THREE.Matrix4().makeRotationZ(-Math.PI / 2),
  z: () => new THREE.Matrix4().makeRotationX(Math.PI / 2),
};

function torusGeometry(size, axis, segments) {
  // Size is the world bounding box: the extent along `axis` is the tube's thickness.
  const along = { x: 0, y: 1, z: 2 }[axis];
  const thickness = size[along];
  const across = size.filter((_, i) => i !== along);
  const diameter = across[0];
  const tube = thickness / 2;
  const radius = Math.max(diameter / 2 - tube, tube * 0.05);
  const geometry = new THREE.TorusGeometry(
    radius,
    tube,
    Math.max(6, Math.round((segments ?? 24) / 2)),
    segments ?? 24,
  );
  // three's torus has its hole along Z; turn the hole to Y, then to the requested axis.
  geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2));
  geometry.applyMatrix4(AXIS_ROTATION[axis]());
  geometry.computeBoundingBox();
  const box = geometry.boundingBox.getSize(new THREE.Vector3());
  geometry.scale(size[0] / box.x, size[1] / box.y, size[2] / box.z);
  return geometry;
}

function beamGeometry(part, segments) {
  const start = new THREE.Vector3(...part.from);
  const end = new THREE.Vector3(...part.to);
  const direction = end.clone().sub(start);
  const square = part.section === 'square';
  const geometry = new THREE.CylinderGeometry(
    part.radius,
    part.radius,
    direction.length(),
    square ? 4 : (segments ?? 12),
  );
  if (square) geometry.rotateY(Math.PI / 4);
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()),
  );
  geometry.translate(...start.add(end).multiplyScalar(0.5).toArray());
  return geometry;
}

/** Drops zero-area triangles (sphere and lathe poles), indexes, and keeps position + normal. */
function clean(geometry) {
  let g = geometry;
  if (!g.index) {
    const indices = Array.from({ length: g.getAttribute('position').count }, (_, i) => i);
    g.setIndex(indices);
  }
  const pos = g.getAttribute('position');
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const kept = [];
  for (let k = 0; k < g.index.count; k += 3) {
    const ia = g.index.getX(k);
    const ib = g.index.getX(k + 1);
    const ic = g.index.getX(k + 2);
    a.fromBufferAttribute(pos, ia);
    b.fromBufferAttribute(pos, ib);
    c.fromBufferAttribute(pos, ic);
    if (b.sub(a).cross(c.sub(a)).lengthSq() > 1e-14) kept.push(ia, ib, ic);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', g.getAttribute('position').clone());
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  out.setAttribute('normal', g.getAttribute('normal').clone());
  out.setIndex(kept);
  g = null;
  return out;
}

function mirrorGeometry(geometry, axis) {
  const g = geometry.clone();
  g.applyMatrix4(new THREE.Matrix4().makeScale(axis === 'x' ? -1 : 1, 1, axis === 'z' ? -1 : 1));
  // A reflection turns faces inside out: reverse each triangle's winding.
  const index = g.index;
  for (let k = 0; k < index.count; k += 3) {
    const b = index.getX(k + 1);
    index.setX(k + 1, index.getX(k + 2));
    index.setX(k + 2, b);
  }
  index.needsUpdate = true;
  return g;
}

function boxOf(geometry) {
  geometry.computeBoundingBox();
  return geometry.boundingBox.clone();
}

/**
 * Validates a parts document and builds its geometry. Throws a {@link CompileError} listing every
 * problem with its path, so a model can fix them all in one round.
 *
 * @returns {{ parts: {name: string, color: string, colorName: string, geometry: any}[],
 *   triangles: number, bounds: {min: number[], max: number[]}, warnings: string[], name: string }}
 */
export function compileParts(doc) {
  const errors = [];
  const warnings = [];
  const fail = (path, message) => errors.push(`${path}: ${message}`);
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new CompileError(['The document must be one JSON object with "format" and "parts".']);
  }
  if (doc.format !== PARTS_FORMAT) fail('format', `must be "${PARTS_FORMAT}"`);
  for (const key of Object.keys(doc)) {
    if (!DOC_KEYS.has(key))
      warnings.push(`${key}: not a field, ignored${didYouMean(key, DOC_KEYS)}`);
  }
  const palette = new Map();
  if (doc.colors !== undefined) {
    if (!doc.colors || typeof doc.colors !== 'object' || Array.isArray(doc.colors)) {
      fail('colors', 'must be an object of name: "#rrggbb"');
    } else {
      for (const [name, hex] of Object.entries(doc.colors)) {
        if (typeof hex !== 'string' || !HEX.test(hex)) fail(`colors.${name}`, 'must be "#rrggbb"');
        else palette.set(name, hex.toLowerCase());
      }
    }
  }
  if (!Array.isArray(doc.parts) || doc.parts.length === 0) {
    fail('parts', 'must be a non-empty array');
    throw new CompileError(errors, warnings);
  }
  if (doc.parts.length > LIMITS.parts) fail('parts', `at most ${LIMITS.parts} parts`);

  /** id → union box of its placed copies */
  const placed = new Map();
  const out = [];
  let expanded = 0;
  const seen = new Set();

  doc.parts.forEach((part, index) => {
    const path = `parts[${index}]${part && typeof part.id === 'string' ? ` (${part.id})` : ''}`;
    const before = errors.length;
    if (!part || typeof part !== 'object' || Array.isArray(part)) {
      fail(path, 'must be an object');
      return;
    }
    for (const key of Object.keys(part)) {
      if (!PART_KEYS.has(key)) {
        warnings.push(`${path}.${key}: not a field, ignored${didYouMean(key, PART_KEYS)}`);
      }
    }
    if (typeof part.id !== 'string' || !ID.test(part.id)) {
      fail(`${path}.id`, 'required: lowercase letters, digits, - or _');
    } else if (seen.has(part.id)) {
      fail(`${path}.id`, `"${part.id}" is used twice; ids must be unique`);
    }
    if (!SHAPES.includes(part.shape)) {
      const hint =
        typeof part.shape === 'string' ? SHAPE_HINTS[part.shape.toLowerCase()] : undefined;
      fail(
        `${path}.shape`,
        `must be one of ${SHAPES.join(', ')}${hint ? ` (for "${part.shape}" use ${hint})` : didYouMean(part.shape, SHAPES)}`,
      );
      return;
    }
    const axis = part.axis ?? 'y';
    if (!['x', 'y', 'z'].includes(axis)) fail(`${path}.axis`, 'must be "x", "y" or "z"');
    if (
      part.segments !== undefined &&
      !(Number.isInteger(part.segments) && part.segments >= 3 && part.segments <= 64)
    ) {
      fail(`${path}.segments`, 'must be a whole number from 3 to 64');
    }
    let color = '#9a9a9a';
    let colorName = 'grey';
    if (part.color === undefined) {
      warnings.push(`${path}.color: missing, drawn grey`);
    } else if (typeof part.color === 'string' && HEX.test(part.color)) {
      color = part.color.toLowerCase();
      colorName = color;
    } else if (typeof part.color === 'string' && palette.has(part.color)) {
      color = palette.get(part.color);
      colorName = part.color;
    } else {
      fail(
        `${path}.color`,
        `"${part.color}" is neither "#rrggbb" nor a name in "colors"${didYouMean(part.color, palette.keys())}`,
      );
    }

    // ---- base geometry, centered on its own bounding box
    let geometry = null;
    if (part.shape === 'beam') {
      if (!vec3(part.from) || !vec3(part.to))
        fail(path, 'a beam needs "from" and "to" as [x, y, z]');
      else if (!finite(part.radius) || part.radius <= 0)
        fail(`${path}.radius`, 'must be a positive number');
      else if (Math.hypot(...part.from.map((v, i) => v - part.to[i])) < 1e-4)
        fail(path, 'beam ends must differ');
      for (const key of ['on', 'under', 'against', 'at', 'size']) {
        if (part[key] !== undefined)
          warnings.push(`${path}.${key}: ignored on a beam, which is placed by "from" and "to"`);
      }
    } else if (part.shape === 'lathe') {
      const profile = part.profile;
      if (!Array.isArray(profile) || profile.length < 2 || profile.length > 48) {
        fail(`${path}.profile`, 'needs 2 to 48 [radius, y] points');
      } else if (
        !profile.every((p) => Array.isArray(p) && p.length === 2 && p.every(finite) && p[0] >= 0)
      ) {
        fail(`${path}.profile`, 'every point is [radius, y] with radius >= 0');
      } else if (!profile.every((p, i) => i === 0 || p[1] >= profile[i - 1][1])) {
        fail(`${path}.profile`, 'y must never decrease from one point to the next');
      }
      if (part.size !== undefined)
        warnings.push(`${path}.size: ignored on a lathe, whose profile sets its size`);
    } else if (!positive3(part.size)) {
      fail(`${path}.size`, 'must be [x, y, z] in meters, all positive');
    }
    if (part.shape === 'wedge' && part.ridge !== undefined && !['x', 'z'].includes(part.ridge)) {
      fail(`${path}.ridge`, 'must be "x" or "z"');
    }
    if (part.rotate !== undefined && !vec3(part.rotate))
      fail(`${path}.rotate`, 'must be [x, y, z] in degrees');
    if (part.offset !== undefined && !vec3(part.offset))
      fail(`${path}.offset`, 'must be [x, y, z] in meters');
    if (part.at !== undefined && !vec3(part.at)) fail(`${path}.at`, 'must be [x, y, z] in meters');

    const relations = ['on', 'under', 'against'].filter((key) => part[key] !== undefined);
    if (part.shape !== 'beam' && relations.length > 1)
      fail(path, `use one of on, under, against (got ${relations.join(' and ')})`);
    if (part.shape !== 'beam' && relations.length === 1 && part.at !== undefined) {
      fail(
        path,
        `"at" and "${relations[0]}" both place the part; use "offset" to shift it from "${relations[0]}"`,
      );
    }
    let target = null;
    let side = null;
    if (part.shape !== 'beam' && relations.length === 1) {
      const ref = relations[0] === 'against' ? part.against?.part : part[relations[0]];
      if (relations[0] === 'against') {
        side = part.against?.side;
        if (!SIDES.includes(side))
          fail(
            `${path}.against.side`,
            `must be one of ${SIDES.join(', ')}${didYouMean(side, SIDES)}`,
          );
      }
      if (typeof ref !== 'string') {
        fail(
          `${path}.${relations[0]}`,
          relations[0] === 'against'
            ? 'needs {"part": "id", "side": "front"}'
            : 'must be the id of an earlier part',
        );
      } else if (!placed.has(ref)) {
        const later = doc.parts.slice(index + 1).some((p) => p?.id === ref);
        fail(
          `${path}.${relations[0]}`,
          later
            ? `"${ref}" comes later in the list; list a part before the parts placed relative to it`
            : `no earlier part "${ref}"${didYouMean(ref, placed.keys())}`,
        );
      } else {
        target = placed.get(ref);
      }
    }
    const repeat = part.repeat;
    const count = repeat === undefined ? 1 : repeat?.count;
    if (
      repeat !== undefined &&
      (!Number.isInteger(count) || count < 1 || count > 200 || !vec3(repeat.step))
    ) {
      fail(`${path}.repeat`, 'needs {"count": 1-200, "step": [x, y, z]}');
    }
    const mirrors =
      part.mirror === undefined ? [] : Array.isArray(part.mirror) ? part.mirror : [part.mirror];
    if (!mirrors.every((m) => m === 'x' || m === 'z') || new Set(mirrors).size !== mirrors.length) {
      fail(`${path}.mirror`, 'must be "x", "z" or ["x", "z"]');
    }
    if (errors.length > before) return;
    seen.add(part.id);

    if (part.shape === 'beam') {
      geometry = beamGeometry(part, part.segments);
    } else if (part.shape === 'lathe') {
      geometry = new THREE.LatheGeometry(
        part.profile.map(([r, y]) => new THREE.Vector2(r, y)),
        part.segments ?? 24,
      );
    } else if (part.shape === 'torus') {
      geometry = torusGeometry(part.size, axis, part.segments);
    } else {
      geometry = canonical(part, part.segments);
      if (part.shape === 'wedge') {
        if ((part.ridge ?? 'x') === 'x') geometry.rotateY(Math.PI / 2);
      } else {
        geometry.applyMatrix4(AXIS_ROTATION[axis]());
      }
      geometry.scale(...part.size);
    }
    geometry = clean(geometry);

    if (part.shape !== 'beam') {
      // Center on the bounding box, rotate about the center, then re-center.
      const center = boxOf(geometry).getCenter(new THREE.Vector3());
      geometry.translate(-center.x, -center.y, -center.z);
      if (part.rotate) {
        const [rx, ry, rz] = part.rotate.map((d) => (d * Math.PI) / 180);
        geometry.applyMatrix4(
          new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)),
        );
        const again = boxOf(geometry).getCenter(new THREE.Vector3());
        geometry.translate(-again.x, -again.y, -again.z);
      }
      const half = boxOf(geometry).getSize(new THREE.Vector3()).multiplyScalar(0.5);
      // Bottom-center anchor by default; relations move the anchor.
      let x = 0;
      let y = half.y;
      let z = 0;
      if (target) {
        const t = target;
        const tc = t.getCenter(new THREE.Vector3());
        const relation =
          relations[0] === 'against' && (side === 'top' || side === 'bottom')
            ? side === 'top'
              ? 'on'
              : 'under'
            : relations[0];
        if (relation === 'on') [x, y, z] = [tc.x, t.max.y + half.y, tc.z];
        else if (relation === 'under') [x, y, z] = [tc.x, t.min.y - half.y, tc.z];
        else {
          y = t.min.y + half.y;
          [x, z] = [tc.x, tc.z];
          if (side === 'front') z = t.max.z + half.z;
          if (side === 'back') z = t.min.z - half.z;
          if (side === 'right') x = t.max.x + half.x;
          if (side === 'left') x = t.min.x - half.x;
        }
      } else if (part.at) {
        [x, y, z] = [part.at[0], part.at[1] + half.y, part.at[2]];
      }
      const offset = part.offset ?? [0, 0, 0];
      geometry.translate(x + offset[0], y + offset[1], z + offset[2]);
    } else if (part.offset) {
      geometry.translate(...part.offset);
    }

    let copies = [];
    for (let i = 0; i < count; i++) {
      const g = i === 0 ? geometry : geometry.clone();
      if (i > 0) g.translate(...repeat.step.map((s) => s * i));
      copies.push({ name: count > 1 ? `${part.id}-${i + 1}` : part.id, geometry: g });
    }
    for (const axisName of mirrors) {
      copies = copies.concat(
        copies.map((copy) => ({
          name: `${copy.name}-m${axisName}`,
          geometry: mirrorGeometry(copy.geometry, axisName),
        })),
      );
    }
    expanded += copies.length;
    const union = new THREE.Box3();
    for (const copy of copies) {
      union.union(boxOf(copy.geometry));
      out.push({ name: copy.name, color, colorName, geometry: copy.geometry });
    }
    placed.set(part.id, union);
  });

  if (expanded > LIMITS.expanded)
    errors.push(`parts: ${expanded} parts after repeat and mirror; at most ${LIMITS.expanded}`);
  if (errors.length > 0) throw new CompileError(errors.slice(0, 25), warnings.slice(0, 10));

  const bounds = new THREE.Box3();
  let triangles = 0;
  for (const part of out) {
    bounds.union(boxOf(part.geometry));
    triangles += part.geometry.index.count / 3;
  }
  if (triangles === 0) throw new CompileError(['The model has no visible triangles.']);
  if (triangles > LIMITS.triangles) {
    throw new CompileError([
      `The model has ${triangles} triangles; at most ${LIMITS.triangles}. Use fewer segments or parts.`,
    ]);
  }
  const extent = Math.max(...bounds.getSize(new THREE.Vector3()).toArray());
  if (extent > LIMITS.extent)
    throw new CompileError([
      `The model is ${extent.toFixed(0)} m across; at most ${LIMITS.extent} m.`,
    ]);
  return {
    name: typeof doc.name === 'string' ? doc.name : 'model',
    parts: out,
    triangles,
    bounds: { min: bounds.min.toArray(), max: bounds.max.toArray() },
    warnings,
  };
}

export { hexToLinear };
