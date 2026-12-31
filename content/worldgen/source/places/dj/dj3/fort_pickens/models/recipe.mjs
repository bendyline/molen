// Fort Pickens: Fort Pickens on Santa Rosa Island, a five-sided brick fort with corner bastions finished in 1834: long casemates open in brick arches towards the parade ground, the north-west corner is gone, and the black concrete Battery Pensacola of 1898 stands in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_pickens',
  title: 'Fort Pickens',
  anchor: [-87.2906167,30.3269551],
  heading: 12,
  description: 'Fort Pickens on Santa Rosa Island, a five-sided brick fort with corner bastions finished in 1834: long casemates open in brick arches towards the parade ground, the north-west corner is gone, and the black concrete Battery Pensacola of 1898 stands in the middle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -92.5,
    z: -120.9,
    step: 10,
    nx: 21,
    h: [-3,-2.3,-1.8,-1.3,-1.3,-1.3,-1.3,-1.5,-1.6,-1.5,-1.4,-1.3,-1.2,-1,-0.2,0.5,1.2,1.5,1.6,1.1,0.5,-3.1,-2.5,-1.9,-1.3,-1.3,-1.3,-1.3,-1.3,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,0.2,0.9,1.7,2,1.8,1.2,0.6,-3.2,-2.6,-2,-1.5,-1.3,-1.3,-1.3,-1.1,-0.6,-0.3,-0.2,-0.1,0.1,0.6,1.1,1.4,2.1,2.5,1.9,1.3,0.7,-3.3,-2.7,-2.1,-1.6,-1.3,-1.3,-1.2,-0.9,-0.4,-0.1,0.3,0.5,0.7,1.4,1.9,2,2.2,2.1,1.8,1.5,0.8,-3.3,-2.9,-2.2,-1.7,-1.3,-1.3,-1,-0.4,-0.3,-0.1,0.4,0.8,1.2,1.9,2.4,2.6,2.3,1.8,1.7,1.6,1,-3.5,-3,-2.4,-1.8,-1.3,-1.3,-1,-0.4,-0.3,-0.2,0.3,0.9,1.5,2,2.3,2.2,2,1.8,1.7,1.7,1.1,-3.7,-3.1,-2.5,-1.9,-1.4,-1.3,-1.2,-0.6,-0.4,-0.3,0.2,0.8,1.4,1.8,1.7,1.7,1.7,1.7,1.7,1.7,1.2,-3.8,-3.3,-2.6,-2,-1.5,-1.3,-1.3,-1.1,-1,-0.5,0.1,0.6,1.3,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.4,-3.9,-3.4,-2.8,-2.1,-1.6,-1.3,-1.3,-1.3,-1.3,-0.6,0,0.5,1.1,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.5,-4,-3.5,-2.9,-2.3,-1.7,-1.3,-1.3,-1.3,-1.3,-0.7,0.1,0.8,1.4,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.6,-3.7,-3.4,-3,-2.4,-1.8,-1.3,-1.3,-1.3,-1.3,-0.6,0.5,1.3,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.7,1.6,-3.4,-3.1,-2.8,-2.4,-2,-1.4,-1.3,-1.3,-1.2,-0.5,0.5,1.2,1.7,1.7,1.7,1.6,1.5,1.4,1.2,1.1,1,-3.5,-2.9,-2.3,-2.3,-2.1,-1.5,-1.3,-1.3,-0.9,-0.2,0.5,1.1,1.7,1.5,1.1,1,0.9,0.7,0.7,0.7,0.7,-3.6,-3.2,-3,-2.7,-2.2,-1.6,-1.4,-1.1,-0.5,0.2,0.9,1.5,1.7,1.3,0.7,0.7,0.7,0.7,0.7,0.7,0.7,-3.7,-3.3,-3.3,-3.1,-2.8,-2.3,-1.8,-0.9,0,0.6,1.2,1.7,1.7,1.4,0.8,0.7,0.7,0.7,0.7,0.7,0.7,-3.8,-3.3,-3.3,-3.3,-3.3,-2.9,-2.2,-1.3,-0.6,0.3,1.1,1.7,1.7,1.4,0.8,0.7,0.7,0.7,0.7,0.7,0.7,-3.9,-3.4,-3.3,-3.3,-3.3,-3,-2.4,-1.8,-1.2,-0.2,0.5,1,1,0.9,0.7,0.7,0.7,0.7,0.7,0.7,0.7,-4.1,-3.5,-3.3,-3.4,-3.4,-3.1,-2.5,-1.9,-1.4,-0.7,-0.1,0.3,0.5,0.6,0.7,0.7,0.7,0.7,0.7,0.8,0.9,-4.2,-3.9,-3.8,-4,-3.7,-3.3,-2.6,-2.1,-1.8,-1.3,-0.9,-0.4,0,0.5,0.7,0.9,1,1.2,1.3,1.4,1.6,-4.2,-4.2,-4.2,-4.2,-3.9,-3.4,-2.8,-2.2,-2.2,-2,-1.4,-0.8,-0.2,0.3,0.8,1.4,1.6,1.7,1.7,1.7,1.7,-4.2,-4.2,-4.2,-4.2,-4.1,-3.5,-2.9,-2.3,-2.2,-2.1,-1.6,-1,-0.3,0.2,0.8,1.4,1.7,1.7,1.7,1.7,1.7,-4.2,-4.2,-4.2,-4.2,-4.2,-3.6,-3,-2.4,-2.2,-2.2,-1.7,-1.1,-0.5,0.1,0.6,1.3,1.7,1.7,1.7,1.7,1.7,-4.2,-4.2,-4.2,-4.2,-4,-3.6,-3.2,-2.5,-2.2,-2.2,-1.8,-1.2,-0.6,0,0.5,1.1,1.7,1.7,1.7,1.6,1.5,-4,-3.9,-3.7,-3.6,-3.5,-3.4,-3.3,-2.6,-2.2,-2.2,-1.9,-1.4,-0.7,-0.1,0.4,0.9,1.3,1.3,1.1,1,0.9,-3.4,-3.3,-3.2,-3,-2.9,-2.8,-2.6,-2.4,-2.2,-2.2,-2,-1.5,-0.9,-0.2,0.3,0.7,0.7,0.6,0.5,0.4,0.3]
  }
};

const design = {
  tone: { wall: 'a8745a', wall2: '5b5a55', trim: 'b98a70', roof: 'b3a684', base: '8f604a', glass: '2e2622', door: '4a4038' },
  mat: { wall: 'brick', wall2: 'concrete_plain', trim: 'brick', roof: 'gravel', base: 'brick' },
  masses: [
    {
      of: {
        ring: [[43.62,-69.63],[47.81,-1.49],[44.02,14.08],[53.03,32.97],[-13,64.4],[-62.73,-18.31],[-60.51,-19.05],[-60.87,-23.18],[-63.19,-22.95],[-26.97,-96.79],[-32.94,-101.31],[-30.52,-109.73],[-33.64,-108.27],[-70.04,-29.13],[-80.25,-33.81],[-88.37,-19.97],[-79.02,-6.94],[-69.16,-11.41],[-15.55,83.39],[-23.77,89.35],[-15.54,109.46],[10.28,88.43],[11.78,69.41],[48.89,53.09],[65.05,64.67],[97.49,59.88],[81.91,17.61],[58.09,12.14],[54.76,-63.04],[79.35,-70.11],[90.22,-115.63],[59.67,-116.78],[41.47,-104.49],[15.28,-113.67],[2.71,-108.36],[1.86,-98.69],[36.87,-87.69]]
      },
      h: 7.8,
      floors: 1,
      face: { style: 'slits', bay: 5.4, w: 0.8, h: 1.1, sillAt: 0.34, glass: '2e2622', edge: 1.5 },
      faces: {
        "0": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "1": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "2": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "3": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "4": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "8": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "35": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        },
        "36": {
          style: 'arched',
          bay: 5.4,
          w: 3.9,
          h: 0.74,
          sillAt: 0.02,
          lights: [1,1],
          surround: 'arch',
          sill: false,
          glass: '2e2622',
          edge: 1.2
        }
      },
      base: { h: 0.7 },
      cornice: 'band',
      corniceColor: 'b98a70',
      roof: { type: 'flat', parapet: 0.7, thick: 0.7, coping: 'a9826a' }
    },
    {
      of: {
        ring: [[-53.02,-43.29],[-43.65,-37.65],[-41.53,-12.81],[-24.59,-3.75],[-20.18,-6.54],[-6.85,0.38],[-7.35,5.49],[26.71,20.65],[36.72,4.56],[38.95,5.13],[37.72,8.03],[44.52,10.28],[47.81,-1.49],[37.21,-5.56],[34.02,3.02],[31.12,1.8],[32.4,-2.16],[18.55,-10.29],[13,-13.35],[11.43,-10.51],[23.32,-3.93],[20.36,1.97],[12.25,4.75],[9.35,7.21],[5.5,6.45],[3.3,3.49],[-4.63,-0.35],[3.32,-14.96],[10.8,-10.85],[12.36,-13.7],[-5.62,-23.6],[-12.2,-27.4],[-14.08,-24.96],[-22.04,-10.35],[-29.58,-14.81],[-33.38,-15.33],[-35.64,-18.53],[-34.87,-22.38],[-36.5,-31.26],[-33.52,-35.84],[-14.7,-25.3],[-12.8,-27.75],[-31.48,-38.65],[-33.52,-38.040000000000006],[-51.63,-45.43]]
      },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 9, w: 1.5, h: 2.3, sillAt: 0.02, lights: [1,1], glass: '26282a' },
      base: false,
      roof: { type: 'flat', parapet: 0.5, color: '8c8a80' }
    },
    {
      of: {
        ring: [[-14.08,-24.96],[-33.52,-35.84],[-36.5,-31.26],[-34.87,-22.38],[-35.64,-18.53],[-33.38,-15.33],[-29.58,-14.81],[-22.04,-10.35]],
        grow: 0.2
      },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a09c8c' }
    },
    {
      of: {
        ring: [[20.36,1.97],[23.32,-3.93],[3.32,-14.96],[-4.63,-0.35],[3.3,3.49],[5.5,6.45],[9.35,7.21],[12.25,4.75]],
        grow: 0.2
      },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a09c8c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'wall2',
      color: '8a877c',
      at: [-28,-23.5],
      layers: [[2.8,4.2],[3.5,4.2],[3.5,1.5],[4.1,1.4]],
      n: 16
    },
    {
      t: 'turned',
      slot: 'wall2',
      color: '8a877c',
      at: [8.4,-2.6],
      layers: [[2.8,4.2],[3.5,4.2],[3.5,1.5],[4.1,1.4]],
      n: 16
    },
    { t: 'gate', at: [-34.2,62.6], deg: 59.8, w: 8, h: 9.2, thick: 2.4, arches: [{"w":3.2,"h":5}], color: 'b0785c' }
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
