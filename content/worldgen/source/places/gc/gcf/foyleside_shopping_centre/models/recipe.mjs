// Foyleside Shopping Centre: Foyleside Shopping Centre beside Derry’s city walls: a large brick shopping centre whose Newmarket Street entrance stands between two square brick towers with pale pyramid roofs, under a glazed canopy, with a glass dome on the roof behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'foyleside_shopping_centre',
  title: 'Foyleside Shopping Centre',
  anchor: [-7.31817044,54.99488415],
  heading: -56.31,
  description: 'Foyleside Shopping Centre beside Derry’s city walls: a large brick shopping centre whose Newmarket Street entrance stands between two square brick towers with pale pyramid roofs, under a glazed canopy, with a glass dome on the roof behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-68.44,-1.99],[-94,31.31],[-54.33,63.95],[-44.17,50.18],[-31.38,43.71],[-22.97,32.55],[-17.85,36.54],[-12.81,29.89],[14.97,52.12],[21.77,43.47],[25.71,46.61],[29.94,41.52],[23.76,36.58],[30.51,28.79],[37.63,34.55],[42.39,28.7],[46.1,31.79],[63.19,11.74],[93.84,-46.36],[63.14,-63.98],[33.88,-64.03],[33.88,-62.18],[31.51,-59.56],[27.14,-53.77],[31.32,-49.97],[29.66,-47.83],[27.19,-49.68],[17.12,-48.73],[11.56,-53.68],[7.71,-49.26],[-4.64,-60.38],[-6.07,-58.8],[-7.73,-60.37],[-51.19,-60.42],[-65.16,-62.23],[-66.49,-60.51],[-75.28,-61.66],[-80.04,-55.19],[-79.32,-54.44],[-83.22,-49.78]]
    }
  ],
  parts: []
};

const design = {
  front: 28,
  tone: { wall: '93533f', trim: 'c9c5b8', roof: '7c807e', base: '9a958a', glass: '34464e', door: '26282a' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: [6,5,5],
      face: {
        style: 'slits',
        bay: 9,
        w: 1.2,
        h: 0.35,
        rows: { "0": { style: 'shop', bay: 8, w: 4.5, h: 0.6, frame: '2c2e30', glass: '2a343a' } }
      },
      faces: { "27": { style: 'curtain', bay: 2.5 }, "28": { style: 'curtain', bay: 2.5 } },
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c9c5b8',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [39,-58.5,9.5,9.5,0] },
      y: 0.02,
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 9, w: 1.8, h: 0.7 },
      base: { h: 1, out: 0.15 },
      courses: [3],
      cornice: 'band',
      corniceColor: 'c9c5b8',
      roof: { type: 'pyramid', rise: 3.6, over: 0.7, color: '93a8a4' }
    },
    {
      of: { rect: [2,-55.5,9.5,9.5,0] },
      y: 0.02,
      h: 23,
      floors: [6,6,5.5,5.5],
      face: { style: 'slits', bay: 9, w: 1.8, h: 0.7 },
      base: { h: 1, out: 0.15 },
      courses: [3],
      cornice: 'band',
      corniceColor: 'c9c5b8',
      roof: { type: 'pyramid', rise: 3.6, over: 0.7, color: '93a8a4' }
    },
    {
      of: { rect: [20,-30,16,34,0] },
      y: 16,
      h: 2.5,
      color: 'c9c5b8',
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', rise: 4, dir: 90, color: '9fb8c2' }
    },
    {
      of: { circle: [-22,-20,9,12,0] },
      y: 16,
      h: 3.5,
      color: 'c9c5b8',
      face: { style: 'curtain', bay: 2.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'dome', rise: 6, color: '9fb8c2', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'box', at: [39,11.5,-63.34], size: [3,6.5,0.12], color: 'a8322a' },
    { t: 'box', at: [2,11.5,-60.34], size: [3,6.5,0.12], color: 'a8322a' },
    { t: 'sign', at: [2,-60.4], deg: 180, y: 8, h: 1.3, text: 'FOYLESIDE', color: 'ece9de', w: 9 },
    {
      t: 'sheet',
      color: 'b9ccd4',
      slot: 'roof',
      faces: [
        [[7,9,-55],[13,10.8,-59],[13,10.8,-49.6],[7,9,-49.6]],
        [[13,10.8,-59],[21,11.4,-61],[21,11.4,-48.8],[13,10.8,-49.6]],
        [[21,11.4,-61],[29,10.8,-59],[29,10.8,-49],[21,11.4,-48.8]],
        [[29,10.8,-59],[34,9,-56],[34,9,-49],[29,10.8,-49]]
      ]
    },
    {
      t: 'rods',
      color: 'e4e6e4',
      lines: [
        [[7,9,-55],[13,10.8,-59],0.2],
        [[13,10.8,-59],[21,11.4,-61],0.2],
        [[21,11.4,-61],[29,10.8,-59],0.2],
        [[29,10.8,-59],[34,9,-56],0.2],
        [[13,0,-57],[13,10.8,-59],0.25],
        [[29,0,-57],[29,10.8,-59],0.25]
      ]
    },
    { t: 'door', at: [20,-48.9], deg: 180, w: 6, h: 3.6 }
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
