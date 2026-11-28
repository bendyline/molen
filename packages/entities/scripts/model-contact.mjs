/**
 * Contact scan: which parts of a model touch nothing.
 *
 * A model is split into surface islands (triangles that share welded vertices). Islands whose
 * surfaces cross or come within the touch distance are joined into clusters, and every cluster
 * that is not joined to the largest one (the main body) is reported with its size, its exact gap
 * to the nearest other surface (`gap`, `near`) and to the main body (`body`, null beyond reach).
 * A part placed beside a skin it never meets, or an assembly that meets the body nowhere (a wing
 * whose root rib stops short), is its own cluster.
 *
 * Geometry only: exact triangle distances, no rendering, the same answer on every machine. It
 * cannot see a part that touches at one spot and gaps elsewhere; model-daylight.mjs looks for
 * those.
 */
import { Vector3 } from 'three';

const AUTO_NAME = /^(mesh|Mesh|Object|node)_?\d*$/;

/**
 * Triangles of every mesh in model space: nine numbers each, plus the mesh each came from.
 * `shownOnly` leaves out meshes under a hidden node, for a model posed as it is drawn.
 */
export function modelTriangles(scene, { shownOnly = false } = {}) {
  scene.updateMatrixWorld(true);
  const positions = [],
    owner = [],
    meshes = [],
    v = new Vector3();
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (shownOnly) for (let n = mesh; n; n = n.parent) if (!n.visible) return;
    const p = mesh.geometry.getAttribute('position'),
      index = mesh.geometry.index,
      material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material,
      world = new Float64Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
      world[i * 3] = v.x;
      world[i * 3 + 1] = v.y;
      world[i * 3 + 2] = v.z;
    }
    // The part a finding is filed under: the mesh's own name, or its first named ancestor when
    // the loader had to invent one.
    let named = mesh;
    while (named.parent && named.parent !== scene && (!named.name || AUTO_NAME.test(named.name)))
      named = named.parent;
    meshes.push({
      part: named.name || material?.name || 'unnamed',
      material: material?.name ?? '',
      transparent: !!material?.transparent,
    });
    const count = index ? index.count : p.count;
    for (let i = 0; i + 2 < count; i += 3) {
      for (let k = 0; k < 3; k++) {
        const j = (index ? index.getX(i + k) : i + k) * 3;
        positions.push(world[j], world[j + 1], world[j + 2]);
      }
      owner.push(meshes.length - 1);
    }
  });
  return { positions: Float64Array.from(positions), owner: Int32Array.from(owner), meshes };
}

function find(parent, i) {
  while (parent[i] !== i) {
    parent[i] = parent[parent[i]];
    i = parent[i];
  }
  return i;
}

// Squared distances on a flat coordinate array `V`; arguments are offsets of points in it.
function segmentSegment2(V, p1, q1, p2, q2) {
  const d1x = V[q1] - V[p1],
    d1y = V[q1 + 1] - V[p1 + 1],
    d1z = V[q1 + 2] - V[p1 + 2],
    d2x = V[q2] - V[p2],
    d2y = V[q2 + 1] - V[p2 + 1],
    d2z = V[q2 + 2] - V[p2 + 2],
    rx = V[p1] - V[p2],
    ry = V[p1 + 1] - V[p2 + 1],
    rz = V[p1 + 2] - V[p2 + 2],
    a = d1x * d1x + d1y * d1y + d1z * d1z,
    e = d2x * d2x + d2y * d2y + d2z * d2z,
    f = d2x * rx + d2y * ry + d2z * rz;
  let s = 0,
    t = 0;
  if (a > 1e-18 || e > 1e-18) {
    const c = d1x * rx + d1y * ry + d1z * rz;
    if (a <= 1e-18) t = Math.min(1, Math.max(0, f / e));
    else if (e <= 1e-18) s = Math.min(1, Math.max(0, -c / a));
    else {
      const b = d1x * d2x + d1y * d2y + d1z * d2z,
        denominator = a * e - b * b;
      s = denominator > 1e-18 ? Math.min(1, Math.max(0, (b * f - c * e) / denominator)) : 0;
      t = (b * s + f) / e;
      if (t < 0) {
        t = 0;
        s = Math.min(1, Math.max(0, -c / a));
      } else if (t > 1) {
        t = 1;
        s = Math.min(1, Math.max(0, (b - c) / a));
      }
    }
  }
  const x = rx + d1x * s - d2x * t,
    y = ry + d1y * s - d2y * t,
    z = rz + d1z * s - d2z * t;
  return x * x + y * y + z * z;
}
function pointTriangle2(V, p, a, b, c) {
  const abx = V[b] - V[a],
    aby = V[b + 1] - V[a + 1],
    abz = V[b + 2] - V[a + 2],
    acx = V[c] - V[a],
    acy = V[c + 1] - V[a + 1],
    acz = V[c + 2] - V[a + 2],
    apx = V[p] - V[a],
    apy = V[p + 1] - V[a + 1],
    apz = V[p + 2] - V[a + 2],
    d1 = abx * apx + aby * apy + abz * apz,
    d2 = acx * apx + acy * apy + acz * apz;
  let u = 0,
    w = 0;
  if (!(d1 <= 0 && d2 <= 0)) {
    const bpx = V[p] - V[b],
      bpy = V[p + 1] - V[b + 1],
      bpz = V[p + 2] - V[b + 2],
      d3 = abx * bpx + aby * bpy + abz * bpz,
      d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) u = 1;
    else {
      const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) u = d1 / (d1 - d3);
      else {
        const cpx = V[p] - V[c],
          cpy = V[p + 1] - V[c + 1],
          cpz = V[p + 2] - V[c + 2],
          d5 = abx * cpx + aby * cpy + abz * cpz,
          d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) w = 1;
        else {
          const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) w = d2 / (d2 - d6);
          else {
            const va = d3 * d6 - d5 * d4;
            if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
              w = (d4 - d3) / (d4 - d3 + (d5 - d6));
              u = 1 - w;
            } else {
              const sum = va + vb + vc;
              if (Math.abs(sum) > 1e-30) {
                u = vb / sum;
                w = vc / sum;
              }
            }
          }
        }
      }
    }
  }
  const x = apx - abx * u - acx * w,
    y = apy - aby * u - acy * w,
    z = apz - abz * u - acz * w;
  return x * x + y * y + z * z;
}
function segmentCrossesTriangle(V, p, q, a, b, c) {
  const dx = V[q] - V[p],
    dy = V[q + 1] - V[p + 1],
    dz = V[q + 2] - V[p + 2],
    e1x = V[b] - V[a],
    e1y = V[b + 1] - V[a + 1],
    e1z = V[b + 2] - V[a + 2],
    e2x = V[c] - V[a],
    e2y = V[c + 1] - V[a + 1],
    e2z = V[c + 2] - V[a + 2],
    hx = dy * e2z - dz * e2y,
    hy = dz * e2x - dx * e2z,
    hz = dx * e2y - dy * e2x,
    det = e1x * hx + e1y * hy + e1z * hz;
  if (Math.abs(det) < 1e-18) return false;
  const inv = 1 / det,
    sx = V[p] - V[a],
    sy = V[p + 1] - V[a + 1],
    sz = V[p + 2] - V[a + 2],
    u = inv * (sx * hx + sy * hy + sz * hz);
  if (u < 0 || u > 1) return false;
  const qx = sy * e1z - sz * e1y,
    qy = sz * e1x - sx * e1z,
    qz = sx * e1y - sy * e1x,
    w = inv * (dx * qx + dy * qy + dz * qz);
  if (w < 0 || u + w > 1) return false;
  const t = inv * (e2x * qx + e2y * qy + e2z * qz);
  return t >= 0 && t <= 1;
}
/** Squared distance between triangles at offsets `a` and `b` (nine numbers each); 0 if they cross. */
export function triangleDistance2(V, a, b) {
  for (let i = 0; i < 3; i++) {
    const p = a + i * 3,
      q = a + ((i + 1) % 3) * 3,
      r = b + i * 3,
      s = b + ((i + 1) % 3) * 3;
    if (segmentCrossesTriangle(V, p, q, b, b + 3, b + 6)) return 0;
    if (segmentCrossesTriangle(V, r, s, a, a + 3, a + 6)) return 0;
  }
  let best = Infinity;
  for (let i = 0; i < 3; i++) {
    best = Math.min(
      best,
      pointTriangle2(V, a + i * 3, b, b + 3, b + 6),
      pointTriangle2(V, b + i * 3, a, a + 3, a + 6),
    );
    for (let j = 0; j < 3; j++)
      best = Math.min(
        best,
        segmentSegment2(V, a + i * 3, a + ((i + 1) % 3) * 3, b + j * 3, b + ((j + 1) % 3) * 3),
      );
  }
  return best;
}

/**
 * Islands, the pieces they are tested as and a grid over those pieces. Long triangles are cut
 * so no piece is longer than `piece`: the grid then stays fine without a wing panel filling
 * thousands of cells. Each piece is filed under every cell its box reaches when grown by
 * `margin`, so two pieces within twice the margin of each other always share a cell.
 */
export function contactIndex(
  { positions, owner },
  { piece = 0.25, cell = 0.125, margin = 0 } = {},
) {
  const count = owner.length,
    parent = Int32Array.from({ length: count }, (_, i) => i),
    welded = new Map();
  for (let i = 0; i < count; i++)
    for (let k = 0; k < 3; k++) {
      const o = i * 9 + k * 3,
        key = `${Math.round(positions[o] * 2000)},${Math.round(positions[o + 1] * 2000)},${Math.round(positions[o + 2] * 2000)}`,
        other = welded.get(key);
      if (other === undefined) welded.set(key, i);
      else parent[find(parent, i)] = find(parent, other);
    }
  const islandOf = new Int32Array(count),
    ids = new Map();
  for (let i = 0; i < count; i++) {
    const root = find(parent, i);
    if (!ids.has(root)) ids.set(root, ids.size);
    islandOf[i] = ids.get(root);
  }
  // Pieces: longest-edge bisection.
  const V = [],
    pieceIsland = [],
    pieceMesh = [],
    stack = [];
  for (let i = 0; i < count; i++) {
    stack.push(Array.from(positions.subarray(i * 9, i * 9 + 9)));
    while (stack.length) {
      const t = stack.pop();
      let longest = 0,
        at = 0;
      for (let k = 0; k < 3; k++) {
        const a = k * 3,
          b = ((k + 1) % 3) * 3,
          length = Math.hypot(t[a] - t[b], t[a + 1] - t[b + 1], t[a + 2] - t[b + 2]);
        if (length > longest) {
          longest = length;
          at = k;
        }
      }
      if (longest <= piece) {
        V.push(...t);
        pieceIsland.push(islandOf[i]);
        pieceMesh.push(owner[i]);
        continue;
      }
      const a = at * 3,
        b = ((at + 1) % 3) * 3,
        c = ((at + 2) % 3) * 3,
        m = [(t[a] + t[b]) / 2, (t[a + 1] + t[b + 1]) / 2, (t[a + 2] + t[b + 2]) / 2];
      stack.push(
        [t[a], t[a + 1], t[a + 2], ...m, t[c], t[c + 1], t[c + 2]],
        [...m, t[b], t[b + 1], t[b + 2], t[c], t[c + 1], t[c + 2]],
      );
    }
  }
  const pieces = pieceIsland.length,
    coordinates = Float64Array.from(V),
    box = new Float64Array(pieces * 6),
    area = new Float64Array(pieces);
  for (let i = 0; i < pieces; i++) {
    const o = i * 9;
    for (let k = 0; k < 3; k++) {
      box[i * 6 + k] = Math.min(coordinates[o + k], coordinates[o + 3 + k], coordinates[o + 6 + k]);
      box[i * 6 + 3 + k] = Math.max(
        coordinates[o + k],
        coordinates[o + 3 + k],
        coordinates[o + 6 + k],
      );
    }
    const ux = coordinates[o + 3] - coordinates[o],
      uy = coordinates[o + 4] - coordinates[o + 1],
      uz = coordinates[o + 5] - coordinates[o + 2],
      wx = coordinates[o + 6] - coordinates[o],
      wy = coordinates[o + 7] - coordinates[o + 1],
      wz = coordinates[o + 8] - coordinates[o + 2];
    area[i] = Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2;
  }
  const key = (x, y, z) => x + 2048 + (y + 2048) * 4096 + (z + 2048) * 16777216,
    cells = new Map();
  for (let i = 0; i < pieces; i++) {
    const x1 = Math.floor((box[i * 6 + 3] + margin) / cell),
      y1 = Math.floor((box[i * 6 + 4] + margin) / cell),
      z1 = Math.floor((box[i * 6 + 5] + margin) / cell);
    for (let x = Math.floor((box[i * 6] - margin) / cell); x <= x1; x++)
      for (let y = Math.floor((box[i * 6 + 1] - margin) / cell); y <= y1; y++)
        for (let z = Math.floor((box[i * 6 + 2] - margin) / cell); z <= z1; z++) {
          const k = key(x, y, z),
            list = cells.get(k);
          if (list) list.push(i);
          else cells.set(k, [i]);
        }
  }
  return {
    V: coordinates,
    box,
    area,
    pieceIsland: Int32Array.from(pieceIsland),
    pieceMesh: Int32Array.from(pieceMesh),
    islands: ids.size,
    cells,
    cell,
    key,
  };
}

const round = (n, digits = 3) => Number(n.toFixed(digits));

/**
 * Every cluster of at least `minSize` (box diagonal, metres) that is not joined to the main body.
 * `touch` is the distance under which two surfaces count as touching; `reach` bounds the search
 * for each cluster's nearest neighbour.
 */
export function contactScan(scene, { touch = 0.02, minSize = 0.06, reach = 1 } = {}) {
  const triangles = modelTriangles(scene),
    index = contactIndex(triangles, { margin: touch / 2 + 1e-6 }),
    { V, box, area, pieceIsland, pieceMesh, cells, cell, key } = index,
    cluster = Int32Array.from({ length: index.islands }, (_, i) => i),
    touch2 = touch * touch;
  const apart = (a, b, margin) =>
    box[a * 6] > box[b * 6 + 3] + margin ||
    box[b * 6] > box[a * 6 + 3] + margin ||
    box[a * 6 + 1] > box[b * 6 + 4] + margin ||
    box[b * 6 + 1] > box[a * 6 + 4] + margin ||
    box[a * 6 + 2] > box[b * 6 + 5] + margin ||
    box[b * 6 + 2] > box[a * 6 + 5] + margin;
  // Join islands that touch. A pair that shares several cells is tested in each until it is
  // joined; the box test and the joined test make the repeats cheap.
  for (const list of cells.values())
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (pieceIsland[a] === pieceIsland[b] || apart(a, b, touch)) continue;
        const ra = find(cluster, pieceIsland[a]),
          rb = find(cluster, pieceIsland[b]);
        if (ra !== rb && triangleDistance2(V, a * 9, b * 9) <= touch2) cluster[rb] = ra;
      }
    }
  const groups = new Map();
  for (let i = 0; i < pieceIsland.length; i++) {
    const id = find(cluster, pieceIsland[i]);
    let g = groups.get(id);
    if (!g) {
      g = {
        id,
        area: 0,
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
        parts: new Map(),
        pieces: [],
      };
      groups.set(id, g);
    }
    g.area += area[i];
    g.pieces.push(i);
    g.parts.set(pieceMesh[i], (g.parts.get(pieceMesh[i]) ?? 0) + area[i]);
    for (let k = 0; k < 3; k++) {
      g.min[k] = Math.min(g.min[k], box[i * 6 + k]);
      g.max[k] = Math.max(g.max[k], box[i * 6 + 3 + k]);
    }
  }
  const ranked = [...groups.values()].sort((p, q) => q.area - p.area),
    main = ranked[0],
    label = (mesh) => `${triangles.meshes[mesh].part} [${triangles.meshes[mesh].material}]`,
    floating = [];
  for (const g of ranked.slice(1)) {
    const size = Math.hypot(...g.max.map((n, k) => n - g.min[k]));
    if (size < minSize) continue;
    // Nearest surface outside the cluster, and nearest surface of the main body, each searched
    // outward through the grid.
    const nearest = (onlyMain) => {
      let best2 = reach * reach,
        to = -1,
        from = -1;
      for (const a of g.pieces) {
        const r = Math.sqrt(best2),
          x1 = Math.floor((box[a * 6 + 3] + r) / cell),
          y1 = Math.floor((box[a * 6 + 4] + r) / cell),
          z1 = Math.floor((box[a * 6 + 5] + r) / cell);
        for (let x = Math.floor((box[a * 6] - r) / cell); x <= x1; x++)
          for (let y = Math.floor((box[a * 6 + 1] - r) / cell); y <= y1; y++)
            for (let z = Math.floor((box[a * 6 + 2] - r) / cell); z <= z1; z++) {
              const list = cells.get(key(x, y, z));
              if (!list) continue;
              for (const b of list) {
                const other = find(cluster, pieceIsland[b]);
                if (other === g.id || (onlyMain && other !== main.id)) continue;
                if (apart(a, b, Math.sqrt(best2))) continue;
                const d2 = triangleDistance2(V, a * 9, b * 9);
                if (d2 < best2) {
                  best2 = d2;
                  to = b;
                  from = a;
                }
              }
            }
      }
      return to < 0
        ? { gap: null, near: null, where: null }
        : {
            gap: round(Math.sqrt(best2)),
            near: label(pieceMesh[to]),
            where: [0, 1, 2].map((k) =>
              round((V[from * 9 + k] + V[from * 9 + 3 + k] + V[from * 9 + 6 + k]) / 3, 2),
            ),
          };
    };
    const any = nearest(false),
      body = nearest(true);
    const parts = [...g.parts.entries()].sort((p, q) => q[1] - p[1]);
    floating.push({
      part: label(parts[0][0]),
      at: g.min.map((n, k) => round((n + g.max[k]) / 2, 2)),
      size: round(size, 2),
      area: round(g.area, 3),
      gap: any.gap,
      near: any.near,
      body: body.gap,
      where: body.where ?? any.where,
      parts: parts.slice(0, 3).map(([mesh]) => label(mesh)),
      box: [g.min.map((n) => round(n, 2)), g.max.map((n) => round(n, 2))],
    });
  }
  return {
    triangles: triangles.owner.length,
    islands: index.islands,
    clusters: groups.size,
    touch,
    minSize,
    floating,
  };
}
