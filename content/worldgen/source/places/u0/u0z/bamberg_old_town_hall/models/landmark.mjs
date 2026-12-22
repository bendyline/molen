import site from '../site-controls.json' with { type: 'json' };
import { buildGateTower } from './gate-tower.mjs';
import { buildTownHall } from './town-hall.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const masonry = { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 };
const lime = { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 };
const metal = { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.12 };

export const surfaces = {
  stone: masonry,
  foundation: masonry,
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.88 },
  plaster: lime,
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.78, metallic: 0.24 },
  lantern: metal,
  hardware: metal,
  paving: masonry,
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'historic-blue-gray-glazing',
    roughness: 0.56,
  },
  passage: masonry,
  paint: lime,
  frame: metal,
};

function oriented(out) {
  const rotate = ([u, y, v]) => [
    u * site.frame.u[0] + v * site.frame.v[0],
    y,
    u * site.frame.u[1] + v * site.frame.v[1],
  ];
  return {
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(rotate), rotate(normal), uv, color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(rotate), rotate(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(rotate), rotate(normal), uv, color);
    },
  };
}

function build(out, level) {
  const frame = oriented(out);
  buildGateTower(frame, site, level);
  buildTownHall(frame, site, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
