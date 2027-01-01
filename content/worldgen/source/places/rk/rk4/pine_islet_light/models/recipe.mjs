// Pine Islet Light: Pine Islet Light, re-erected at Mackay Marina: a squat white conical tower with round portholes and a gabled door, two white railed galleries, a tall glazed lantern and a red dome with a ball.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pine_islet_light',
  title: 'Pine Islet Light',
  anchor: [149.2249167,-21.1105],
  heading: 0,
  description: 'Pine Islet Light, re-erected at Mackay Marina: a squat white conical tower with round portholes and a gabled door, two white railed galleries, a tall glazed lantern and a red dome with a ball.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f4f3ee', trim: 'e8e6de', roof: '5f6468', base: 'aaa598', glass: '303c45', door: 'dedcd4' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 5.9,
      r: 2.2,
      top: 1.5,
      color: 'f4f3ee',
      door: { deg: 0, w: 0.95, h: 2.2, color: 'd6d4cc' },
      windows: false,
      gallery: { out: 0.6, style: 'corbel', color: 'e9e8e2' },
      watch: { r: 1.45, h: 1.35, out: 0.35, color: 'f4f3ee' },
      lantern: {
        r: 1.25,
        h: 1.95,
        sill: 0.2,
        n: 10,
        color: 'e4e3dd',
        roof: 'ad2e28',
        top: 'dome',
        rise: 0.95,
        ball: 0.26,
        vane: true
      }
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'dedcd4',
      at: [[-0.62,0,2.08,0.16,2.4,0.35,0],[0.62,0,2.08,0.16,2.4,0.35,0],[0,2.4,2.02,1.6,0.18,0.55,0],[0,2.58,2,1.05,0.2,0.5,0],[0,2.78,1.98,0.5,0.18,0.45,0]]
    },
    {
      t: 'rods',
      color: '2b343b',
      lines: [
        [[0,4.2,1.5516949152542376],[0,4.2,1.7516949152542376],0.24],
        [[1.1525391516901518,1.5,1.4751828429807197],[1.2756714467552832,1.5,1.6327849937020638],0.24],
        [[-1.1525391516901518,1.5,1.4751828429807197],[-1.2756714467552832,1.5,1.6327849937020638],0.24],
        [[1.9002782112193255e-16,4.2,-1.5516949152542376],[2.145207571048796e-16,4.2,-1.7516949152542376],0.24]
      ]
    }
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
