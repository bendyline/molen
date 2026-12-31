// South Carolina State Museum: The South Carolina State Museum in the former Columbia Mill: a very long four-storey red brick textile mill with close rows of white-framed windows, a white coping along its flat roof and a white entrance canopy in the middle of the long front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'south_carolina_state_museum',
  title: 'South Carolina State Museum',
  anchor: [-81.04823514,33.99896328],
  heading: -19.983,
  description: 'The South Carolina State Museum in the former Columbia Mill: a very long four-storey red brick textile mill with close rows of white-framed windows, a white coping along its flat roof and a white entrance canopy in the middle of the long front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-4.63,59.94],[-4.65,63.61],[5.37,63.57],[5.33,59.34],[44.73,58.91],[44.69,57.59],[74.06,57.2],[73.6,22.26],[74.47,22.06],[74,-12.89],[71.88,-12.86],[71.84,-17.09],[65.27,-17.12],[65.16,-10.3],[50.91,-10.22],[50.69,-16.88],[44.26,-16.58],[44.24,-24.49],[55.37,-24.66],[55.18,-37.91],[44.06,-37.74],[43.59,-63.98],[2.3,-63.45],[2.62,-25.94],[-2.71,-25.77],[-2.93,-37.44],[-28.32,-37.19],[-27.64,-1.38],[-22.4,-1.31],[-22.2,14.82],[-8.5,14.81],[-8.33,20.13],[-14.99,20.34],[-14.91,25.9],[-19.46,26.09],[-19.5,16.07],[-32.74,16.26],[-32.63,21.03],[-74.47,21.63],[-73.95,60.8]]
    }
  ],
  parts: []
};

const design = {
  front: 39,
  tone: { wall: '97604a', trim: 'dcd6c8', roof: '8b8a86', base: '7a5446', door: '3a3f44', glass: '39424c' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: 4,
      face: { style: 'mill', bay: 3.5, w: 2, h: 0.68, sillAt: 0.16, head: 'segment', frame: 'e4ded0', trim: '7e4f3e', edge: 1.2 },
      base: { h: 0.9, out: 0.15 },
      cornice: 'band',
      corniceColor: 'dcd6c8',
      roof: { type: 'flat', parapet: 0.8, coping: 'dcd6c8' }
    }
  ],
  parts: [
    { t: 'portico', at: [0.4,63.6], edge: 1, mass: 0, w: 11, depth: 5, h: 5.6, n: 4, r: 0.32, order: 'square', ped: 0 },
    { t: 'door', mass: 0, edge: 1, w: 4, h: 3.6, color: '2c3238' },
    { t: 'box', at: [0.4,6.4,64.2], size: [10.5,1.3,0.25], color: 'dcd6c8', near: 1 },
    { t: 'sign', text: 'STATE MUSEUM', at: [0.4,64.4], deg: 0, y: 6.65, h: 0.75, w: 9.6, color: '3a3a3c' },
    { t: 'box', at: [52,19,46], size: [9,3,7], color: 'e2ded4' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
