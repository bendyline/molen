// Fort Pike: Fort Pike at the Rigolets, a brick fort of the 1820s in ruins: a curved front toward the water and two straight fronts toward the land, turf and earth on top of the casemates, arched rooms round an open yard, and in the yard the roofless two-storey citadel with rows of loopholes. The outline follows the photographs, because the fort itself is not mapped as a building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pike',
  title: 'Fort Pike',
  anchor: [-89.7366535,30.166183],
  heading: 0,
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
        ring: [[-13,-62],[0,-58],[15.6,-49],[28.6,-38],[39,-22],[44,-6],[44,4],[42,18],[38,30],[32,44],[25,58],[-4,40],[-22,23],[-28,25],[-56.5,15.6],[-30,-12],[-22,-38]],
        holes: [[[3,-35],[11,-25],[14,-22],[18.8,-6],[19.4,5],[16.8,14],[22,25],[-18,5]]]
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
      path: [[-12.77,-60.92],[0,-56.9],[15.27,-47.95],[27.94,-37.12],[38.04,-21.46],[42.91,-5.85],[42.9,3.9],[40.99,17.57],[37.14,29.32],[31.35,43.11],[24.56,56.99]],
      h: 6.7,
      thick: 1.1,
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[24.56,56.99],[-3.89,38.91],[-21.24,22.21],[-27.18,24.27],[-55.44,15.31],[-28.98,-11.59],[-21.45,-37.05],[-12.77,-60.92]],
      h: 6.7,
      thick: 1.1,
      slot: 'wall'
    },
    {
      t: 'wall',
      near: 1,
      path: [[-9,-55],[2,-49],[12,-39],[26,-22],[33,-4],[32.5,13],[25,34],[21.5,47]],
      h: 6,
      thick: 1.6,
      slot: 'roof2',
      color: '77764a'
    },
    {
      t: 'wall',
      closed: true,
      path: [[6.3,-22.6],[13,-14],[16,-4],[16.2,6],[14.6,14],[9,12.6],[11,3],[10.3,-5],[7,-13],[2.4,-19.4]],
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
        { edge: 5, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 6, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 6, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' },
        { edge: 7, bay: 2.3, w: 0.75, h: 0.55, sill: 1.5, head: 'flat' },
        { edge: 7, bay: 2.3, w: 0.75, h: 0.55, sill: 3.3, head: 'flat' }
      ]
    },
    { t: 'gate', at: [-27.2,-22], deg: 107, w: 4.6, h: 5.2, thick: 0.8, arches: [{"w":2.2,"h":3.2}], cornice: 'none' },
    {
      t: 'rods',
      near: 2,
      slot: 'door',
      color: '2e2d2b',
      lines: [[[30.5,6.1,-12],[34,6.9,-13.8],0.26],[[29.5,6.1,22],[33,6.9,23.4],0.26]]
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
