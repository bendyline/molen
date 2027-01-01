// Nairn Falls Dam and Generating Plant: Nairn Falls: a small, crooked concrete dam with three short bays and a brick generating house downstream to the south. The crest and house outlines are mapped (the house outline is tagged as part of the dam and read here as the building); height, bays, windows and colors are estimated, and the only photograph shows the falls before the dam.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nairn_falls_dam_and_generating_plant',
  title: 'Nairn Falls Dam and Generating Plant',
  anchor: [-81.57292263,46.34440898],
  heading: 34,
  description: 'Nairn Falls: a small, crooked concrete dam with three short bays and a brick generating house downstream to the south. The crest and house outlines are mapped (the house outline is tagged as part of the dam and read here as the building); height, bays, windows and colors are estimated, and the only photograph shows the falls before the dam.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -49.8,
    z: -19.8,
    step: 6,
    nx: 18,
    h: [6.6,5,3.3,1.8,0.9,0.6,0.2,-0.1,0,0.1,0.4,0.9,1.5,1.9,2.2,2.9,3.9,4.7,5.2,3.7,2,0.2,-0.1,-0.2,-0.5,-0.5,-0.2,0.1,0.4,0.9,1.3,1.7,2,2.9,4,4.8,3.9,2.5,1.2,0.2,-0.6,-0.8,-0.8,-0.5,-0.1,0,0.2,0.7,1.1,1.4,2.1,3.1,4.1,4.9,2.7,1.8,0.9,0,-0.6,-0.6,-0.4,-0.2,0,0,0,0.4,0.9,1.5,2.4,3.5,4.5,5.6,2.2,1.4,0.4,-0.1,-0.3,-0.3,-0.1,0,0,0,0,0.3,1,1.6,2.5,3.7,5,6.2,1.5,0.9,0.4,0.1,0,0,0,0,0,0,0.2,0.5,1.1,1.8,2.7,4,5.3,6.7,0.9,0.6,0.3,0,0,0,0,0,0,0,0.2,0.6,1.5,2.3,3.2,4.2,5.7,7.3,0.5,0.2,0,0,0,0,0,0,0,0,0.1,0.9,1.8,2.8,3.8,4.9,6.3,7.8,0.1,0,0,0,0,0,0,0,0,0.2,0.5,0.9,2,3.2,4.3,5.5,7,8.5,0,0,0,0,0,0,0,0,0.3,0.6,0.9,1.2,2.2,3.5,4.7,6.1,7.6,9.1,0,0,0,0,0,0,0,0,0.4,0.9,1.3,1.8,2.5,3.7,5.2,6.7,8.3,9.8,0,0,0,0,0,0,0,0,0.3,1,1.6,2.2,3,4.3,5.8,7.4,8.9,10.2,0,0,0,0,0,0,0,0.1,0.5,1.1,1.7,2.5,3.7,5,6.5,8.1,9.5,10.7,0,0,0,0,0,0,0,0.2,0.6,1.2,2,2.9,4.1,5.6,7.5,9,10.3,11.6,0,0,0,0,0,0,0,0.1,0.7,1.3,2.1,3.1,4.6,6.3,8.2,10.1,11.4,12.8,0,0,0,0,0,0,0.1,0.4,0.8,1.4,2.2,3.7,5.2,6.8,8.8,10.7,12.2,13.8,0,0,0,0,0,0.2,0.5,0.8,1,1.9,3,4.4,5.9,7.6,9.5,11.3,12.9,14.5,0,0,0,0,0.1,0.3,0.8,1.1,1.5,2.4,3.6,5,6.6,8.4,10.3,12,13.5,15.1]
  }
};

const design = {
  masses: [
    {
      h: 10,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 1.8 },
      roof: { type: 'flat', parapet: 0.8, color: '6f6b62' },
      color: '8c6253',
      of: { ring: [[19.8,72.3],[-20.7,65.8],[-15.6,46.7],[21.9,54]] }
    }
  ],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-45.8,-1.7],[-12.8,-1],[6.3,-13.9],[14.4,-3.7],[46.6,1.1]],
      down: [-9.4,48.6],
      y: 5,
      h: 10,
      walk: 3,
      batter: 0.35,
      color: '99968a',
      road: 'a5a296',
      parapet: false,
      spill: [
        {
          at: 44.5,
          w: 20,
          bays: 3,
          gate: 2.6,
          pier: 1.2,
          color: '8d8a7e',
          pierColor: 'a19e92',
          gateColor: '4a4b46',
          rise: 0.3
        }
      ]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
