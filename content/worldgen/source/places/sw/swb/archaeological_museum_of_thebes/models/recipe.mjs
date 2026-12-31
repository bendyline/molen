// Archaeological Museum of Thebes: Archaeological museum of Thebes: low flat-roofed wings in ochre-brown masonry with a tall entrance of bare concrete piers and dark red pergola walks around the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_thebes',
  title: 'Archaeological Museum of Thebes',
  anchor: [23.31727925,38.32378617],
  heading: -90,
  description: 'Archaeological museum of Thebes: low flat-roofed wings in ochre-brown masonry with a tall entrance of bare concrete piers and dark red pergola walks around the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-12.79,-9.55],[12.98,-9.32],[12.98,-4.87],[12.28,-4.87],[12.04,8.95],[26.1,8.95],[26.1,-4.64],[22.82,-4.64],[22.82,-18.46],[8.06,-18.46],[8.06,-24.78],[-6.69,-25.01],[-6.69,-17.52],[-13.96,-17.52],[-13.96,-9.79],[-19.34,-10.02],[-19.34,2.39],[-26.14,2.39],[-26.37,20.66],[-25.2,20.66],[-25.2,25.35],[-17.94,25.35],[-17.94,20.9],[9,21.13],[9,-5.57],[-7.87,-5.57],[-7.87,2.39],[-13.02,2.39]]
    }
  ],
  parts: []
};

const design = {
  front: 15,
  tone: { wall: 'a88463', trim: 'bcb7ab', roof: '77756f', base: '8a7a66', glass: '2b2f30', door: '2a2a28' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'classical', bay: 4.2, w: 1.7, h: 0.24, sillAt: 0.58, surround: 'none', frame: '34302c' },
      base: false,
      cornice: 'band',
      corniceColor: '6e6d69',
      roof: { type: 'flat', parapet: 0.5, coping: '6e6d69' }
    }
  ],
  parts: [
    { t: 'box', at: [-22.2,0,-7.6], size: [2.6,6.3,0.7], color: 'bdb9ae', slot: 'trim' },
    { t: 'box', at: [-22.2,0,-5.4], size: [2.6,6.3,0.7], color: 'bdb9ae', slot: 'trim' },
    { t: 'box', at: [-22.2,0,-3.2], size: [2.6,6.3,0.7], color: 'bdb9ae', slot: 'trim' },
    { t: 'box', at: [-22.2,0,-1], size: [2.6,6.3,0.7], color: 'bdb9ae', slot: 'trim' },
    { t: 'box', at: [-22.2,0,1.2], size: [2.6,6.3,0.7], color: 'bdb9ae', slot: 'trim' },
    { t: 'box', at: [-21.6,6.3,-3.2], size: [4.4,0.9,10.2], color: 'bdb9ae', slot: 'trim' },
    { t: 'door', at: [-19.36,-4.3], deg: -90, w: 3, h: 3.4, steps: 0 },
    { t: 'box', at: [-25.4,3.1,-9.9], size: [7.4,0.28,3.4], color: '7c463a' },
    { t: 'box', at: [-25.4,3.1,0.4], size: [6.8,0.28,3.4], color: '7c463a' },
    { t: 'box', at: [-28.9,0,-11.4], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-28.9,0,-8.4], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-25,0,-11.4], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-22.2,0,-11.4], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-28.5,0,-1.1], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-28.5,0,1.9], size: [0.18,3.1,0.18], color: '33302d' },
    { t: 'box', at: [-24.6,0,-1.1], size: [0.18,3.1,0.18], color: '33302d' }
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
