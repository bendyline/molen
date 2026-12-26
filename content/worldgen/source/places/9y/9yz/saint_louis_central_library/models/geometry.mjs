/** The Cass Gilbert granite arcade, five open light courts, and opposite public approaches. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  panels: { slot: 'trim', graph: 'stone_limestone', roughness: 0.87, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81, metallic: 0 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.28 },
  copper: { slot: 'trim', graph: 'metal_copper', roughness: 0.64, metallic: 0.26 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.12 },
};
const color = {
  granite: rgb('c7c5b9'),
  court: rgb('adaca4'),
  base: rgb('b7b2a4'),
  light: rgb('d6d3c6'),
  dark: rgb('878374'),
  roof: rgb('777b73'),
  tiles: rgb('646e65'),
  centreRoof: rgb('c6c6be'),
  bronze: rgb('5b5344'),
  patina: rgb('6c8580'),
  glazing: rgb('425d63'),
  doors: rgb('394b4e'),
};

function face(out, slot, points, direction, tint) {
  const normal = normalFor(...points);
  const ring =
    normal.reduce((sum, n, i) => sum + n * direction[i], 0) > 0 ? points : [...points].reverse();
  const oriented = normalFor(...ring);
  if (ring.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      ring,
      oriented,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
  } else {
    quad(out, slot, ring, oriented, tint);
  }
}

function deck(out, slot, rings, y, tint) {
  const points = rings.flat();
  const holes = [];
  for (let i = 1, offset = rings[0].length; i < rings.length; i++) {
    holes.push(offset);
    offset += rings[i].length;
  }
  const triangles = triangulate(points.flat(), holes, 2);
  for (let i = 0; i < triangles.length; i += 3) {
    const p = triangles.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
    face(out, slot, p, [0, 1, 0], tint);
  }
}

function edges(ring) {
  return ring.flatMap(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    if (length < 0.008) return [];
    const dx = (u - x) / length;
    const dz = (v - z) / length;
    return [
      {
        length,
        direction: [dz, 0, -dx],
        point: (distance, y, offset = 0) => [
          x + dx * distance + dz * offset,
          y,
          z + dz * distance - dx * offset,
        ],
      },
    ];
  });
}

function wallPanel(out, slot, edge, a, b, lo, hi, offset, tint) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(a, lo, offset), p(b, lo, offset), p(b, hi, offset), p(a, hi, offset)],
    edge.direction,
    tint,
  );
}

function upperWing(out, edge, detail, bays, y) {
  wallPanel(out, 'panels', edge, 0, edge.length, y - 0.24, y, 0.19, color.light);
  wallPanel(out, 'panels', edge, 0, edge.length, y - 2.18, y - 1.98, 0.145, color.light);
  for (let i = 0; i < bays; i++) {
    const position = (i + 0.5) * edge.length / bays;
    wallPanel(out, 'glass', edge, position - 0.7, position + 0.7, y - 1.82, y - 0.54, 0.057, color.doors);
    if (detail < 2) continue;
    wallPanel(out, 'metal', edge, position - 0.037, position + 0.037, y - 1.82, y - 0.54, 0.086, color.bronze);
    wallPanel(out, 'metal', edge, position - 0.7, position + 0.7, y - 1.2, y - 1.14, 0.086, color.bronze);
    if (i === bays - 1) continue;
    const d = (i + 1) * edge.length / bays;
    const middle = edge.point(d, y - 1.19, 0.094);
    const ring = Array.from({ length: 8 }, (_, index) => {
      const angle = index * Math.PI / 4;
      return edge.point(d + 0.35 * Math.cos(angle), y - 1.19 + 0.36 * Math.sin(angle), 0.094);
    });
    for (let index = 0; index < ring.length; index++)
      face(out, 'panels', [middle, ring[index], ring[(index + 1) % ring.length]], edge.direction, color.light);
  }
}

function archedWindow(out, edge, middle, width, base, shoulder, segments, detailed, door = false) {
  const p = edge.point;
  const r = width / 2;
  const radiusY = door ? r : r * 0.88;
  const inset = 0.044;
  wallPanel(
    out,
    'glass',
    edge,
    middle - r,
    middle + r,
    base,
    shoulder,
    inset,
    door ? color.doors : color.glazing,
  );
  const arc = (index, extension) => {
    const angle = (Math.PI * index) / segments;
    return [
      middle + (r + extension) * Math.cos(angle),
      shoulder + (radiusY + extension) * Math.sin(angle),
    ];
  };
  for (let i = 0; i < segments; i++) {
    const inner = [arc(i, 0), arc(i + 1, 0)];
    face(
      out,
      'glass',
      [p(middle, shoulder, inset), ...inner.map(([d, y]) => p(d, y, inset))],
      edge.direction,
      color.glazing,
    );
    if (detailed) {
      const surround = [inner[0], arc(i, 0.18), arc(i + 1, 0.18), inner[1]];
      face(
        out,
        'panels',
        surround.map(([d, y]) => p(d, y, 0.085)),
        edge.direction,
        color.light,
      );
    }
  }
  wallPanel(
    out,
    'panels',
    edge,
    middle - r - 0.17,
    middle + r + 0.17,
    base - 0.14,
    base,
    0.11,
    color.light,
  );
  if (!detailed) return;
  for (const side of [-1, 1]) {
    const d = middle + side * (r + 0.08);
    wallPanel(out, 'panels', edge, d - 0.09, d + 0.09, base, shoulder, 0.085, color.light);
  }
  wallPanel(
    out,
    'metal',
    edge,
    middle - 0.039,
    middle + 0.039,
    base,
    shoulder + radiusY * 0.91,
    0.092,
    color.bronze,
  );
  wallPanel(
    out,
    'metal',
    edge,
    middle - r,
    middle + r,
    shoulder - 0.06,
    shoulder + 0.06,
    0.092,
    color.bronze,
  );
}

function exterior(out, detail) {
  const { bodyRoof, foot, front, outer, holes, stairs } = site;
  for (const [index, ring] of [outer, ...holes].entries()) {
    for (const edge of edges(ring)) {
      const { direction, length, point } = edge;
      const middle = point(length / 2, 0);
      const frontWall = index === 0 && direction[2] > 0.96;
      const entrance = frontWall && Math.abs(middle[2] - front.z) < 0.05;
      const entranceReturn =
        index === 0 && middle[2] > 29.75 && length < 4.5 && Math.abs(direction[0]) > 0.96;
      const rearEntry = index === 0 && direction[2] < -0.96 && middle[2] < -31 && length > 40;
      const top = entrance || entranceReturn ? bodyRoof + 0.51 : bodyRoof;
      wallPanel(
        out,
        'granite',
        edge,
        0,
        length,
        foot,
        top,
        0,
        index === 0 ? color.granite : color.court,
      );
      if (index === 0 && length >= 11 && !rearEntry) {
        const upperBays = entrance ? 0 : Math.max(2, Math.round(length / 4.71));
        upperWing(out, edge, detail, upperBays, top - 0.11);
      }
      if (!detail) {
        if (entrance || (frontWall && length >= 11)) {
          const bays = entrance ? 3 : Math.round(length / 4.62);
          for (let i = 0; i < bays; i++) {
            const center = ((i + 0.5) * length) / bays;
            archedWindow(
              out, edge, center, entrance ? 3.72 : 2.45,
              entrance ? stairs.doorY : 4.27, entrance ? 9.0 : 8.27, 4, false, entrance,
            );
          }
        }
        continue;
      }
      wallPanel(
        out,
        'panels',
        edge,
        0,
        length,
        bodyRoof - 0.48,
        bodyRoof - 0.27,
        0.105,
        color.light,
      );
      if (index > 0) {
        if (length >= 4 && detail > 1) {
          wallPanel(out, 'glass', edge, length * 0.3, length * 0.7, 4.5, 7.5, 0.03, color.glazing);
        }
        continue;
      }
      if (length < 4.5) continue;
      wallPanel(out, 'panels', edge, 0, length, 1.53, 1.85, 0.08, color.base);
      wallPanel(out, 'panels', edge, 0, length, 3.72, 3.89, 0.11, color.light);
      if (rearEntry) {
        rearGlazing(out, edge, detail);
        continue;
      }
      const n = entrance ? 3 : Math.max(1, Math.round(length / (frontWall ? 4.62 : 5.92)));
      for (let i = 0; i < n; i++) {
        const center = ((i + 0.5) * length) / n;
        const width = entrance ? 3.72 : frontWall ? 2.45 : 2.22;
        const base = entrance ? stairs.doorY : 4.27;
        archedWindow(
          out,
          edge,
          center,
          Math.min(width, (0.7 * length) / n),
          base,
          entrance ? 9.0 : 8.27,
          detail >= 2 ? 9 : 5,
          detail >= 2,
          entrance,
        );
        if (detail < 2) continue;
        if (!entrance) {
          wallPanel(
            out,
            'panels',
            edge,
            center - 0.74,
            center + 0.74,
            2.45,
            3.29,
            0.095,
            color.light,
          );
          wallPanel(
            out,
            'glass',
            edge,
            center - 0.65,
            center + 0.65,
            1.89,
            2.42,
            0.106,
            color.doors,
          );
        }
        if (i === n - 1) continue;
        const pier = ((i + 1) * length) / n;
        wallPanel(out, 'panels', edge, pier - 0.24, pier + 0.24, 4.13, 10.53, 0.15, color.granite);
        wallPanel(out, 'panels', edge, pier - 0.36, pier + 0.36, 10.53, 10.71, 0.18, color.light);
      }
    }
  }
  deck(out, 'roof', [outer, ...holes], bodyRoof, color.roof);
}

function rearGlazing(out, edge, detail) {
  const { ramp } = site;
  const lowerGlazing = ramp.originalDoorY ?? ramp.doorY;
  const p = edge.point;
  for (let i = 0; i < 7; i++) {
    const d = edge.length * 0.5 + (i - 3) * 2.1;
    wallPanel(out, 'glass', edge, d - 0.96, d + 0.96, lowerGlazing, 9.98, 0.065, color.glazing);
    wallPanel(out, 'metal', edge, d + 0.96, d + 1.04, lowerGlazing, 9.98, 0.11, color.bronze);
    if (detail > 1) {
      for (const y of [lowerGlazing + 2.46, 5.45, 7.82]) {
        wallPanel(out, 'metal', edge, d - 0.98, d + 1.04, y, y + 0.075, 0.11, color.bronze);
      }
    }
  }
}

function vestibule(out, detail) {
  const { vestibule: ring, ramp } = site;
  const lower = ramp.doorY;
  const footingExtension = ramp.footingExtensionM ?? 0;
  const roofBase = 3.65;
  const roofCap = 4.38;
  const middle = ring.reduce(
    ([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length],
    [0, 0],
  );
  const cap = ring.map(([x, z]) => [
    middle[0] + (x - middle[0]) * 0.97,
    middle[1] + (z - middle[1]) * 0.63,
  ]);
  for (const [i, edge] of edges(ring).entries()) {
    const p = edge.point;
    const [x, z] = cap[i];
    const [u, v] = cap[(i + 1) % cap.length];
    face(
      out,
      'copper',
      [p(0, roofBase), p(edge.length, roofBase), [u, roofCap, v], [x, roofCap, z]],
      [edge.direction[0], 1, edge.direction[2]],
      color.patina,
    );
    wallPanel(out, 'granite', edge, 0, edge.length, lower - 0.66 - footingExtension, lower, 0.02, color.base);
    wallPanel(out, 'glass', edge, 0, edge.length, lower, roofBase, 0.02, color.glazing);
    const divisions =
      detail > 1 ? Math.round(edge.length / 1.8) : detail === 1 ? Math.round(edge.length / 4) : 0;
    for (let j = 0; j < divisions; j++) {
      const d = (j * edge.length) / divisions;
      wallPanel(out, 'metal', edge, d, d + 0.065, lower, roofBase, 0.035, color.bronze);
    }
    if (detail > 1)
      wallPanel(
        out,
        'metal',
        edge,
        0,
        edge.length,
        lower + 1.82,
        lower + 1.89,
        0.036,
        color.bronze,
      );
  }
  deck(out, 'copper', [cap], roofCap, color.patina);
  box(out, 'granite', [-7.2, lower - 0.46 - footingExtension, -31.71], [7.25, lower, -31.18], color.base);
}

function roofVolume(out, rings, top) {
  for (const ring of rings)
    for (const edge of edges(ring)) {
      wallPanel(out, 'granite', edge, 0, edge.length, site.bodyRoof, top, 0, color.court);
    }
  deck(out, 'roof', rings, top, color.centreRoof);
}

function hippedRoof(out, [west, east, north, south], eave, rise) {
  const a = [west, eave, north];
  const b = [east, eave, north];
  const c = [east, eave, south];
  const d = [west, eave, south];
  const midX = (east + west) / 2;
  const midZ = (north + south) / 2;
  const difference = ((east - west) - (south - north)) / 2;
  const u = [midX - Math.max(0, difference), eave + rise, midZ - Math.max(0, -difference)];
  const v = [midX + Math.max(0, difference), eave + rise, midZ + Math.max(0, -difference)];
  const planes = difference > 0 ? [[a, u, v, b], [b, v, c], [c, v, u, d], [d, u, a]] :
    [[a, u, b], [b, u, v, c], [c, v, d], [d, v, u, a]];
  for (const plane of planes) face(out, 'tiles', plane, [0, 1, 0], color.tiles);
}

function perimeterRoofs(out) {
  const y = site.bodyRoof + 0.012;
  hippedRoof(out, [-38.74, 37.02, 14.56, 27.72], y, 1.78);
  hippedRoof(out, [-37.07, -25.12, -27.3, 14.45], y, 1.64);
  hippedRoof(out, [23.81, 35.93, -27.3, 14.45], y, 1.64);
  hippedRoof(out, [-36.9, 35.74, -27.28, -17.06], y, 1.58);
  hippedRoof(out, [-10.47, 9.16, 25.86, 32.023], y + 0.53, 0.99);
  hippedRoof(out, [-19.14, 18.14, -31.12, -15.84], site.peak - 0.8, 0.27);
}

function tread(out, a, b, c, d, bottom) {
  face(out, 'granite', [a, b, c, d], [0, 1, 0], color.base);
  const ring = [a, b, c, d];
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    face(
      out,
      'granite',
      [p, q, [q[0], bottom, q[2]], [p[0], bottom, p[2]]],
      [p[2] - q[2], 0, q[0] - p[0]],
      color.base,
    );
  }
}

function oliveStairs(out, detail) {
  const { stairs, front } = site;
  const bottom = stairs.firstY - 0.54;
  let height = stairs.firstY;
  for (const [index, flight] of stairs.flights.entries()) {
    const x0 = stairs.center - flight.width / 2;
    const x1 = stairs.center + flight.width / 2;
    const count = detail >= 2 ? stairs.steps : detail === 1 ? 5 : 2;
    const rise = (stairs.rise * stairs.steps) / count;
    const depth = (flight.inner - flight.outer) / count;
    const localPoint = (x, z, y) => {
      const factor =
        index === 0 ? Math.max(0, (z - flight.inner) / (flight.outer - flight.inner)) : 0;
      return [x, y + factor * (x - stairs.center) * stairs.toeCrossSlope, z];
    };
    for (let step = 0; step < count; step++) {
      const start = flight.outer + depth * step;
      const end = start + depth - 0.002;
      height += rise;
      tread(
        out,
        localPoint(x0, start, height),
        localPoint(x1, start, height),
        localPoint(x1, end, height),
        localPoint(x0, end, height),
        bottom,
      );
    }
    const landEnd = stairs.flights[index + 1]?.outer ?? front.z - 0.03;
    box(out, 'granite', [x0, bottom, landEnd], [x1, height + 0.003, flight.inner], color.base);
    if (detail < 2) continue;
    for (const offset of [-7.5, 0, 6.6]) {
      const x = stairs.center + offset;
      const at = (f, y) => localPoint(x, flight.outer + (flight.inner - flight.outer) * f, y);
      beam(
        out,
        'metal',
        at(0.04, height - rise * count + 0.91),
        at(0.97, height + 0.83),
        0.043,
        0.043,
        color.bronze,
      );
      for (const f of [0.08, 0.49, 0.91]) {
        const y = height - rise * count * (1 - f);
        beam(out, 'metal', at(f, y - 0.012), at(f, y + 0.9), 0.041, 0.041, color.bronze);
      }
    }
  }
  box(
    out,
    'granite',
    [stairs.center - 8.7, height, front.z - 0.045],
    [stairs.center + 8.7, stairs.doorY, front.z + 0.39],
    color.light,
  );
}

function rampDeck(out, from, to, width) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const length = Math.hypot(dx, dz);
  const delta = [(dz * width) / (2 * length), 0, (-dx * width) / (2 * length)];
  const at = (p, sign) => p.map((value, i) => value + delta[i] * sign);
  const ring = [at(from, -1), at(to, -1), at(to, 1), at(from, 1)];
  face(out, 'granite', ring, [0, 1, 0], color.base);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const depth = 0.61 + (site.ramp.footingExtensionM ?? 0);
    const low = (p) => [p[0], p[1] - depth, p[2]];
    face(out, 'granite', [a, b, low(b), low(a)], [b[2] - a[2], 0, a[0] - b[0]], color.base);
  }
  return { left: [ring[0], ring[1]], right: [ring[3], ring[2]] };
}

function locustRamp(out, detail) {
  const { ramp } = site;
  const { left, right } = rampDeck(out, ramp.from, ramp.to, ramp.width);
  rampDeck(out, ramp.to, ramp.vestibuleDoor, 1.85);
  const [x, y, z] = ramp.vestibuleDoor;
  const padBase = y - 0.58 - (ramp.footingExtensionM ?? 0);
  box(out, 'granite', [x - 0.2, padBase, z - 1.14], [x + 1.6, y, z + 1.14], color.base);
  if (detail < 2) return;
  for (const [a, b] of [left, right]) {
    const high = (p) => [p[0], p[1] + 0.87, p[2]];
    beam(out, 'metal', high(a), high(b), 0.051, 0.051, color.bronze);
    for (const f of [0.05, 0.5, 0.95]) {
      const at = a.map((value, i) => value + (b[i] - value) * f);
      beam(out, 'metal', at, high(at), 0.038, 0.038, color.bronze);
    }
  }
}

function build(out, detail) {
  exterior(out, detail);
  for (const ring of site.interiorRoof) roofVolume(out, ring, site.peak);
  for (const ring of site.stacks) roofVolume(out, ring, site.peak - 0.811);
  perimeterRoofs(out);
  vestibule(out, detail);
  oliveStairs(out, detail);
  locustRamp(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
