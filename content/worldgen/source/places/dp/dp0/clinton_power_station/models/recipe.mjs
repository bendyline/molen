// Clinton Power Station: Single-reactor nuclear station on Clinton Lake: a light blue faceted containment dome beside a long blue turbine hall with a white roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clinton_power_station',
  title: 'Clinton Power Station',
  anchor: [-88.835,40.1722],
  heading: 0,
  description: 'Single-reactor nuclear station on Clinton Lake: a light blue faceted containment dome beside a long blue turbine hall with a white roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-77.91,28.92],[-56.69,7.48],[-28.63,35.31],[-14.03,20.94],[30.01,64.06],[87.96,7.25],[79.74,-0.74],[134.27,-55.49],[63.32,-126.22],[58.75,-121.2],[46.89,-132.61],[-4.67,-80.82],[2.63,-73.29],[-14.03,-56.63],[-34.56,-77.39],[-78.59,-33.36],[-56.46,-11.23],[-66.5,-1.19],[-62.39,2.91],[-83.38,23.68]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'bdb6a8', wall2: '4d8fbe', trim: '6fa9cf', roof: 'd8d9d6', base: '98948a', glass: '45596a', metal: '7a8288' },
  mat: { wall: 'concrete_panel', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: 2,
      face: { style: 'modern', bay: 8, w: 2.4, h: 0.34 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [46,-44,108,52,-45] },
      h: 38,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      courses: false,
      pilasters: { bay: 9, w: 0.7, d: 0.25, color: '447fab' },
      cornice: 'band',
      corniceColor: 'eef0ee',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { circle: [-12,-16,22.6,24,0] },
      h: 44,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      pilasters: { bay: 6, w: 0.6, d: 0.2, color: '5c99c2' },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-34,-38],[-68,-38],[-68,0],[-34,0]] },
      h: 22,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-12,-16],
      y: 44.12,
      r: 22.6,
      n: 16,
      drum: 0,
      rise: 19,
      ribs: 16,
      ribColor: '5c99c2',
      dome: '6fa9cf',
      roofSlot: 'trim',
      wins: 0,
      lantern: 0,
      finial: false
    },
    { t: 'boxes', slot: 'roof', color: 'e4e5e2', at: [[46,39.2,-44,76,2.4,30,-45]] },
    { t: 'turned', at: [-66,-52], layers: [[0,1.8],[56,1.3]], color: 'c9c8c2', n: 20, slot: 'trim' }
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
