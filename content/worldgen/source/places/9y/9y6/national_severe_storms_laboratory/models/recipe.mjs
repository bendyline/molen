// National Severe Storms Laboratory: The National Weather Center in Norman, which houses the National Severe Storms Laboratory: a wide red brick research building with limestone bands, rows of dark windows, a glazed entrance in the angled recess of the north front and a white dome on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_severe_storms_laboratory',
  title: 'National Severe Storms Laboratory',
  anchor: [-97.43986037,35.18156619],
  heading: 0,
  description: 'The National Weather Center in Norman, which houses the National Severe Storms Laboratory: a wide red brick research building with limestone bands, rows of dark windows, a glazed entrance in the angled recess of the north front and a white dome on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[48.8,41.88],[48.8,30.41],[41,30.41],[41,28.7],[34.41,28.7],[34.41,19.18],[23.18,19.18],[23.18,11.62],[62.23,11.62],[62.23,-9.61],[22.94,-9.61],[22.94,-3.76],[14.88,-3.76],[10.73,-8.64],[4.39,-3.27],[-1.22,-7.42],[-4.64,-9.13],[-8.3,-10.35],[-8.3,-24.26],[-19.04,-24.26],[-18.79,-39.39],[-32.22,-39.39],[-31.97,-41.83],[-35.39,-41.83],[-35.39,-39.39],[-61.99,-39.39],[-62.23,24.31],[-40.76,24.31],[-39.05,27.97],[-35.63,31.63],[-31.97,35.04],[-23.19,39.93],[-18.55,41.88]]
    }
  ],
  parts: []
};

const design = {
  front: 17,
  ground: false,
  tone: { wall: '96604e', trim: 'c6bba4', roof: 'aaa79c', base: 'c6bba4', glass: '2c3c46', door: '2c3438' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [1.2,1,1,1],
      face: { style: 'modern', bay: 3.6, w: 2.3, h: 1.9, sillAt: 0.26, lights: [3,1] },
      faces: {
        "10": { style: 'curtain', bay: 2 },
        "11": { style: 'curtain', bay: 2 },
        "12": { style: 'curtain', bay: 2 },
        "13": { style: 'curtain', bay: 2 },
        "14": { style: 'curtain', bay: 2 },
        "15": { style: 'curtain', bay: 2 },
        "16": { style: 'curtain', bay: 2 }
      },
      base: { h: 1, out: 0.12 },
      courses: [1,3],
      cornice: 'band',
      corniceColor: 'c6bba4',
      roof: { type: 'flat', parapet: 0.9, coping: 'c6bba4' }
    },
    {
      of: { rect: [-38,-9,24,38,0] },
      y: 17,
      h: 4,
      color: '96604e',
      face: { style: 'ribbon', h: 0.45 },
      cornice: 'band',
      corniceColor: 'c6bba4',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-0.5,24,29,16,0] },
      y: 17,
      h: 2.6,
      color: 'b8b6ac',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { circle: [34,1,4.6,12,0] },
      y: 17,
      h: 4.4,
      color: 'c6bba4',
      face: { style: 'modern', bay: 2.4, w: 1.6, h: 0.55 },
      cornice: 'band',
      corniceColor: 'c6bba4',
      roof: { type: 'dome', rise: 4.4, color: 'e4e4de' }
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
