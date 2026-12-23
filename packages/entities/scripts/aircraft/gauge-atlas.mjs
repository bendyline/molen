/** One small printed picture per cockpit for its instruments: dial faces, compass cards, attitude
 * balls and the flat colours of needles, hubs and bezels.
 *
 * A round gauge drawn in polygons needs a stick for every tick and a quad for every numeral, so
 * faces were sparse and still cost hundreds of triangles each. Here a face is a disc of about 40
 * triangles with vector artwork (SVG over the licensed cockpit fonts) printed on it, so it can
 * carry every minor tick, coloured arc and caption the real one has. Needles and bezels are real
 * geometry that samples a flat swatch in the same picture, so a whole panel of gauges is one
 * material, and its still parts one mesh.
 *
 * Use: `printed(geometry, art, size)` and `swatched(geometry, colour)` make meshes in the shared
 * material; `finishGauges(model, spec)` packs every piece of art the model uses into one picture
 * (1024 px at most), rewrites the meshes' texture coordinates and joins the still ones. The picture
 * itself goes into the GLB with the other cockpit textures (`embedCockpitTextures`).
 *
 * Coordinates: art is drawn in SVG units of -1..1 across its box, y down, as the pilot sees it.
 * Instruments face the pilot along local -Z, so the pilot's right is local -X.
 */
import { createHash } from 'node:crypto';
import { PNG } from 'pngjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bakeSvg } from '../../../materials/dist/index.mjs';
import { cockpitFont } from './cockpit-lettering.mjs';
import { T } from './mesh-kit.mjs';

export const gaugeTag = 'molenGaugeAtlas';
/** Largest picture, pixels; art shrinks together when a cockpit needs more. */
const MOST = 1024;
/** Clear border round each cell, pixels, repeated from its edge so mipmaps do not bleed. */
const GUTTER = 3;
const SWATCH = 8;
/** Printed detail: pixels per metre of face, so a 3 1/8 in dial gets about 230 px. */
const DENSITY = 2900;

const placeholder = new T.MeshStandardMaterial({
  name: 'cockpit-gauges',
  color: '#ffffff',
  metalness: 0.05,
  roughness: 0.55,
});
const round3 = (v) => Math.round(v * 1000) / 1000;

/** Text as outlines, centred on x (or `anchor` start/end) with its capitals centred on y. */
/** How wide `artText` prints `value` at this size. */
export function artTextWidth(value, size, font = 'technical') {
  const face = cockpitFont(font);
  return (face.font.getAdvanceWidth(String(value), face.em) * size) / face.capHeight;
}
export function artText(
  value,
  x,
  y,
  size,
  { font = 'technical', fill = '#f1f0e6', anchor, spin } = {},
) {
  const face = cockpitFont(font);
  const text = String(value);
  const scale = size / face.capHeight;
  const width = face.font.getAdvanceWidth(text, face.em) * scale;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
  const d = face.font.getPath(text, 0, 0, face.em).toPathData(1);
  if (!d) return '';
  const turn = spin ? `rotate(${round3((spin * 180) / Math.PI)} ${round3(x)} ${round3(y)}) ` : '';
  return `<path transform="${turn}translate(${round3(left)} ${round3(y + size / 2)}) scale(${Math.round(scale * 1e6) / 1e6})" d="${d}" fill="${fill}"/>`;
}
/** A point at `angle` clockwise from the top, `r` out. */
export const polar = (angle, r) => [round3(Math.sin(angle) * r), round3(-Math.cos(angle) * r)];
export const artLine = (a, b, width, stroke = '#f1f0e6', cap = 'butt') =>
  `<path d="M${a.map(round3).join(' ')}L${b.map(round3).join(' ')}" stroke="${stroke}" stroke-width="${round3(width)}" stroke-linecap="${cap}" fill="none"/>`;
export const artTick = (angle, from, to, width, stroke) =>
  artLine(polar(angle, from), polar(angle, to), width, stroke);
/** An arc of `width` at radius `r` from angle `a` clockwise to `b`. */
export function artArc(a, b, r, width, stroke) {
  const sweep = b - a;
  if (Math.abs(sweep) >= Math.PI * 2 - 1e-6)
    return `<circle cx="0" cy="0" r="${round3(r)}" stroke="${stroke}" stroke-width="${round3(width)}" fill="none"/>`;
  return `<path d="M${polar(a, r).join(' ')}A${round3(r)} ${round3(r)} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 1 : 0} ${polar(b, r).join(' ')}" stroke="${stroke}" stroke-width="${round3(width)}" fill="none"/>`;
}
export const artDisc = (r, fill, x = 0, y = 0) =>
  `<circle cx="${round3(x)}" cy="${round3(y)}" r="${round3(r)}" fill="${fill}"/>`;
export const artBox = (x, y, w, h, fill, extra = '') =>
  `<rect x="${round3(x - w / 2)}" y="${round3(y - h / 2)}" width="${round3(w)}" height="${round3(h)}" fill="${fill}" ${extra}/>`;

/** Mark a mesh as still: `finishGauges` joins it with the cockpit's other still gauge parts. */
const still = (mesh) => {
  mesh.userData.molenGaugeStill = true;
  return mesh;
};

/**
 * `geometry` with `art` printed on it. Its uv must run 0..1 across the art's box as the pilot
 * reads it (u right, v down). `size` is the art's width and height in metres (sets its pixels).
 */
export function printed(geometry, art, size, { moving = false } = {}) {
  const mesh = new T.Mesh(geometry, placeholder);
  const [w, h] = Array.isArray(size) ? size : [size, size];
  mesh.userData.molenGaugeArt = { art, w, h };
  return moving ? mesh : still(mesh);
}
// Until the picture is packed, a flat-coloured vertex carries uv (index into `registry`, FLAT).
const FLAT = -9;
const registry = [];
function tint(geometry, colour) {
  let i = registry.indexOf(colour);
  if (i < 0) i = registry.push(colour) - 1;
  const g = geometry.index ? geometry.toNonIndexed() : geometry,
    count = g.getAttribute('position').count,
    uv = new Float32Array(count * 2);
  for (let k = 0; k < count; k++) uv.set([i, FLAT], k * 2);
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  return g;
}
/** `geometry` in one flat colour of the shared picture. */
export const swatched = (geometry, colour, options) => swatchedParts([[geometry, colour]], options);
/** Several `[geometry, colour]` parts as one mesh (a needle with its hub and tail). */
export function swatchedParts(parts, { moving = false } = {}) {
  const mesh = new T.Mesh(
    mergeGeometries(parts.map(([geometry, colour]) => tint(geometry, colour))),
    placeholder,
  );
  return moving ? mesh : still(mesh);
}
/** A disc facing local -Z with uv for `printed`; `inner` cuts a hole (0..1 of the radius). */
export function faceDisc(radius, z = 0, { segments = 40, inner = 0 } = {}) {
  const geometry = inner
    ? new T.RingGeometry(radius * inner, radius, segments, 1)
    : new T.CircleGeometry(radius, segments);
  geometry.rotateY(Math.PI).translate(0, 0, z);
  const p = geometry.getAttribute('position'),
    uv = geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++)
    uv.setXY(i, 0.5 - p.getX(i) / radius / 2, 0.5 - p.getY(i) / radius / 2);
  return geometry;
}
/** A flat `w` by `h` plate facing local -Z with uv for `printed`. */
export function facePlate(w, h, z = 0) {
  const geometry = new T.PlaneGeometry(w, h);
  geometry.rotateY(Math.PI).translate(0, 0, z);
  const p = geometry.getAttribute('position'),
    uv = geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / w, 0.5 - p.getY(i) / h);
  return geometry;
}

/** Shelf-pack `cells` ({ w, h }) into a width; returns the height used. */
function shelves(cells, width) {
  let x = 0,
    y = 0,
    shelf = 0;
  for (const cell of cells) {
    if (x + cell.w > width) {
      x = 0;
      y += shelf;
      shelf = 0;
    }
    cell.x = x;
    cell.y = y;
    x += cell.w;
    shelf = Math.max(shelf, cell.h);
  }
  return y + shelf;
}
const pictures = new Map();
/** The baked picture for a material tagged `key`. */
export function gaugeTexture(key) {
  const png = pictures.get(key);
  if (!png) throw Error(`Unknown gauge picture: ${key}`);
  return png;
}

/**
 * Pack and bake the gauge art of `model`, once its cockpit is complete, and join the still parts
 * under each cabin node. Returns the picture's key, or undefined where the model has no gauges.
 */
export async function finishGauges(model, spec) {
  const meshes = [],
    cells = new Map(),
    colours = new Set();
  model.traverse((mesh) => {
    if (mesh.isMesh && mesh.material === placeholder) meshes.push(mesh);
  });
  if (!meshes.length) return undefined;
  for (const { userData, geometry } of meshes) {
    const uv = geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) if (uv.getY(i) === FLAT) colours.add(registry[uv.getX(i)]);
    if (!userData.molenGaugeArt) continue;
    const { art, w, h } = userData.molenGaugeArt;
    const long = Math.max(w, h),
      px = Math.min(384, Math.max(72, long * DENSITY)) / long,
      cell = cells.get(art) ?? { art, pw: 0, ph: 0 };
    cell.pw = Math.max(cell.pw, w * px);
    cell.ph = Math.max(cell.ph, h * px);
    cells.set(art, cell);
  }
  const list = [...cells.values()].sort((a, b) => b.ph - a.ph || b.pw - a.pw);
  const palette = [...colours].sort();
  let scale = 1,
    width = 256,
    height;
  for (;;) {
    for (const cell of list) {
      cell.iw = Math.max(16, Math.round(cell.pw * scale));
      cell.ih = Math.max(16, Math.round(cell.ph * scale));
      cell.w = cell.iw + 2 * GUTTER;
      cell.h = cell.ih + 2 * GUTTER;
    }
    const widest = Math.max(...list.map((c) => c.w), 0);
    const rows = Math.ceil(palette.length / Math.floor(width / SWATCH)) * SWATCH;
    const used = widest <= width ? rows + shelves(list, width) : Infinity;
    height = [64, 128, 256, 512, MOST].find((size) => size >= used && size <= width * 2);
    if (height) break;
    if (width < MOST) width *= 2;
    else scale *= 0.94;
  }
  const top = Math.ceil(palette.length / Math.floor(width / SWATCH)) * SWATCH;
  const swatchAt = new Map();
  const drawn = [];
  palette.forEach((colour, i) => {
    const x = (i % Math.floor(width / SWATCH)) * SWATCH,
      y = Math.floor(i / Math.floor(width / SWATCH)) * SWATCH;
    drawn.push(`<rect x="${x}" y="${y}" width="${SWATCH}" height="${SWATCH}" fill="${colour}"/>`);
    swatchAt.set(colour, [(x + SWATCH / 2) / width, (y + SWATCH / 2) / height]);
  });
  for (const cell of list)
    drawn.push(
      `<svg x="${cell.x + GUTTER}" y="${top + cell.y + GUTTER}" width="${cell.iw}" height="${cell.ih}" viewBox="-1 -1 2 2" preserveAspectRatio="none">${cell.art}</svg>`,
    );
  const baked = await bakeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#101214"/>${drawn.join('')}</svg>`,
    { rasterSize: [width, height] },
  );
  const png = new PNG({ width, height });
  png.data.set(baked.slots.baseColor.data);
  for (let i = 3; i < png.data.length; i += 4) png.data[i] = 255;
  // Repeat each cell's edge into its gutter.
  const copy = (fx, fy, tx, ty) => {
    const from = (fy * width + fx) * 4;
    png.data.copy(png.data, (ty * width + tx) * 4, from, from + 4);
  };
  for (const cell of list) {
    const x0 = cell.x + GUTTER,
      y0 = top + cell.y + GUTTER,
      x1 = x0 + cell.iw - 1,
      y1 = y0 + cell.ih - 1;
    for (let y = y0 - GUTTER; y <= y1 + GUTTER; y++)
      for (let x = x0 - GUTTER; x <= x1 + GUTTER; x++)
        if (x < x0 || x > x1 || y < y0 || y > y1)
          copy(Math.min(x1, Math.max(x0, x)), Math.min(y1, Math.max(y0, y)), x, y);
  }
  const bytes = PNG.sync.write(png, { filterType: 4, deflateLevel: 9 });
  const key = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  pictures.set(key, bytes);
  const material = placeholder.clone();
  material.userData[gaugeTag] = key;
  // Panel lighting: enough that white print reads on an unlit night panel, not a glow by day.
  material.emissive.setRGB(0.1, 0.1, 0.088);

  for (const mesh of meshes) {
    mesh.geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    const cell = cells.get(mesh.userData.molenGaugeArt?.art),
      uv = mesh.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++)
      if (uv.getY(i) === FLAT) uv.setXY(i, ...swatchAt.get(registry[uv.getX(i)]));
      else
        uv.setXY(
          i,
          (cell.x + GUTTER + 0.5 + uv.getX(i) * (cell.iw - 1)) / width,
          (top + cell.y + GUTTER + 0.5 + uv.getY(i) * (cell.ih - 1)) / height,
        );
    mesh.material = material;
    delete mesh.userData.molenGaugeArt;
  }
  joinStill(model, spec, meshes, material);
  return key;
}

/** Join still gauge parts below each cabin node (or animated part) into one mesh. */
function joinStill(model, spec, meshes, material) {
  model.updateMatrixWorld(true);
  const moved = new Set(
    [
      ...(spec.visual.interior?.bindings ?? []),
      ...(spec.visual.animation?.bindings ?? []),
      ...(spec.visual.flaps ?? []),
    ].map((binding) => binding.node),
  );
  const cabins = new Set([...(spec.visual.interior?.nodes ?? []), 'flight-controls']);
  const groups = new Map();
  for (const mesh of meshes) {
    if (!mesh.userData.molenGaugeStill) continue;
    delete mesh.userData.molenGaugeStill;
    let owner = mesh.parent;
    while (owner.parent && owner !== model && !cabins.has(owner.name) && !moved.has(owner.name))
      owner = owner.parent;
    if (!groups.has(owner)) groups.set(owner, []);
    groups.get(owner).push(mesh);
  }
  for (const [owner, parts] of groups) {
    const inverse = owner.matrixWorld.clone().invert();
    const geometry = mergeGeometries(
      parts.map((mesh) => mesh.geometry.applyMatrix4(inverse.clone().multiply(mesh.matrixWorld))),
    );
    for (const mesh of parts) mesh.removeFromParent();
    const joined = new T.Mesh(geometry, material);
    joined.name = `${owner.name || 'cockpit'}-gauges`;
    owner.add(joined);
  }
}
