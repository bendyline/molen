// Langfossen: Langfossen: 612 m of water down a mountainside into the Åkrafjord. Its three steepest parts are drawn; the map carries the stream between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'langfossen',
  title: 'Langfossen',
  anchor: [6.3388888888889,59.844444444444],
  heading: 0,
  description: 'Langfossen: 612 m of water down a mountainside into the Åkrafjord. Its three steepest parts are drawn; the map carries the stream between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.3,
    z: -150.6,
    step: 29,
    nx: 8,
    h: [-88,-92.2,-93.3,-90.8,-84,-74.4,-64.9,-58.7,-73.2,-81,-81.6,-78.6,-71.8,-62.6,-54.2,-47.1,-59,-68.3,-68.8,-65.2,-58.7,-50.1,-41,-30,-44.1,-50.5,-51.2,-46.3,-37.1,-28.7,-21,-7.2,-29.1,-31.4,-27.5,-18.6,-8.7,1.5,11.2,24.7,-6.3,-6.1,-2.4,7.8,19.4,33.1,46.9,62.7,26.3,27.7,31.5,40.4,50.8,65,80.3,98.4,62.6,67.2,71.9,79.7,88.6,99.1,111.6,126,91,101.5,109.8,115.4,122.4,131.6,142.3,152.4,116.6,130.3,138.3,142.4,150.1,159.7,168.2,174.7,145.1,155,162.8,167.2,173,181.2,189.2,194.5,170.4,178.4,188.9,195.6,196.1,198.6,204.6,209.5,196.7,205.9,216.5,220,218.4,215.7,218.7,225.5,220.9,230.7,238.8,242.2,240.3,233.8,235.9,240.7,243.7,253.7,261.2,264.1,260.6,255.6,259.9,258.7,265.2,276.2,281.4,280.6,275.7,275.7,278.9,274.3,281.2,288.8,292.4,290.8,287.4,290.8,293.9,291.1,297,302,304.9,302.8,299.6,304.1,311.2,318.2,316.1,318.1,316.3,313.9,316,320.1,335.4,356.9,334.2,334.9,330.6,327.4,332.9,340,364.6,386.1,352,351.3,348.9,352.7,365.6,374.9,393,413.6,368.4,371.4,381.4,399.5,416,423.8,432.9,446.9,405.2,412.8,427,446.1,456.6,457.2,468.5,480.6,468.2,471.1,475.3,484.7,489.4,477.9,480.5,494.9,512.1,511.4,511.6,511.5,506.8,494.7,483.7,491.9]
  }
};

const design = {
  tone: { base: '6f6d66', wall: '4c5b44', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '4c5b44',
      detail: 0.44,
      t: 'falls',
      top: [131,502],
      foot: [94,414],
      w: 9,
      wide: 80,
      spread: 1.8,
      batter: 0.5,
      pool: false
    },
    {
      cap: '4c5b44',
      detail: 0.44,
      t: 'falls',
      top: [73,90],
      foot: [34,-36],
      w: 10,
      wide: 96,
      spread: 1.9,
      batter: 0.5,
      pool: false
    },
    {
      cap: '4c5b44',
      detail: 0.44,
      t: 'falls',
      top: [33,-58],
      foot: [36,-134],
      w: 12,
      wide: 80,
      spread: 1.7,
      batter: 0.6,
      pool: false
    },
    { t: 'rock', at: [82.4,413.5], w: 3.9, d: 2.9, h: 1.8, deg: 154, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [103.8,411.5], w: 3.6, d: 2.7, h: 1.7, deg: 84, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [82.6,412], w: 3.3, d: 2.5, h: 1.5, deg: 99, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [104.2,409.6], w: 4.9, d: 3.7, h: 2.3, deg: 134, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [22.7,-29.2], w: 5.7, d: 4.2, h: 2.6, deg: 5, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [47.1,-47.1], w: 6, d: 4.5, h: 2.8, deg: 96, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [21.6,-29.6], w: 3.3, d: 2.5, h: 1.5, deg: 73, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [45.7,-40.1], w: 3.8, d: 2.8, h: 1.7, deg: 114, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [21.8,-145.6], w: 2.2, d: 1.6, h: 1, deg: 96, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [50.3,-134.7], w: 3.1, d: 2.3, h: 1.4, deg: 74, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [20.1,-134.4], w: 4.7, d: 3.5, h: 2.1, deg: 58, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [53,-141.6], w: 3, d: 2.2, h: 1.4, deg: 162, shape: 'boulder', seed: 26, near: 1 }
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
