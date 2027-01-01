// Camden Fort Meagher: Camden Fort Meagher above the entrance of Cork Harbour near Crosshaven: a wide fort of stone ramparts and grass covered works on a headland, with rows of arched casemates, gun positions, barracks and a gateway flanked by banded stone columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'camden_fort_meagher',
  title: 'Camden Fort Meagher',
  anchor: [-8.2775867,51.8087574],
  heading: 0.693476,
  description: 'Camden Fort Meagher above the entrance of Cork Harbour near Crosshaven: a wide fort of stone ramparts and grass covered works on a headland, with rows of arched casemates, gun positions, barracks and a gateway flanked by banded stone columns.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -188.1,
    z: -195.7,
    step: 16,
    nx: 22,
    h: [13.4,12.4,11.3,10.3,9,7.1,4.9,2.2,-1,-4.5,-8.3,-12.1,-15.5,-17.7,-19.9,-24.4,-15.8,-13.8,-15.6,-17.3,-18.8,-20.3,14.7,14,13.4,12.8,11.7,10.2,8.4,5.9,2.7,-0.9,-5.1,-9.4,-13.1,-15.6,-19.3,-23.9,-27.7,-20.1,-14.9,-22.4,-25.4,-20,15.7,15.2,15,14.5,13.7,12.7,11.4,9,6,2.3,-1.7,-6.1,-10,-12.3,-16.8,-22.4,-26.4,-28.7,-25.4,-28.2,-17.8,-20.2,16.8,16.3,16.2,15.8,15.2,14.7,13.5,11.4,8.7,5.3,1.3,-3,-7.3,-11,-13.7,-19.6,-24.9,-28,-30.3,-27.7,-17.8,-20.7,18,17.5,17.1,16.7,16.4,15.9,14.9,13.1,10.7,7.7,4,-0.3,-5,-9.7,-13.4,-16.2,-21.4,-26.8,-29.2,-31.9,-31.9,-20.7,18.9,18.3,17.8,17.4,17.1,16.6,15.6,14.2,12.2,9.6,6.2,2,-3,-8,-12.5,-16.1,-18.7,-23,-29.1,-31.9,-19.7,-20.5,19.3,18.8,18.4,18,17.4,16.7,15.8,14.6,13,10.8,7.8,3.7,-1.1,-6.3,-11.2,-15.4,-18.6,-20.9,-24.1,-30.5,-17.9,-20.1,19.5,19,18.6,18.2,17.6,16.9,16,14.7,13.3,11.4,8.6,4.7,0.2,-5,-10.1,-14.6,-18.1,-20.5,-25.3,-30.6,-32.5,-22.5,19.5,19.1,18.8,18.5,17.9,17.3,16.2,14.8,13.4,11.5,8.9,5.3,0.8,-4.3,-9.4,-14,-17.7,-20.5,-26.2,-30.4,-32.2,-25.6,19.6,19.2,18.9,18.7,18.4,17.6,16.5,14.9,13.3,11.4,8.8,5.4,1.1,-4,-9.2,-13.8,-17.7,-20.4,-22.9,-28.8,-25.4,-17.2,19.7,19.3,19.2,19.2,18.9,18.2,16.9,15.2,13.2,10.9,8.3,5,0.6,-4.4,-9.4,-14.2,-18.2,-20.9,-22.7,-24.8,-15.6,-16.7,19.9,19.5,19.5,19.5,19.3,18.7,17.4,15.4,12.9,10.3,7.6,4.2,-0.1,-5,-10,-14.8,-18.7,-21.3,-23,-15.9,-16.2,-17.8,19.9,19.6,19.6,19.6,19.5,18.9,17.4,15,12.3,9.7,6.9,3.4,-0.9,-5.6,-10.7,-15.4,-19.1,-21.8,-23.7,-24.7,-17.4,-19.7,19.1,19,19,19.1,18.9,18.1,16.4,13.9,11.4,9,6.2,2.6,-1.7,-6.4,-11.2,-15.8,-19.5,-22.3,-24.1,-22.4,-19.4,-21.6,17.3,17.3,17.4,17.5,17.1,16.1,14.5,12.4,10.5,8.3,5.6,1.9,-2.4,-7.1,-11.8,-16.2,-20,-22.6,-24.4,-21.2,-21,-23.5,14.7,14.8,15,14.8,14.4,13.5,12.4,11.2,9.7,7.8,4.9,1.1,-3.2,-7.9,-12.5,-16.9,-20.5,-23.2,-25,-26.2,-23.9,-24.9,11.7,11.9,11.9,11.9,11.5,11.2,11,10.2,8.9,6.8,4,0.3,-4.2,-8.8,-13.4,-17.7,-21.1,-23.8,-25.5,-25.5,-24.6,-25.5,9,9.1,9.3,9.3,9.4,9.5,9.5,8.8,7.5,5.5,2.6,-1.2,-5.4,-9.9,-14.5,-18.6,-21.8,-24.3,-25.1,-24.2,-25.4,-25.6,6.7,6.9,7.1,7.2,7.5,7.7,7.6,6.8,5.6,3.7,0.8,-2.9,-7,-11.4,-15.8,-19.7,-22.6,-24.4,-21.4,-25.3,-25.4,-25.6,4.6,4.7,5.1,5.2,5.3,5.4,5.1,4.4,3.3,1.3,-1.6,-5,-8.9,-13.1,-17.3,-20.6,-22.9,-22.3,-24.7,-25.3,-25.6,-25.7,2.4,2.3,2.5,2.7,2.7,2.6,2.3,1.6,0.4,-1.5,-4.3,-7.5,-11.1,-15,-18.7,-21.3,-23.4,-25.4,-29,-28.6,-25.5,-25.9,0.2,-0.1,-0.3,-0.3,-0.3,-0.4,-0.6,-1.3,-2.7,-4.7,-7.2,-10.2,-13.5,-16.8,-19.9,-23.8,-26.3,-28.9,-31.9,-27.7,-25.5,-25.7,-2.3,-2.9,-3.2,-3.4,-3.3,-3.2,-3.5,-4.4,-6,-7.7,-9.9,-12.5,-15.3,-19.9,-23.3,-27.8,-29.4,-31.5,-29,-25.5,-25.7,-25.8,-4.7,-5.6,-6,-6.2,-6.1,-6,-6.4,-7.3,-8.5,-10.1,-12.6,-20.6,-18.1,-28.3,-30.3,-31.2,-32.2,-30.3,-25.3,-25.5,-25.8,-25.9,-7,-7.8,-8.4,-8.6,-8.4,-8.2,-8.3,-9.3,-9.8,-27.1,-28.9,-29.9,-30.6,-31.8,-32,-33,-31.8,-25.3,-25.4,-25.6,-25.8,-26]
  }
};

const design = {
  front: 4,
  stack: false,
  tone: { wall: '8f887a', roof: '666a6c', roof2: '66743e', trim: 'aaa292', base: '757064', glass: '2a2c2b', door: '3b3a35' },
  mat: { wall: 'stone_drywall', roof: 'slate', roof2: 'gravel', trim: 'stone_ashlar', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-5.1,9.9],[6,9.8],[5.8,5.8],[3.2,6.3],[3.3,-11.4],[1.3,-11.3],[1.3,-9],[-2.7,-9],[-2.7,-11.1],[-5.1,-10.9]]
      },
      h: 4,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      faces: { "4": 'blank', "5": 'blank', "6": 'blank', "7": 'blank', "8": 'blank' },
      base: { h: 0.5, out: 0.14 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[11.7,-29.7],[24.8,24.7],[21.9,25.4],[22.5,27.6],[16,28.9],[3.4,-27.2]] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[-22.9,48.7],[-32.6,42.1],[-9.9,8.8],[-0.3,15.4]] },
      h: 4.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: {
        ring: [[-42.6,22.7],[-30.2,15.5],[-26.6,21.3],[-66,47.6],[-69.9,41.3],[-67.1,39.1],[-68.3,35.4],[-59.3,30.4],[-57.7,33]]
      },
      h: 4.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[-22.3,56.3],[-21.1,61.5],[-38.4,65.8],[-39.5,62],[-34.1,60.7],[-34.5,59.4]] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' },
      near: 1
    },
    {
      of: {
        ring: [[-79.8,-162.1],[-24.6,-117.4],[-18.8,-124.4],[-1.6,-109.6],[-15.5,-92.8],[-74.2,-141.2],[-88.2,-116.3],[-102.4,-124.9]]
      },
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[5.6,40.6],[8,32.3],[18.9,35.4],[15,48.4]] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-18.1,20.9],[-9.9,8.8],[-0.3,15.4],[-9,28.5]] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-77.2,-72.1],[-63.6,-60.3],[-72.3,-50.5],[-85.7,-62.4]] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-60.6,-61.4],[-43,-46.8],[-47.3,-41.3],[-65.1,-56]] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-53.3,-63.8],[-44.8,-56.7],[-41.3,-61],[-35.3,-55.7],[-42.3,-47.4],[-56.8,-59.7]] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-95.2,-71.5],[-86.9,-64.1],[-92.6,-57.8],[-100.9,-65.2]] },
      h: 3.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-72.7,-80.6],[-53.9,-64.2],[-57.7,-60],[-76.5,-76.3]] },
      h: 3.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-76.7,-84.4],[-72.9,-81],[-86.5,-66.1],[-98.1,-76.7],[-88.2,-87.4],[-80.3,-80.4]] },
      h: 5,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-68.5,-42.3],[-76.2,-32.2],[-80.5,-35.4],[-81.9,-33.7],[-85.7,-36.9],[-84.2,-38.8],[-91.6,-44.9],[-93.6,-42.8],[-98.6,-46.9],[-90.9,-57.8],[-83.9,-49.3],[-82.3,-50.9],[-78,-47.3],[-76.9,-49]]
      },
      h: 6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-13.1,-5.6],[-14.9,-0.6],[-24.3,12.5],[-28.5,9.4],[-19.4,-2.7],[-17.6,-7.4]] },
      h: 3.6,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[0.9,56.7],[8,32.3],[18.9,35.4],[11.8,59.7]] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-101.2,-45.7],[-81.2,-28.8],[-89.1,-19.6],[-95.9,-25.2],[-92.4,-29.5],[-105.6,-40.7]] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: { ring: [[-95.7,24.2],[-86.1,49],[-99.5,54.1],[-109.1,29.3]] },
      h: 4.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.6,
        h: 0.7,
        sillAt: 0.04,
        head: 'round',
        surround: 'arch',
        lights: [3,3],
        frame: 'cfcabb',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[-38.1,2.5],[-34.6,6.7],[-40,15.5],[-42.5,13.6],[-40.8,10.7],[-43.1,9.3]] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        lights: [2,2],
        frame: 'd8d4c8',
        trim: 'aaa292'
      },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.25 },
      near: 1
    },
    {
      of: {
        ring: [[-1.4,-93.6],[-0.5,-90.9],[5,-92.6],[9.3,-89.5],[8.8,-82.7],[0.2,-81.4],[5.1,-50],[10.6,-50.9],[13.2,-49.1],[15.2,-43.7],[14,-40.2],[6.8,-38.8],[2.7,-41.4],[-5,-40.4],[-4,-47.7],[-1.7,-48],[-0.7,-41.6],[2.3,-42.3],[-4.3,-88.3]]
      },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: {
        ring: [[100.2,53],[96.6,3.9],[99.7,3.7],[100.2,8.6],[104.7,11.9],[104,14.9],[101.3,16.2],[104.2,20.8],[103.4,25.2],[106.2,27.6],[106.4,30.8],[103.4,32.4],[104.4,40.2],[106.7,42.9],[102.8,52.8]]
      },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: { ring: [[-81.9,48.6],[-82.6,42.5],[-72.9,41.2],[-72.2,47.3]] },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: {
        ring: [[0.9,56.7],[7.2,58.3],[8.4,66.7],[4.9,70.1],[-0.9,68.4],[-3.9,60.4],[-12.5,63.8],[-10.8,72.4],[-13.6,75.8],[-17.8,76],[-19.5,71.1],[-24.3,72.5],[-23.7,76.8],[-25.7,79.2],[-29.4,79],[-31.1,75.2],[-35.8,76.3],[-38,81.8],[-43.6,80.4],[-45.4,69.6],[-25.6,64.6],[-24.6,69.8],[-20.3,68.6],[-21,64.9],[-14.7,63.6],[-17,60.3]]
      },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: {
        ring: [[61.3,110.8],[66,118.5],[57,126.1],[46.2,124.3],[45.1,127.7],[40.6,129.3],[35.2,124.8],[31.3,125.2],[27,129.3],[22.8,128.5],[21.6,126],[12.9,125.2],[14.8,116.5],[41.3,117.9],[52.3,116.2]]
      },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    },
    {
      of: {
        ring: [[-154.4,-53.9],[-150.1,-58.8],[-145.5,-56.9],[-147.9,-54.3],[-149.8,-55.4],[-152.9,-49.7],[-151,-41.9],[-146.9,-40.5],[-152,-40.4],[-155.6,-45],[-164.9,-43.9],[-166.8,-46.2],[-167.3,-51.9],[-164,-56.3]]
      },
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.25, sillAt: 0.45 },
      base: { h: 0.4, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'aaa292', color: '66743e', slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 6,
      w: 2,
      h: 3.1,
      head: 'round',
      surround: 'arch',
      lights: [2,2],
      color: '3b3a35',
      near: 1
    },
    { t: 'box', at: [-2.25,0,-11.05], size: [1,1,1], color: 'aaa292', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [-2.25,-11.05],
      layers: [[1,0.4],[1.55,0.4],[1.55,0.5],[2.05,0.5],[2.05,0.4],[2.5,0.4],[2.5,0.5],[3,0.5],[3,0.4],[3.4,0.4],[3.4,0.5],[3.96,0.5]],
      color: 'aaa292',
      n: 10,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [0.85,0,-11.05], size: [1,1,1], color: 'aaa292', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [0.85,-11.05],
      layers: [[1,0.4],[1.55,0.4],[1.55,0.5],[2.05,0.5],[2.05,0.4],[2.5,0.4],[2.5,0.5],[3,0.5],[3,0.4],[3.4,0.4],[3.4,0.5],[3.96,0.5]],
      color: 'aaa292',
      n: 10,
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-0.7,3.3,-9.35], size: [3.98,0.75,0.6], color: 'aaa292', deg: 0, slot: 'trim', near: 1 },
    {
      t: 'wall',
      path: [[-27.1,-118.4],[-104.2,-177.9],[-161.9,-54.2],[-177.1,-55.2],[-182.1,-47.6],[-178.6,-37.6],[-162,-35.8],[-118.4,93.4],[-74.3,93.8],[-44.8,179.4],[44.9,172.4],[108.8,150.2],[114.3,119.3],[135.1,109.6],[127.8,82.7],[137,63.5],[129.1,-1.2],[111.2,-8.3],[109.9,-36.5],[82.8,-159.5],[46,-190.3]],
      h: 4.3,
      thick: 3.6,
      slot: 'wall',
      color: '877f70'
    },
    {
      t: 'wall',
      path: [[-31.73,-121.97],[-104.2,-177.9],[-161.9,-54.2],[-177.1,-55.2],[-182.1,-47.6],[-178.6,-37.6],[-162,-35.8],[-118.4,93.4],[-74.3,93.8],[-44.8,179.4],[44.9,172.4],[108.8,150.2],[114.3,119.3],[135.1,109.6],[127.8,82.7],[137,63.5],[129.1,-1.2],[111.2,-8.3],[109.9,-36.5],[82.8,-159.5],[48.21,-188.45]],
      h: 4.6499999999999995,
      thick: 2,
      slot: 'roof2',
      color: '66743e',
      near: 1
    },
    {
      t: 'turned',
      at: [-0.9,-91.7],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [-0.9,-91.7], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [-4.3,-42.2],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [-4.3,-42.2], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [5.4,59.1],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [5.4,59.1], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [-42.8,77.3],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [-42.8,77.3], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [14.8,124.8],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [14.8,124.8], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [64.1,118.6],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [64.1,118.6], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [97,5.6],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [97,5.6], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    {
      t: 'turned',
      at: [100.3,51.3],
      layers: [[0,0.95],[4.6,0.85],[4.619999999999999,1.15],[4.85,1.15],[5.6,0.1]],
      color: 'aaa292',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [100.3,51.3], layers: [[3.8,0.9],[4.25,0.9]], color: '2e2d2a', n: 8, near: 2 },
    { t: 'box', at: [10,0,-22], size: [1.6,0.8,0.9], color: '33302b', deg: -60, near: 2 },
    { t: 'rods', lines: [[[9.4,1,-20.96],[10.85,1.15,-23.47],0.24]], color: '1d1e1f', slot: 'trim', near: 2 },
    { t: 'box', at: [-60,0,30], size: [1.6,0.8,0.9], color: '33302b', deg: 40, near: 2 },
    { t: 'rods', lines: [[[-60.92,1,29.23],[-58.7,1.15,31.09],0.24]], color: '1d1e1f', slot: 'trim', near: 2 }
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
