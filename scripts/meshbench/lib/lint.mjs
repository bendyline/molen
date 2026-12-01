/**
 * Geometry lint, read from the GLB alone so it favors no authoring format. Every check is opt-in
 * per case (a drone hovers, a sign may float, a tree's canopy runs into its trunk): a case's `lint`
 * block says which apply. Lint is diagnostic and feedback for a model; it never enters the headline.
 *
 * Contact is judged on a surface-voxel grid (96 cells across the model's largest extent): two parts
 * touch when their surfaces fall in the same or neighboring cells, so thin connectors count and gaps
 * smaller than a cell (invisible in a render anyway) do not.
 */
import { THREE } from './deps.mjs';

const GRID = 96;

export const LINT_DEFAULTS = {
  ground: 'rests',
  connected: 'grounded',
  size: null,
  symmetry: null,
  longAxis: null,
  minColors: 2,
  allowDark: false,
};

function partStats(part) {
  const g = part.geometry;
  g.computeBoundingBox();
  const box = g.boundingBox.clone();
  const pos = g.getAttribute('position');
  const index = g.index;
  let area = 0;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let k = 0; k < index.count; k += 3) {
    a.fromBufferAttribute(pos, index.getX(k));
    b.fromBufferAttribute(pos, index.getX(k + 1));
    c.fromBufferAttribute(pos, index.getX(k + 2));
    area += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return { box, area };
}

/** Surface cells of one part: points sampled over each triangle at under half a cell apart. */
function surfaceCells(part, origin, cell, dims) {
  const cells = new Set();
  const g = part.geometry;
  const pos = g.getAttribute('position');
  const index = g.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const p = new THREE.Vector3();
  const add = (v) => {
    const x = Math.min(dims[0] - 1, Math.max(0, Math.floor((v.x - origin.x) / cell)));
    const y = Math.min(dims[1] - 1, Math.max(0, Math.floor((v.y - origin.y) / cell)));
    const z = Math.min(dims[2] - 1, Math.max(0, Math.floor((v.z - origin.z) / cell)));
    cells.add(x + dims[0] * (y + dims[1] * z));
  };
  for (let k = 0; k < index.count; k += 3) {
    a.fromBufferAttribute(pos, index.getX(k));
    b.fromBufferAttribute(pos, index.getX(k + 1));
    c.fromBufferAttribute(pos, index.getX(k + 2));
    const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
    const steps = Math.min(400, Math.max(1, Math.ceil(longest / (cell * 0.5))));
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j <= steps - i; j++) {
        const u = i / steps;
        const v = j / steps;
        p.set(0, 0, 0)
          .addScaledVector(a, 1 - u - v)
          .addScaledVector(b, u)
          .addScaledVector(c, v);
        add(p);
      }
    }
  }
  return cells;
}

function where(box) {
  const c = box.getCenter(new THREE.Vector3());
  return `x ${c.x.toFixed(2)}, y ${c.y.toFixed(2)}, z ${c.z.toFixed(2)}`;
}

const luminance = (hex) => {
  const color = new THREE.Color().setStyle(hex, THREE.SRGBColorSpace);
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
};

/**
 * @param {{name: string, color: string, geometry: any}[]} parts world-space parts from decodeGlb
 * @param {object} assertions the case's lint block
 * @param {{name: string, pixels: number}[] | null} visibility from the render, if available
 * @returns {{ checks: {id: string, label: string, score: number, weight: number, detail?: string}[],
 *   findings: string[], metrics: Record<string, number> }}
 */
export function lintModel(parts, assertions = {}, visibility = null) {
  const rules = { ...LINT_DEFAULTS, ...assertions };
  const stats = parts.map(partStats);
  const bounds = new THREE.Box3();
  for (const s of stats) bounds.union(s.box);
  const size = bounds.getSize(new THREE.Vector3());
  const reach = Math.max(size.x, size.y, size.z, 1e-6);
  const tolerance = Math.max(0.01, size.y * 0.02, reach * 0.005);
  const checks = [];
  const findings = [];
  const label = (i) => `${parts[i].name} (${parts[i].color} at ${where(stats[i].box)})`;
  const metrics = {
    parts: parts.length,
    triangles: parts.reduce((n, p) => n + p.geometry.index.count / 3, 0),
    width: size.x,
    height: size.y,
    depth: size.z,
    lowest: bounds.min.y,
  };

  // ---- grounded: the model stands on y = 0
  if (rules.ground !== 'any') {
    const floats = bounds.min.y > tolerance;
    const sinks = bounds.min.y < -tolerance;
    const detail = floats
      ? `The lowest point is ${bounds.min.y.toFixed(2)} m above the ground: the whole model floats.`
      : sinks
        ? `The lowest point is ${(-bounds.min.y).toFixed(2)} m below the ground: part of the model is sunk into it.`
        : undefined;
    checks.push({
      id: 'grounded',
      label: 'Stands on the ground',
      score: floats || sinks ? 0 : 1,
      weight: 2,
      ...(detail ? { detail } : {}),
    });
    if (detail) findings.push(detail);
  }

  // ---- connected: every part touches the rest, and the rest touches the ground
  const cell = reach / GRID;
  const origin = bounds.min.clone().subScalar(cell);
  const dims = [size.x, size.y, size.z].map((s) => Math.max(1, Math.ceil(s / cell) + 3));
  const cellsOf = parts.map((part) => surfaceCells(part, origin, cell, dims));
  let componentsCount = 1;
  if (rules.connected !== 'any' && parts.length > 1) {
    const owner = new Map();
    const parent = parts.map((_, i) => i);
    const find = (i) => {
      if (parent[i] !== i) parent[i] = find(parent[i]);
      return parent[i];
    };
    const unite = (i, j) => {
      const a = find(i);
      const b = find(j);
      if (a !== b) parent[a] = b;
    };
    cellsOf.forEach((cells, i) => {
      for (const key of cells) {
        const list = owner.get(key);
        if (list) {
          if (!list.includes(i)) list.push(i);
        } else owner.set(key, [i]);
      }
    });
    const [nx, ny] = dims;
    for (const [key, list] of owner) {
      for (let k = 1; k < list.length; k++) unite(list[0], list[k]);
      const x = key % nx;
      const y = Math.floor(key / nx) % ny;
      const z = Math.floor(key / (nx * ny));
      for (let dz = 0; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dz === 0 && (dy < 0 || (dy === 0 && dx <= 0))) continue;
            const neighbor = owner.get(x + dx + nx * (y + dy + ny * (z + dz)));
            if (neighbor) for (const j of neighbor) unite(list[0], j);
          }
        }
      }
    }
    const groups = new Map();
    parts.forEach((_, i) => {
      const root = find(i);
      groups.set(root, [...(groups.get(root) ?? []), i]);
    });
    componentsCount = groups.size;
    const grounded = (members) =>
      members.some(
        (i) => stats[i].box.min.y <= bounds.min.y + tolerance && stats[i].box.min.y <= tolerance,
      );
    const area = (members) => members.reduce((n, i) => n + stats[i].area, 0);
    const totalArea = stats.reduce((n, s) => n + s.area, 0) || 1;
    let loose = [];
    if (rules.connected === 'single') {
      const sorted = [...groups.values()].sort((a, b) => area(b) - area(a));
      loose = sorted.slice(1);
    } else {
      loose = [...groups.values()].filter((members) => !grounded(members));
    }
    const looseShare = loose.reduce((n, members) => n + area(members), 0) / totalArea;
    const names = loose.flat();
    const detail = names.length
      ? `${names.length} part${names.length === 1 ? '' : 's'} ${rules.connected === 'single' ? 'not joined to the main body' : 'floating, touching nothing that reaches the ground'}: ${names
          .slice(0, 8)
          .map(label)
          .join('; ')}${names.length > 8 ? `; and ${names.length - 8} more` : ''}.`
      : undefined;
    checks.push({
      id: 'connected',
      label: rules.connected === 'single' ? 'One joined piece' : 'Nothing floats',
      score:
        names.length === 0
          ? 1
          : Math.max(0, 1 - looseShare * 4 - Math.min(0.5, names.length * 0.1)),
      weight: 2,
      ...(detail ? { detail } : {}),
    });
    if (detail) findings.push(detail);
  }
  metrics.components = componentsCount;

  // ---- hidden: parts no direction above the ground can see (feedback only; interiors are legitimate)
  if (visibility && visibility.length === parts.length) {
    const hidden = visibility.map((v, i) => (v.pixels === 0 ? i : -1)).filter((i) => i >= 0);
    metrics.hidden = hidden.length;
    if (hidden.length > 0) {
      const detail = `${hidden.length} part${hidden.length === 1 ? ' is' : 's are'} hidden from every direction (inside another part or under the ground): ${hidden
        .slice(0, 8)
        .map(label)
        .join('; ')}${hidden.length > 8 ? `; and ${hidden.length - 8} more` : ''}.`;
      checks.push({ id: 'hidden', label: 'No hidden parts', score: 0, weight: 0, detail });
      findings.push(detail);
    } else {
      checks.push({ id: 'hidden', label: 'No hidden parts', score: 1, weight: 0 });
    }
  }

  // ---- size: the subject's real-world size range
  if (rules.size) {
    const measures = {
      height: size.y,
      width: size.x,
      depth: size.z,
      length: Math.max(size.x, size.z),
      extent: reach,
    };
    const misses = [];
    for (const [dimension, range] of Object.entries(rules.size)) {
      const value = measures[dimension];
      if (value === undefined || !Array.isArray(range)) continue;
      if (value < range[0] || value > range[1]) {
        misses.push(`${dimension} is ${value.toFixed(2)} m, expected ${range[0]} to ${range[1]} m`);
      }
    }
    const detail = misses.length ? `Real-world size: ${misses.join('; ')}.` : undefined;
    checks.push({
      id: 'size',
      label: 'Real-world size',
      score: misses.length ? 0 : 1,
      weight: 1,
      ...(detail ? { detail } : {}),
    });
    if (detail) findings.push(detail);
  }

  // ---- long axis: a vehicle's length runs front to back (+Z)
  if (rules.longAxis === 'z' || rules.longAxis === 'x') {
    const ok = rules.longAxis === 'z' ? size.z >= size.x : size.x >= size.z;
    const detail = ok
      ? undefined
      : `The model is longer across (${(rules.longAxis === 'z' ? size.x : size.z).toFixed(2)} m along ${rules.longAxis === 'z' ? 'X' : 'Z'}) than front to back; its front should face ${rules.longAxis === 'z' ? '+Z' : '+X'}.`;
    checks.push({
      id: 'orientation',
      label: 'Faces the front',
      score: ok ? 1 : 0,
      weight: 1,
      ...(detail ? { detail } : {}),
    });
    if (detail) findings.push(detail);
  }

  // ---- symmetry: left and right mirror each other across the model's center
  if (rules.symmetry === 'x') {
    const occupied = new Set();
    for (const cells of cellsOf) for (const key of cells) occupied.add(key);
    const [nx, ny] = dims;
    const centerCell = (bounds.min.x + bounds.max.x) / 2;
    let both = 0;
    for (const key of occupied) {
      const x = key % nx;
      const rest = Math.floor(key / nx);
      const worldX = origin.x + (x + 0.5) * cell;
      const mirrorX = Math.floor((2 * centerCell - worldX - origin.x) / cell);
      if (
        occupied.has(mirrorX + nx * rest) ||
        occupied.has(mirrorX - 1 + nx * rest) ||
        occupied.has(mirrorX + 1 + nx * rest)
      ) {
        both += 1;
      }
      void ny;
    }
    const score = occupied.size ? both / occupied.size : 1;
    metrics.symmetry = score;
    const detail =
      score < 0.8
        ? `Left and right sides match only ${Math.round(score * 100)}% (mirrored across the model's center).`
        : undefined;
    checks.push({
      id: 'symmetry',
      label: 'Left and right match',
      score: score >= 0.8 ? 1 : score,
      weight: 1,
      ...(detail ? { detail } : {}),
    });
    if (detail) findings.push(detail);
  }

  // ---- color: enough distinct colors to tell parts apart, and not drawn in near-black
  const areaByColor = new Map();
  stats.forEach((s, i) => {
    areaByColor.set(parts[i].color, (areaByColor.get(parts[i].color) ?? 0) + s.area);
  });
  const totalArea = [...areaByColor.values()].reduce((n, a) => n + a, 0) || 1;
  const darkShare =
    [...areaByColor.entries()]
      .filter(([hex]) => luminance(hex) < 0.03)
      .reduce((n, [, a]) => n + a, 0) / totalArea;
  metrics.colors = areaByColor.size;
  metrics.darkShare = darkShare;
  const colorProblems = [];
  if (areaByColor.size < (rules.minColors ?? 2))
    colorProblems.push(`only ${areaByColor.size} color${areaByColor.size === 1 ? '' : 's'}`);
  if (darkShare > 0.5 && !rules.allowDark)
    colorProblems.push(`${Math.round(darkShare * 100)}% of the surface is near-black`);
  const colorDetail = colorProblems.length ? `Color: ${colorProblems.join('; ')}.` : undefined;
  checks.push({
    id: 'color',
    label: 'Readable colors',
    score: colorProblems.length ? 0 : 1,
    weight: 1,
    ...(colorDetail ? { detail: colorDetail } : {}),
  });
  if (colorDetail) findings.push(colorDetail);

  return { checks, findings, metrics };
}

/** A plain summary of what was built, for a model's feedback. */
export function describeBuild(parts, gridStep) {
  const bounds = new THREE.Box3();
  for (const part of parts) {
    part.geometry.computeBoundingBox();
    bounds.union(part.geometry.boundingBox);
  }
  const size = bounds.getSize(new THREE.Vector3());
  const colors = new Set(parts.map((p) => p.color));
  return `It has ${parts.length} part${parts.length === 1 ? '' : 's'} in ${colors.size} color${colors.size === 1 ? '' : 's'}, and measures ${size.x.toFixed(2)} m wide (X) × ${size.y.toFixed(2)} m tall (Y) × ${size.z.toFixed(2)} m deep (Z)${gridStep ? `; the pictures' ground grid is ${gridStep} m` : ''}.`;
}

/**
 * A text stand-in for sight: a table of parts, then front, side and top silhouettes drawn in
 * characters from the same surface grid.
 */
export function describeInText(parts, { columns = 48 } = {}) {
  const bounds = new THREE.Box3();
  const boxes = parts.map((part) => {
    part.geometry.computeBoundingBox();
    bounds.union(part.geometry.boundingBox);
    return part.geometry.boundingBox.clone();
  });
  const size = bounds.getSize(new THREE.Vector3());
  const rows = parts.slice(0, 60).map((part, i) => {
    const b = boxes[i];
    const s = b.getSize(new THREE.Vector3());
    return `| ${part.name} | ${part.color} | ${((b.min.x + b.max.x) / 2).toFixed(2)}, ${b.min.y.toFixed(2)}, ${((b.min.z + b.max.z) / 2).toFixed(2)} | ${s.x.toFixed(2)} × ${s.y.toFixed(2)} × ${s.z.toFixed(2)} |`;
  });
  const reach = Math.max(size.x, size.y, size.z, 1e-6);
  const cell = reach / columns;
  const origin = bounds.min.clone();
  const dims = [size.x, size.y, size.z].map((s) => Math.max(1, Math.ceil(s / cell)));
  const projections = { front: new Set(), side: new Set(), top: new Set() };
  for (const part of parts) {
    for (const key of surfaceCells(part, origin, cell, dims)) {
      const x = key % dims[0];
      const y = Math.floor(key / dims[0]) % dims[1];
      const z = Math.floor(key / (dims[0] * dims[1]));
      projections.front.add(`${x},${y}`);
      projections.side.add(`${dims[2] - 1 - z},${y}`);
      projections.top.add(`${x},${z}`);
    }
  }
  const draw = (set, w, h, flipY) => {
    const lines = [];
    for (let row = 0; row < h; row++) {
      const r = flipY ? h - 1 - row : row;
      let line = '';
      for (let col = 0; col < w; col++) line += set.has(`${col},${r}`) ? '#' : '.';
      lines.push(line.replace(/\.+$/, ''));
    }
    return lines.join('\n');
  };
  const scale = `one character is ${cell.toFixed(cell < 0.1 ? 3 : 2)} m`;
  return [
    '| part | color | bottom-center x, y, z (m) | size x × y × z (m) |',
    '| --- | --- | --- | --- |',
    ...rows,
    ...(parts.length > 60 ? [`| … ${parts.length - 60} more parts | | | |`] : []),
    '',
    `Front silhouette, seen from +Z (${scale}; left of the picture is -X):`,
    '```',
    draw(projections.front, dims[0], dims[1], true),
    '```',
    `Right side silhouette, seen from +X (front of the model on the left):`,
    '```',
    draw(projections.side, dims[2], dims[1], true),
    '```',
    'Top view, seen from above (front of the model at the bottom):',
    '```',
    draw(projections.top, dims[0], dims[2], false),
    '```',
  ].join('\n');
}
