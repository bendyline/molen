import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import data from '../roof-controls.json' with { type: 'json' };

const angle = (23 * Math.PI) / 180;
const cosine = Math.cos(angle),
  sine = Math.sin(angle);
const toLoft = ([x, z]) => [cosine * x + sine * z, -sine * x + cosine * z];
const toMap = ([x, y, z]) => [cosine * x - sine * z, y, sine * x + cosine * z];
const outline = data.outline.map(toLoft);
const heights = data.crossSections
  .map((control) => ({ ...control, z: toLoft([control.ridgeX, control.z])[1] }))
  .sort((a, b) => a.z - b.z);
const levels = [...new Set(outline.map(([, z]) => z).concat(heights.map(({ z }) => z)))].sort(
  (a, b) => a - b,
);
const elevation = (z, field) => {
  const after = heights.findIndex((row) => row.z > z);
  if (after <= 0) return heights[after === 0 ? 0 : heights.length - 1][field];
  const a = heights[after - 1],
    b = heights[after];
  return a[field] + ((z - a.z) / (b.z - a.z)) * (b[field] - a[field]);
};

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.87 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.83, metallic: 0.14 },
  skirt: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.44, metallic: 0.11 },
  ground: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.97 },
};
const c = Object.fromEntries(
  Object.entries({
    adobe: '96573f',
    timber: '634b36',
    fascia: '7b604b',
    door: '493528',
    roof: '51515d',
    skirt: '8d7c60',
    skyGlass: '39474e',
    shadow: '24272a',
    ground: '8f5d46',
  }).map(([name, hex]) => [name, rgb(hex)]),
);

const between = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
const inset = (row, side, amount, height) => [
  row[side][0] + (side === 0 ? 1 : -1) * amount,
  height,
  row[side][2],
];
const resize = (point, deltaY) => [point[0], point[1] + deltaY, point[2]];
const pointAt = (a, b, t, height) => [a[0] + (b[0] - a[0]) * t, height, a[2] + (b[2] - a[2]) * t];
const rim = (z) => {
  const xs = outline.flatMap(([x, a], index) => {
    const [b, d] = outline[(index + 1) % outline.length];
    const t = (z - a) / (d - a);
    return t >= 0 && t <= 1 ? [x + t * (b - x)] : [];
  });
  return [Math.min(...xs), Math.max(...xs)];
};
const triangle = (out, slot, poly, color, upward = false) => {
  let normal = normalFor(...poly);
  if (Math.hypot(...normal) < 0.1) return;
  if (upward && normal[1] < 0) {
    poly = [poly[0], poly[2], poly[1]];
    normal = normal.map((n) => -n);
  }
  const area =
    Math.abs(poly[1][0] - poly[0][0]) +
    Math.abs(poly[1][1] - poly[0][1]) +
    Math.abs(poly[1][2] - poly[0][2]);
  if (area < 1e-5) return;
  out.addTriangle(slot, '', poly, normal, null, color);
};
const quad = (out, slot, a, b, d, e, color, upward = false) => {
  triangle(out, slot, [a, b, d], color, upward);
  triangle(out, slot, [a, d, e], color, upward);
};

function crossSection(z) {
  const [left, right] = rim(z),
    span = right - left;
  const ground = elevation(z, 'gradeAboveDatumM');
  const eave = Math.max(2.4, 2.62 + ground * 0.26);
  const ridge = Math.min(elevation(z, 'ridgeHeightM'), eave + span * 0.48);
  const uplift = Math.max(0, Math.min(1, (ridge - eave - 0.6) / 1.9));
  const at = (ratio, y) => [left + span * ratio, y, z];
  const wingRise = (ridge - eave) * 0.39;
  return {
    span,
    ground,
    edge: [at(0, eave), at(1, eave)],
    lowerCrown: [at(0.23, eave + wingRise), at(0.77, eave + wingRise)],
    upperEaves: [
      at(0.18, eave + wingRise + uplift * 0.78),
      at(0.82, eave + wingRise + uplift * 0.78),
    ],
    ridge: at(0.51, ridge + uplift * 0.18),
  };
}

function addRoof(out, a, b, details) {
  for (let side = 0; side < 2; side++) {
    quad(
      out,
      'skirt',
      a.edge[side],
      a.lowerCrown[side],
      b.lowerCrown[side],
      b.edge[side],
      c.skirt,
      true,
    );
    quad(out, 'roof', a.upperEaves[side], a.ridge, b.ridge, b.upperEaves[side], c.roof, true);
    const capA = between(a.upperEaves[side], a.ridge, 0.085);
    const capB = between(b.upperEaves[side], b.ridge, 0.085);
    const topA = resize(capA, -0.07);
    const topB = resize(capB, -0.07);
    const lowA = resize(a.lowerCrown[side], -0.03);
    const lowB = resize(b.lowerCrown[side], -0.03);
    if (side === 0) {
      quad(out, 'glass', lowA, lowB, topB, topA, c.skyGlass);
      quad(out, 'timber', topA, topB, capB, capA, c.fascia);
    } else {
      quad(out, 'glass', lowB, lowA, topA, topB, c.skyGlass);
      quad(out, 'timber', topB, topA, capA, capB, c.fascia);
    }
    if (!details || Math.hypot(topA[0] - lowA[0], topA[1] - lowA[1]) < 0.3) continue;
    if (Math.floor(topA[2] / 2.1) !== Math.floor(topB[2] / 2.1))
      beam(out, 'timber', lowA, topA, 0.095, 0.11, c.timber);
    if (details > 2 && Math.floor(topA[2] / 1.06) !== Math.floor(topB[2] / 1.06)) {
      beam(
        out,
        'roof',
        resize(a.upperEaves[side], 0.016),
        resize(a.ridge, 0.016),
        0.025,
        0.029,
        c.roof,
      );
      beam(
        out,
        'timber',
        resize(a.edge[side], -0.048),
        resize(a.lowerCrown[side], -0.048),
        0.066,
        0.087,
        c.fascia,
      );
    }
  }
}

function wallFace(out, side, a, b, detail) {
  const edgeA = a.edge[side],
    edgeB = b.edge[side];
  const courtyard = side === 1;
  const start = courtyard ? -32 : -24,
    end = courtyard ? 17 : 5;
  const recessDepth = (section, z) => {
    const veranda = Math.max(0, Math.min(1, (z - start) / 1.6, (end - z) / 1.6));
    return Math.min(section.span * 0.21, 0.28 + 1.12 * veranda);
  };
  const offA = recessDepth(a, edgeA[2]),
    offB = recessDepth(b, edgeB[2]);
  const useAwning = offA > 0.5 && offB > 0.5;
  let bottomA = inset(a.edge, side, offA, a.ground - 0.22);
  let bottomB = inset(b.edge, side, offB, b.ground - 0.22);
  let topA = inset(a.edge, side, offA, edgeA[1] + 0.12);
  let topB = inset(b.edge, side, offB, edgeB[1] + 0.12);
  if (courtyard) {
    [bottomA, bottomB] = [bottomB, bottomA];
    [topA, topB] = [topB, topA];
  }
  const x = Math.min(edgeA[2], edgeB[2]);
  const bay = Math.floor((x + 40) / 2.1);
  const opening = detail && useAwning && bay % 4 !== 0 && a.span > 8 && b.span > 8;
  const high = useAwning ? 2.36 : 2.34;
  if (opening) {
    const y = bay % 7 === 0 ? 0.16 : 0.92;
    const sillA = [bottomA[0], y, bottomA[2]],
      sillB = [bottomB[0], y, bottomB[2]];
    const lintelA = [topA[0], high, topA[2]],
      lintelB = [topB[0], high, topB[2]];
    quad(out, 'adobe', bottomA, bottomB, sillB, sillA, c.adobe);
    quad(out, 'adobe', lintelA, lintelB, topB, topA, c.adobe);
    const step = courtyard ? -0.15 : 0.15;
    const recess = ([x, y, z]) => [x + step, y, z];
    const slot = y < 0.5 ? 'door' : 'glass';
    quad(
      out,
      slot,
      recess(sillA),
      recess(sillB),
      recess(lintelB),
      recess(lintelA),
      y < 0.5 ? c.door : c.shadow,
    );
    // The dark inset has a backing surface and actual jambs, including the angled bays.
    quad(out, 'timber', sillA, recess(sillA), recess(lintelA), lintelA, c.timber);
    quad(out, 'timber', recess(sillB), sillB, lintelB, recess(lintelB), c.timber);
    quad(out, 'timber', sillA, sillB, recess(sillB), recess(sillA), c.fascia, true);
    if (detail > 1 && Math.floor((edgeB[2] + 40) / 2.1) !== bay)
      beam(out, 'timber', sillA, lintelA, 0.13, 0.16, c.timber);
  } else {
    quad(out, 'adobe', bottomA, bottomB, topB, topA, c.adobe);
  }
  const e1 = side === 0 ? edgeA : edgeB,
    e2 = side === 0 ? edgeB : edgeA;
  quad(out, 'timber', resize(e1, -0.1), resize(e2, -0.1), e2, e1, c.fascia);
  if (!useAwning || a.span < 5 || b.span < 5) return;
  const edgeIn = side === 0 ? 0.22 : -0.22;
  const deck1 = [edgeA[0] + edgeIn, a.ground + 0.08, edgeA[2]],
    deck2 = [edgeB[0] + edgeIn, b.ground + 0.08, edgeB[2]];
  const floorA = [bottomA[0], bottomA[1] + 0.3, bottomA[2]],
    floorB = [bottomB[0], bottomB[1] + 0.3, bottomB[2]];
  const [floor1, floor2] = courtyard ? [floorB, floorA] : [floorA, floorB];
  quad(out, 'ground', deck1, deck2, floor2, floor1, c.ground, true);
  if (Math.floor(edgeA[2] / 2.7) !== Math.floor(edgeB[2] / 2.7)) {
    const base = pointAt(deck1, floor1, 0.17, deck1[1]);
    const top = resize(base, edgeA[1] - base[1] - 0.03);
    beam(out, 'timber', base, top, detail > 1 ? 0.15 : 0.2, detail > 1 ? 0.14 : 0.2, c.timber);
    if (detail > 1)
      beam(out, 'timber', resize(top, -0.45), between(top, edgeB, 0.63), 0.105, 0.12, c.timber);
  }
}

function build(out, stride, detail) {
  const oriented = {
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(toMap), toMap(normal), uv, color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(toMap), toMap(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(toMap), toMap(normal), uv, color);
    },
  };
  const z = levels.filter(
    (n, i) => i % stride === 0 || i === levels.length - 1 || heights.some((c) => c.z === n),
  );
  for (let i = 1; i < z.length; i++) {
    const a = crossSection(z[i - 1]),
      b = crossSection(z[i]);
    addRoof(oriented, a, b, detail);
    wallFace(oriented, 0, a, b, detail);
    wallFace(oriented, 1, a, b, detail);
  }
}

export const buildSkyline = (out) => build(out, 7, 0);
export const buildDistrict = (out) => build(out, 4, 1);
export const buildStreet = (out) => build(out, 1, 2);
export const buildMaster = (out) => build(out, 1, 3);

export const buildCloseup = buildMaster;
