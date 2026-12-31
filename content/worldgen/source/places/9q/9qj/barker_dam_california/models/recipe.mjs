// Barker Dam: Barker Dam: a small curved wall of weathered concrete on a rough stone footing, closing a gap between granite rocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barker_dam_california',
  title: 'Barker Dam',
  anchor: [-116.146,34.031],
  heading: 176,
  description: 'Barker Dam: a small curved wall of weathered concrete on a rough stone footing, closing a gap between granite rocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: 22.1,
    z: -25.7,
    step: 6,
    nx: 5,
    h: [0.6,0.6,0.7,0.7,0.8,0.3,0.3,-1,-2.7,-4.5,0.1,0,-8.5,-10.3,-11.9,-0.1,-0.2,-11.9,-11.9,-12,0,0.1,0.1,-10.3,-8.5,0.1,0.3,-4.5,-2.7,-0.9,1.5,2.1,2.7,3.3,4.3,3.3,4.7,6.2,7.5,8.9]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'wall',
      path: [[33.9,10.4],[33.9,2.4],[34.5,-5.6],[31,-13.9],[26.5,-21.2]],
      down: [60.4,-3.8],
      y: 3.2,
      h: 5,
      walk: 0.9,
      batter: 0.1,
      color: 'a8a090',
      road: 'bcb5a6',
      parapet: false,
      block: 6
    },
    {
      t: 'dam',
      type: 'wall',
      path: [[34.9,8.5],[35,2.4],[35.5,-5.5],[32.1,-14.3],[28.4,-19.7]],
      down: [60.4,-3.8],
      y: 1.4,
      h: 3.2,
      walk: 1.2,
      batter: 0.25,
      color: '857866',
      road: '8f8371',
      parapet: false,
      block: 2.5,
      cut: false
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
