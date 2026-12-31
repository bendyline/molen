// Fore Abbey: Fore Abbey in Westmeath: a roofless grey Benedictine priory with two tall square tower blocks, high gables with round-headed windows, long broken ranges round a court and the small cloister arcade on twin shafts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fore_abbey',
  title: 'Fore Abbey',
  anchor: [-7.22723249,53.68386973],
  heading: 14.03624347,
  description: 'Fore Abbey in Westmeath: a roofless grey Benedictine priory with two tall square tower blocks, high gables with round-headed windows, long broken ranges round a court and the small cloister arcade on twin shafts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.2,
    z: -31,
    step: 6,
    nx: 10,
    h: [-0.1,0.2,0.5,0.7,1,1.2,1.5,1.7,1.9,2,-0.3,0,0.3,0.5,0.8,1,1.3,1.5,1.7,1.8,-0.4,-0.2,0.1,0.3,0.6,0.8,1.1,1.3,1.5,1.6,-0.5,-0.3,-0.1,0.1,0.4,0.7,0.9,1.1,1.2,1.4,-0.7,-0.5,-0.2,0,0.2,0.4,0.6,0.8,1,1.2,-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.8,0.9,-0.9,-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.5,0.7,-1.1,-0.9,-0.8,-0.6,-0.4,-0.2,0,0.1,0.3,0.4,-1.2,-1.1,-0.9,-0.8,-0.6,-0.4,-0.2,-0.1,0,0.2,-1.4,-1.3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,-1.6,-1.4,-1.3,-1.1,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-1.7,-1.6,-1.4,-1.3,-1.2,-1,-0.8,-0.7,-0.6,-0.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c8981', trim: 'a5a198', base: '77746c' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[3,-2.5,11,11.5,0]},"h":2.4,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4,22.6],[6,21.6],[15.4,20.6]],
      h: [8.6,9.4,8.6],
      thick: 1.2,
      color: '8c8981',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.014962686336267, sill: 3.4, w: 1, h: 2.6, head: 'round' },
        { edge: 0, at: 7.034912934784622, sill: 3.4, w: 1, h: 2.6, head: 'round' },
        { edge: 1, at: 2.8359125515431534, sill: 3.4, w: 1, h: 2.6, head: 'round' },
        { edge: 1, at: 6.806190123703568, sill: 3.4, w: 1, h: 2.6, head: 'round' },
        { edge: 0, at: 5.024937810560445, sill: 0, w: 1.4, h: 2.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-3.6,14.6],[6,13.6],[15.4,12.6]],
      h: [6.6,7,6],
      thick: 1.2,
      color: '8c8981',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 0, at: 4.825971404805461, sill: 2.6, w: 0.9, h: 1.8, head: 'round' },
        { edge: 1, at: 4.726520919238589, sill: 0, w: 1.8, h: 3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[15.4,11],[22,10.4],[22.8,19.8],[16.2,20.8],[15.4,11]],
      h: [15.5,16.6,14,17.2,15.5],
      thick: 1.3,
      color: '8c8981',
      ragged: 0.12,
      step: 1.1,
      holes: [
        { edge: 1, at: 4.7169905660283025, sill: 4, w: 1.2, h: 3, head: 'round' },
        { edge: 1, at: 4.7169905660283025, sill: 10, w: 1.4, h: 2.4, head: 'round' },
        { edge: 2, at: 3.3376638536557284, sill: 9.6, w: 1, h: 2, head: 'round' },
        { edge: 0, at: 3.3136083051561784, sill: 9.6, w: 0.8, h: 1.6, head: 'round' },
        { edge: 3, at: 4.9162994213127424, sill: 0, w: 2, h: 3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-10.6,14.4],[-4,13.7],[-3.2,22.9],[-9.8,23.6],[-10.6,14.4]],
      h: [17,15,18.4,16.2,17],
      thick: 1.3,
      color: '8c8981',
      ragged: 0.12,
      step: 1.1,
      holes: [
        { edge: 2, at: 3.318508701209024, sill: 4.6, w: 0.8, h: 1.8, head: 'round' },
        { edge: 2, at: 3.318508701209024, sill: 11, w: 1.1, h: 2.2, head: 'round' },
        { edge: 0, at: 3.318508701209023, sill: 11, w: 0.9, h: 1.8, head: 'round' },
        { edge: 3, at: 4.617358552246079, sill: 8, w: 0.7, h: 1.4, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[21.8,9],[21.2,4],[20.8,-1.5],[20.2,-7],[19.8,-11.8]],
      h: [8,11,13.4,10.6,7.8],
      thick: 1.2,
      color: '8c8981',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 1, at: 3.308715762950937, sill: 4, w: 1.1, h: 3.4, head: 'round' },
        { edge: 2, at: 2.2130521909796883, sill: 4.4, w: 1.1, h: 3.8, head: 'round' },
        { edge: 3, at: 1.4449913494550755, sill: 4, w: 1.1, h: 3.4, head: 'round' },
        { edge: 0, at: 2.5179356624028344, sill: 1.2, w: 0.8, h: 1.2, head: 'flat' },
        { edge: 3, at: 2.889982698910151, sill: 0.6, w: 0.8, h: 1.2, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[10,9.4],[9.6,2],[9,-8.8]],
      h: [5.4,6.2,5],
      thick: 0.9,
      color: '8c8981',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.7054014627297804, sill: 0, w: 1.4, h: 2.6, head: 'round' },
        { edge: 1, at: 4.3266615305567875, sill: 1.4, w: 1, h: 1.8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[9,-12.6],[18.4,-13.4],[17.4,-23],[7.6,-22],[9,-12.6]],
      h: [9,12.4,14.6,10,9],
      thick: 1.1,
      color: '8c8981',
      ragged: 0.07,
      step: 1.1,
      holes: [
        { edge: 1, at: 4.825971404805461, sill: 2, w: 1, h: 2.2, head: 'round' },
        { edge: 1, at: 4.825971404805461, sill: 7, w: 1.2, h: 2.2, head: 'round' },
        { edge: 2, at: 2.95526648544594, sill: 6, w: 0.9, h: 1.8, head: 'round' },
        { edge: 2, at: 6.895621799373859, sill: 6, w: 0.9, h: 1.8, head: 'round' },
        { edge: 0, at: 4.716990566028302, sill: 1.6, w: 1, h: 2, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[7,-26.6],[-3,-25.3],[-13.6,-24.2]],
      h: [6.6,5.4,6.2],
      thick: 0.9,
      color: '8c8981',
      ragged: 0.14,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.5294510904671847, sill: 1.6, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 0, at: 7.0589021809343695, sill: 1.6, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 1, at: 4.262769053092132, sill: 0, w: 1.6, h: 2.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-13.9,-20.6],[-4,-21.6],[6,-22.4]],
      h: [3.6,4.6,4],
      thick: 0.8,
      color: '8c8981',
      ragged: 0.22,
      step: 1.1,
      holes: []
    },
    {
      t: 'wall',
      path: [[-14.2,-18.8],[-12.6,-6],[-11.2,5]],
      h: [8.4,5.6,7.2],
      thick: 0.9,
      color: '8c8981',
      ragged: 0.14,
      step: 1.1,
      holes: [
        { edge: 0, at: 6.449806198638839, sill: 1.4, w: 0.9, h: 1.6, head: 'round' },
        { edge: 1, at: 5.544366510251645, sill: 2.6, w: 0.9, h: 1.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-5,-10.6],[-3.6,2.6]],
      h: [3.4,3],
      thick: 0.8,
      color: '8c8981',
      ragged: 0.2,
      step: 1.1,
      holes: [{"edge":0,"at":5.973315662176241,"sill":0,"w":1.3,"h":2.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[-19.8,27],[-13.4,26.4],[-12.8,21],[-19.2,21.6],[-19.8,27]],
      h: [3.6,5.4,4.2,2.4,3.6],
      thick: 0.8,
      color: '8c8981',
      ragged: 0.25,
      step: 1.1,
      holes: [{"edge":0,"at":3.2140317359976396,"sill":0.8,"w":1,"h":1.6,"head":"round"}]
    },
    {
      t: 'arcade',
      mass: 0,
      edges: [0,3],
      depth: 0,
      thick: 0.42,
      h: 2.4,
      bay: 1.25,
      w: 0.9,
      open: 1.9,
      head: 'pointed',
      color: 'a09c93',
      roof: 0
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
