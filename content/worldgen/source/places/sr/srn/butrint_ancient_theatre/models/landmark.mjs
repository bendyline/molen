import site from '../site-controls.json' with { type: 'json' };
import { buildCavea } from './cavea.mjs';
import { buildStage } from './stage.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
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
  const geo = oriented(out);
  buildStage(geo, site, level);
  buildCavea(geo, site, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
