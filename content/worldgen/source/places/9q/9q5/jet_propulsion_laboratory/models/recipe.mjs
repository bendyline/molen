// Jet Propulsion Laboratory: Jet Propulsion Laboratory below the San Gabriel Mountains: the wide mid-rise slab of the campus, with dark glazing between close white vertical fins and a plain white roof band, one of its most prominent buildings in aerial views.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jet_propulsion_laboratory',
  title: 'Jet Propulsion Laboratory',
  anchor: [-118.17167,34.2],
  heading: 0,
  description: 'Jet Propulsion Laboratory below the San Gabriel Mountains: the wide mid-rise slab of the campus, with dark glazing between close white vertical fins and a plain white roof band, one of its most prominent buildings in aerial views.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '39444c', trim: 'd6d4ca', roof: '9a988e', base: 'b8b4a8', glass: '253642', door: '2c3438' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-308.5,-60.1],[-241.3,-58.2],[-241.3,-56.2],[-238.6,-55.9],[-239.1,-45.1],[-241.6,-45.1],[-241.6,-43.6],[-265,-44.3],[-265.3,-37.2],[-286.3,-37.7],[-286,-45.3],[-309.2,-46],[-309.2,-48.5],[-311.7,-48.5],[-311.5,-58.4],[-308.5,-58.2]]
      },
      h: 41,
      floors: 9,
      face: { style: 'ribbon', h: 0.6 },
      base: { h: 3.6, out: 0.1, color: 'b8b4a8' },
      pilasters: { bay: 3.6, w: 0.75, d: 0.9, caps: false, under: 0.1, color: 'd6d4ca' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: {
        ring: [[-308.5,-60.1],[-241.3,-58.2],[-241.3,-56.2],[-238.6,-55.9],[-239.1,-45.1],[-241.6,-45.1],[-241.6,-43.6],[-265,-44.3],[-265.3,-37.2],[-286.3,-37.7],[-286,-45.3],[-309.2,-46],[-309.2,-48.5],[-311.7,-48.5],[-311.5,-58.4],[-308.5,-58.2]]
      },
      grow: 1,
      y: 41,
      h: 3.4,
      color: 'd6d4ca',
      face: 'blank',
      cornice: 'band',
      corniceColor: 'd6d4ca',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'box', at: [-289,45,-51], size: [14,2.8,8], color: 'b8b6ac' },
    { t: 'box', at: [-262,45,-51], size: [9,2.2,7], color: 'b8b6ac' },
    { t: 'door', at: [-275.3,-37.3], deg: 0, w: 4, h: 3.2, lights: [4,1] }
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
