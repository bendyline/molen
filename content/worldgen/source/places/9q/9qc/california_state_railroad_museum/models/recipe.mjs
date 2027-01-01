// California State Railroad Museum: Red brick museum beside Old Sacramento: a curved roundhouse front with a row of arched timber doors under wooden braces, and long brick galleries with dark windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'california_state_railroad_museum',
  title: 'California State Railroad Museum',
  anchor: [-121.5043472,38.58494853],
  heading: 33.69,
  description: 'Red brick museum beside Old Sacramento: a curved roundhouse front with a row of arched timber doors under wooden braces, and long brick galleries with dark windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-69.75,5.64],[-64.57,6.68],[-59.71,9.33],[-55.89,12.95],[-53.31,17.68],[-50.91,25.9],[-48.26,25.25],[-48.78,22.8],[-26.18,16.71],[-25.47,19.03],[-18.74,17.36],[-19.25,14.89],[-8.97,12.24],[-8.44,14.7],[33.3,3.7],[36.87,17.03],[32.92,18.26],[35.96,29.14],[44.84,26.87],[44.05,24.02],[66.12,18.01],[67.68,24.54],[78.88,21.57],[74.87,7.13],[68.13,8.81],[64.64,-4.85],[71.37,-6.54],[69.04,-15.08],[58.04,-12.23],[53.63,-28.93],[42.43,-25.95],[41.66,-28.8],[30.46,-25.82],[29.81,-28.48],[18.61,-25.5],[17.83,-28.34],[6.63,-25.37],[5.99,-28.02],[-5.21,-25.05],[-5.99,-27.89],[-16.98,-25.04],[-17.64,-27.7],[-46.51,-27.25],[-51.63,-29.45],[-53.37,-24.91],[-66.7,-28.09],[-79.59,-27.64],[-79.33,-20.51],[-76.81,-20.51],[-75.89,2.73],[-78.29,2.92],[-78.23,5.97]],
      holes: [[[68.72,20.21],[74.22,18.77],[72.15,11.47],[69.69,11.98],[67.61,15.61]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a8583e', trim: '7a4a2e', roof: '8d8780', base: '8a5a46', glass: '252d33', door: '7b4a2a', wall2: 'b0614a' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'wood_vertical', base: 'concrete_plain', door: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 2,
      face: { style: 'ribbon', h: 0.3, rows: { "0": 'blank' } },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank', "4": 'blank', "5": 'blank', "6": 'blank' },
      cornice: 'band',
      corniceColor: '6e3c2c',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[45,23.5],[65.5,17.5],[61,-4],[41,2]] },
      h: 17,
      floors: 3,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-2.5,-7,75,26,0] },
      y: 12,
      h: 3.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      roof: { type: 'gable', pitch: 14, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'door',
      edge: 0,
      w: 4.3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      trim: 'c9a07a',
      color: '80492a',
      lights: [4,3]
    },
    {
      t: 'door',
      edge: 1,
      w: 4.3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      trim: 'c9a07a',
      color: '80492a',
      lights: [4,3]
    },
    {
      t: 'door',
      edge: 2,
      w: 4.3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      trim: 'c9a07a',
      color: '80492a',
      lights: [4,3]
    },
    {
      t: 'door',
      edge: 3,
      w: 4.3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      trim: 'c9a07a',
      color: '80492a',
      lights: [4,3]
    },
    {
      t: 'door',
      edge: 4,
      w: 5.6,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      trim: 'c9a07a',
      color: '80492a',
      lights: [4,3]
    },
    {
      t: 'rods',
      color: '9a6a42',
      lines: [
        [[-69.77379325528857,7.6,5.942132365428815],[-64.67379325528856,7.6,7.042132365428815],0.22],
        [[-69.77379325528857,10.6,5.942132365428815],[-64.67379325528856,10.6,7.042132365428815],0.22],
        [[-69.77379325528857,7.6,5.942132365428815],[-69.77379325528857,10.6,5.942132365428815],0.2],
        [[-69.77379325528857,7.6,5.942132365428815],[-67.22379325528857,10.6,6.492132365428816],0.16],
        [[-67.22379325528857,10.6,6.492132365428816],[-64.67379325528856,7.6,7.042132365428815],0.16],
        [[-64.76405053241477,7.6,7.009172157243225],[-59.86405053241477,7.6,9.609172157243226],0.22],
        [[-64.76405053241477,10.6,7.009172157243225],[-59.86405053241477,10.6,9.609172157243226],0.22],
        [[-64.76405053241477,7.6,7.009172157243225],[-64.76405053241477,10.6,7.009172157243225],0.2],
        [[-64.76405053241477,7.6,7.009172157243225],[-62.31405053241477,10.6,8.309172157243225],0.16],
        [[-62.31405053241477,10.6,8.309172157243225],[-59.86405053241477,7.6,9.609172157243226],0.16],
        [[-59.94416583910414,7.6,9.550764915836677],[-56.14416583910413,7.6,13.250764915836676],0.22],
        [[-59.94416583910414,10.6,9.550764915836677],[-56.14416583910413,10.6,13.250764915836676],0.22],
        [[-59.94416583910414,7.6,9.550764915836677],[-59.94416583910414,10.6,9.550764915836677],0.2],
        [[-59.94416583910414,7.6,9.550764915836677],[-58.04416583910413,10.6,11.400764915836676],0.16],
        [[-58.04416583910413,10.6,11.400764915836676],[-56.14416583910413,7.6,13.250764915836676],0.16],
        [[-56.20626191484621,7.6,13.169421484808543],[-53.60626191484621,7.6,17.86942148480854],0.22],
        [[-56.20626191484621,10.6,13.169421484808543],[-53.60626191484621,10.6,17.86942148480854],0.22],
        [[-56.20626191484621,7.6,13.169421484808543],[-56.20626191484621,10.6,13.169421484808543],0.2],
        [[-56.20626191484621,7.6,13.169421484808543],[-54.906261914846205,10.6,15.519421484808543],0.16],
        [[-54.906261914846205,10.6,15.519421484808543],[-53.60626191484621,7.6,17.86942148480854],0.16],
        [[-53.635908092452894,7.6,17.798314563644748],[-51.235908092452895,7.6,25.998314563644747],0.22],
        [[-53.635908092452894,10.6,17.798314563644748],[-51.235908092452895,10.6,25.998314563644747],0.22],
        [[-53.635908092452894,7.6,17.798314563644748],[-53.635908092452894,10.6,17.798314563644748],0.2],
        [[-53.635908092452894,7.6,17.798314563644748],[-52.43590809245289,10.6,21.898314563644746],0.16],
        [[-52.43590809245289,10.6,21.898314563644746],[-51.235908092452895,7.6,25.998314563644747],0.16]
      ]
    },
    {
      t: 'window',
      edge: 13,
      u: 0.3,
      y: 5.6,
      w: 13,
      h: 4.6,
      head: 'flat',
      surround: 'none',
      lights: [9,2],
      frame: '30363a'
    },
    {
      t: 'window',
      edge: 13,
      u: 0.75,
      y: 5.6,
      w: 9,
      h: 4.6,
      head: 'flat',
      surround: 'none',
      lights: [6,2],
      frame: '30363a'
    },
    {
      t: 'window',
      edge: 13,
      u: 0.75,
      y: 0.1,
      w: 12,
      h: 4,
      head: 'flat',
      surround: 'none',
      lights: [6,1],
      glass: '1c2024',
      sill: false
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.5,
      y: 6,
      w: 6,
      h: 8,
      head: 'flat',
      surround: 'flat',
      glass: '3e6a8a',
      trim: 'e8e2d0'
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
