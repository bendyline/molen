// Fort Jackson, Louisiana: Fort Jackson below New Orleans: a low star shaped pentagon of brick with arrow headed bastions, brick casemate arches facing the parade, turf on top and the ruined citadel in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_jackson_louisiana',
  title: 'Fort Jackson, Louisiana',
  anchor: [-89.45547017,29.35691801],
  heading: -29.53878226,
  description: 'Fort Jackson below New Orleans: a low star shaped pentagon of brick with arrow headed bastions, brick casemate arches facing the parade, turf on top and the ruined citadel in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-69.38,-5],[-81.01,-5.61],[-95.69,21.37],[-66.79,34.76],[-55.53,24.39],[-19.8,50.02],[-25.35,67.22],[-2.86,91.93],[19.58,68.15],[14.69,54.61],[52.68,27.68],[66.8,38.67],[95.15,26.62],[78.98,-2.89],[65.68,-2.64],[52.22,-48.56],[64.2,-54.93],[63.18,-89.01],[30.34,-80.7],[27.3,-66.87],[-21.52,-69.41],[-22.21,-82.97],[-55.56,-91.69],[-62.21,-57.77],[-51.02,-49.04]],
      holes: [[[33.74,-51.86],[28.71,-49.31],[-41.77,-54.26],[-64.06,2.5],[1.59,55.55],[56.97,16.95]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '9a6c55', base: '80604f', roof: '6f7d46', trim: 'b0a08c', glass: '1d1916' },
  mat: { wall: 'brick', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      face: { style: 'slits', bay: 9, w: 0.7, h: 0.16, sillAt: 0.55, edge: 2 },
      courtFace: {
        style: 'arched',
        bay: 6.4,
        w: 4.2,
        h: 3.9,
        sillAt: 0.02,
        head: 'round',
        frame: '6e4a3a',
        trim: 'ad8a70',
        lights: [1,1]
      },
      base: { h: 0.7, out: 0.25 },
      cornice: 'band',
      corniceColor: 'b0a08c',
      roof: { type: 'flat', parapet: 0.45, coping: true }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-74,6],[-85,19],[-60,28],[-52,17],[-12,49],[-16,65],[-3,80],[12,65],[8,53],[50,20],[66,30],[83,23],[72,5],[60,4],[45,-50],[55,-58],[55,-77],[34,-72],[28,-60],[-28,-62],[-30,-74],[-49,-80],[-52,-55],[-42,-46],[-62,-2]],
      h: 1.5,
      thick: 4.5,
      y: 5.6,
      color: '6f7d46',
      closed: true
    },
    {
      t: 'wall',
      path: [[-3.8,-20.5],[-1,-22.2],[9.2,-21.2],[15.4,-12.6],[8.1,-7.2],[18.9,7.6],[31.9,-1.7],[22.5,-14.6],[20.3,-12.8],[12.2,-24.3],[-0.9,-25.1],[-5.1,-22.4]],
      h: 3.6,
      thick: 1,
      color: '8c604c',
      closed: true,
      ragged: 0.35,
      step: 2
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
