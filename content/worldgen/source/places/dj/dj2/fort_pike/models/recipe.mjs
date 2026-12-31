// Fort Pike: Fort Pike at the Rigolets, a brick fort of the 1820s in ruins: a curved front toward the water and two straight fronts toward the land, turf and earth on top of the casemates, arched rooms round an open yard, and in the yard the roofless two-storey citadel with rows of loopholes. The outline follows the photographs, because the fort itself is not mapped as a building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pike',
  title: 'Fort Pike',
  anchor: [-89.7366535,30.166183],
  heading: -0.19198621771937624,
  description: 'Fort Pike at the Rigolets, a brick fort of the 1820s in ruins: a curved front toward the water and two straight fronts toward the land, turf and earth on top of the casemates, arched rooms round an open yard, and in the yard the roofless two-storey citadel with rows of loopholes. The outline follows the photographs, because the fort itself is not mapped as a building.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: '8c6657',
    wall2: '966f60',
    trim: 'a98d7c',
    roof: '7f7d55',
    roof2: '877e66',
    base: '775a4d',
    glass: '2a2320',
    door: '3a2a22'
  },
  mat: { wall: 'brick', wall2: 'brick', trim: 'brick', roof: 'gravel', roof2: 'gravel', base: 'brick' },
  masses: [
    {
      of: {
        ring: [[-22.15,-40.6],[-9.56,-37.46],[-0.98,-32.93],[5.52,-27.69],[10.57,-21.95],[14.45,-15.79],[17.28,-9.27],[19.08,-2.41],[19.85,4.83],[19.43,12.47],[17.56,20.61],[13.63,29.47],[5.68,39.72],[-37.42,19.2],[-42.18,17.67],[-46.1,6.33],[-43.31,2.19]],
        holes: [
          [[-18.63,-24.35],[-9.76,-21.92],[-3.99,-18.42],[0.22,-14.37],[3.32,-9.94],[5.47,-5.18],[6.72,-0.12],[7.03,5.28],[6.23,11.06],[3.86,17.39],[-1.61,24.79],[-25.17,11.78],[-29.1,0.44]]
        ]
      },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 6.8, w: 1.5, h: 0.17, sillAt: 0.42, glass: '231d1a' },
      courtFace: {
        style: 'arched',
        bay: 4.4,
        w: 2.7,
        h: 0.62,
        sillAt: 0.02,
        surround: 'none',
        sill: false,
        glass: '2a2320',
        frame: '5a4338',
        lights: [1,1]
      },
      base: { h: 0.7, out: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.25, slot: 'roof2', color: '877e66', coping: '8c6657' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-22.8,-39.11],[-10.27,-36.17],[-1.76,-31.82],[4.68,-26.77],[9.66,-21.21],[13.48,-15.24],[16.24,-8.91],[17.98,-2.23],[18.68,4.82],[18.2,12.27],[16.27,20.22],[12.27,28.9],[4.25,38.96]],
      h: 6.7,
      thick: 1.1,
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[1.97,39.42],[-37.37,18.12],[-41.05,16.65],[-44.59,6.44],[-42.6,3],[-24.87,-38.07]],
      h: 6.7,
      thick: 1.1,
      slot: 'wall'
    },
    {
      t: 'wall',
      near: 1,
      path: [[-20.8,-33.65],[-8.64,-30.35],[-0.75,-25.57],[5.01,-20.05],[9.24,-14],[12.18,-7.51],[13.89,-0.59],[14.31,6.78],[13.19,14.68],[9.95,23.32],[2.44,33.43]],
      h: 6,
      thick: 1.6,
      slot: 'roof2',
      color: '77764a'
    },
    {
      t: 'wall',
      closed: true,
      path: [[-11.71,-13.52],[-4.74,-8.79],[-1.24,-2.86],[-0.32,3.96],[-2.87,11.99],[-8.54,13.96],[-17.38,-11.56]],
      h: [4.6,6,5.6,6.4,5,6.6,5.8],
      thick: 1.1,
      slot: 'wall2',
      color: '9c6f5e',
      ragged: 0.16,
      step: 2,
      holes: [
        { edge: 0, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 0, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 1, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 1, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 2, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 2, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 3, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 3, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 5, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 5, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' }
      ]
    },
    { t: 'gate', at: [-44.42,12.1], deg: 70.8, w: 4.6, h: 5.2, thick: 0.8, arches: [{"w":2.2,"h":3.2}], cornice: 'none' },
    {
      t: 'rods',
      near: 2,
      slot: 'door',
      color: '2e2d2b',
      lines: [[[-1.13,6.1,-25.76],[1.6,6.9,-27.97],0.26],[[13.88,6.1,-0.48],[17.13,6.9,-1.18],0.26]]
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
