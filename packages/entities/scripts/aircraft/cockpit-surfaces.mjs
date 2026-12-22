/** Small, original cockpit finishes. No photographs, baked lighting or host canvas dependency. */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';
import { Float32BufferAttribute, FrontSide, MeshStandardMaterial, Vector3 } from 'three';
import library from '../../../../content/entities/source/cockpit-materials/library.json' with {
  type: 'json',
};
import { lineCabin } from './cabin-shell.mjs';
import { cabinSides } from './cabin-sides.mjs';
import { lineSeatFrames } from './cockpit-fit.mjs';
import {
  cockpitFontProfiles,
  cockpitFontTexture,
  letteringTag,
  textureCockpitLettering,
} from './cockpit-lettering.mjs';
import { gaugeTag, gaugeTexture } from './gauge-atlas.mjs';

export const cockpitFinishLibrary = library;
const finishes = library.finishes;
const tag = 'molenCockpitFinish';
const noise = (x, y, size = 128) => {
  let n = Math.imul(((x + size) % size) + 17, 374761393);
  n = Math.imul(n ^ Math.imul(((y + size) % size) + 31, 668265263), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const height = (kind, x, y) => {
  if (['panel', 'rubber', 'satin'].includes(kind)) {
    // Periodic, smoothly interpolated enamel stipple: millimetre-scale bumps, not pixel noise.
    const smoothNoise = (step) => {
      const px = x / step,
        py = y / step,
        ix = Math.floor(px),
        iy = Math.floor(py);
      const fx = px - ix,
        fy = py - iy,
        u = fx * fx * (3 - 2 * fx),
        v = fy * fy * (3 - 2 * fy);
      const n = (dx, dy) => noise(ix + dx, iy + dy, finishes[kind].size / step);
      return (n(0, 0) * (1 - u) + n(1, 0) * u) * (1 - v) + (n(0, 1) * (1 - u) + n(1, 1) * u) * v;
    };
    if (kind === 'rubber')
      return smoothNoise(8) * 0.65 + smoothNoise(4) * 0.25 + noise(x, y, 256) * 0.1;
    if (kind === 'satin') return smoothNoise(2) * 0.75 + noise(x, y) * 0.25;
    return smoothNoise(4) * 0.65 + smoothNoise(8) * 0.25 + noise(x, y, 256) * 0.1;
  }
  // Continuous horizontal machining lines, with only a little variation along each stroke.
  if (kind === 'brushed')
    return noise(0, y) * 0.76 + noise(Math.floor(x / 16), y) * 0.18 + noise(x, y) * 0.06;
  const grain = noise(x, y);
  if (kind === 'canvas') return 0.35 * grain + 0.65 * ((Math.floor(x / 4) + Math.floor(y / 4)) % 2);
  if (kind === 'webbing')
    return 0.2 * grain + 0.6 * (x % 4 < 2 ? 1 : 0) + 0.2 * (y % 8 < 2 ? 1 : 0);
  if (kind === 'vinyl') return 0.65 * noise(Math.floor(x / 2), Math.floor(y / 2)) + 0.35 * grain;
  return grain;
};
const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
const images = new Map();
function image(kind, slot) {
  const key = `${kind}-${slot}`;
  if (images.has(key)) return images.get(key);
  const size = finishes[kind].size ?? 128;
  const png = new PNG({ width: size, height: size });
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const h = height(kind, x, y),
        offset = (y * size + x) * 4;
      let rgb;
      if (slot === 'basecolor') {
        // Near-white multiplies the existing aircraft-specific colour; no fake edge wear or AO.
        const v = byte(
          (kind === 'panel' ? 238 : 244) +
            (h - 0.5) *
              (kind === 'panel'
                ? 22
                : ['paint', 'satin'].includes(kind)
                  ? 8
                  : kind === 'rubber'
                    ? 12
                    : 18),
        );
        rgb = [v, v, v];
      } else if (slot === 'roughness') {
        // glTF metallic-roughness: G = roughness, B = existing metalness factor, R unused.
        rgb = [
          255,
          byte(255 * (finishes[kind].roughness + (h - 0.5) * (kind === 'panel' ? 0.2 : 0.08))),
          255,
        ];
      } else {
        const n = new Vector3(
          height(kind, (x + size - 1) % size, y) - height(kind, (x + 1) % size, y),
          height(kind, x, (y + size - 1) % size) - height(kind, x, (y + 1) % size),
          ['panel', 'rubber'].includes(kind) ? 0.65 : 2,
        ).normalize();
        rgb = n.toArray().map((v) => byte((v * 0.5 + 0.5) * 255));
      }
      png.data.set([...rgb, 255], offset);
    }
  const result = PNG.sync.write(png, { filterType: 4, deflateLevel: 9 });
  images.set(key, result);
  return result;
}

/** Finish only explicitly selected cabin surfaces; clone shared materials to protect the airframe. */
export function finishCockpit(cabin, select) {
  const materials = new Map();
  cabin.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const selection = select(mesh);
    const kind = typeof selection === 'string' ? selection : selection?.finish;
    if (!kind) return;
    if (!finishes[kind] || Array.isArray(mesh.material))
      throw Error(`Invalid cockpit finish: ${kind}`);
    if (selection.role) mesh.userData.molenCockpitSurfaceRole = selection.role;
    if (mesh.material.userData[tag] === kind) return;
    let variants = materials.get(mesh.material);
    if (!variants) {
      variants = new Map();
      materials.set(mesh.material, variants);
    }
    if (!variants.has(kind)) {
      const material = mesh.material.clone();
      const previous = material.userData[tag];
      if (previous && material.name.endsWith(`-${previous}`))
        material.name = material.name.slice(0, -previous.length - 1);
      material.name += `-${kind}`;
      material.userData[tag] = kind;
      material.roughness = 1;
      material.metalness = finishes[kind].metalness;
      variants.set(kind, material);
    }
    mesh.material = variants.get(kind);
    // Per-triangle box projection avoids stretching on panel edges and supports merged geometry.
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    const p = geometry.attributes.position,
      uv = [],
      indices = [],
      a = new Vector3(),
      b = new Vector3(),
      c = new Vector3();
    const scale = mesh.getWorldScale(new Vector3());
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i).multiply(scale);
      b.fromBufferAttribute(p, i + 1).multiply(scale);
      c.fromBufferAttribute(p, i + 2).multiply(scale);
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      // Rounded primitives can contain collapsed pole triangles, and a sheet cut round holes
      // leaves slivers; neither has a UV tangent frame once the import quantizes positions. A
      // triangle under 0.1 mm across its narrowest is dropped.
      const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
      if (n.lengthSq() > 1e-18 && n.length() / longest > 1e-4) indices.push(i, i + 1, i + 2);
      const axes = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
      const dominant = axes.indexOf(Math.max(...axes));
      const u = dominant === 0 ? 2 : 0,
        v = dominant === 1 ? 2 : 1;
      for (const point of [a, b, c])
        uv.push(
          point.getComponent(u) / finishes[kind].repeat,
          point.getComponent(v) / finishes[kind].repeat,
        );
    }
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    if (indices.length !== p.count) geometry.setIndex(indices);
    mesh.geometry = geometry;
  });
}

/** Apply an explicit aircraft profile only within its cabin and added physical control module. */
/**
 * Finish an aircraft's cockpit: textures, lettering and a lining on exterior frames the crew sees
 * directly. `eyes` are the crew eye points in the model frame; by default the pilot's and, beside
 * a pilot sitting off the centreline, a copilot's mirrored one.
 */
export function finishAircraftCockpit(model, spec, slug, eyes) {
  const profile = library.profiles[slug];
  if (!profile) throw Error(`Missing cockpit finish profile: ${slug}`);
  const fonts = cockpitFontProfiles[slug];
  if (!fonts) throw Error(`Missing cockpit font profile: ${slug}`);
  const panel = new Set(profile.panelMaterials);
  const padding = new Set(profile.paddingMaterials);
  const hardware = new Set(profile.hardwareMaterials);
  for (const name of new Set([...(spec.visual.interior?.nodes ?? []), 'flight-controls'])) {
    const cabin = model.getObjectByName(name);
    if (!cabin) continue;
    textureCockpitLettering(cabin, fonts);
    finishCockpit(cabin, (mesh) => {
      const material = mesh.material;
      if (Array.isArray(material) || material.transparent || material.emissive?.getHex()) return;
      const path = [];
      for (let part = mesh; part; part = part.parent) {
        path.push(part.name);
        if (part === cabin) break;
      }
      const quadrant = /quadrant|pedestal|console|power-lever|throttle/i.test(path.join('/'));
      if (
        material.name === 'detail-trim' &&
        /power-lever|control-yoke|control-\d+|throttle/.test(path.join('/'))
      )
        return { finish: 'rubber', role: 'grip' };
      if (panel.has(material.name) || material.name === 'flight-control-panel')
        return { finish: profile.panel, role: quadrant ? 'quadrant' : 'panel' };
      if (hardware.has(material.name) || material.name === 'flight-control-alloy')
        return { finish: 'brushed', role: 'hardware' };
      if (padding.has(material.name) || material.name === 'flight-control-grip')
        return { finish: 'rubber', role: 'padding' };
      // Printed markings, screen faces, colored annunciators and existing upholstery stay clear.
    });
  }
  // Canopy bows, sills and window posts seen from a seat with no glass between showed the
  // exterior paint (often near white) inside: line them in dark cockpit trim.
  const eye = spec.pilotEye;
  const crew = eyes ?? (Math.abs(eye[0]) > 0.15 ? [eye, [-eye[0], eye[1], eye[2]]] : [eye]);
  for (const assembly of cabinSides(model, spec, slug))
    finishCockpit(assembly, (mesh) => {
      if (mesh.material.name === 'sill-finish') return { finish: profile.panel, role: 'liner' };
      if (mesh.material.name === 'sill-inset') return { finish: 'rubber', role: 'seal' };
      if (mesh.material.name === 'detail-alloy') return { finish: 'brushed', role: 'hardware' };
    });
  // Interior parts are never lined, declared or not (an OH-6's rear cabin, a seat), nor
  // rotating ones.
  const interior = [
    ...new Set([...(spec.visual.interior?.nodes ?? []), 'flight-controls']),
    /interior|cockpit|seat|rotor|blade|propeller/i,
  ];
  const trim = { ...liningColours(spec), ...model.userData.cabinLining };
  delete model.userData.cabinLining;
  const lining = (surface) =>
    new MeshStandardMaterial({
      name: `cockpit-${surface}-lining`,
      color: trim[surface],
      metalness: 0.05,
      roughness: 0.85,
      side: FrontSide,
    });
  lineSeatFrames(
    model,
    crew.map((point) => new Vector3(...point)),
    lining('frame'),
    { exclude: interior, inset: trim.inset && trim.inset * 0.75 },
  );
  lineCabin(
    model,
    crew,
    { ceiling: lining('ceiling'), wall: lining('wall'), floor: lining('floor') },
    { interior, inset: trim.inset },
  );
  return model;
}

/** Lining colours for a type whose builder sets none as `model.userData.cabinLining` (any of
 * `frame`, `ceiling`, `wall` and `floor`): the dark grey of a fighter's tub, pale trim over dark
 * carpet in anything with a cabin. `inset` sets the lining further in than its usual 4 mm: on a very
 * large airframe that is less than the import rounds a long panel's corners by. */
function liningColours(spec) {
  const eye = spec.pilotEye;
  return Math.abs(eye[0]) < 0.15
    ? { frame: '#3a4044', ceiling: '#4a5054', wall: '#4a5054', floor: '#33383b' }
    : { frame: '#3a4044', ceiling: '#a5a49c', wall: '#6d6f6d', floor: '#34373a' };
}

/** Canonical source swatches; aircraft bundles embed byte-identical copies for portable GLBs. */
export async function writeCockpitFinishLibrary() {
  const directory = new URL(
    '../../../../content/entities/source/cockpit-materials/',
    import.meta.url,
  );
  for (const kind of Object.keys(finishes))
    for (const slot of ['basecolor', 'roughness', 'normal'])
      await writeFile(new URL(`cockpit-${kind}-${slot}.png`, directory), image(kind, slot));
}

/** Embed PNGs in the GLTFExporter's single-buffer GLB. Keeps Node builds free of browser polyfills. */
export function embedCockpitTextures(bytes) {
  const jsonSize = bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, 20 + jsonSize).toString());
  const selected =
    doc.materials?.filter(
      (m) => m.extras?.[tag] || m.extras?.[letteringTag] || m.extras?.[gaugeTag],
    ) ?? [];
  if (!selected.length) return bytes;
  const parts = [bytes.subarray(28 + jsonSize, 28 + jsonSize + doc.buffers[0].byteLength)];
  let length = parts[0].length;
  doc.samplers ??= [];
  doc.images ??= [];
  doc.textures ??= [];
  const sampler = doc.samplers.length;
  doc.samplers.push({ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 });
  const fontSampler = doc.samplers.length;
  if (selected.some((m) => m.extras?.[letteringTag] || m.extras?.[gaugeTag]))
    doc.samplers.push({ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 });
  const textures = new Map();
  for (const material of selected) {
    const kind = material.extras[tag];
    const font = material.extras[letteringTag],
      gauges = material.extras[gaugeTag];
    // Lettering and gauge faces are one printed picture each, also lit by the panel lighting.
    const printed = font || gauges;
    for (const slot of printed ? ['lettering'] : ['basecolor', 'roughness', 'normal']) {
      const key = font ? `font-${font}` : gauges ? 'gauges' : `${kind}-${slot}`;
      if (!textures.has(key)) {
        const padding = (4 - (length % 4)) % 4;
        parts.push(Buffer.alloc(padding));
        length += padding;
        const png = font
            ? cockpitFontTexture(font)
            : gauges
              ? gaugeTexture(gauges)
              : image(kind, slot),
          view = doc.bufferViews.length;
        doc.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: png.length });
        parts.push(png);
        length += png.length;
        const source = doc.images.length;
        doc.images.push({ name: `cockpit-${key}`, bufferView: view, mimeType: 'image/png' });
        const index = doc.textures.length;
        doc.textures.push({ sampler: printed ? fontSampler : sampler, source });
        textures.set(key, index);
      }
      const info = { index: textures.get(key) };
      if (printed) {
        material.pbrMetallicRoughness.baseColorTexture = info;
        material.emissiveTexture = info;
      } else if (slot === 'normal')
        material.normalTexture = { ...info, scale: finishes[kind].normal };
      else
        material.pbrMetallicRoughness[
          slot === 'basecolor' ? 'baseColorTexture' : 'metallicRoughnessTexture'
        ] = info;
    }
  }
  doc.buffers[0].byteLength = length;
  const json = Buffer.from(JSON.stringify(doc)),
    jsonPad = Buffer.alloc((4 - (json.length % 4)) % 4, 32);
  const binary = Buffer.concat([...parts, Buffer.alloc((4 - (length % 4)) % 4)]);
  const header = Buffer.alloc(20),
    binHeader = Buffer.alloc(8);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + jsonPad.length + binary.length, 8);
  header.writeUInt32LE(json.length + jsonPad.length, 12);
  header.writeUInt32LE(0x4e4f534a, 16);
  binHeader.writeUInt32LE(binary.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([header, json, jsonPad, binHeader, binary]);
}

export async function writeCockpitTextures(directory, bytes) {
  const doc = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
  const kinds = [...new Set(doc.materials?.map((m) => m.extras?.[tag]).filter(Boolean))].sort();
  const fonts = [
    ...new Set(doc.materials?.map((m) => m.extras?.[letteringTag]).filter(Boolean)),
  ].sort();
  const [gauges] = new Set(doc.materials?.map((m) => m.extras?.[gaugeTag]).filter(Boolean));
  const entries = [];
  if (kinds.length || fonts.length || gauges)
    await mkdir(`${directory}/textures`, { recursive: true });
  for (const kind of kinds)
    for (const slot of ['basecolor', 'roughness', 'normal']) {
      const path = `textures/cockpit-${kind}-${slot}.png`;
      await writeFile(`${directory}/${path}`, image(kind, slot));
      entries.push({ id: `cockpit-${kind}-${slot}`, path });
    }
  for (const font of fonts) {
    const path = `textures/cockpit-font-${font}.png`;
    await writeFile(`${directory}/${path}`, cockpitFontTexture(font));
    entries.push({ id: `cockpit-font-${font}`, path });
  }
  if (gauges) {
    const path = 'textures/cockpit-gauges.png';
    await writeFile(`${directory}/${path}`, gaugeTexture(gauges));
    entries.push({ id: 'cockpit-gauges', path });
  }
  // The manifest lists exactly these entries, so a finish or font atlas the model no longer uses
  // must not linger from an earlier build (check-source-bundles rejects unlisted files).
  const written = new Set(entries.map((entry) => entry.path));
  const existing = await readdir(`${directory}/textures`).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
    return [];
  });
  for (const name of existing)
    if (/^cockpit-.+\.png$/.test(name) && !written.has(`textures/${name}`))
      await rm(`${directory}/textures/${name}`);
  return entries;
}
