// Sodre National Auditorium: The Auditorio Nacional Adela Reta of the SODRE in Montevideo: a pale stone block with tall dark glazed slots, a dark glass bay with horizontal louvres that juts out over the corner entrance, and a brick stage house above.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sodre_national_auditorium',
  title: 'Sodre National Auditorium',
  anchor: [-56.19892427,-34.90407644],
  heading: -5.08,
  description: 'The Auditorio Nacional Adela Reta of the SODRE in Montevideo: a pale stone block with tall dark glazed slots, a dark glass bay with horizontal louvres that juts out over the corner entrance, and a brick stage house above.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.75,42.87],[38.39,42.72],[43.16,38.71],[43.07,-7.26],[17.73,-7.06],[17.7,-14.93],[21.89,-15.05],[21.67,-43.09],[0.77,-42.98],[0.88,0.05],[-20.52,0.11],[-20.55,17.07],[-42.92,17.05]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'c3b59a', trim: 'cfc4ac', base: '55504a', roof: '74726c', glass: '2a3236', door: '22272a' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: [4.6,3.8,3.8,3.6,3.6,3.6],
      face: {
        style: 'modern',
        bay: 7.8,
        w: 3.8,
        h: 0.95,
        sillAt: 0.03,
        glass: '2a3236',
        frame: '3c4244',
        lights: [2,4],
        edge: 2,
        rows: {
          "4": { style: 'ribbon', ribbon: true, h: 0.5, sillAt: 0.3, glass: '39505c' },
          "5": { style: 'ribbon', ribbon: true, h: 0.5, sillAt: 0.3, glass: '39505c' }
        }
      },
      faces: { "8": 'blank', "10": 'blank', "12": 'blank' },
      cornice: 'band',
      base: { h: 0.5, out: 0.06 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[20,39],[20,45],[38.6,45],[45.4,39.3],[45.4,20],[39,20],[39,39]] },
      y: 5.2,
      h: 11.8,
      floors: [2.95,2.95,2.95,2.95],
      slot: 'trim',
      color: '22272a',
      face: { style: 'curtain', bay: 2.4, glass: '222b30', frame: '3a4044' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [19,-1,30,30,0] },
      y: 23,
      h: 9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '8c5440',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [0.9,2.3,3.8,5.2,6.7,8.2,9.7,11.1], h: 0.18, out: 0.25, color: '4a5054', near: 1 },
    { t: 'box', at: [41.2,0,41], size: [4.2,4.6,0.5], color: '22272a', deg: -40 },
    { t: 'sign', at: [41.4,41.25], deg: -40, y: 3, h: 1, text: '+ABONO', color: 'f2eeea', board: '8a2430', w: 3.8 },
    { t: 'sign', at: [-4,43.15], y: 4.9, h: 0.75, text: 'AUDITORIO NACIONAL ADELA RETA', color: '4a453c', w: 26 },
    { t: 'box', at: [24,0,43.4], size: [0.9,5.2,0.9], color: 'c3b59a' },
    { t: 'box', at: [30,0,43.4], size: [0.9,5.2,0.9], color: 'c3b59a' },
    { t: 'box', at: [36,0,43.4], size: [0.9,5.2,0.9], color: 'c3b59a' }
  ],
  bury: 1.18
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
