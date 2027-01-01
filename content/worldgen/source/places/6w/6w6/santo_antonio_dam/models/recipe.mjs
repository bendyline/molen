// Santo Antônio Dam: Santo Antônio: a low, very long river barrage of brown-stained concrete, with a row of tall gate bays with dark green covers over muddy water and tower blocks along the powerhouse run. Bay count and the split between powerhouse and spillway are estimated; the island is not modelled.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'santo_antonio_dam',
  title: 'Santo Antônio Dam',
  anchor: [-63.9508333,-8.8016667],
  heading: -108,
  description: 'Santo Antônio: a low, very long river barrage of brown-stained concrete, with a row of tall gate bays with dark green covers over muddy water and tower blocks along the powerhouse run. Bay count and the split between powerhouse and spillway are estimated; the island is not modelled.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -1142.2,
    z: -381.8,
    step: 48,
    nx: 57,
    h: [34.8,28.9,25.3,21.2,16.9,8.9,3.9,3.8,2.7,2.1,1.3,1.1,1,1,0.9,0.7,0.5,0.3,0.2,0.1,0,0,0.1,0.1,0.3,0.3,0.1,0.1,0,0,0,0.5,1.1,1.8,3.4,7.2,7.2,10.1,12.2,12.7,9.4,8.5,10.7,8.4,9.7,17.1,20.4,19.5,23.1,36.2,39.3,37.9,38.1,37.9,38.9,38.9,36.8,34.3,31.5,29.7,24,13.4,5.1,1.8,1.9,1.3,1,1.2,1.5,1.7,1.7,1.6,1.3,1.1,0.8,0.6,0.5,0.3,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.4,1.1,1.9,4.6,7.1,8.6,11.1,11.8,9.2,8.2,11.3,14,18.7,17,21.3,28.5,31.2,28.3,25,32.7,35.1,35.9,37.5,35.1,34.1,33.2,31.5,34.1,33.1,30.1,20.8,8,3.6,3.1,1.2,0.7,1.2,2,2.8,3.6,3.2,2.9,2.4,1.8,1.5,1.2,0.8,0.4,0.1,-0.1,-0.1,0,0.1,0.1,0.2,0.3,0.6,1,0.9,4.3,7.3,8,9.2,11.1,9.5,7.9,10.6,14.7,18.8,21.9,25.3,31.8,35.4,35.7,31.4,28.6,32.1,34.2,33.7,32.8,29.8,28,28.6,29.4,32.2,30.7,21.9,12.4,4.1,3.5,1.6,0.6,1.1,2.3,3.7,3,6.4,9.1,7.1,8.4,3.1,2.4,1.8,1.1,0.4,-0.2,-0.5,-0.5,-0.2,0,0.1,0.3,0.6,0.9,0.1,-1,1.4,4.2,7.4,11.2,12.4,11.5,12.1,17.8,19.5,24.1,28.8,32,34.9,35.1,36.1,35.3,33.5,33.5,31.7,29.5,29.9,28.7,28.9,29,29.9,18.7,19.4,15.4,7.9,6.2,2.9,0.9,0.9,4.7,5.4,8.9,8.2,7.4,10.9,10.2,8.5,4.4,3.4,2.4,1.5,0.4,-0.5,-0.8,-0.7,-0.3,0,0.1,0.3,0.5,1,-0.3,1.2,2.6,6.6,8.2,9.7,12,16.4,20.4,22.7,24.9,31.8,33.6,35.1,35.1,35.1,35.4,36.3,34.1,34.1,33.4,30.9,28.3,28,29.7,30.4,30.3,11.2,9.8,9,7.6,4.3,1.7,0.8,1.6,15.8,7.8,13.1,12.6,12.4,13.9,14.1,12.2,8.1,4.6,3.2,1.9,0.5,-0.5,-1,-0.9,-0.4,0,0.2,0.3,0.4,0.9,1.6,3.6,3,5.7,9.1,8.9,12.2,19.7,24.3,30,31.7,34.8,35.4,36.1,36.4,35.3,35.3,36.1,34.2,34.3,34.3,30.9,27.5,26.8,26.6,24,25.2,11.3,9,7.1,5.6,2.8,1,0.9,2.5,2.6,2.2,14.4,18,18,15.9,13.4,13.1,11.9,8.3,4.4,2.4,0.9,-0.3,-0.8,-0.7,-0.2,0.1,0.3,0.1,0.1,2.9,4.1,3.1,3.2,4.1,7.9,7.4,12.8,21.6,27.9,32.7,37.1,41.3,39.9,38.9,36.1,35.1,34.2,34.1,35.2,34.1,32.1,30.2,27.6,24.3,22.8,20.9,21.8,13.2,8.3,7.6,4.4,2,0.9,1.3,3.2,2.5,2.2,2.9,4.4,20.5,13.9,13.1,11.4,10.8,9.7,6.4,3.2,1.5,0.1,-0.4,-0.4,-0.1,0.2,0.3,0.1,0.1,0.2,4.1,1.3,1.4,3.2,5.7,9.8,14.7,23.3,32.6,40.6,43.6,45.4,43.9,40.7,37.3,36.5,35.1,34.2,37,35.2,32.3,29.6,28.7,24.5,21.9,18.7,17.6,18.1,11,5.1,4.5,2.2,1.3,1.8,3.7,0.6,2.2,3,5,7,6.6,13.2,10.6,9.1,10.3,9.4,4.1,2.2,0.9,0.1,0,0,0.2,0.3,0.2,0.1,0.3,1.4,2.7,1,4.1,6,11.7,17.7,24.2,37.8,43.5,47.8,46.7,46,43.4,39.4,36.2,33.1,33.1,35.9,33.9,32,28.6,26,23.9,21.8,17.8,14.9,16.9,11.2,8.1,6.6,3.3,2.1,2.2,3.5,2.3,2.3,3.2,5.7,6.8,6.8,9.2,10.8,8.6,5,3.1,1.6,0.6,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.9,1.9,1.7,8.3,10.9,11.9,20.2,29.8,33.1,36.4,35.8,34.7,33.1,33,28.2,26.1,25,24.2,25.4,25.1,21.9,20.9,24.4,22.9,19.5,14.7,12.4,11.6,11.9,10.2,8.5,5.1,3.1,2.6,3.3,2.3,2.4,3.4,6.4,6.6,7,9.5,10.5,7.7,4.7,2.9,1.5,0.5,0.2,0.1,0.1,0,-0.2,-0.2,-0.2,0,0.1,0.2,1,2.8,3.7,12.2,13,20.2,25.9,34.1,36.3,35.9,34.3,32.9,32.4,27.6,25.8,24.9,24.2,25.6,25.1,21.2,21.1,25.1,22.6,18.8,13.2,11.4]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[1510.8,-22.2],[1419.9,-1.3],[933.2,40.4],[613.9,52.3],[329.3,54.4],[-72.5,29],[-464.8,6.7],[-632.9,-58.4],[-861.7,-195.9],[-1131.8,-367.7]],
      down: [-185.4,570.6],
      y: 20,
      h: 30,
      walk: 24,
      batter: 0.18,
      color: '8a7b66',
      road: '8f8a7c',
      parapet: false,
      houses: [
        { at: 780, w: 24, d: 30, out: 6, h: 10, drop: 16, color: '8e8069', roofColor: '6f6656', windows: false },
        {
          at: 880,
          w: 80,
          d: 22,
          out: 4,
          h: 4,
          drop: 16,
          color: '2f4b44',
          roof: 'gable',
          rise: 4,
          roofColor: '34534b',
          windows: false
        },
        { at: 980, w: 24, d: 30, out: 6, h: 10, drop: 16, color: '8e8069', roofColor: '6f6656', windows: false },
        {
          at: 1080,
          w: 80,
          d: 22,
          out: 4,
          h: 4,
          drop: 16,
          color: '2f4b44',
          roof: 'gable',
          rise: 4,
          roofColor: '34534b',
          windows: false
        },
        { at: 1180, w: 24, d: 30, out: 6, h: 10, drop: 16, color: '8e8069', roofColor: '6f6656', windows: false },
        {
          at: 1280,
          w: 80,
          d: 22,
          out: 4,
          h: 4,
          drop: 16,
          color: '2f4b44',
          roof: 'gable',
          rise: 4,
          roofColor: '34534b',
          windows: false
        },
        { at: 1380, w: 24, d: 30, out: 6, h: 10, drop: 16, color: '8e8069', roofColor: '6f6656', windows: false },
        {
          at: 1480,
          w: 80,
          d: 22,
          out: 4,
          h: 4,
          drop: 16,
          color: '2f4b44',
          roof: 'gable',
          rise: 4,
          roofColor: '34534b',
          windows: false
        }
      ],
      spill: [
        {
          at: 2130.475,
          w: 1099.6000000000001,
          bays: 9,
          gate: 11,
          pier: 9,
          color: '7d6e59',
          pierColor: '8a7b66',
          gateColor: '33524a',
          flow: 'b9a47e',
          rise: 3,
          hoist: { h: 7, d: 9, color: '8e8069' }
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
