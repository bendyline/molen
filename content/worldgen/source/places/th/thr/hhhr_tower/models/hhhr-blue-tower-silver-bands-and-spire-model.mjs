import {
  buildMappedGlazedTower,
  glazedTowerSurfaces,
} from '../../../../../structure-catalog/mapped-glazed-tower-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

// The shared tower recipe lets the glass start 2.5 m below the top of the podium wall, in the plane
// of that wall, and the two flickered. The round front rises flush from the street in the open
// construction photographs, so the glass starts on the top edge of the wall and stays in its plane.
const glassFoot = site.grade + 14.8;
const wallTop = site.grade + 17.3;

function glassAboveWall(out) {
  return {
    ...out,
    addQuad(slot, ref, points, ...rest) {
      const placed =
        slot === 'glass'
          ? points.map(([x, y, z]) => [x, y === glassFoot ? wallTop : y, z])
          : points;
      out.addQuad(slot, ref, placed, ...rest);
    },
  };
}
const build = (out, detail) => buildMappedGlazedTower(glassAboveWall(out), site, detail);

// Stainless steel drew the pale crossbands and the mast black; painted metal keeps their color.
export const surfaces = {
  ...glazedTowerSurfaces,
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.15 },
};
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
