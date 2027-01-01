// Fru Haugans Hotel: Fru Haugans Hotel in Mosjoen: a white wooden hotel with green trim and red tile roofs, red dormers, and a gabled entrance bay with a great arched window over tall glazed doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fru_haugans_hotel',
  title: 'Fru Haugans Hotel',
  anchor: [13.19053478,65.83563584],
  heading: 70.821,
  description: 'Fru Haugans Hotel in Mosjoen: a white wooden hotel with green trim and red tile roofs, red dormers, and a gabled entrance bay with a great arched window over tall glazed doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e3da', trim: '4f6a4c', base: '7a756c', roof: '833a33', glass: '384448', door: '4f6a4c' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-27,3.3],[25.4,3.3],[25.4,-16],[-27,-16]] },
      h: 8.4,
      floors: 3,
      face: { bay: 3.2, w: 1.1, h: 0.6, lights: [2,3], surround: 'flat', trim: '4f6a4c', frame: '4f6a4c' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.5, gableColor: 'e6e3da' }
    },
    {
      of: { ring: [[-26,14.6],[-15,14.6],[-7.4,11.4],[-7.4,3.3],[-26,3.3]] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { bay: 3, w: 1.1, h: 0.6, surround: 'flat', trim: '4f6a4c', frame: '4f6a4c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.5 }
    },
    {
      of: { ring: [[1.4,13.6],[23.4,8],[25,9],[25,3.3],[0.2,3.3]] },
      y: 0.02,
      h: 5.62,
      floors: 2,
      face: { bay: 3, w: 1.1, h: 0.6, surround: 'flat', trim: '4f6a4c', frame: '4f6a4c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.5 }
    },
    {
      of: { ring: [[-9.6,14.8],[2.6,14.8],[2.6,3.2],[-9.6,3.2]] },
      y: 0.02,
      h: 5,
      floors: 1,
      face: { bay: 2.9, w: 1.2, h: 0.55, sillAt: 0.25, surround: 'flat', trim: '4f6a4c', frame: '4f6a4c' },
      roof: { type: 'gable', pitch: 37, dir: 90, over: 0.6, gableColor: 'e6e3da' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 0, w: 5.6, h: 4, color: '4f6a4c', surround: 'flat' },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      y: 5.1,
      w: 6,
      h: 3,
      head: 'round',
      lights: [5,2],
      surround: 'arch',
      trim: '4f6a4c',
      frame: '4f6a4c'
    },
    {
      t: 'rods',
      color: '4f6a4c',
      lines: [
        [[-10.2,4.9,15.45],[-3.5,10,15.45],0.22],
        [[3.2,4.9,15.45],[-3.5,10,15.45],0.22],
        [[-9,5,14.95],[2,5,14.95],0.14]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'f0eee6', at: [[-3.5,4.1,14.95,8,0.9,0.18,0]] },
    { t: 'dormers', mass: 0, edges: [0], n: 9, w: 1.5, h: 1.4, in: 0.5, roof: 'gable', color: '8c4438' },
    { t: 'chimneys', at: [[-18,-6,15.6,1,0.8],[-2,-6,15.6,1,0.8],[15,-6,15.6,1,0.8]], color: '8a5044' }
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
