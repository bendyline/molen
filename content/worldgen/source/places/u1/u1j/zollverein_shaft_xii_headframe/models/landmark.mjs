import site from '../site-controls.json' with { type: 'json' };
import { buildHeadframe } from './headframe.mjs';
import { buildShaftHall } from './shaft-hall.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.13 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.92 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'shaft-hall-glazing',
    roughness: 0.58,
    metallic: 0.07,
  },
  letter: {
    slot: 'trim',
    localRef: 'palette:#ede0c6',
    name: 'original-zollverein-sign',
    roughness: 0.82,
  },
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
  buildHeadframe(frame, site, level);
  buildShaftHall(frame, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
