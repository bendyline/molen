// Runestone Museum: The Runestone Museum on Broadway in Alexandria, Minnesota, home of the Kensington Runestone: a low cream stucco building with a dark red parapet band, red sloped awnings over the windows and the glazed entrance between two fieldstone piers, a flag and a tall name sign at the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'runestone_museum',
  title: 'Runestone Museum',
  anchor: [-95.37802417,45.89016207],
  heading: -19.654,
  description: 'The Runestone Museum on Broadway in Alexandria, Minnesota, home of the Kensington Runestone: a low cream stucco building with a dark red parapet band, red sloped awnings over the windows and the glazed entrance between two fieldstone piers, a flag and a tall name sign at the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.82,-6.73],[-17.56,-6.61],[-15.93,-6.25],[-15.92,6.11],[4.25,6.47],[4.16,7.98],[2.66,13.4],[9.65,15.46],[13.59,15.55],[22.44,-14.18],[22.27,-15.57],[-22.9,-15.14]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'c4ab7e', trim: '8e3428', roof: '75706a', base: '8a8478', glass: '2e3a42', door: '30363a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.05 },
      cornice: 'band',
      corniceColor: '8e3428',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'door', edge: 8, u: 0.5, w: 3.6, h: 2.7, lights: [4,1], color: '2c3034' },
    {
      t: 'window',
      edge: 8,
      u: 0.09,
      y: 0.95,
      w: 1.5,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: '2c3034',
      trim: '2c3034'
    },
    {
      t: 'window',
      edge: 8,
      u: 0.17,
      y: 0.95,
      w: 1.5,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: '2c3034',
      trim: '2c3034'
    },
    {
      t: 'window',
      edge: 8,
      u: 0.25,
      y: 0.95,
      w: 1.5,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [1,1],
      frame: '2c3034',
      trim: '2c3034'
    },
    {
      t: 'window',
      edge: 8,
      u: 0.735,
      y: 0.55,
      w: 2.1,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      frame: '2c3034',
      trim: '2c3034'
    },
    {
      t: 'window',
      edge: 8,
      u: 0.91,
      y: 0.55,
      w: 2.1,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,1],
      frame: '2c3034',
      trim: '2c3034'
    },
    {
      t: 'sheet',
      color: '8e3428',
      faces: [
        [[13.836261604807595,3.45,15.011788024948505],[15.762100456949204,3.45,8.490197366559872],[16.615661587238304,2.75,8.742255686913701],[14.689822735096694,2.75,15.263846345302333]],
        [[14.689822735096694,2.75,15.263846345302333],[16.615661587238304,2.75,8.742255686913701],[15.762100456949204,3.45,8.490197366559872],[13.836261604807595,3.45,15.011788024948505]],
        [[14.689822735096694,2.75,15.263846345302333],[16.615661587238304,2.75,8.742255686913701],[16.615661587238304,2.45,8.742255686913701],[14.689822735096694,2.45,15.263846345302333]],
        [[14.689822735096694,2.45,15.263846345302333],[16.615661587238304,2.45,8.742255686913701],[16.615661587238304,2.75,8.742255686913701],[14.689822735096694,2.75,15.263846345302333]]
      ]
    },
    {
      t: 'sheet',
      color: '8e3428',
      faces: [
        [[16.825225083578548,3.45,4.890070790019595],[18.581136978178254,3.45,-1.056085398511217],[19.434698108467355,2.75,-0.8040270781573886],[17.67878621386765,2.75,5.142129110373424]],
        [[17.67878621386765,2.75,5.142129110373424],[19.434698108467355,2.75,-0.8040270781573886],[18.581136978178254,3.45,-1.056085398511217],[16.825225083578548,3.45,4.890070790019595]],
        [[17.67878621386765,2.75,5.142129110373424],[19.434698108467355,2.75,-0.8040270781573886],[19.434698108467355,2.45,-0.8040270781573886],[17.67878621386765,2.45,5.142129110373424]],
        [[17.67878621386765,2.45,5.142129110373424],[19.434698108467355,2.45,-0.8040270781573886],[19.434698108467355,2.75,-0.8040270781573886],[17.67878621386765,2.75,5.142129110373424]]
      ]
    },
    {
      t: 'sheet',
      color: '8e3428',
      faces: [
        [[19.360524216818792,3.45,-3.6953740020894092],[20.181837844938006,3.45,-6.476640606402209],[21.035398975227107,2.75,-6.22458228604838],[20.214085347107893,2.75,-3.443315681735581]],
        [[20.214085347107893,2.75,-3.443315681735581],[21.035398975227107,2.75,-6.22458228604838],[20.181837844938006,3.45,-6.476640606402209],[19.360524216818792,3.45,-3.6953740020894092]],
        [[20.214085347107893,2.75,-3.443315681735581],[21.035398975227107,2.75,-6.22458228604838],[21.035398975227107,2.45,-6.22458228604838],[20.214085347107893,2.45,-3.443315681735581]],
        [[20.214085347107893,2.45,-3.443315681735581],[21.035398975227107,2.45,-6.22458228604838],[21.035398975227107,2.75,-6.22458228604838],[20.214085347107893,2.75,-3.443315681735581]]
      ]
    },
    {
      t: 'sheet',
      color: '8e3428',
      faces: [
        [[20.900524216818795,3.45,-8.910374002089414],[21.72183784493801,3.45,-11.691640606402212],[22.57539897522711,2.75,-11.439582286048383],[21.754085347107896,2.75,-8.658315681735585]],
        [[21.754085347107896,2.75,-8.658315681735585],[22.57539897522711,2.75,-11.439582286048383],[21.72183784493801,3.45,-11.691640606402212],[20.900524216818795,3.45,-8.910374002089414]],
        [[21.754085347107896,2.75,-8.658315681735585],[22.57539897522711,2.75,-11.439582286048383],[22.57539897522711,2.45,-11.439582286048383],[21.754085347107896,2.45,-8.658315681735585]],
        [[21.754085347107896,2.45,-8.658315681735585],[22.57539897522711,2.45,-11.439582286048383],[22.57539897522711,2.75,-11.439582286048383],[21.754085347107896,2.75,-8.658315681735585]]
      ]
    },
    { t: 'box', at: [17.37555,0,4.40335], size: [0.7,2.1,0.7], color: '807c72' },
    { t: 'box', at: [19.487550000000002,0,-2.7486499999999996], size: [0.7,2.1,0.7], color: '807c72' },
    {
      t: 'sign',
      at: [18.97818,0.9886599999999992],
      deg: -73.6,
      y: 2.48,
      h: 0.24,
      text: 'RUNESTONE MUSEUM',
      color: 'e8e2d0',
      w: 4.6
    },
    { t: 'box', at: [15.148726174496645,0,18.1226], size: [0.3,7,0.3], color: '30343a' },
    { t: 'box', at: [15.148726174496645,5.5,18.1226], size: [0.35,1.2,3.6], color: 'c8b488' },
    { t: 'box', at: [15.148726174496645,3.1,18.1226], size: [0.35,2.1,3], color: 'e0dccc' },
    {
      t: 'sign',
      at: [15.348726174496644,18.1226],
      deg: -90,
      y: 5.65,
      h: 0.38,
      text: 'RUNESTONE\nMUSEUM',
      color: '4a2a20',
      w: 3.3
    },
    {
      t: 'sign',
      at: [15.348726174496644,18.1226],
      deg: -90,
      y: 3.3,
      h: 0.34,
      text: 'CHAMBER OF\nCOMMERCE\nVISITOR CENTER',
      color: '7a2420',
      w: 2.8
    },
    { t: 'flag', at: [22.295327516778524,-7.4906], h: 7.5 }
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
