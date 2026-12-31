// Morelos Dam: Morelos: a low, straight concrete diversion dam across the Colorado with a road deck over a long row of gates and pale blocks at both ends. Line and 11.3 m height are from the map; the sixteen bays, gate, pier and abutment sizes and colors are estimated, as no photograph shows the dam.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morelos_dam',
  title: 'Morelos Dam',
  anchor: [-114.72856228,32.70522812],
  heading: 23.35,
  description: 'Morelos: a low, straight concrete diversion dam across the Colorado with a road deck over a long row of gates and pale blocks at both ends. Line and 11.3 m height are from the map; the sixteen bays, gate, pier and abutment sizes and colors are estimated, as no photograph shows the dam.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -113.8,
    z: -10.1,
    step: 6,
    nx: 39,
    h: [0.7,0.5,0.3,0.5,0.7,0.8,0.7,0.7,0.7,0.6,0.6,0.6,0.7,0.7,0.8,0.8,0.8,0.7,0.5,0.4,0.5,0.7,0.9,1,1.2,1.3,1.2,1.1,1,1,1,1,1.3,1.5,1.7,2.2,2.8,3.3,3.6,0.5,0.1,-0.3,-0.1,0.2,0.6,0.5,0.4,0.3,0.3,0.3,0.4,0.4,0.4,0.5,0.5,0.5,0.4,0.3,0.2,0.2,0.4,0.5,0.6,0.8,0.8,0.8,0.6,0.5,0.5,0.5,0.5,0.6,0.9,1.2,1.8,2.4,3.1,3.5,0.2,-0.2,-1.4,-1.7,-1.8,-1.5,-1.2,-1.1,-1.1,-1.2,-1.2,-1.1,-1.1,-1.1,-1,-1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,0,0.4,0.8,1.3,2.7,3.3,-0.1,-0.5,-1.4,-1.7,-1.8,-1.5,-1.2,-1.1,-1.1,-1.2,-1.2,-1.1,-1.1,-1.1,-1,-1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,0,0.4,0.8,1.3,2.5,3.2,0.3,-0.8,-1.4,-1.7,-1.8,-1.5,-1.2,-1.1,-1.1,-1.2,-1.2,-1.1,-1.1,-1.1,-1,-1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,-0.2,0,0.4,0.8,1.3,2.2,3]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-109.8,0.6],[109.8,-0.6]],
      down: [-1.1,98.5],
      y: 6,
      h: 11.3,
      walk: 8,
      batter: 0.7,
      color: 'a7a294',
      road: 'aca89b',
      parapet: { h: 1, t: 0.4, color: 'b9b5a8' },
      spill: [
        {
          at: 110,
          w: 194,
          bays: 16,
          gate: 4.5,
          pier: 2.2,
          color: '8f8b7e',
          pierColor: 'b0ac9f',
          gateColor: '555a55',
          rise: 0.3
        }
      ],
      houses: [
        { at: 5, w: 8, d: 9, h: 4, color: 'bcb7a8', roofColor: '8b877b', windows: false },
        { at: 215, w: 8, d: 9, h: 4, color: 'bcb7a8', roofColor: '8b877b', windows: false }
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
