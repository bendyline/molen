// Jordan River Dam: Jordan River diversion dam: a straight weathered concrete crest on closely spaced buttress piers, with a row of dark gated bays and a railed walkway on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jordan_river_dam',
  title: 'Jordan River Dam',
  anchor: [-123.99305422,48.49653593],
  heading: 13,
  description: 'Jordan River diversion dam: a straight weathered concrete crest on closely spaced buttress piers, with a row of dark gated bays and a railed walkway on top.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -117.9,
    z: -9.1,
    step: 6,
    nx: 42,
    h: [0.1,-2.2,-4.6,-6.6,-8.7,-8.8,-8.8,-7.6,-6.2,-5.1,-3.9,-3.1,-2.5,-2,-1.5,-0.8,0,1,1.6,2.3,2.5,2.8,2.6,1.9,1,0,-0.7,-1.2,-1.4,-0.8,-0.1,0.3,0.8,0.7,0.7,0.9,1.1,1.7,2.4,3.4,4.6,6,-0.2,-3.4,-6.9,-9.7,-12.7,-13.2,-13.2,-12.1,-10.4,-9,-8,-7.3,-6.7,-6,-4.8,-3.3,-1.9,-0.4,0.5,1,1.1,1.1,0.8,0.2,-0.5,-1.3,-2.1,-2.5,-2.8,-2,-1.3,-0.8,-0.4,-0.2,0,0.3,0.7,1.3,2.2,3.2,4.6,6.1,-0.1,-4.1,-8.6,-12.4,-16.1,-17.3,-17.1,-16.3,-14.8,-13.5,-14,-17.2,-20.1,-22.6,-23.9,-25.1,-25.1,-25.3,-24.8,-24.3,-23.3,-22.2,-20.9,-19.5,-18.2,-16.8,-15.3,-13.9,-12.5,-11.6,-10.7,-10.1,-9.4,-8.8,-8.3,-7.5,-6.7,-5.6,-4.2,-2.7,4.7,6.2,0.2,-4.4,-9.4,-13.8,-17.8,-20.3,-20.4,-20.2,-19,-17.9,-17.1,-17.2,-20.1,-22.6,-23.9,-25.1,-25.1,-25.3,-24.8,-24.3,-23.3,-22.2,-20.9,-19.5,-18.2,-16.8,-15.3,-13.9,-12.5,-11.6,-10.7,-10.1,-9.4,-8.8,-8.3,-7.5,-6.7,-5.6,-4.2,-2.7,4.9,6.5,0.5,-4.2,-9.7,-14.8,-19.3,-23,-22.9,-23.1,-21.9,-21,-20.6,-20.4,-20.1,-22.6,-23.9,-25.1,-25.1,-25.3,-24.8,-24.3,-23.3,-22.2,-20.9,-19.5,-18.2,-16.8,-15.3,-13.9,-12.5,-11.6,-10.7,-10.1,-9.4,-8.8,-8.3,-7.5,-6.7,-5.6,-4.2,-2.7,5.2,6.8,0.9,-3.9,-9.5,-14.9,-19.2,-23.5,-24.1,-24.6,-24.2,-23.8,-23.6,-23.2,-22.3,-22.6,-23.9,-25.1,-25.1,-25.3,-24.8,-24.3,-23.3,-22.2,-20.9,-19.5,-18.2,-16.8,-15.3,-13.9,-12.5,-11.6,-10.7,-10.1,-9.4,-8.8,-8.3,-7.5,-6.7,-5.6,-4.2,-2.7,5.5,7.1]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[-113.9,0.1],[122,-0.5]],
      down: [0.8,92.2],
      y: 5,
      h: 30,
      walk: 5,
      batter: 0.45,
      color: '918f86',
      road: '6d685e',
      parapet: { h: 1.1, t: 0.25, color: '7b715f' },
      ribs: { every: 9.5, t: 1.3, out: 2.4, color: '9d9b91', from: 3 },
      spill: [{"at":78,"w":72,"bays":8,"gate":7,"pier":2,"color":"8a887f","gateColor":"45494a","rise":0.3}],
      ports: [{"at":170,"n":9,"gap":9.5,"w":4.5,"h":4,"dd":6}]
    }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
