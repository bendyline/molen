/**
 * Faults in a finished structure model that a review picture tends to hide, found by drawing its GLBs
 * in memory: no browser, no GPU, the same answer on every machine. The command is
 * check-structure-models.mjs; this file is the geometry.
 *
 * - `normals`: a normal that is not one unit long, or a corner that is not a number.
 * - `flicker`: two colors on one plane. The depth buffer picks another winner every frame, so the
 *   surface shimmers as the camera moves; a still shows either one and looks right.
 * - `holes`: the nearest face is turned away and nothing stands close behind it. The runtime draws
 *   faces from the front only, so a visitor looks straight through the model there.
 * - `shape`, `color`: a level that lost a part of the master (a roof torn by the simplifier, rows of
 *   seats dropped) or whose colors ran together.
 *
 * Every check looks from `VIEWS`, without perspective. What lies under the model's own ground level
 * (y = 0) is left out of `holes`: the terrain covers it.
 */

/** Turn and tilt in radians: six low views round the model, two steep ones, one nearly from above. */
export const VIEWS = [
  ...Array.from({ length: 6 }, (_, i) => [(i * Math.PI) / 3 + 0.2, 0.22]),
  [0.6, 0.8],
  [0.6 + Math.PI, 0.8],
  [1.1, 1.35],
];

/**
 * Two looks this close lie on one plane, meters. Which of them wins is then up to rounding and drawing
 * order: one graphics card may hold it steady where another shimmers.
 */
const FLICKER_GAP_M = 0.0001;
/** How far behind a face turned away another may stand and still be the model's own skin, meters. */
const SKIN_M = 1;
/**
 * Colors closer than this (sum of the three sRGB channel differences, 0–255 each) look the same: on one
 * material, and on two, whose shared textures tell them apart even where their colors nearly agree.
 */
const SAME_COLOR = { sameMaterial: 20, otherMaterial: 8 };
const SIZE = 512;
/** Flicker is measured in a square this far either side of a place, in this many pixels. */
const CLOSE_M = 12;
const CLOSE_SIZE = 256;
/** Places looked at closely in each view. */
const PLACES = 4;
const LEVEL_SIZE = 128;
/** A block of a distant view this far from the master's color (sum of three channels) is another color. */
const OTHER_COLOR = 105;

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const READERS = {
  5120: ['getInt8', 1, 127],
  5121: ['getUint8', 1, 255],
  5122: ['getInt16', 2, 32767],
  5123: ['getUint16', 2, 65535],
  5125: ['getUint32', 4, 1],
  5126: ['getFloat32', 4, 1],
};
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return out;
}

function localMatrix({ matrix, rotation, scale = [1, 1, 1], translation = [0, 0, 0] }) {
  if (matrix) return matrix;
  const [x, y, z, w] = rotation ?? [0, 0, 0, 1];
  const rotated = [
    [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)],
    [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)],
    [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)],
  ];
  return [
    ...rotated.flatMap((axis, i) => [...axis.map((v) => v * scale[i]), 0]),
    ...translation,
    1,
  ];
}

const display = (v) =>
  255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);

/**
 * A GLB as loose triangles in the model's frame: `positions` (nine numbers each), `normals` (unit, from
 * the corners' order), `colors` (sRGB, 0–255, the material's times the corners'), `sheet` (1 where the
 * material draws both sides or lets light through), `materials` (an index into `names`) and
 * `badNormals`, the corners with an invalid one.
 */
export function readFaces(bytes) {
  const jsonBytes = bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + jsonBytes));
  const bin = bytes.subarray(20 + jsonBytes + 8);
  const accessor = (index) => {
    const {
      bufferView,
      byteOffset = 0,
      componentType,
      count,
      normalized,
      type,
    } = gltf.accessors[index];
    const view = gltf.bufferViews[bufferView];
    const [read, width, scale] = READERS[componentType];
    const size = COMPONENTS[type];
    const stride = view.byteStride ?? size * width;
    const data = new DataView(bin.buffer, bin.byteOffset + (view.byteOffset ?? 0) + byteOffset);
    const out = new Float64Array(count * size);
    for (let i = 0; i < count; i++)
      for (let c = 0; c < size; c++)
        out[i * size + c] = data[read](i * stride + c * width, true) / (normalized ? scale : 1);
    return { data: out, size, count };
  };
  const positions = [];
  const colors = [];
  const sheet = [];
  const materials = [];
  let badNormals = 0;
  const addMesh = (mesh, world) => {
    for (const primitive of gltf.meshes[mesh].primitives) {
      const at = accessor(primitive.attributes.POSITION);
      const tint =
        primitive.attributes.COLOR_0 === undefined
          ? undefined
          : accessor(primitive.attributes.COLOR_0);
      if (primitive.attributes.NORMAL !== undefined) {
        const { data } = accessor(primitive.attributes.NORMAL);
        for (let i = 0; i < data.length; i += 3)
          if (!(Math.abs(Math.hypot(data[i], data[i + 1], data[i + 2]) - 1) < 1e-2)) badNormals++;
      }
      const index = primitive.indices === undefined ? undefined : accessor(primitive.indices).data;
      const material = gltf.materials?.[primitive.material] ?? {};
      const base = material.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1];
      const both = material.doubleSided || ['BLEND', 'MASK'].includes(material.alphaMode) ? 1 : 0;
      for (let i = 0; i + 2 < (index?.length ?? at.count); i += 3) {
        const corners = [0, 1, 2].map((k) => (index ? index[i + k] : i + k));
        for (const corner of corners)
          for (let r = 0; r < 3; r++) {
            let v = world[12 + r];
            for (let c = 0; c < 3; c++) v += world[c * 4 + r] * at.data[corner * 3 + c];
            positions.push(v);
          }
        for (let c = 0; c < 3; c++) {
          let v = 1;
          if (tint) v = corners.reduce((sum, k) => sum + tint.data[k * tint.size + c], 0) / 3;
          colors.push(display(Math.max(0, v * base[c])));
        }
        sheet.push(both);
        materials.push(primitive.material ?? -1);
      }
    }
  };
  const walk = (node, parent) => {
    const { mesh, children = [] } = gltf.nodes[node];
    const world = multiply(parent, localMatrix(gltf.nodes[node]));
    // An instanced node draws its mesh once per transform, with no extra copy at the origin.
    const attributes = gltf.nodes[node].extensions?.EXT_mesh_gpu_instancing?.attributes;
    if (mesh !== undefined && attributes) {
      const [first, ...rest] = Object.values(attributes);
      const count = gltf.accessors[first]?.count;
      if (!count || rest.some((id) => gltf.accessors[id]?.count !== count))
        throw new Error('Invalid EXT_mesh_gpu_instancing attribute counts');
      const column = (id) => {
        if (id === undefined) return () => undefined;
        const { data, size } = accessor(id);
        return (i) => data.subarray(i * size, (i + 1) * size);
      };
      const translation = column(attributes.TRANSLATION);
      const rotation = column(attributes.ROTATION);
      const scale = column(attributes.SCALE);
      for (let i = 0; i < count; i++) {
        const instance = localMatrix({
          translation: translation(i),
          rotation: rotation(i),
          scale: scale(i),
        });
        addMesh(mesh, multiply(world, instance));
      }
    } else if (mesh !== undefined) addMesh(mesh, world);
    for (const child of children) walk(child, world);
  };
  for (const node of gltf.scenes[gltf.scene ?? 0].nodes) walk(node, IDENTITY);
  const names = (gltf.materials ?? []).map(({ name }, i) => name ?? `material ${i}`);
  return facesOf({ positions, colors, sheet, materials, names, badNormals });
}

/** The same from plain arrays, for tests and for recipes that have not been exported. */
export function facesOf({ positions, colors, sheet, materials, names = [], badNormals = 0 }) {
  const count = positions.length / 9;
  const normals = new Float64Array(count * 3);
  for (let t = 0; t < count; t++) {
    const p = t * 9;
    const [ux, uy, uz] = [0, 1, 2].map((k) => positions[p + 3 + k] - positions[p + k]);
    const [vx, vy, vz] = [0, 1, 2].map((k) => positions[p + 6 + k] - positions[p + k]);
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const length = Math.hypot(...n) || 1;
    for (let k = 0; k < 3; k++) normals[t * 3 + k] = n[k] / length;
  }
  return {
    count,
    positions: Float64Array.from(positions),
    normals,
    colors: Float64Array.from(colors),
    sheet: Uint8Array.from(sheet ?? new Array(count).fill(0)),
    materials: Int32Array.from(materials ?? new Array(count).fill(0)),
    names,
    badNormals,
  };
}

/** The corners of `faces` as seen from `view`, and the frame that holds them all. */
function project(faces, [turn, tilt]) {
  const [c, s, ct, st] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
  const n = faces.count * 3;
  const [x, y, z] = [new Float64Array(n), new Float64Array(n), new Float64Array(n)];
  let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
  const { positions } = faces;
  for (let i = 0; i < n; i++) {
    const px = positions[i * 3];
    const py = positions[i * 3 + 1];
    const pz = positions[i * 3 + 2];
    const along = s * px + c * pz;
    x[i] = c * px - s * pz;
    y[i] = py * ct - along * st;
    z[i] = along * ct + py * st;
    if (x[i] < minX) minX = x[i];
    if (x[i] > maxX) maxX = x[i];
    if (y[i] < minY) minY = y[i];
    if (y[i] > maxY) maxY = y[i];
  }
  return { x, y, z, frame: [minX, maxX, minY, maxY], toward: [s * ct, st, c * ct] };
}

/** Calls `hit(face, pixel, depth)` for every pixel center a face covers; `facing` is its turn to the eye. */
function raster(faces, view, { size, frame }, hit) {
  const [minX, maxX, minY, maxY] = frame;
  const scale = (size - 2) / Math.max(maxX - minX, maxY - minY, 1e-6);
  const { x, y, z, toward } = view;
  const right = minX + (size + 1) / scale;
  const top = minY + (size + 1) / scale;
  for (let t = 0; t < faces.count; t++) {
    const i = t * 3;
    if (
      (x[i] < minX && x[i + 1] < minX && x[i + 2] < minX) ||
      (x[i] > right && x[i + 1] > right && x[i + 2] > right) ||
      (y[i] < minY && y[i + 1] < minY && y[i + 2] < minY) ||
      (y[i] > top && y[i + 1] > top && y[i + 2] > top)
    )
      continue;
    const facing =
      faces.normals[t * 3] * toward[0] +
      faces.normals[t * 3 + 1] * toward[1] +
      faces.normals[t * 3 + 2] * toward[2];
    if (Math.abs(facing) < 0.02) continue;
    const ax = (x[i] - minX) * scale + 1;
    const ay = (y[i] - minY) * scale + 1;
    const bx = (x[i + 1] - minX) * scale + 1;
    const by = (y[i + 1] - minY) * scale + 1;
    const cx = (x[i + 2] - minX) * scale + 1;
    const cy = (y[i + 2] - minY) * scale + 1;
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-9) continue;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
    const x1 = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
    const y1 = Math.min(size - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let row = y0; row <= y1; row++) {
      const py = row + 0.5;
      for (let col = x0; col <= x1; col++) {
        const px = col + 0.5;
        const a = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
        const b = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
        if (a < 0 || b < 0 || a + b > 1) continue;
        hit(t, row * size + col, a * z[i] + b * z[i + 1] + (1 - a - b) * z[i + 2], facing);
      }
    }
  }
  return scale;
}

function looksAlike({ colors, materials }, a, b) {
  const gap =
    Math.abs(colors[a * 3] - colors[b * 3]) +
    Math.abs(colors[a * 3 + 1] - colors[b * 3 + 1]) +
    Math.abs(colors[a * 3 + 2] - colors[b * 3 + 2]);
  return gap < (materials[a] === materials[b] ? SAME_COLOR.sameMaterial : SAME_COLOR.otherMaterial);
}

/** The point of the model a pixel shows at `depth`, in the model's own frame. */
function placeOf(pixel, depth, { size, frame, scale }, [turn, tilt]) {
  const x = ((pixel % size) + 0.5 - 1) / scale + frame[0];
  const y = (Math.floor(pixel / size) + 0.5 - 1) / scale + frame[2];
  const along = depth * Math.cos(tilt) - y * Math.sin(tilt);
  return [
    x * Math.cos(turn) + along * Math.sin(turn),
    y * Math.cos(tilt) + depth * Math.sin(tilt),
    -x * Math.sin(turn) + along * Math.cos(turn),
  ];
}

/** Drops marks that stand alone or in a line one pixel wide: edges that meet, not surfaces that lie together. */
function patches(marks, size) {
  const out = new Uint8Array(marks.length);
  for (let at = size + 1; at < marks.length - size - 1; at++) {
    if (!marks[at]) continue;
    let n = 0;
    for (let row = -1; row <= 1; row++)
      for (let col = -1; col <= 1; col++) n += marks[at + row * size + col];
    if (n >= 5) out[at] = 1;
  }
  return out;
}

/** The middles of the thickest clusters of marked pixels, most marks first: where to look. */
function clusters(marks, size, limit) {
  const cells = new Map();
  for (let at = 0; at < marks.length; at++) {
    if (!marks[at]) continue;
    const cell = Math.floor(Math.floor(at / size) / 16) * 1000 + Math.floor((at % size) / 16);
    const pixels = cells.get(cell) ?? [];
    pixels.push(at);
    cells.set(cell, pixels);
  }
  return [...cells.values()]
    .sort((a, b) => b.length - a.length)
    .slice(0, limit)
    .map((pixels) => pixels[Math.floor(pixels.length / 2)]);
}

/** One view in `target`: what is in front, what is turned away in front of it, and what clashes. */
function look(faces, seen, target) {
  const pixels = target.size * target.size;
  const front = new Float64Array(pixels).fill(-Infinity);
  const away = new Float64Array(pixels).fill(-Infinity);
  const shown = new Int32Array(pixels).fill(-1);
  const turned = new Int32Array(pixels).fill(-1);
  const scale = raster(faces, seen, target, (t, at, depth, facing) => {
    if (facing > 0 || faces.sheet[t]) {
      if (depth > front[at]) {
        front[at] = depth;
        shown[at] = t;
      }
    } else if (depth > away[at]) {
      away[at] = depth;
      turned[at] = t;
    }
  });
  const clash = new Uint8Array(pixels);
  const under = new Int32Array(pixels).fill(-1);
  const slant = new Float32Array(pixels);
  raster(faces, seen, target, (t, at, depth, facing) => {
    const top = shown[at];
    if (clash[at] || top < 0 || top === t || (facing < 0 && !faces.sheet[t])) return;
    if ((front[at] - depth) * Math.abs(facing) > FLICKER_GAP_M || looksAlike(faces, t, top)) return;
    const along =
      faces.normals[t * 3] * faces.normals[top * 3] +
      faces.normals[t * 3 + 1] * faces.normals[top * 3 + 1] +
      faces.normals[t * 3 + 2] * faces.normals[top * 3 + 2];
    if (Math.abs(along) < 0.9995) return;
    clash[at] = 1;
    under[at] = t;
    slant[at] = Math.abs(facing);
  });
  return { ...target, scale, front, away, shown, turned, clash, under, slant };
}

/** Marks on the gray shape of the model, for a picture: 0 nothing, 1 a face, 2 the fault. */
const pictureOf = ({ shown, away }, marks) =>
  marks.map((mark, i) => (mark ? 2 : shown[i] >= 0 || away[i] > -Infinity ? 1 : 0));

/**
 * Flicker and holes of one GLB: for each, the worst `area` in square meters seen at once, the `share`
 * of the picture it takes, the `place` in the model's frame, the faces there and a `picture` of marks.
 * Flicker is measured within `CLOSE_M` of the place, where a thin strip still shows; holes over the
 * whole model.
 */
export function surfaceFaults(faces) {
  const worst = { flicker: { share: 0, area: 0 }, holes: { share: 0, area: 0 } };
  for (const view of VIEWS) {
    const seen = project(faces, view);
    const whole = look(faces, seen, { size: SIZE, frame: seen.frame });

    for (const at of clusters(whole.clash, SIZE, PLACES)) {
      const [x, y] = [
        ((at % SIZE) + 0.5 - 1) / whole.scale + seen.frame[0],
        (Math.floor(at / SIZE) + 0.5 - 1) / whole.scale + seen.frame[2],
      ];
      const frame = [x - CLOSE_M, x + CLOSE_M, y - CLOSE_M, y + CLOSE_M];
      const near = look(faces, seen, { size: CLOSE_SIZE, frame });
      const marks = patches(near.clash, CLOSE_SIZE);
      let [area, count, covered] = [0, 0, 0];
      for (let i = 0; i < marks.length; i++) {
        if (near.shown[i] >= 0) covered++;
        if (!marks[i]) continue;
        count++;
        area += 1 / (near.scale * near.scale * near.slant[i]);
      }
      if (area <= worst.flicker.area) continue;
      const spot = clusters(marks, CLOSE_SIZE, 1)[0];
      worst.flicker = {
        area,
        share: count / covered,
        view,
        place: placeOf(spot, near.front[spot], near, view),
        faces: [near.shown[spot], near.under[spot]],
        picture: pictureOf(near, marks),
        size: CLOSE_SIZE,
      };
    }

    let open = new Uint8Array(SIZE * SIZE);
    let covered = 0;
    for (let at = 0; at < open.length; at++) {
      const through = whole.away[at] > whole.front[at] + SKIN_M;
      if (through || whole.shown[at] >= 0) covered++;
      // Under the model's own ground the terrain covers it.
      if (through && placeOf(at, whole.away[at], whole, view)[1] > 0.1) open[at] = 1;
    }
    open = patches(open, SIZE);
    const count = open.reduce((sum, mark) => sum + mark, 0);
    if (count === 0 || count / covered <= worst.holes.share) continue;
    const spot = clusters(open, SIZE, 1)[0];
    worst.holes = {
      area: count / (whole.scale * whole.scale),
      share: count / covered,
      view,
      place: placeOf(spot, whole.away[spot], whole, view),
      faces: [whole.turned[spot]],
      picture: pictureOf(whole, open),
      size: SIZE,
    };
  }
  return worst;
}

/** The model as it is drawn from each of `VIEWS` in `frames`, in blocks: share covered, mean color. */
function distantViews(faces, frames, size) {
  const n = size / 4;
  return VIEWS.map((view, v) => {
    const seen = project(faces, view);
    const depth = new Float64Array(size * size).fill(-Infinity);
    const shown = new Int32Array(size * size).fill(-1);
    raster(faces, seen, { size, frame: frames?.[v] ?? seen.frame }, (t, at, z, facing) => {
      if ((facing < 0 && !faces.sheet[t]) || z <= depth[at]) return;
      depth[at] = z;
      shown[at] = t;
    });
    const blocks = new Float32Array(n * n * 4);
    for (let at = 0; at < shown.length; at++) {
      if (shown[at] < 0) continue;
      const to = (Math.floor(at / size / 4) * n + Math.floor((at % size) / 4)) * 4;
      blocks[to]++;
      for (let c = 0; c < 3; c++) blocks[to + 1 + c] += faces.colors[shown[at] * 3 + c];
    }
    for (let i = 0; i < n * n; i++)
      for (let c = 1; c < 4; c++) if (blocks[i * 4]) blocks[i * 4 + c] /= blocks[i * 4];
    return { view, frame: seen.frame, blocks };
  });
}

const fromBothSides = (faces) => ({ ...faces, sheet: new Uint8Array(faces.count).fill(1) });

/**
 * A compare function for the levels of one model. Both are drawn from both sides: a recipe mends faces
 * that look the wrong way only in its levels, and a cliff whose back lies in the hillside has lost
 * nothing. What is open is for `surfaceFaults` to say.
 */
export function levelComparison(master, { size = LEVEL_SIZE } = {}) {
  const reference = distantViews(fromBothSides(master), undefined, size);
  const frames = reference.map(({ frame }) => frame);
  const n = size / 4;
  /**
   * What `level` lost of the master: the share of the master's silhouette that is missing (`shape`) and
   * the share whose color changed (`color`), each in its worst view.
   */
  return (level) => {
    const worst = { shape: { share: 0 }, color: { share: 0 } };
    const views = distantViews(fromBothSides(level), frames, size);
    for (const [v, { view, blocks: is }] of views.entries()) {
      const was = reference[v].blocks;
      const gone = new Uint8Array(n * n);
      const other = new Uint8Array(n * n);
      let solid = 0;
      for (let i = 0; i < n * n; i++) {
        if (was[i * 4] < 12) continue;
        solid++;
        const gap =
          Math.abs(was[i * 4 + 1] - is[i * 4 + 1]) +
          Math.abs(was[i * 4 + 2] - is[i * 4 + 2]) +
          Math.abs(was[i * 4 + 3] - is[i * 4 + 3]);
        if (is[i * 4] < 5) gone[i] = 1;
        else if (gap > OTHER_COLOR) other[i] = 1;
      }
      for (const [name, marks] of [
        ['shape', gone],
        ['color', other],
      ]) {
        const count = marks.reduce((sum, mark) => sum + mark, 0);
        if (count < 3 || count / solid <= worst[name].share) continue;
        const picture = marks.map((mark, i) => (mark ? 2 : was[i * 4] ? 1 : 0));
        worst[name] = { share: count / solid, view, picture, size: n };
      }
    }
    return worst;
  };
}
