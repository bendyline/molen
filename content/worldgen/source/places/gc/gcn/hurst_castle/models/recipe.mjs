// Hurst Castle: Long low red brick Victorian gun batteries curving both ways from the grey stone Tudor artillery fort with its round keep and bastions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hurst_castle',
  title: 'Hurst Castle',
  anchor: [-1.55198545,50.70661975],
  heading: -17.10272897,
  description: 'Long low red brick Victorian gun batteries curving both ways from the grey stone Tudor artillery fort with its round keep and bastions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[63.76,53.24],[106.14,49.26],[173,-7.91],[183.7,-36.28],[180.46,-54.69],[169.57,-64.96],[156.02,-63.99],[62.24,18.34],[56.1,14.48],[43.26,15.08],[34.09,11.46],[25.18,19.2],[-92.7,-8.56],[-147.06,-56.94],[-178.53,-52.38],[-184.14,-36.1],[-174.85,-12.27],[-176.84,-10.31],[-171.79,-9.34],[-146.71,9.44],[35.75,54.9],[36.93,61.99],[46.61,66.56]],
      holes: [
        [[98.24,36.35],[96.78,32.73],[104.12,29.45],[105.82,32.94],[124.71,17.19],[122.32,12.1],[128.69,8.13],[131.51,11.17],[135.74,7.72],[133.91,1.42],[140.5,-1.3],[142.64,1.34],[160.12,-16.23],[155.49,-19.83],[162.64,-36.63],[167.99,-35.37],[167.53,-47.39],[151.88,-38.95],[142.41,-49.97],[121.27,-30.76],[123.29,-28.36],[118.9,-24.36],[116.87,-26.77],[114.94,-24.99],[118.08,-21.05],[108.13,-11.86],[106.16,-13.84],[97.21,-5.32],[98.94,-3.21],[87.63,9.14],[88.4,16.89],[79.9,26.55],[77.05,38.34]],
        [[-6.4,29.87],[29.38,38.31],[28.85,30.43],[24.69,29.15],[20.56,34.21],[5.81,27.49],[6.52,24.54],[-31.2,15.31],[-29.5,8.51],[-31.72,8.03],[-32.66,11.7],[-44.69,8.99],[-43.87,5.08],[-58.12,1.88],[-59.86,6.89],[-65.17,5.46],[-63.85,0.52],[-93.5,-6.63],[-108.83,-20.44],[-113.66,-15.01],[-119.34,-17.14],[-117.83,-18.85],[-130.71,-30.34],[-126.35,-35.53],[-130.61,-39.02],[-135.23,-34.31],[-142.13,-40.18],[-152.69,-34.13],[-160.73,-42.75],[-160.51,-46.64],[-168.75,-35.32],[-166.8,-28.79],[-162.33,-31.76],[-150.38,-17.21],[-154.49,-13.52],[-127.94,1.18],[-126.83,-2.44],[-111.97,1.34],[-112.91,5.01],[-86.51,11.15],[-84.67,7.76],[-77.01,10.52],[-77.84,13.22],[-65.38,16.47],[-64.22,12.68],[-55.43,14.98],[-56.31,18.47],[-36.76,23.1],[-34.51,19.64],[-27.39,22.22],[-27.45,24.97],[-15.48,27.87],[-14.55,24.19],[-5.7,26.33]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 32,
  ground: false,
  tone: { wall: '96584a', wall2: 'a19a8c', trim: 'b9ad9a', roof: '8c8878', roof2: '74804e', base: '7b6a60', glass: '262626' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'gravel', roof2: 'gravel', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 9, w: 3, h: 0.5 },
      base: { h: 1.2, out: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', color: '8c8878' }
    },
    {
      of: { circle: [49,41,11,12,0] },
      h: 15,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 5.4, w: 1, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { circle: [49,41,6,12,0] },
      y: 15,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'saucer', rise: 1.6 }
    },
    {
      of: { circle: [49,66,8,12,0] },
      h: 9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 5 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [34,30,7,12,0] },
      h: 9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 5 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [64,29,7,12,0] },
      h: 9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 5 },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
