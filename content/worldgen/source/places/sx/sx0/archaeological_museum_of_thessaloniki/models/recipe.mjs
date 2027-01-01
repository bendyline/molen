// Archaeological Museum of Thessaloniki: The Archaeological Museum of Thessaloniki by Patroklos Karantinos (1962): low white blocks round two courts under flat roofs with a thin projecting slab, and an entrance porch on slim steel columns over a marble paved forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_thessaloniki',
  title: 'Archaeological Museum of Thessaloniki',
  anchor: [22.9535898,40.6250202],
  heading: -47.291,
  description: 'The Archaeological Museum of Thessaloniki by Patroklos Karantinos (1962): low white blocks round two courts under flat roofs with a thin projecting slab, and an entrance porch on slim steel columns over a marble paved forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-56.06,31.22],[-42.11,31.3],[-42.12,35.63],[-33.31,35.82],[-33.26,38.55],[-5.36,38.71],[-5.16,21.55],[-6.43,21.5],[-6.44,17.82],[5.73,17.98],[5.56,34.49],[14.21,34.52],[14.19,39.16],[46.9,39.19],[47.04,35.99],[54.88,36.15],[55.16,-15],[54.2,-15.04],[54.39,-27.55],[55.67,-27.49],[55.8,-39.03],[2.89,-39.22],[2.75,-27.69],[7.72,-27.65],[7.62,-17.06],[-8.57,-17.24],[-8.36,-22.36],[-18.95,-22.46],[-19,6.88],[-35.68,6.86],[-35.72,19.85],[-9.74,19.93],[-9.64,21.69],[-55.99,21.61]],
      holes: [
        [[23.17,-4.9],[22.44,17.37],[38.29,17.84],[38.87,-4.59]],
        [[-8.09,-13.36],[-8.37,5.71],[5.26,5.77],[5.54,-13.29]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 27,
  tone: { wall: 'dcd9d0', trim: 'b9b9b4', roof: 'a3a29d', base: 'b3ada0', glass: '394a54', door: '3c4246' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: { style: 'ribbon', h: 0.22, sillAt: 0.66, frame: '6a6e70' },
      courtFace: { style: 'curtain', bay: 2.6 },
      faces: { "27": { style: 'curtain', bay: 2.4, h: 0.72 }, "28": { style: 'curtain', bay: 2.4, h: 0.72 } },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: '8f9092',
      roof: { type: 'flat', parapet: 0.3, coping: true }
    },
    {
      of: { rect: [13,-2,9,40,0] },
      y: 0.02,
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8f9092',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-22.8,5.6,-7.5], size: [9,0.55,27], color: 'a9abaa' },
    {
      t: 'rods',
      color: '6f7476',
      lines: [
        [[-26.8,0,-19.5],[-26.8,5.6,-19.5],0.16],
        [[-26.8,0,-14.7],[-26.8,5.6,-14.7],0.16],
        [[-26.8,0,-9.9],[-26.8,5.6,-9.9],0.16],
        [[-26.8,0,-5.100000000000001],[-26.8,5.6,-5.100000000000001],0.16],
        [[-26.8,0,-0.3000000000000007],[-26.8,5.6,-0.3000000000000007],0.16],
        [[-26.8,0,4.5],[-26.8,5.6,4.5],0.16]
      ]
    },
    { t: 'door', mass: 0, edge: 27, w: 7, h: 3.6 },
    { t: 'box', near: 1, at: [-28.4,0,5], size: [0.5,7.2,1.6], color: 'e8e6e0' }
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
