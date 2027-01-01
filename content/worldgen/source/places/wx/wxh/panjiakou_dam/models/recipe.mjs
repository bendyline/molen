// Panjiakou Dam: Panjiakou: a wide, high pale concrete gravity dam across a mountain valley with a long close row of crest gates and the power station at its foot on the west side. Crest, station outline and 107.5 m height are recorded; sixteen bays, gate and station sizes and slope are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panjiakou_dam',
  title: 'Panjiakou Dam',
  anchor: [118.2797222,40.3886111],
  heading: 0,
  description: 'Panjiakou: a wide, high pale concrete gravity dam across a mountain valley with a long close row of crest gates and the power station at its foot on the west side. Crest, station outline and 107.5 m height are recorded; sixteen bays, gate and station sizes and slope are estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -514.8,
    z: -43.9,
    step: 19,
    nx: 55,
    h: [26.9,21.3,18.2,17.2,17.9,18.8,17.9,14.6,10.6,5.7,-2.4,-5,-7.4,-9.5,-3.3,-2.6,-2.6,-3.5,-1.5,6.3,12.9,10.4,6.5,9.1,7.6,8.8,10.7,7.6,3.2,4.1,2.6,6.1,12.2,13.5,13.5,13.5,13.8,14.5,15.4,17.3,17.6,16.3,17.1,14.5,4.8,-2.7,-3.9,1,3,3.1,3.2,3.6,5.9,10.9,17,24.3,15.4,-9.3,-34,15.2,15.5,14.7,12.7,11,7.6,3.3,-0.6,-4.5,-5.2,-1,-6.6,-8.6,-4,0.2,13.2,18.5,12.3,8.9,11.7,9.8,10.9,11.6,7.6,2.2,-1.1,-3.2,1.1,9.1,12.2,12.8,13.3,13.8,14.5,15.4,17.3,18.2,17,16.2,11.2,1.2,-5,-5.2,-1.9,0.1,0.5,4.5,8.1,12.1,18.1,24.2,20.8,14.9,-9.8,-34.5,-47.3,-44.2,-41.1,-40.2,-40.8,-43.4,-44.9,-45.4,-45.8,-47.1,-53.3,-56.4,-59,-61.4,-63.7,-65.6,-67.3,-68.6,-69.5,-70.1,-70.4,-70.5,-70.3,-70.1,-69.6,-69,-68.2,-67.2,-65.9,-64.5,-59.2,-59.8,-60,-58.3,-55.6,-51.7,-46.7,-41.8,-37.7,-36.3,-34.7,-32.3,-28.4,-23,-16.4,-10,-3.3,0.7,1.9,11,30.9,17.1,13.4,-10.3,-35,-47.2,-44.2,-41,-40.2,-40.9,-43.4,-44.9,-45.4,-45.9,-47.1,-53.5,-56.5,-59,-61.5,-63.7,-65.7,-67.4,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.6,-69,-68.2,-67.2,-65.9,-64.4,-59.1,-59.8,-59.9,-58.3,-55.6,-51.6,-46.6,-41.7,-37.7,-36.3,-34.7,-32.3,-28.3,-22.8,-16.3,-9.8,-3.2,0.7,2,11.5,33.7,14.4,11.9,-10.8,-35.5,-47.2,-44.1,-41,-40.2,-40.9,-43.4,-45,-45.4,-45.9,-47.1,-53.7,-56.5,-59.1,-61.5,-63.7,-65.7,-67.4,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.6,-69,-68.2,-67.2,-65.9,-64.4,-59.1,-59.9,-59.9,-58.2,-55.5,-51.5,-46.5,-41.6,-37.7,-36.3,-34.6,-32.2,-28.2,-22.7,-16.2,-9.7,-3,0.7,2,12,33.7,12.6,11,-11.3,-36,-47.2,-44,-40.9,-40.2,-41,-43.4,-45,-45.5,-45.9,-47.2,-53.8,-56.6,-59.1,-61.6,-63.8,-65.7,-67.4,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.6,-69,-68.2,-67.1,-65.8,-64.4,-59.1,-59.9,-59.9,-58.2,-55.4,-51.4,-46.4,-41.5,-37.6,-36.2,-34.6,-32.2,-28.1,-22.6,-16.1,-9.6,-2.9,0.8,2,12.5,32.4,12.3,11,-11.8,-36.5,-47.1,-44,-40.8,-40.2,-41,-43.5,-45,-45.5,-45.9,-47.2,-54,-56.6,-59.2,-61.6,-63.8,-65.8,-67.5,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.6,-69,-68.2,-67.1,-65.8,-64.3,-59.1,-59.9,-59.9,-58.2,-55.4,-51.3,-46.2,-43.3,-38.5,-36.2,-34.6,-32.1,-27.9,-22.5,-15.9,-9.4,-2.8,0.8,2.1,13,27.8,10.5,9.8,-12.3,-37,-47.1,-43.9,-40.8,-40.2,-41.1,-43.5,-45.1,-45.5,-46,-47.2,-54.2,-56.7,-59.2,-61.6,-63.9,-65.8,-67.5,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.6,-68.9,-68.2,-67.1,-65.8,-64.3,-59.1,-59.9,-59.8,-58.1,-55.3,-52.7,-49.3,-43.9,-38.1,-36.2,-34.5,-32.1,-27.8,-22.4,-15.8,-9.3,-2.6,0.8,2.1,13.5,23.1,4.6,5.2,-12.8,-37.5,-47,-43.8,-40.7,-40.2,-41.2,-43.5,-45.1,-45.5,-46,-47.3,-54.2,-56.7,-59.3,-61.7,-63.9,-65.8,-67.5,-68.7,-69.5,-70.1,-70.4,-70.4,-70.3,-70.1,-69.5,-68.9,-68.1,-67.1,-65.8,-64.3,-59.1,-60,-59.8,-58.1,-55.8,-53.7,-49.8,-44,-38.3,-36.1,-34.5,-32,-27.7,-22.2,-15.7,-9.2,-2.5,0.8,2.1,13.4,20.4]
  }
};

const design = {
  masses: [
    {
      h: 30,
      floors: 3,
      face: { style: 'modern', bay: 10, w: 3.5 },
      roof: { type: 'flat', parapet: 1, color: '86847c' },
      color: 'b3b0a4',
      of: { ring: [[-228.2,98.9],[-230.8,11.4],[-82,7],[-80.7,49],[-79.4,94.4],[-196,97.9]] }
    }
  ],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-500,-32],[-380,-12],[-100,-11],[430,-17],[500,-12]],
      down: [0,300],
      y: 21,
      h: 107.5,
      walk: 16,
      batter: 0.68,
      block: 20,
      color: 'b0ac9f',
      road: 'a29e93',
      parapet: { h: 1.2, t: 0.5, color: 'bdb9ac' },
      spill: [
        {
          at: 582,
          w: 290,
          bays: 16,
          gate: 14,
          pier: 4,
          color: 'bbb8ad',
          pierColor: 'b5b1a4',
          gateColor: '4f5452',
          rise: 0.6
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
