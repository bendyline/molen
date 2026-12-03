import site from '../site-controls.json' with { type: 'json' };
import { buildFigure } from './figure.mjs';
import { buildFort } from './fort.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  copper: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.66 },
  gold: { slot: 'roof', graph: 'metal_painted', roughness: 0.42, metallic: 0.48 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
};

/** Enforce the PMTiles-derived U/V facade axes in the placement's fixed geographic frame. */
function oriented(out, origin, height) {
  const rotate = ([u, y, v]) => [
    site.frame.u[0] * u + site.frame.v[0] * v,
    y,
    site.frame.u[1] * u + site.frame.v[1] * v,
  ];
  const place = (point) => {
    const [u, y, v] = point;
    return rotate([u + origin[0], y + height, v + origin[1]]);
  };
  return {
    addTriangle(component, ref, points, normal, uv, color) {
      out.addTriangle(component, ref, points.map(place), rotate(normal), uv, color);
    },
    addQuad(component, ref, points, normal, uv, color) {
      out.addQuad(component, ref, points.map(place), rotate(normal), uv, color);
    },
    addConvexPolygon(component, ref, points, normal, uv, color) {
      out.addConvexPolygon(component, ref, points.map(place), rotate(normal), uv, color);
    },
  };
}

function build(out, level) {
  buildFort(oriented(out, [0, 0], 0), site, level);
  buildFigure(oriented(out, site.coreCenter, 46.94), level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
