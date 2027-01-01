// MO Museum: Art museum by Daniel Libeskind from 2018: a white block 14 m high whose street corner is cut away below, so that the body hangs over the entrance like a prow, with dark glass walls and steps behind it. The rear corner with a dark sloping face is simplified.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mo_museum',
  title: 'MO Museum',
  anchor: [25.2774981,54.67935012],
  heading: -15.803,
  description: 'Art museum by Daniel Libeskind from 2018: a white block 14 m high whose street corner is cut away below, so that the body hangs over the entrance like a prow, with dark glass walls and steps behind it. The rear corner with a dark sloping face is simplified.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.9,
    z: -21.4,
    step: 6,
    nx: 12,
    h: [1.5,1.3,1,0.8,0.6,0.3,0.1,-0.2,-0.4,-0.6,-0.9,-1.1,1.5,1.2,1,0.7,0.5,0.2,0,-0.2,-0.5,-0.7,-1,-1.2,1.4,1.1,0.9,0.7,0.4,0.2,-0.1,-0.3,-0.5,-0.8,-1.1,-1.3,1.3,1.1,0.8,0.6,0.4,0.1,-0.1,-0.4,-0.6,-0.9,-1.2,-1.5,1.2,1,0.8,0.5,0.3,0,-0.2,-0.4,-0.8,-1.1,-1.3,-1.5,1.2,0.9,0.7,0.5,0.2,0,-0.3,-0.5,-0.8,-1.1,-1.4,-1.6,1.1,0.9,0.6,0.4,0.1,-0.1,-0.3,-0.6,-0.9,-1.2,-1.4,-1.7,1,0.8,0.6,0.3,0.1,-0.2,-0.4,-0.7,-1,-1.3,-1.5,-1.7,1,0.8,0.5,0.3,0,-0.2,-0.5,-0.8,-1.1,-1.3,-1.6,-1.8]
  }
};

const design = {
  tone: {
    wall: 'e2e2df',
    wall2: 'cfcfcb',
    trim: 'efefec',
    roof: '6f7173',
    roof2: '3a3f42',
    base: 'b9b8b4',
    glass: '2e3a40',
    door: '24282b'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'membrane',
    roof2: 'metal_painted',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { ring: [[27.7,17.1],[27.6,-17.3],[-27.8,-17.2],[-27.8,3],[-9,17.35]] },
      y: 4.5,
      h: 9.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, coping: '4a4d4f' }
    },
    {
      of: { ring: [[27.7,17.1],[27.6,-5.3],[9,-2.4],[-1.4,-9.4],[-1.4,-17.2],[-27.8,-17.2],[-27.8,3.1],[-9.1,17.35]] },
      h: 4.55,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'curtain', bay: 2, h: 0.96, sillAt: 0.01, glass: '2e3a40' },
        "2": { style: 'curtain', bay: 2, h: 0.96, sillAt: 0.01, glass: '2e3a40' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-27.75,3.2],[-27.75,17.4],[-9.2,17.3]] },
      y: 0,
      h: 7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8a8b8a' }
    }
  ],
  parts: [
    {
      t: 'prism',
      slot: 'wall2',
      of: { ring: [[27.5,-17.2],[27.5,-5],[9,-2],[-1.6,-9],[-1.6,-17.1]] },
      y: 4.28,
      h: 0.24,
      inset: 0,
      color: 'cfcfcb'
    },
    { t: 'sheet', slot: 'wall', color: 'e2e2df', faces: [[[13.3,-0.4,-17.2],[-1.5,-0.4,-17.2],[-1.5,4.7,-17.2]]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: '55585a',
      at: [[8.4,0,-13,1.2,0.35,7.6,0],[7.25,0,-12.86,1.2,0.71,7.6,0],[6.1,0,-12.72,1.2,1.07,7.6,0],[4.95,0,-12.58,1.2,1.43,7.6,0],[3.8,0,-12.44,1.2,1.79,7.6,0],[2.65,0,-12.3,1.2,2.15,7.6,0],[1.5,0,-12.16,1.2,2.51,7.6,0],[0.35,0,-12.02,1.2,2.87,7.6,0],[-0.8,0,-11.88,1.2,3.23,7.6,0]]
    },
    { t: 'boxes', slot: 'roof2', color: '3a3f42', at: [[-18.47,7,10.27,23.4,6.95,0.2,37.3]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'glass',
      color: '252b2f',
      faces: [[[-9.4,3.6,-17.36],[-17.2,4.3,-17.36],[-18,6.3,-17.36],[-8.6,6,-17.36]]]
    },
    { t: 'boxes', near: 1, slot: 'glass', color: '2e3a40', at: [[-27.85,6,-10,0.1,5.4,3.2]] },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'fbfbf9',
      faces: [
        [[27.92,5.7,-10.121],[27.92,8.2,-10.121],[27.92,8.2,-9.704],[27.92,5.7,-9.704]],
        [[27.92,5.7,-11.621],[27.92,8.2,-11.621],[27.92,8.2,-11.204],[27.92,5.7,-11.204]],
        [[27.92,8.111,-9.724],[27.92,6.527,-10.474],[27.92,6.706,-10.851],[27.92,8.289,-10.101]],
        [[27.92,6.527,-10.851],[27.92,8.111,-11.601],[27.92,8.289,-11.224],[27.92,6.706,-10.474]],
        [[27.92,5.7,-12.079],[27.92,8.2,-12.079],[27.92,8.2,-11.662],[27.92,5.7,-11.662]],
        [[27.92,5.7,-13.579],[27.92,8.2,-13.579],[27.92,8.2,-13.162],[27.92,5.7,-13.162]],
        [[27.92,8.111,-11.683],[27.92,6.527,-12.433],[27.92,6.706,-12.809],[27.92,8.289,-12.059]],
        [[27.92,6.527,-12.809],[27.92,8.111,-13.559],[27.92,8.289,-13.183],[27.92,6.706,-12.433]],
        [[27.92,5.7,-14.08],[27.92,7.3,-14.08],[27.92,7.3,-13.813],[27.92,5.7,-13.813]],
        [[27.92,5.7,-14.987],[27.92,7.3,-14.987],[27.92,7.3,-14.72],[27.92,5.7,-14.72]],
        [[27.92,7.087,-13.947],[27.92,7.087,-14.853],[27.92,7.353,-14.853],[27.92,7.353,-13.947]],
        [[27.92,5.647,-13.947],[27.92,5.647,-14.853],[27.92,5.913,-14.853],[27.92,5.913,-13.947]]
      ]
    },
    {
      t: 'sheet',
      near: 2,
      slot: 'roof2',
      color: '8f9190',
      faces: [
        [[27.78,14,-13.9],[27.78,0,4.2],[27.78,-0.071,4.145],[27.78,13.929,-13.955]],
        [[27.78,14,12.8],[27.78,0,1.2],[27.78,0.057,1.131],[27.78,14.057,12.731]],
        [[27.78,6.8,-4.4],[27.78,7.3,-17.2],[27.78,7.39,-17.196],[27.78,6.89,-4.396]],
        [[27.78,7,17],[27.78,6.8,-4.4],[27.78,6.89,-4.401],[27.78,7.09,16.999]],
        [[27.6,7.3,-17.36],[-17.4,6.2,-17.36],[-17.402,6.29,-17.36],[27.598,7.39,-17.36]],
        [[15.1,14,-17.36],[10.6,6.9,-17.36],[10.524,6.948,-17.36],[15.024,14.048,-17.36]]
      ]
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
