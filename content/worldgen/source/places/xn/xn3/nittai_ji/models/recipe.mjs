// Nittai-ji: The main hall of Nittai-ji in Nagoya: a wide hall of white panels and dark timber under broad green copper roofs, with an undulating gable over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nittai_ji',
  title: 'Nittai-ji',
  anchor: [136.95499668,35.17161053],
  heading: -80.789,
  description: 'The main hall of Nittai-ji in Nagoya: a wide hall of white panels and dark timber under broad green copper roofs, with an undulating gable over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[20.37,-16.8],[12.19,-16.96],[12.27,-17.96],[-19.95,-18.42],[-20.42,18.24],[11.79,18.71],[11.8,17.22],[19.98,17.39]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e6e2d8', trim: '3a2e28', roof: '6f9c8c', base: 'b9b4a8', glass: '241c18', door: '2e221c' },
  mat: { wall: 'plaster_lime', roof: 'metal_copper', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    { of: 'plan', h: 1.4, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { ring: [[-15,15.5],[17,15.5],[17,-15.5],[-15,-15.5]] },
      y: 1.4,
      h: 7.2,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.5, sillAt: 0.3, frame: '3a2e28' },
      pilasters: { bay: 3.4, w: 0.55, d: 0.25, color: '3a2e28' },
      base: false,
      courses: false,
      roof: { type: 'flared', rise: 5, over: 3.2, lift: 1, top: 3.4 }
    },
    {
      of: { ring: [[-9.5,11.5],[12.5,11.5],[12.5,-11.5],[-9.5,-11.5]] },
      y: 11,
      h: 3,
      floors: 1,
      face: { style: 'slits', bay: 1.8, w: 0.9, h: 0.5 },
      pilasters: { bay: 2.8, w: 0.4, d: 0.2, color: '3a2e28' },
      base: false,
      roof: { type: 'irimoya', rise: 8.6, over: 3, lift: 1.1, gablet: 0.5, dir: 90, gableColor: 'e6e2d8' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '6f9c8c',
      faces: [
        [[-23.4,8.72223522509698,-8.5],[-23.4,8.440035423475615,-7.083333333333334],[-16.5,9.640035423475615,-7.083333333333334],[-16.5,9.92223522509698,-8.5]],
        [[-23.4,8.440035423475615,-7.083333333333334],[-23.4,8.495886081570527,-5.666666666666667],[-16.5,9.695886081570526,-5.666666666666667],[-16.5,9.640035423475615,-7.083333333333334]],
        [[-23.4,8.495886081570527,-5.666666666666667],[-23.4,8.989215829638626,-4.25],[-16.5,10.189215829638625,-4.25],[-16.5,9.695886081570526,-5.666666666666667]],
        [[-23.4,8.989215829638626,-4.25],[-23.4,9.902028263742169,-2.8333333333333335],[-16.5,11.102028263742168,-2.8333333333333335],[-16.5,10.189215829638625,-4.25]],
        [[-23.4,9.902028263742169,-2.8333333333333335],[-23.4,10.87261171870698,-1.4166666666666663],[-16.5,12.072611718706979,-1.4166666666666663],[-16.5,11.102028263742168,-2.8333333333333335]],
        [[-23.4,10.87261171870698,-1.4166666666666663],[-23.4,11.3,0],[-16.5,12.5,0],[-16.5,12.072611718706979,-1.4166666666666663]],
        [[-23.4,11.3,0],[-23.4,10.87261171870698,1.4166666666666674],[-16.5,12.072611718706979,1.4166666666666674],[-16.5,12.5,0]],
        [[-23.4,10.87261171870698,1.4166666666666674],[-23.4,9.90202826374217,2.8333333333333326],[-16.5,11.10202826374217,2.8333333333333326],[-16.5,12.072611718706979,1.4166666666666674]],
        [[-23.4,9.90202826374217,2.8333333333333326],[-23.4,8.989215829638626,4.25],[-16.5,10.189215829638625,4.25],[-16.5,11.10202826374217,2.8333333333333326]],
        [[-23.4,8.989215829638626,4.25],[-23.4,8.495886081570527,5.666666666666667],[-16.5,9.695886081570526,5.666666666666667],[-16.5,10.189215829638625,4.25]],
        [[-23.4,8.495886081570527,5.666666666666667],[-23.4,8.440035423475615,7.083333333333333],[-16.5,9.640035423475615,7.083333333333333],[-16.5,9.695886081570526,5.666666666666667]],
        [[-23.4,8.440035423475615,7.083333333333333],[-23.4,8.72223522509698,8.5],[-16.5,9.92223522509698,8.5],[-16.5,9.640035423475615,7.083333333333333]]
      ]
    },
    {
      t: 'rods',
      color: '3a2e28',
      lines: [
        [[-22.4,1.4,-7.2],[-22.4,8.1,-7.2],0.28],
        [[-22.4,1.4,-2.6],[-22.4,9.6,-2.6],0.28],
        [[-22.4,1.4,2.6],[-22.4,9.6,2.6],0.28],
        [[-22.4,1.4,7.2],[-22.4,8.1,7.2],0.28]
      ]
    },
    { t: 'relief', mass: 1, edge: 3, w: 11, y: 0, h: 4.6, d: 0.15, slot: 'glass' },
    { t: 'relief', mass: 1, edge: 3, w: 3.6, y: 5, h: 1.2, d: 0.35, color: '2a201a' },
    { t: 'relief', mass: 1, edge: 3, w: 2.6, y: 5.35, h: 0.5, d: 0.45, color: 'c9a24a' },
    { t: 'steps', mass: 0, edge: 3, n: 7, w: 16, h: 1.4, out: 3.4 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
