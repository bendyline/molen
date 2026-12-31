// Soo Locks: Soo Locks: four parallel chambers with long straight concrete walls and dark steel gates, and dark-roofed lock buildings on the piers between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'soo_locks',
  title: 'Soo Locks',
  anchor: [-84.35121374,46.50332435],
  heading: -4,
  description: 'Soo Locks: four parallel chambers with long straight concrete walls and dark steel gates, and dark-roofed lock buildings on the piers between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [
    {
      of: {
        ring: [[-345,-112.3],[-283.2,-107],[-223.9,-108.9],[227.5,-114.4],[458.4,-118.3],[458.2,-126.3],[227.4,-122.4],[-224.1,-116.9],[-283,-115],[-344.3,-120.3]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-347.4,-53.8],[-282.9,-72.1],[-225.8,-73],[225.9,-80.5],[255.8,-81.4],[359.4,-63.1],[360.8,-71],[256.9,-89.3],[225.7,-88.5],[-225.9,-81],[-284.1,-80],[-349.6,-61.5]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-347.1,-54.3],[-261.9,-39.4],[-223.8,-39.7],[226.9,-47.3],[264,-47.7],[356.5,-66.3],[354.9,-74.1],[262.8,-55.6],[226.7,-55.3],[-223.9,-47.7],[-260.9,-47.3],[-345.7,-62.2]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-439.2,-2.7],[-269.7,-4.8],[-222.4,-5.6],[226.3,-14.3],[291.1,-15.7],[427.6,-7.2],[428.1,-15.2],[291.4,-23.7],[226.1,-22.3],[-222.6,-13.6],[-269.8,-12.8],[-439.3,-10.7]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: { ring: [[-431,14],[-262.8,16.7],[126.8,21.9],[425.3,24.7],[425.4,16.7],[126.9,13.9],[-262.7,8.7],[-430.9,6]] },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-364.4,60.7],[-265.2,58.6],[127.4,63],[227.7,64],[315.5,85.1],[317.4,77.3],[228.6,56.1],[127.5,55],[-265.2,50.6],[-364.6,52.7]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-362.3,62.9],[-256.3,67.3],[-111.9,95.4],[174.2,103.4],[233.2,105.5],[317.7,87.4],[316,79.6],[232.3,97.6],[174.4,95.4],[-111.3,87.5],[-255.3,59.4],[-361.9,54.9]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: {
        ring: [[-370.9,117.4],[-241,123.5],[-114.8,127.3],[171.2,136.3],[311.9,140.1],[430.5,157.4],[431.6,149.5],[312.5,132.1],[171.5,128.3],[-114.6,119.3],[-240.6,115.5],[-370.5,109.4]]
      },
      y: -9.5,
      h: 10.8,
      color: 'aaa598',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'c6c1b3' }
    },
    {
      of: { ring: [[-20.7,-17],[-20.5,-8],[-20.4,2],[37.5,0.6],[37.2,-18.4]] },
      h: 6,
      floors: 1,
      color: 'b9a98c',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'hip', rise: 3, color: '3f4245' }
    },
    {
      of: { ring: [[-20.5,-8],[-44.4,-7.9],[-44.4,4.9],[-20.4,4.8],[-20.4,2]] },
      h: 6,
      floors: 1,
      color: 'b9a98c',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'hip', rise: 3, color: '3f4245' }
    },
    {
      of: { ring: [[191.9,64.6],[191.6,89.3],[170.5,89.1],[165.7,89.1],[165.7,84.6],[165.9,64.4]] },
      h: 7.5,
      floors: 2,
      color: '9b6a55',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'hip', rise: 3.5, color: '4a4d50' }
    },
    {
      of: { ring: [[188.9,-13.5],[189.3,-0.5],[189.7,12.8],[171.3,13.3],[170.9,0],[170.5,-12.9]] },
      h: 7.5,
      floors: 2,
      color: '9b6a55',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'hip', rise: 3.5, color: '4a4d50' }
    },
    {
      of: { ring: [[-171,3.6],[-154.2,4.2],[-153.8,-4.2],[-170.7,-4.8]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[-134.8,-5],[-135.1,3.6],[-108.6,4.5],[-108.3,-4.1]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[-242.1,-48.8],[-241.9,-43.9],[-227.7,-44.2],[-227.8,-49.1]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[-241.5,-76.6],[-241.5,-71.6],[-227.2,-71.9],[-227.3,-76.9]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[-240.6,-9.5],[-240.5,-4.5],[-226.2,-4.8],[-226.4,-9.8]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[-261.5,-64.8],[-262,-52.9],[-277.5,-53.5],[-280.7,-57.2],[-280.9,-61.9],[-276.8,-65.4]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[231.3,-11.2],[231.4,-2.9],[248.5,-3],[248.5,-11.3]] },
      h: 3.8,
      floors: 1,
      color: 'c3b59a',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '5a5550' }
    },
    {
      of: { ring: [[52.5,128.7],[52.3,134],[37.3,133.4],[-4.1,132.2],[-4,126.9]] },
      h: 7,
      floors: 2,
      color: 'c9c3b4',
      base: false,
      cornice: 'none',
      face: { style: 'modern', bay: 4, w: 1.8 },
      roof: { type: 'flat', parapet: 0.4, color: '55595c' }
    }
  ],
  parts: [
    { t: 'wall', path: [[-223.9,-108.9],[-230.1,-93.3],[-225.9,-81]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    {
      t: 'wall',
      path: [[-223.9,-108.9],[-230.1,-93.3],[-225.9,-81]],
      thick: 0.3,
      y: 0.85,
      h: 1,
      color: 'd5d6d2',
      near: 2
    },
    { t: 'wall', path: [[227.5,-114.4],[221.6,-100.8],[225.7,-88.5]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    {
      t: 'wall',
      path: [[227.5,-114.4],[221.6,-100.8],[225.7,-88.5]],
      thick: 0.3,
      y: 0.85,
      h: 1,
      color: 'd5d6d2',
      near: 2
    },
    { t: 'wall', path: [[-223.8,-39.7],[-228.7,-26],[-222.6,-13.6]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    {
      t: 'wall',
      path: [[-223.8,-39.7],[-228.7,-26],[-222.6,-13.6]],
      thick: 0.3,
      y: 0.85,
      h: 1,
      color: 'd5d6d2',
      near: 2
    },
    { t: 'wall', path: [[226.9,-47.3],[222.9,-33.5],[226.1,-22.3]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    { t: 'wall', path: [[226.9,-47.3],[222.9,-33.5],[226.1,-22.3]], thick: 0.3, y: 0.85, h: 1, color: 'd5d6d2', near: 2 },
    { t: 'wall', path: [[-262.8,16.7],[-271,34.2],[-265.2,50.6]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    { t: 'wall', path: [[-262.8,16.7],[-271,34.2],[-265.2,50.6]], thick: 0.3, y: 0.85, h: 1, color: 'd5d6d2', near: 2 },
    { t: 'wall', path: [[126.8,21.9],[121.6,38.6],[127.5,55]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    { t: 'wall', path: [[126.8,21.9],[121.6,38.6],[127.5,55]], thick: 0.3, y: 0.85, h: 1, color: 'd5d6d2', near: 2 },
    { t: 'wall', path: [[-111.9,95.4],[-117.8,107],[-114.6,119.3]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    { t: 'wall', path: [[-111.9,95.4],[-117.8,107],[-114.6,119.3]], thick: 0.3, y: 0.85, h: 1, color: 'd5d6d2', near: 2 },
    { t: 'wall', path: [[174.2,103.4],[169.3,116.1],[171.5,128.3]], thick: 3, y: -9.5, h: 10.3, color: '3b4044' },
    { t: 'wall', path: [[174.2,103.4],[169.3,116.1],[171.5,128.3]], thick: 0.3, y: 0.85, h: 1, color: 'd5d6d2', near: 2 },
    {
      t: 'rods',
      lines: [
        [[-194.4,0,-86.8],[-194.4,9,-86.8],0.18],
        [[-198.7,0,-25.9],[-198.7,9,-25.9],0.18],
        [[-202.3,0,26],[-202.3,9,26],0.18],
        [[-206.1,0,80.8],[-206.1,9,80.8],0.18],
        [[-209.2,0,124.7],[-209.2,9,124.7],0.18],
        [[-144.4,0,-85.8],[-144.4,9,-85.8],0.18],
        [[-148.5,0,-26.9],[-148.5,9,-26.9],0.18],
        [[-152.3,0,26.9],[-152.3,9,26.9],0.18],
        [[-156.1,0,81.8],[-156.1,9,81.8],0.18],
        [[-159.2,0,126.7],[-159.2,9,126.7],0.18],
        [[-94.3,0,-84.8],[-94.3,9,-84.8],0.18],
        [[-98.3,0,-27.9],[-98.3,9,-27.9],0.18],
        [[-102.2,0,27.9],[-102.2,9,27.9],0.18],
        [[-106,0,82.8],[-106,9,82.8],0.18],
        [[-109.2,0,128.7],[-109.2,9,128.7],0.18],
        [[-44.3,0,-83.8],[-44.3,9,-83.8],0.18],
        [[-48.1,0,-28.9],[-48.1,9,-28.9],0.18],
        [[-52.1,0,28.9],[-52.1,9,28.9],0.18],
        [[-56,0,83.8],[-56,9,83.8],0.18],
        [[-59.3,0,130.7],[-59.3,9,130.7],0.18],
        [[5.8,0,-82.8],[5.8,9,-82.8],0.18],
        [[2.1,0,-29.9],[2.1,9,-29.9],0.18],
        [[-2.1,0,29.9],[-2.1,9,29.9],0.18],
        [[-5.9,0,84.8],[-5.9,9,84.8],0.18],
        [[-9.3,0,132.7],[-9.3,9,132.7],0.18],
        [[55.8,0,-81.8],[55.8,9,-81.8],0.18],
        [[52.3,0,-30.9],[52.3,9,-30.9],0.18],
        [[48,0,30.9],[48,9,30.9],0.18],
        [[44.1,0,85.8],[44.1,9,85.8],0.18],
        [[40.7,0,134.7],[40.7,9,134.7],0.18],
        [[105.9,0,-80.8],[105.9,9,-80.8],0.18],
        [[102.5,0,-31.9],[102.5,9,-31.9],0.18],
        [[98,0,31.9],[98,9,31.9],0.18],
        [[94.2,0,86.8],[94.2,9,86.8],0.18],
        [[90.7,0,136.7],[90.7,9,136.7],0.18],
        [[155.9,0,-79.8],[155.9,9,-79.8],0.18],
        [[152.7,0,-32.9],[152.7,9,-32.9],0.18],
        [[148.1,0,32.9],[148.1,9,32.9],0.18],
        [[144.2,0,87.8],[144.2,9,87.8],0.18],
        [[140.7,0,138.7],[140.7,9,138.7],0.18],
        [[206,0,-78.8],[206,9,-78.8],0.18],
        [[202.9,0,-33.9],[202.9,9,-33.9],0.18],
        [[198.1,0,33.9],[198.1,9,33.9],0.18],
        [[194.3,0,88.8],[194.3,9,88.8],0.18],
        [[190.7,0,140.6],[190.7,9,140.6],0.18]
      ],
      color: '8f9598',
      near: 2
    }
  ],
  bury: 1.38
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
