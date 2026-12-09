import {
  type LiveryData,
  type LiveryGraphic,
  type LiveryPaint,
  type LiverySlot,
  type LiveryVariant,
  type LiveryZone,
  withLiveryMarkings,
} from '@bendyline/molen-schema';
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';

export interface LiveryVisual {
  readonly warnings: readonly string[];
  /** Restore originals and release only the resources owned by this livery. */
  dispose(): void;
}

type Ring = readonly (readonly [number, number])[];
const ascending = (a: number, b: number): number => a - b;

/**
 * Paint one flat-colored shape (outer ring plus holes, even-odd) into an RGBA buffer region,
 * anti-aliased: four sample rows a pixel, exact horizontal span coverage, straight alpha.
 * `rect` is the destination [x, y, width, height] inside a buffer `stride` pixels wide; the
 * shape's 0..1 coordinates fill the rect with Y up (row 0 at the bottom).
 */
function paintShape(
  bytes: Uint8Array,
  stride: number,
  rect: readonly [number, number, number, number],
  color: string,
  rings: readonly Ring[],
): void {
  const [rx, ry, w, h] = rect;
  const edges: number[] = [];
  let top = -Infinity,
    bottom = Infinity,
    left = Infinity,
    right = -Infinity;
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i] as readonly [number, number],
        b = ring[(i + 1) % ring.length] as readonly [number, number];
      const x0 = a[0] * w,
        y0 = a[1] * h,
        x1 = b[0] * w,
        y1 = b[1] * h;
      left = Math.min(left, x0);
      right = Math.max(right, x0);
      bottom = Math.min(bottom, y0);
      top = Math.max(top, y0);
      if (y0 !== y1) edges.push(x0, y0, x1, y1);
    }
  if (!edges.length) return;
  const c0 = Math.max(0, Math.floor(left)),
    c1 = Math.min(w, Math.ceil(right) + 1),
    r0 = Math.max(0, Math.floor(bottom)),
    r1 = Math.min(h, Math.ceil(top) + 1),
    cw = c1 - c0;
  if (cw <= 0 || r1 <= r0) return;
  const SAMPLES = 4,
    weight = 1 / SAMPLES,
    coverage = new Float32Array(cw),
    crossings: number[] = [];
  const hex = Number.parseInt(color.slice(1), 16),
    red = (hex >> 16) & 255,
    green = (hex >> 8) & 255,
    blue = hex & 255;
  for (let row = r0; row < r1; row++) {
    coverage.fill(0);
    for (let s = 0; s < SAMPLES; s++) {
      const y = row + (s + 0.5) * weight;
      crossings.length = 0;
      for (let e = 0; e < edges.length; e += 4) {
        const x0 = edges[e] as number,
          y0 = edges[e + 1] as number,
          x1 = edges[e + 2] as number,
          y1 = edges[e + 3] as number;
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y))
          crossings.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
      crossings.sort(ascending);
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        const a = Math.max(c0, crossings[k] as number) - c0,
          b = Math.min(c1, crossings[k + 1] as number) - c0;
        if (b <= a) continue;
        const ia = Math.floor(a),
          ib = Math.floor(b);
        if (ia === ib) {
          coverage[ia] = (coverage[ia] as number) + (b - a) * weight;
          continue;
        }
        coverage[ia] = (coverage[ia] as number) + (ia + 1 - a) * weight;
        for (let i = ia + 1; i < ib; i++) coverage[i] = (coverage[i] as number) + weight;
        if (ib < cw) coverage[ib] = (coverage[ib] as number) + (b - ib) * weight;
      }
    }
    for (let i = 0; i < cw; i++) {
      const a = Math.min(1, coverage[i] as number);
      if (a <= 0) continue;
      // Written out per channel: a helper made here would be a new function for every texel.
      const o = ((ry + row) * stride + rx + c0 + i) * 4,
        dstA = (bytes[o + 3] as number) / 255,
        rest = 1 - a,
        outA = a + dstA * rest;
      bytes[o] = Math.round((red * a + (bytes[o] as number) * dstA * rest) / outA);
      bytes[o + 1] = Math.round((green * a + (bytes[o + 1] as number) * dstA * rest) / outA);
      bytes[o + 2] = Math.round((blue * a + (bytes[o + 2] as number) * dstA * rest) / outA);
      bytes[o + 3] = Math.round(outA * 255);
    }
  }
}

/**
 * Spread edge colors into transparent texels so mipmaps do not fringe artwork with black.
 *
 * It runs when a vehicle is built, on the frame's own thread, over an atlas of millions of
 * texels, so it makes no object per texel: one byte a texel records the pass that filled it.
 * A texel is filled from the neighbors that were filled before its pass began, and a filled
 * texel is never written again, so reading the colors in place gives what a copy taken at the
 * start of each pass would. An earlier form took that copy and built a list of four offsets
 * for every transparent texel: boarding an aircraft allocated about 150 MB that way in a
 * second, which a phone's page had no room for.
 */
function dilate(bytes: Uint8Array, width: number, height: number, passes = 3): void {
  const texels = width * height,
    filled = new Uint8Array(texels);
  for (let i = 0, o = 0; i < texels; i++, o += 4)
    if ((bytes[o + 3] as number) > 0 || (bytes[o] as number) > 0) filled[i] = 1;
  for (let pass = 1; pass <= passes; pass++) {
    let any = false;
    for (let y = 0, i = 0; y < height; y++)
      for (let x = 0; x < width; x++, i++) {
        if (filled[i]) continue;
        let r = 0,
          g = 0,
          b = 0,
          n = 0;
        // Right, left, up, down: a neighbor counts when an earlier pass (or the art) filled it.
        for (let side = 0; side < 4; side++) {
          let j = -1;
          if (side === 0) j = x + 1 < width ? i + 1 : -1;
          else if (side === 1) j = x > 0 ? i - 1 : -1;
          else if (side === 2) j = y + 1 < height ? i + width : -1;
          else j = y > 0 ? i - width : -1;
          if (j < 0) continue;
          const from = filled[j] as number;
          if (from === 0 || from > pass) continue;
          const q = j * 4;
          r += bytes[q] as number;
          g += bytes[q + 1] as number;
          b += bytes[q + 2] as number;
          n++;
        }
        if (!n) continue;
        // Alpha stays 0; the color is what the mipmaps blend toward.
        const o = i * 4;
        bytes[o] = Math.max(1, Math.round(r / n));
        bytes[o + 1] = Math.round(g / n);
        bytes[o + 2] = Math.round(b / n);
        filled[i] = pass + 1;
        any = true;
      }
    if (!any) break;
  }
}

function paintGraphic(
  bytes: Uint8Array,
  stride: number,
  rect: readonly [number, number, number, number],
  graphic: LiveryGraphic,
): void {
  for (const shape of graphic.shapes)
    paintShape(bytes, stride, rect, shape.color, [shape.points, ...(shape.holes ?? [])]);
}

function textureFrom(bytes: Uint8Array, width: number, height = width): THREE.DataTexture {
  const texture = new THREE.DataTexture(bytes, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Flat vector artwork, including outlined text; no browser fonts or image downloads. */
export function liveryGraphicTexture(graphic: LiveryGraphic, size = 256): THREE.DataTexture {
  const bytes = new Uint8Array(size * size * 4);
  paintGraphic(bytes, size, [0, 0, size, size], graphic);
  dilate(bytes, size, size);
  return textureFrom(bytes, size);
}

/** Tileable value noise on a period-`cells` lattice, smoothstep interpolated, in [0, 1). */
function tileNoise(seed: number, cells: number): (u: number, v: number) => number {
  const hash = (x: number, y: number): number => {
    let h = Math.imul((x & (cells - 1)) + 131 * (y & (cells - 1)), 374761393) ^ seed;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  return (u, v) => {
    const fx = u * cells,
      fy = v * cells,
      ix = Math.floor(fx),
      iy = Math.floor(fy);
    let a = fx - ix,
      b = fy - iy;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), a),
      THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), a),
      b,
    );
  };
}

/** One scalar field per texel, then colors by quantile so every color gets an equal share. */
function camouflagePixels(
  pattern: NonNullable<LiveryPaint['camouflage']>,
  size: number,
): Uint8Array {
  const field = new Float32Array(size * size);
  const style = pattern.style ?? 'blotch';
  if (style === 'splinter') {
    // Tileable Voronoi on a jittered 6 x 6 lattice: straight-edged, angular shards.
    const n = 6,
      sites: [number, number, number][] = [];
    const rand = tileNoise(pattern.seed ^ 0x9e3779b9, 64);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++)
        sites.push([
          (i + 0.15 + 0.7 * rand((i * 7 + 1) / 64, (j * 5 + 3) / 64)) / n,
          (j + 0.15 + 0.7 * rand((i * 3 + 5) / 64, (j * 11 + 7) / 64)) / n,
          rand((i * 13 + 9) / 64, (j * 17 + 2) / 64),
        ]);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const u = (x + 0.5) / size,
          v = (y + 0.5) / size;
        let best = Infinity,
          value = 0;
        for (const [sx, sy, sv] of sites) {
          let dx = Math.abs(u - sx),
            dy = Math.abs(v - sy);
          dx = Math.min(dx, 1 - dx);
          dy = Math.min(dy, 1 - dy);
          // An anisotropic metric leans the cells into long splinters.
          const d = dx * dx * 0.45 + dy * dy * 1.6 + dx * dy * 0.9;
          if (d < best) {
            best = d;
            value = sv;
          }
        }
        field[y * size + x] = value;
      }
  } else {
    const low = tileNoise(pattern.seed, 4),
      mid = tileNoise(pattern.seed ^ 0x5bd1e995, 8),
      fine = tileNoise(pattern.seed ^ 0x27d4eb2f, 16),
      warpU = tileNoise(pattern.seed ^ 0x165667b1, 4),
      warpV = tileNoise(pattern.seed ^ 0x85ebca6b, 4);
    const grid = style === 'digital' ? Math.max(8, size / 24) : 0;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let u = (x + 0.5) / size,
          v = (y + 0.5) / size;
        if (grid) {
          u = (Math.floor(u * grid) + 0.5) / grid;
          v = (Math.floor(v * grid) + 0.5) / grid;
        }
        // Domain warp bends the patches into organic, irregular outlines.
        const wu = u + 0.12 * (warpU(u, v) - 0.5),
          wv = v + 0.12 * (warpV(u, v) - 0.5);
        const wrap = (t: number): number => t - Math.floor(t);
        field[y * size + x] =
          0.6 * low(wrap(wu), wrap(wv)) +
          0.3 * mid(wrap(wu), wrap(wv)) +
          0.1 * fine(wrap(wu), wrap(wv));
      }
  }
  const sorted = Float32Array.from(field).sort();
  const count = pattern.colors.length;
  const thresholds = Array.from(
    { length: count - 1 },
    (_, k) => sorted[Math.floor(((k + 1) * sorted.length) / count)] as number,
  );
  const colors = pattern.colors.map((c) => Number.parseInt(c.slice(1), 16));
  const bytes = new Uint8Array(size * size * 4);
  for (let i = 0; i < field.length; i++) {
    let k = 0;
    while (k < thresholds.length && (field[i] as number) >= (thresholds[k] as number)) k++;
    const hex = colors[k] as number;
    bytes[i * 4] = (hex >> 16) & 255;
    bytes[i * 4 + 1] = (hex >> 8) & 255;
    bytes[i * 4 + 2] = hex & 255;
    bytes[i * 4 + 3] = 255;
  }
  return bytes;
}

interface Shared<T> {
  value: T;
  refs: number;
  release(): void;
}
/** Instances of one model share their livery textures: per recipe object, reference counted. */
const camouflageCache = new WeakMap<object, Map<number, Shared<THREE.DataTexture>>>();
function sharedCamouflage(
  pattern: NonNullable<LiveryPaint['camouflage']>,
  channel: number,
): Shared<THREE.DataTexture> {
  let byChannel = camouflageCache.get(pattern);
  if (!byChannel) {
    byChannel = new Map();
    camouflageCache.set(pattern, byChannel);
  }
  let entry = byChannel.get(channel);
  if (!entry) {
    const size = 256,
      texture = textureFrom(camouflagePixels(pattern, size), size);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.channel = channel;
    texture.repeat.setScalar(pattern.scale);
    const map = byChannel;
    const created: Shared<THREE.DataTexture> = {
      value: texture,
      refs: 0,
      release() {
        if (--created.refs > 0) return;
        texture.dispose();
        map.delete(channel);
      },
    };
    entry = created;
    byChannel.set(channel, entry);
  }
  entry.refs++;
  return entry;
}

interface Atlas {
  texture: THREE.DataTexture;
  material: THREE.MeshStandardMaterial;
  /** Atlas rectangle per marking, in texels: x, y, width, height, and the atlas size. */
  rects: [number, number, number, number][];
  width: number;
  height: number;
}
const atlasCache = new WeakMap<LiveryVariant, Map<string, Shared<Atlas>>>();
const PIXELS_PER_METRE = 300,
  MAX_RECT = 2048,
  MAX_ATLAS = 2048,
  PAD = 2;

/** Pack a variant's markings by their projectors' size in metres; identical art shares texels. */
function sharedAtlas(
  variant: LiveryVariant,
  graphics: readonly LiveryGraphic[],
  metres: readonly [number, number][],
): Shared<Atlas> {
  const key = metres.map(([w, h]) => `${w.toFixed(3)}x${h.toFixed(3)}`).join(',');
  let byKey = atlasCache.get(variant);
  if (!byKey) {
    byKey = new Map();
    atlasCache.set(variant, byKey);
  }
  const cached = byKey.get(key);
  if (cached) {
    cached.refs++;
    return cached;
  }
  let ppm = PIXELS_PER_METRE;
  let layout: { rects: [number, number, number, number][]; width: number; height: number };
  for (;;) {
    const sizes: [number, number][] = metres.map(([w, h]) => {
      const fit = Math.min(1, MAX_RECT / Math.max(w * ppm, h * ppm));
      return [Math.max(8, Math.round(w * ppm * fit)), Math.max(8, Math.round(h * ppm * fit))];
    });
    // One texel rectangle per distinct (art, size); shelf packing, tallest first.
    const idOf = (i: number): string => {
      const [w, h] = sizes[i] as [number, number];
      return `${graphics.indexOf(graphics[i] as LiveryGraphic)}:${w}x${h}`;
    };
    const unique = new Map<string, number>();
    for (let i = 0; i < sizes.length; i++) if (!unique.has(idOf(i))) unique.set(idOf(i), i);
    const order = [...unique.values()].sort(
      (a, b) => (sizes[b] as [number, number])[1] - (sizes[a] as [number, number])[1],
    );
    const padded = (i: number): [number, number] => {
      const [w, h] = sizes[i] as [number, number];
      return [w + 2 * PAD, h + 2 * PAD];
    };
    let width = 256;
    while (width < Math.max(...order.map((i) => padded(i)[0]))) width *= 2;
    const area = order.reduce((sum, i) => sum + padded(i)[0] * padded(i)[1], 0);
    while (width < MAX_ATLAS && width * width < area) width *= 2;
    const placed = new Map<number, [number, number, number, number]>();
    let x = 0,
      y = 0,
      shelf = 0;
    for (const i of order) {
      const [pw, ph] = padded(i);
      if (x + pw > width) {
        x = 0;
        y += shelf;
        shelf = 0;
      }
      const [w, h] = sizes[i] as [number, number];
      placed.set(i, [x + PAD, y + PAD, w, h]);
      x += pw;
      shelf = Math.max(shelf, ph);
    }
    const height = Math.max(4, Math.ceil((y + shelf) / 4) * 4);
    if (height <= MAX_ATLAS || ppm < 8) {
      layout = {
        width,
        height: Math.min(height, MAX_ATLAS),
        rects: sizes.map(
          (_, i) => placed.get(unique.get(idOf(i)) as number) as [number, number, number, number],
        ),
      };
      break;
    }
    ppm *= Math.sqrt(MAX_ATLAS / height) * 0.95;
  }
  const bytes = new Uint8Array(layout.width * layout.height * 4);
  const painted = new Set<string>();
  layout.rects.forEach((rect, i) => {
    const id = `${rect.join(',')}`;
    if (painted.has(id)) return;
    painted.add(id);
    paintGraphic(bytes, layout.width, rect, graphics[i] as LiveryGraphic);
  });
  dilate(bytes, layout.width, layout.height);
  const texture = textureFrom(bytes, layout.width, layout.height);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  material.name = `livery:${variant.id}`;
  const map = byKey;
  const entry: Shared<Atlas> = {
    value: { texture, material, ...layout },
    refs: 1,
    release() {
      if (--entry.refs > 0) return;
      texture.dispose();
      material.dispose();
      map.delete(key);
    },
  };
  byKey.set(key, entry);
  return entry;
}

const materialsOf = (mesh: THREE.Mesh): THREE.Material[] =>
  Array.isArray(mesh.material) ? mesh.material : [mesh.material];
// Remember bind-pose matrices across selections, even after a door/control surface has moved.
const restMatrices = new WeakMap<THREE.Object3D, Map<THREE.Mesh, THREE.Matrix4>>();

/**
 * How far a marking stands off the skin, in model meters. A marking is cut from the skin's own
 * triangles and carried back into its mesh's frame, so its depth matches the skin's only to
 * rounding. Polygon offset hides that with an ordinary depth buffer. It does nothing under the
 * logarithmic depth buffer that viewers use on fixed-point depth hardware, because there the
 * shader writes the depth. There the two fought in speckles that crawled as the camera moved.
 * Two millimeters stays clear of a 24-bit logarithmic depth step out to about 2.5 km (a step is
 * about 8e-7 of the distance), and is too small to see.
 */
const MARKING_LIFT = 0.002;

/** Move a projected marking off the surface along its normals (model space, outward). */
function liftOffSurface(decal: THREE.BufferGeometry): void {
  const position = decal.getAttribute('position'),
    normal = decal.getAttribute('normal');
  for (let i = 0; i < position.count; i++)
    position.setXYZ(
      i,
      position.getX(i) + normal.getX(i) * MARKING_LIFT,
      position.getY(i) + normal.getY(i) * MARKING_LIFT,
      position.getZ(i) + normal.getZ(i) * MARKING_LIFT,
    );
}

/**
 * How far past a face of a marking's projector box all three corners of a triangle must lie, in
 * meters, before it is left out of the projection. DecalGeometry cuts a triangle only within its
 * own corners, to rounding, so one wholly past a face by more than this leaves it no piece.
 */
const PROJECTOR_MARGIN = 1e-6;

/**
 * Whether a triangle (the nine coordinates of `positions` from `first`) lies wholly past one face
 * of a marking's projector box: `inverse` carries the model's frame into the projector's, where
 * the box is `half` either side of the origin on each axis. DecalGeometry would clip such a
 * triangle away to nothing, so leaving it out changes no vertex it makes, while sparing it the
 * work: its clipping copies every triangle it is given, and a marking covers a small part of a
 * fuselage. The projector's frame is a turn and a shift of the model's, so `inverse` is affine.
 */
function beyondProjector(
  positions: Float32Array,
  first: number,
  inverse: THREE.Matrix4,
  half: readonly [number, number, number],
): boolean {
  const e = inverse.elements;
  // A bit per face, +x -x +y -y +z -z: those all the corners so far lie past.
  let past = 0b111111;
  for (let k = first; k < first + 9 && past !== 0; k += 3) {
    const x = positions[k] as number,
      y = positions[k + 1] as number,
      z = positions[k + 2] as number;
    const lx =
        (e[0] as number) * x + (e[4] as number) * y + (e[8] as number) * z + (e[12] as number),
      ly = (e[1] as number) * x + (e[5] as number) * y + (e[9] as number) * z + (e[13] as number),
      lz = (e[2] as number) * x + (e[6] as number) * y + (e[10] as number) * z + (e[14] as number);
    let faces = 0;
    if (lx - half[0] > PROJECTOR_MARGIN) faces |= 1;
    if (-lx - half[0] > PROJECTOR_MARGIN) faces |= 2;
    if (ly - half[1] > PROJECTOR_MARGIN) faces |= 4;
    if (-ly - half[1] > PROJECTOR_MARGIN) faces |= 8;
    if (lz - half[2] > PROJECTOR_MARGIN) faces |= 16;
    if (-lz - half[2] > PROJECTOR_MARGIN) faces |= 32;
    past &= faces;
  }
  return past !== 0;
}

/**
 * How far past a face of a projector box a mesh's box must lie, in meters, to pass over the mesh.
 * Wider than PROJECTOR_MARGIN: the box is taken from the mesh's own vertices before they are
 * carried into the model's frame and stored at 32 bits, which moves them by micrometers.
 */
const PROJECTOR_MESH_MARGIN = 1e-3;

/** Whether all of `box` (the model's frame) lies past one face of a projector box; see beyondProjector. */
function boxBeyondProjector(
  box: THREE.Box3,
  inverse: THREE.Matrix4,
  half: readonly [number, number, number],
  local: THREE.Vector3,
): boolean {
  if (box.isEmpty()) return true;
  let past = 0b111111;
  for (let k = 0; k < 8 && past !== 0; k++) {
    local
      .set(
        k & 1 ? box.max.x : box.min.x,
        k & 2 ? box.max.y : box.min.y,
        k & 4 ? box.max.z : box.min.z,
      )
      .applyMatrix4(inverse);
    let faces = 0;
    if (local.x - half[0] > PROJECTOR_MESH_MARGIN) faces |= 1;
    if (-local.x - half[0] > PROJECTOR_MESH_MARGIN) faces |= 2;
    if (local.y - half[1] > PROJECTOR_MESH_MARGIN) faces |= 4;
    if (-local.y - half[1] > PROJECTOR_MESH_MARGIN) faces |= 8;
    if (local.z - half[2] > PROJECTOR_MESH_MARGIN) faces |= 16;
    if (-local.z - half[2] > PROJECTOR_MESH_MARGIN) faces |= 32;
    past &= faces;
  }
  return past !== 0;
}

/**
 * Extract just a slot's triangles, including material arrays with geometry groups.
 *
 * Markings ask for it once for each mesh they land on, so it reads the authored geometry in
 * place (through its index when it has one) and writes two arrays of the exact size. It does not
 * copy the whole geometry un-indexed first, nor collect in lists that grow.
 */
function surfaceGeometry(mesh: THREE.Mesh, names: Set<string>): THREE.BufferGeometry {
  const source = mesh.geometry,
    index = source.index,
    p = source.getAttribute('position'),
    n = source.getAttribute('normal') as THREE.BufferAttribute | undefined;
  const drawn = index ? index.count : p.count;
  const materials = materialsOf(mesh),
    groups = Array.isArray(mesh.material)
      ? source.groups
      : [{ start: 0, count: drawn, materialIndex: 0 }];
  let count = 0;
  for (const group of groups)
    if (names.has(materials[group.materialIndex ?? 0]?.name ?? ''))
      count += Math.max(0, Math.min(drawn, group.start + group.count) - group.start);
  const positions = new Float32Array(count * 3),
    normals = n ? new Float32Array(count * 3) : undefined;
  let o = 0;
  for (const group of groups) {
    if (!names.has(materials[group.materialIndex ?? 0]?.name ?? '')) continue;
    for (let i = group.start; i < Math.min(drawn, group.start + group.count); i++, o += 3) {
      const vertex = index ? index.getX(i) : i;
      positions[o] = p.getX(vertex);
      positions[o + 1] = p.getY(vertex);
      positions[o + 2] = p.getZ(vertex);
      if (n && normals) {
        normals[o] = n.getX(vertex);
        normals[o + 1] = n.getY(vertex);
        normals[o + 2] = n.getZ(vertex);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (normals?.length) geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  else geometry.computeVertexNormals();
  return geometry;
}

/**
 * Grow a slot's bounds by its triangles carried into the model's frame, as `surfaceGeometry`
 * then `applyMatrix4` and `computeBoundingBox` would find them, without building that copy:
 * each coordinate is rounded to 32 bits where the copy would have stored it.
 */
function expandSurfaceBounds(
  bounds: THREE.Box3,
  mesh: THREE.Mesh,
  names: ReadonlySet<string>,
  toRoot: THREE.Matrix4,
): void {
  const source = mesh.geometry,
    index = source.index,
    p = source.getAttribute('position');
  const drawn = index ? index.count : p.count;
  const materials = materialsOf(mesh),
    groups = Array.isArray(mesh.material)
      ? source.groups
      : [{ start: 0, count: drawn, materialIndex: 0 }];
  const point = new THREE.Vector3();
  for (const group of groups) {
    if (!names.has(materials[group.materialIndex ?? 0]?.name ?? '')) continue;
    for (let i = group.start; i < Math.min(drawn, group.start + group.count); i++) {
      const vertex = index ? index.getX(i) : i;
      point
        .set(Math.fround(p.getX(vertex)), Math.fround(p.getY(vertex)), Math.fround(p.getZ(vertex)))
        .applyMatrix4(toRoot);
      bounds.expandByPoint(
        point.set(Math.fround(point.x), Math.fround(point.y), Math.fround(point.z)),
      );
    }
  }
}

const THIRD = 1 / 3;
/** A whole triangle in barycentric weights: each corner's own weight 1, the others' 0. */
const WHOLE = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

/** Numbers pushed three at a time: one polygon's corners in barycentric weights. */
class Corners {
  data = new Float64Array(3 * 16);
  length = 0;
  push(w0: number, w1: number, w2: number): void {
    if (this.length + 3 > this.data.length) {
      const grown = new Float64Array(this.data.length * 2);
      grown.set(this.data);
      this.data = grown;
    }
    this.data[this.length++] = w0;
    this.data[this.length++] = w1;
    this.data[this.length++] = w2;
  }
}

/**
 * Polygons in barycentric weights, as `splitZones` clips a triangle into them plane by plane:
 * polygon `i` has `sizes[i]` corners from number `starts[i]` of `corners`, for `i < count`.
 */
class Pieces {
  corners = new Float64Array(3 * 64);
  used = 0;
  starts = new Int32Array(16);
  sizes = new Int32Array(16);
  count = 0;
  clear(): void {
    this.used = 0;
    this.count = 0;
  }
  /** Add the polygon in the first `length` numbers of `from`. */
  add(from: Float64Array, length: number): void {
    if (this.used + length > this.corners.length) {
      const grown = new Float64Array(Math.max(this.corners.length * 2, this.used + length));
      grown.set(this.corners);
      this.corners = grown;
    }
    if (this.count === this.starts.length) {
      const starts = new Int32Array(this.count * 2),
        sizes = new Int32Array(this.count * 2);
      starts.set(this.starts);
      sizes.set(this.sizes);
      this.starts = starts;
      this.sizes = sizes;
    }
    for (let i = 0; i < length; i++) this.corners[this.used + i] = from[i] as number;
    this.starts[this.count] = this.used;
    this.sizes[this.count] = length / 3;
    this.count++;
    this.used += length;
  }
}

/** One output material's vertices in `splitZones`: every attribute's components, interleaved. */
class VertexRun {
  data: Float32Array;
  length = 0;
  constructor(readonly stride: number) {
    this.data = new Float32Array(stride * 192);
  }
  /** Room for one more vertex; returns where it starts. */
  next(): number {
    if (this.length + this.stride > this.data.length) {
      const grown = new Float32Array(this.data.length * 2);
      grown.set(this.data);
      this.data = grown;
    }
    const at = this.length;
    this.length += this.stride;
    return at;
  }
}

/**
 * Split a mesh's slot triangles exactly along every zone plane and give each piece the color of
 * the last zone containing it. Planes live in the slot's bounds normalized to 0..1 per axis.
 * Pieces carry every vertex attribute, interpolated; other materials' triangles pass through.
 * Zone materials are appended, so existing material indices keep their meaning.
 *
 * It runs as an aircraft or vehicle is built, on the frame's thread, for every parked airliner a
 * host spawns. It reads the authored geometry in place, through its index, and writes each output
 * material's vertices into one growing array; a triangle no plane crosses (most of them) makes no
 * object at all. An earlier form copied the geometry un-indexed and built arrays per corner and
 * per piece: an airliner's paint took 100-240 ms a spawn that way (2026-12-08, KLAS apron).
 * The arithmetic is unchanged, so the result is the same to the bit.
 */
function splitZones(
  mesh: THREE.Mesh,
  names: ReadonlySet<string>,
  zones: readonly LiveryZone[],
  bounds: THREE.Box3,
  toRoot: THREE.Matrix4,
  zoneMaterial: (source: THREE.Material, zone: number) => THREE.Material,
): THREE.BufferGeometry {
  const source = mesh.geometry,
    index = source.index;
  const p = source.getAttribute('position');
  const drawn = index ? index.count : p.count;
  const materials = [...materialsOf(mesh)];
  const groups =
    Array.isArray(mesh.material) && source.groups.length
      ? source.groups
      : [{ start: 0, count: drawn, materialIndex: 0 }];
  const names2 = Object.keys(source.attributes);
  const attrs = names2.map((n) => source.getAttribute(n) as THREE.BufferAttribute);
  const min = bounds.min,
    extent = bounds.getSize(new THREE.Vector3());
  const span = (v: number): number => (Math.abs(v) < 1e-9 ? 1 : v);
  const planes = zones.flatMap((zone) =>
    zone.planes.map((plane) => ({
      n: [
        plane.normal[0] / span(extent.x),
        plane.normal[1] / span(extent.y),
        plane.normal[2] / span(extent.z),
      ] as const,
      d:
        plane.offset +
        (plane.normal[0] * min.x) / span(extent.x) +
        (plane.normal[1] * min.y) / span(extent.y) +
        (plane.normal[2] * min.z) / span(extent.z),
    })),
  );
  // Each zone's [first plane, plane count] in the flat plane list.
  const zoneRanges = zones.map(
    (zone, z) =>
      [zones.slice(0, z).reduce((s, zz) => s + zz.planes.length, 0), zone.planes.length] as const,
  );
  // Each (source material, zone)'s appended material, by `material * zones.length + zone`.
  const extraIndex = new Map<number, number>();
  // Every attribute's components of a corner, in attribute order: what the output interleaves.
  const stride = attrs.reduce((sum, a) => sum + a.itemSize, 0);
  const corners = [new Float64Array(stride), new Float64Array(stride), new Float64Array(stride)];
  const read = (vertex: number, into: Float64Array): void => {
    let o = 0;
    for (const a of attrs)
      for (let c = 0; c < a.itemSize; c++) into[o++] = a.getComponent(vertex, c);
  };
  // Triangles by output material; listing them material by material is the stable sort by
  // material the earlier form made of one list.
  const runs: VertexRun[] = [];
  const runOf = (material: number): VertexRun => {
    let run = runs[material];
    if (run === undefined) {
      run = new VertexRun(stride);
      runs[material] = run;
    }
    return run;
  };
  const [c0, c1, c2] = corners as [Float64Array, Float64Array, Float64Array];
  const copyCorner = (run: VertexRun, corner: Float64Array): void => {
    const at = run.next();
    run.data.set(corner, at);
  };
  // A corner interpolated by barycentric weights, as `w0 * a + w1 * b + w2 * c` per component.
  const mixCorner = (run: VertexRun, w0: number, w1: number, w2: number): void => {
    const at = run.next(),
      data = run.data;
    for (let c = 0; c < stride; c++)
      data[at + c] = w0 * (c0[c] as number) + w1 * (c1[c] as number) + w2 * (c2[c] as number);
  };
  const zoneFor = (materialIndex: number, zone: number, material: THREE.Material): number => {
    if (zone < 0) return materialIndex;
    const id = materialIndex * zones.length + zone;
    let extra = extraIndex.get(id);
    if (extra === undefined) {
      extra = materials.length;
      materials.push(zoneMaterial(material, zone));
      extraIndex.set(id, extra);
    }
    return extra;
  };
  const planeCount = planes.length;
  const plane = new Float64Array(planeCount * 4);
  planes.forEach((q, k) => {
    plane[k * 4] = q.n[0];
    plane[k * 4 + 1] = q.n[1];
    plane[k * 4 + 2] = q.n[2];
    plane[k * 4 + 3] = q.d;
  });
  // Each plane's value at the three corners, plane by plane, and whether it crosses the triangle.
  const values = new Float64Array(planeCount * 3),
    crosses = new Uint8Array(planeCount);
  const ra = new THREE.Vector3(),
    rb = new THREE.Vector3(),
    rc = new THREE.Vector3();
  // The last zone whose planes all have a piece's centre (barycentric weights) on their side.
  const zoneAt = (m0: number, m1: number, m2: number): number => {
    let zone = -1;
    for (let z = 0; z < zoneRanges.length; z++) {
      const [first, count] = zoneRanges[z] as readonly [number, number];
      let within = true;
      for (let k = first; k < first + count && within; k++)
        within =
          m0 * (values[k * 3] as number) +
            m1 * (values[k * 3 + 1] as number) +
            m2 * (values[k * 3 + 2] as number) >=
          0;
      if (within) zone = z;
    }
    return zone;
  };
  const piecesA = new Pieces(),
    piecesB = new Pieces(),
    inside = new Corners(),
    outside = new Corners();
  for (const group of groups) {
    const materialIndex = group.materialIndex ?? 0,
      material = materials[materialIndex] as THREE.Material;
    const painted = names.has(material.name);
    const end = Math.min(drawn, group.start + group.count);
    for (let i = group.start; i + 2 < end; i += 3) {
      const a = index ? index.getX(i) : i,
        b = index ? index.getX(i + 1) : i + 1,
        c = index ? index.getX(i + 2) : i + 2;
      read(a, c0);
      read(b, c1);
      read(c, c2);
      if (!painted) {
        const run = runOf(materialIndex);
        copyCorner(run, c0);
        copyCorner(run, c1);
        copyCorner(run, c2);
        continue;
      }
      ra.fromBufferAttribute(p, a).applyMatrix4(toRoot);
      rb.fromBufferAttribute(p, b).applyMatrix4(toRoot);
      rc.fromBufferAttribute(p, c).applyMatrix4(toRoot);
      let crossed = false;
      for (let k = 0; k < planeCount; k++) {
        const nx = plane[k * 4] as number,
          ny = plane[k * 4 + 1] as number,
          nz = plane[k * 4 + 2] as number,
          d = plane[k * 4 + 3] as number;
        const fa = nx * ra.x + ny * ra.y + nz * ra.z - d,
          fb = nx * rb.x + ny * rb.y + nz * rb.z - d,
          fc = nx * rc.x + ny * rc.y + nz * rc.z - d;
        values[k * 3] = fa;
        values[k * 3 + 1] = fb;
        values[k * 3 + 2] = fc;
        // A corner's own weight is 1 and the others' 0, so its value is the plane's there.
        const crossing = fa >= 0 !== fb >= 0 || fb >= 0 !== fc >= 0;
        crosses[k] = crossing ? 1 : 0;
        if (crossing) crossed = true;
      }
      if (!crossed) {
        // Whole: its centre is a third of each corner, its corners its own.
        const run = runOf(zoneFor(materialIndex, zoneAt(THIRD, THIRD, THIRD), material));
        mixCorner(run, 1, 0, 0);
        mixCorner(run, 0, 1, 0);
        mixCorner(run, 0, 0, 1);
        continue;
      }
      // Clip in barycentric weights: each plane function is linear in them. Each piece splits
      // into the part on the plane's side and the part off it, in that order. A plane that
      // leaves the triangle's corners on one side leaves every piece whole: cuts keep weights
      // within 0..1, so a piece's corners take the sign the triangle's all share.
      let pieces = piecesA,
        next = piecesB;
      pieces.clear();
      pieces.add(WHOLE, 9);
      for (let k = 0; k < planeCount; k++) {
        if (crosses[k] === 0) continue;
        const f0 = values[k * 3] as number,
          f1 = values[k * 3 + 1] as number,
          f2 = values[k * 3 + 2] as number;
        next.clear();
        const w = pieces.corners;
        for (let piece = 0; piece < pieces.count; piece++) {
          const start = pieces.starts[piece] as number,
            size = pieces.sizes[piece] as number;
          inside.length = 0;
          outside.length = 0;
          for (let j = 0; j < size; j++) {
            const a = start + j * 3,
              b = start + ((j + 1) % size) * 3;
            const a0 = w[a] as number,
              a1 = w[a + 1] as number,
              a2 = w[a + 2] as number,
              b0 = w[b] as number,
              b1 = w[b + 1] as number,
              b2 = w[b + 2] as number;
            const fa = a0 * f0 + a1 * f1 + a2 * f2,
              fb = b0 * f0 + b1 * f1 + b2 * f2;
            (fa >= 0 ? inside : outside).push(a0, a1, a2);
            if (fa >= 0 !== fb >= 0) {
              const t = fa / (fa - fb),
                c0 = a0 + (b0 - a0) * t,
                c1 = a1 + (b1 - a1) * t,
                c2 = a2 + (b2 - a2) * t;
              inside.push(c0, c1, c2);
              outside.push(c0, c1, c2);
            }
          }
          if (inside.length >= 9) next.add(inside.data, inside.length);
          if (outside.length >= 9) next.add(outside.data, outside.length);
        }
        const done = pieces;
        pieces = next;
        next = done;
      }
      const w = pieces.corners;
      for (let piece = 0; piece < pieces.count; piece++) {
        const start = pieces.starts[piece] as number,
          size = pieces.sizes[piece] as number;
        let s0 = 0,
          s1 = 0,
          s2 = 0;
        for (let j = start; j < start + size * 3; j += 3) {
          s0 = s0 + (w[j] as number);
          s1 = s1 + (w[j + 1] as number);
          s2 = s2 + (w[j + 2] as number);
        }
        const run = runOf(
          zoneFor(materialIndex, zoneAt(s0 / size, s1 / size, s2 / size), material),
        );
        // A fan from the first corner.
        for (let t = 1; t + 1 < size; t++) {
          const b = start + t * 3,
            c = b + 3;
          mixCorner(run, w[start] as number, w[start + 1] as number, w[start + 2] as number);
          mixCorner(run, w[b] as number, w[b + 1] as number, w[b + 2] as number);
          mixCorner(run, w[c] as number, w[c + 1] as number, w[c + 2] as number);
        }
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  const vertices = runs.reduce((sum, run) => sum + (run ? run.length / stride : 0), 0);
  let offset = 0;
  attrs.forEach((attribute, a) => {
    const size = attribute.itemSize,
      array = new Float32Array(vertices * size);
    let o = 0;
    for (const run of runs) {
      if (run === undefined) continue;
      const data = run.data;
      for (let at = offset; at < run.length; at += stride)
        for (let c = 0; c < size; c++) array[o++] = data[at + c] as number;
    }
    const result = new THREE.BufferAttribute(array, size);
    if (names2[a] === 'normal') {
      const n = new THREE.Vector3();
      for (let i = 0; i < result.count; i++) {
        n.fromBufferAttribute(result, i).normalize();
        result.setXYZ(i, n.x, n.y, n.z);
      }
    }
    geometry.setAttribute(names2[a] as string, result);
    offset += size;
  });
  let start = 0;
  runs.forEach((run, material) => {
    if (run === undefined || run.length === 0) return;
    const count = run.length / stride;
    geometry.addGroup(start, count, material);
    start += count;
  });
  mesh.material = materials;
  return geometry;
}

function projectPaint(
  mesh: THREE.Mesh,
  bounds: THREE.Box3,
  transform: THREE.Matrix4,
  names: readonly string[],
  channel: number,
): THREE.BufferGeometry {
  const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  const attribute = channel === 0 ? 'uv' : `uv${channel}`;
  const p = geometry.getAttribute('position'),
    uv = geometry.getAttribute(attribute)
      ? Float32Array.from(geometry.getAttribute(attribute).array)
      : new Float32Array(p.count * 2);
  const selected = new Uint8Array(p.count);
  if (!Array.isArray(mesh.material)) selected.fill(1);
  else
    for (const group of geometry.groups) {
      if (!names.includes(mesh.material[group.materialIndex ?? 0]?.name ?? '')) continue;
      selected.fill(1, group.start, Math.min(p.count, group.start + group.count));
    }
  const extent = bounds.getSize(new THREE.Vector3()),
    scale = Math.max(extent.x, extent.y, extent.z, 0.001);
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    if (!selected[i]) continue;
    a.fromBufferAttribute(p, i).applyMatrix4(transform);
    b.fromBufferAttribute(p, i + 1).applyMatrix4(transform);
    c.fromBufferAttribute(p, i + 2).applyMatrix4(transform);
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const axis =
      Math.abs(normal.y) >= Math.max(Math.abs(normal.x), Math.abs(normal.z))
        ? 'y'
        : Math.abs(normal.x) > Math.abs(normal.z)
          ? 'x'
          : 'z';
    for (const [j, point] of [a, b, c].entries()) {
      uv[(i + j) * 2] =
        ((axis === 'x' ? point.z : point.x) - (axis === 'x' ? bounds.min.z : bounds.min.x)) / scale;
      uv[(i + j) * 2 + 1] =
        ((axis === 'y' ? point.z : point.y) - (axis === 'y' ? bounds.min.z : bounds.min.y)) / scale;
    }
  }
  geometry.setAttribute(attribute, new THREE.BufferAttribute(uv, 2));
  return geometry;
}

/**
 * A paint's clear lacquer: the slot's clone becomes a physical material with a clearcoat (three
 * draws it as a second, glossy layer over the paint). Without one, the clone is returned as is.
 */
function lacquered(
  material: THREE.Material,
  clearcoat: number | undefined,
  roughness: number | undefined,
): THREE.Material {
  if (clearcoat === undefined || !(clearcoat > 0)) return material;
  const standard = material as THREE.MeshStandardMaterial;
  if (standard.isMeshStandardMaterial !== true) return material;
  let physical = material as THREE.MeshPhysicalMaterial;
  if (physical.isMeshPhysicalMaterial !== true) {
    physical = new THREE.MeshPhysicalMaterial();
    // The standard half only: a physical copy would read clearcoat and sheen from the source.
    THREE.MeshStandardMaterial.prototype.copy.call(physical, standard);
    physical.defines = { STANDARD: '', PHYSICAL: '' };
    standard.dispose();
  }
  physical.clearcoat = clearcoat;
  physical.clearcoatRoughness = roughness ?? 0.1;
  physical.needsUpdate = true;
  return physical;
}

/** Apply to an instance, never a cache template. Does not mutate shared materials or geometry. */
export function applyLivery(model: THREE.Object3D, recipe: LiveryData): LiveryVisual {
  // A host's role markings (`markings`, placed by the type's `roles`) join the variant's own.
  const data = withLiveryMarkings(recipe);
  const variant = data.variants.find((v) => v.id === data.selected);
  if (!variant) throw new Error(`Unknown livery: ${data.selected}`);
  const warnings: string[] = [];
  const originals = new Map<
    THREE.Mesh,
    { material: THREE.Mesh['material']; geometry: THREE.BufferGeometry }
  >();
  const materials = new Set<THREE.Material>(),
    geometries = new Set<THREE.BufferGeometry>(),
    shared: Shared<unknown>[] = [];
  const decals: THREE.Mesh[] = [];
  const remember = (mesh: THREE.Mesh): void => {
    if (!originals.has(mesh))
      originals.set(mesh, { material: mesh.material, geometry: mesh.geometry });
  };
  // A slot can rewrite a mesh's geometry more than once (zones, then camouflage UVs); only the
  // authored geometry is kept for restoring, intermediate copies are released at once.
  const replaceGeometry = (mesh: THREE.Mesh, next: THREE.BufferGeometry): void => {
    const previous = mesh.geometry;
    mesh.geometry = next;
    geometries.add(next);
    if (previous !== originals.get(mesh)?.geometry && geometries.delete(previous))
      previous.dispose();
  };
  model.updateWorldMatrix(true, true);
  const rootInverse = model.matrixWorld.clone().invert();
  let rest = restMatrices.get(model);
  if (!rest) {
    rest = new Map();
    model.traverse((object) => {
      if (object instanceof THREE.Mesh)
        rest?.set(object, rootInverse.clone().multiply(object.matrixWorld));
    });
    restMatrices.set(model, rest);
  }
  const matrix = (mesh: THREE.Mesh): THREE.Matrix4 =>
    (rest?.get(mesh) ?? rootInverse.clone().multiply(mesh.matrixWorld)).clone();
  const slots = new Map<
    string,
    { meshes: THREE.Mesh[]; bounds: THREE.Box3; binding: LiverySlot }
  >();
  for (const [name, binding] of Object.entries(data.slots)) {
    const subtree = binding.node === undefined ? model : model.getObjectByName(binding.node);
    const meshes: THREE.Mesh[] = [],
      taken = new Set<THREE.Mesh>(),
      bounds = new THREE.Box3();
    const names = new Set(binding.materials);
    const collect = (object: THREE.Object3D): void => {
      if (
        !(object instanceof THREE.Mesh) ||
        object.userData.liveryMarking ||
        taken.has(object) ||
        !materialsOf(object).some((m) => names.has(m.name))
      )
        return;
      if ((object as THREE.SkinnedMesh).isSkinnedMesh || object.morphTargetInfluences?.length) {
        warnings.push(`Slot ${name}: deforming mesh ${object.name} is unsupported`);
        return;
      }
      meshes.push(object);
      taken.add(object);
      expandSurfaceBounds(bounds, object, names, matrix(object));
    };
    subtree?.traverse(collect);
    // Articulation can move a cut skin into a hinge outside its original paint subtree.
    // Preserve that source association through glTF extras, including fully extracted skins.
    if (binding.node !== undefined)
      model.traverse((object) => {
        const sources = object.userData.liverySourceNodes;
        if (Array.isArray(sources) && sources.includes(binding.node)) collect(object);
      });
    if (!meshes.length || bounds.isEmpty()) warnings.push(`Slot ${name}: no matching surface`);
    slots.set(name, { meshes, bounds, binding });
  }
  const painted = new Map<THREE.Mesh, Set<number>>();
  const occupiedChannels = new Set<number>();
  // Each material once: an airliner's five hundred meshes share a few dozen.
  const modelMaterials = new Set<THREE.Material>();
  model.traverse((object) => {
    if (object instanceof THREE.Mesh)
      for (const material of materialsOf(object)) modelMaterials.add(material);
  });
  for (const material of modelMaterials)
    for (const value of Object.values(material))
      if (value instanceof THREE.Texture) occupiedChannels.add(value.channel);
  const channel = [3, 2, 1, 0].find((candidate) => !occupiedChannels.has(candidate));
  for (const [name, paint] of Object.entries(variant.paints)) {
    const slot = slots.get(name);
    if (!slot || slot.bounds.isEmpty()) {
      warnings.push(`Paint ${name}: missing slot`);
      continue;
    }
    const clones = new Map<THREE.Material, THREE.Material>();
    const zoneClones = new Map<string, THREE.Material>();
    if (paint.camouflage && channel === undefined)
      warnings.push(`Paint ${name}: no unused UV channel for camouflage; using the base color`);
    const camouflage =
      paint.camouflage && channel !== undefined
        ? sharedCamouflage(paint.camouflage, channel)
        : undefined;
    if (camouflage) shared.push(camouflage);
    const texture = camouflage?.value;
    const zoneMaterial = (source: THREE.Material, zone: number): THREE.Material => {
      const id = `${source.uuid}:${zone}`;
      let clone = zoneClones.get(id);
      if (!clone) {
        const z = paint.zones?.[zone] as LiveryZone;
        clone = lacquered(source.clone(), z.clearcoat, z.clearcoatRoughness);
        materials.add(clone);
        if ('color' in clone) (clone as THREE.MeshStandardMaterial).color.set(z.color);
        if ('map' in clone) (clone as THREE.MeshStandardMaterial).map = null;
        if ('roughness' in clone && z.roughness !== undefined)
          (clone as THREE.MeshStandardMaterial).roughness = z.roughness;
        if ('metalness' in clone && z.metalness !== undefined)
          (clone as THREE.MeshStandardMaterial).metalness = z.metalness;
        clone.needsUpdate = true;
        zoneClones.set(id, clone);
      }
      return clone;
    };
    for (const mesh of slot.meshes) {
      remember(mesh);
      const used = painted.get(mesh) ?? new Set<number>();
      painted.set(mesh, used);
      const next = materialsOf(mesh).map((source, index) => {
        if (!slot.binding.materials.includes(source.name)) return source;
        if (used.has(index)) {
          warnings.push(`Paint ${name}: overlapping slot on ${mesh.name}`);
          return source;
        }
        used.add(index);
        let clone = clones.get(source);
        if (!clone) {
          clone = lacquered(source.clone(), paint.clearcoat, paint.clearcoatRoughness);
          clones.set(source, clone);
          materials.add(clone);
          if ('color' in clone) (clone as THREE.MeshStandardMaterial).color.set(paint.color);
          if ('roughness' in clone && paint.roughness !== undefined)
            (clone as THREE.MeshStandardMaterial).roughness = paint.roughness;
          if ('metalness' in clone && paint.metalness !== undefined)
            (clone as THREE.MeshStandardMaterial).metalness = paint.metalness;
          if ('map' in clone) (clone as THREE.MeshStandardMaterial).map = texture ?? null;
          // Some fleet models encode dark tires/trim in vertex colors on the paint material.
          // Preserve that mask while replacing the material's base tint.
          if (texture && 'color' in clone)
            (clone as THREE.MeshStandardMaterial).color.set('#ffffff');
          clone.needsUpdate = true;
        }
        return clone;
      });
      mesh.material = Array.isArray(mesh.material) ? next : (next[0] as THREE.Material);
      if (paint.zones?.length)
        replaceGeometry(
          mesh,
          splitZones(
            mesh,
            new Set(slot.binding.materials),
            paint.zones,
            slot.bounds,
            matrix(mesh),
            zoneMaterial,
          ),
        );
      if (texture)
        replaceGeometry(
          mesh,
          projectPaint(mesh, slot.bounds, matrix(mesh), slot.binding.materials, texture.channel),
        );
    }
  }
  // Markings: every projector of the variant shares one atlas texture and material; on each
  // mesh their decal pieces merge into one draw.
  const markings: {
    graphic: LiveryGraphic;
    flip: boolean;
    slot: NonNullable<ReturnType<typeof slots.get>>;
    position: THREE.Vector3;
    rotation: THREE.Euler;
    size: THREE.Vector3;
    anchor: string;
  }[] = [];
  for (const marking of variant.markings ?? []) {
    const anchor = data.anchors?.[marking.anchor],
      slot = anchor && slots.get(anchor.slot);
    const graphic =
      typeof marking.graphic === 'string' ? data.graphics?.[marking.graphic] : marking.graphic;
    if (!graphic) {
      warnings.push(`Marking ${marking.anchor}: unknown graphic ${marking.graphic}`);
      continue;
    }
    if (!anchor || !slot || slot.bounds.isEmpty()) {
      warnings.push(`Marking ${marking.anchor}: missing surface`);
      continue;
    }
    const extent = slot.bounds.getSize(new THREE.Vector3());
    markings.push({
      graphic,
      flip: marking.flip === true,
      slot,
      anchor: marking.anchor,
      position: new THREE.Vector3(...anchor.position).multiply(extent).add(slot.bounds.min),
      size: new THREE.Vector3(...anchor.size).multiplyScalar(
        Math.max(extent.x, extent.y, extent.z),
      ),
      rotation: new THREE.Euler(...anchor.rotation),
    });
  }
  if (markings.length) {
    const atlas = sharedAtlas(
      variant,
      markings.map((m) => m.graphic),
      markings.map((m) => [m.size.x, m.size.y]),
    );
    shared.push(atlas);
    const pieces = new Map<THREE.Mesh, { anchor: string; geometry: THREE.BufferGeometry }[]>();
    // A slot mesh's surface in the model's frame, made once for every marking on it.
    const surfaces = new Map<THREE.Mesh, Map<object, THREE.BufferGeometry>>();
    const surfaceOf = (
      mesh: THREE.Mesh,
      slot: NonNullable<ReturnType<typeof slots.get>>,
      toRoot: THREE.Matrix4,
    ): THREE.BufferGeometry => {
      const bySlot = surfaces.get(mesh) ?? new Map<object, THREE.BufferGeometry>();
      surfaces.set(mesh, bySlot);
      let surface = bySlot.get(slot);
      if (surface === undefined) {
        surface = surfaceGeometry(mesh, new Set(slot.binding.materials));
        surface.applyMatrix4(toRoot);
        bySlot.set(slot, surface);
      }
      return surface;
    };
    // A slot mesh's box in the model's frame, to pass over meshes a projector cannot reach.
    const boxes = new Map<THREE.Mesh, THREE.Box3>();
    const boxOf = (mesh: THREE.Mesh, toRoot: THREE.Matrix4): THREE.Box3 => {
      let box = boxes.get(mesh);
      if (box === undefined) {
        box = new THREE.Box3();
        const p = mesh.geometry.getAttribute('position');
        for (let i = 0; i < p.count; i++) box.expandByPoint(local.fromBufferAttribute(p, i));
        box.applyMatrix4(toRoot);
        boxes.set(mesh, box);
      }
      return box;
    };
    // The triangles handed to a projector, reused from one to the next.
    let near = { position: new Float32Array(0), normal: new Float32Array(0) };
    const projector = new THREE.Matrix4(),
      local = new THREE.Vector3();
    markings.forEach((marking, index) => {
      const [rx, ry, rw, rh] = atlas.value.rects[index] as [number, number, number, number];
      const direction = new THREE.Vector3(0, 0, 1).applyEuler(marking.rotation);
      // The projector's box in its own frame, as DecalGeometry builds and clips by it.
      projector.makeRotationFromEuler(marking.rotation).setPosition(marking.position).invert();
      const half = [
        0.5 * Math.abs(marking.size.x),
        0.5 * Math.abs(marking.size.y),
        0.5 * Math.abs(marking.size.z),
      ] as const;
      let count = 0;
      for (const mesh of marking.slot.meshes) {
        const toRoot = matrix(mesh);
        if (boxBeyondProjector(boxOf(mesh, toRoot), projector, half, local)) continue;
        const surface = surfaceOf(mesh, marking.slot, toRoot);
        // surfaceGeometry's own arrays: three plain floats a corner, a triangle every nine.
        const p = surface.getAttribute('position').array as Float32Array,
          n = surface.getAttribute('normal').array as Float32Array;
        const doubleSided = materialsOf(mesh).some(
          (m) => marking.slot.binding.materials.includes(m.name) && m.side === THREE.DoubleSide,
        );
        if (near.position.length < p.length)
          near = { position: new Float32Array(p.length), normal: new Float32Array(p.length) };
        let kept = 0;
        for (let i = 0; i + 8 < p.length; i += 9) {
          const facing =
            (n[i] as number) * direction.x +
            (n[i + 1] as number) * direction.y +
            (n[i + 2] as number) * direction.z;
          const inward = doubleSided && facing < -0.05;
          if (!(facing > 0.05) && !inward) continue;
          if (beyondProjector(p, i, projector, half)) continue;
          // Thin, two-sided shells may be wound inward. Orient the projected sticker outward.
          const sign = inward ? -1 : 1;
          for (let k = 0; k < 3; k++) {
            const from = i + (inward ? (3 - k) % 3 : k) * 3,
              to = kept * 3;
            near.position[to] = p[from] as number;
            near.position[to + 1] = p[from + 1] as number;
            near.position[to + 2] = p[from + 2] as number;
            near.normal[to] = sign * (n[from] as number);
            near.normal[to + 1] = sign * (n[from + 1] as number);
            near.normal[to + 2] = sign * (n[from + 2] as number);
            kept++;
          }
        }
        if (kept === 0) continue;
        const reach = new THREE.BufferGeometry();
        reach.setAttribute(
          'position',
          new THREE.BufferAttribute(near.position.subarray(0, kept * 3), 3),
        );
        reach.setAttribute(
          'normal',
          new THREE.BufferAttribute(near.normal.subarray(0, kept * 3), 3),
        );
        const decal = new DecalGeometry(
          new THREE.Mesh(reach),
          marking.position,
          marking.rotation,
          marking.size,
        );
        reach.dispose();
        if (!decal.getAttribute('position').count) {
          decal.dispose();
          continue;
        }
        liftOffSurface(decal);
        decal.applyMatrix4(toRoot.clone().invert());
        const uv = decal.getAttribute('uv');
        for (let i = 0; i < uv.count; i++) {
          const u = marking.flip ? 1 - uv.getX(i) : uv.getX(i);
          uv.setXY(
            i,
            (rx + u * rw) / atlas.value.width,
            (ry + uv.getY(i) * rh) / atlas.value.height,
          );
        }
        const list = pieces.get(mesh) ?? [];
        list.push({ anchor: marking.anchor, geometry: decal.index ? decal.toNonIndexed() : decal });
        if (decal.index) decal.dispose();
        pieces.set(mesh, list);
        count++;
      }
      if (!count) warnings.push(`Marking ${marking.anchor}: projector misses its surface`);
    });
    for (const bySlot of surfaces.values())
      for (const surface of bySlot.values()) surface.dispose();
    for (const [mesh, list] of pieces) {
      const merged = new THREE.BufferGeometry();
      for (const attribute of ['position', 'normal', 'uv']) {
        const size = attribute === 'uv' ? 2 : 3;
        const total = list.reduce((s, { geometry: g }) => s + g.getAttribute(attribute).count, 0),
          array = new Float32Array(total * size);
        let o = 0;
        for (const { geometry: g } of list) {
          const a = g.getAttribute(attribute);
          for (let i = 0; i < a.count; i++)
            for (let c = 0; c < size; c++) array[o++] = a.getComponent(i, c);
        }
        merged.setAttribute(attribute, new THREE.BufferAttribute(array, size));
      }
      // Which vertices belong to which marking, for tools and tests that locate one marking.
      const ranges: { anchor: string; start: number; count: number }[] = [];
      let start = 0;
      for (const { anchor, geometry: g } of list) {
        const count = g.getAttribute('position').count;
        ranges.push({ anchor, start, count });
        start += count;
        g.dispose();
      }
      geometries.add(merged);
      const decal = new THREE.Mesh(merged, atlas.value.material);
      decal.name = 'livery:markings';
      decal.userData.liveryMarking = true;
      decal.userData.liveryMarkings = ranges;
      // Paint is never solid. The hull under it already collides, and the decal is added after a
      // host flags the model's own meshes as vehicle geometry: without this, a scan that skips
      // vehicles kept the markings, and a moving aircraft struck its own insignia left behind in
      // the collision tree and broke apart.
      decal.userData.walkIgnore = true;
      decal.receiveShadow = true;
      decal.renderOrder = 1;
      mesh.add(decal);
      decals.push(decal);
    }
  }
  let disposed = false;
  return {
    warnings,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const decal of decals) decal.removeFromParent();
      for (const [mesh, original] of originals) {
        mesh.material = original.material;
        mesh.geometry = original.geometry;
      }
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      for (const entry of shared) entry.release();
    },
  };
}
