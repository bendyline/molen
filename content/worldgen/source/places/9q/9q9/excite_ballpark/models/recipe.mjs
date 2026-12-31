// Excite Ballpark: A 1940s municipal ballpark: a blue-grey concrete grandstand with red-trimmed open bays around the home plate corner, tall light masts and a green outfield wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'excite_ballpark',
  title: 'Excite Ballpark',
  anchor: [-121.86240296,37.32042081],
  heading: 68.552,
  description: 'A 1940s municipal ballpark: a blue-grey concrete grandstand with red-trimmed open bays around the home plate corner, tall light masts and a green outfield wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-64.88,-56.82],[-65.23,-57.21],[-66.46,-55.4],[-66.09,-55.01],[-70.07,-49.42],[-70.43,-49.81],[-71.96,-47.87],[-71.39,-47.38],[-72.83,-45.66],[-74.62,-30.04],[-73.41,-25.98],[-78.3,-24.59],[-76.86,-20.45],[-71.97,-21.85],[-68.65,-10.85],[-76.52,-8.33],[-73.06,2.98],[-49.6,-4.13],[-58.1,-31.19],[-57.09,-38.96],[-52.07,-45.92],[-44.94,-49.76],[-16.72,-50.15],[-17.13,-66.64],[-49.37,-65.78],[-63.42,-58.55]]
    },
    {
      ring: [[-2.6,-84.15],[-3.14,-84.1],[-3.24,-86.43],[-9.4,-86.3],[-9.35,-84.5],[-15.97,-84.54],[-15.7,-76.79],[-3.8,-77.22],[-3.84,-77.74],[-2.57,-77.75]]
    }
  ],
  parts: []
};

const design = {
  front: 16,
  ground: false,
  tone: { wall: '8d98a8', trim: 'b4453a', roof: '3f6f5e', base: '6f7682', glass: '20262c', door: '2c3036', wall2: '2f5540' },
  mat: { wall: 'concrete_plain', roof: 'metal_painted', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { style: 'modern', bay: 5.2, w: 4, h: 0.62, trim: 'b4453a', frame: 'b4453a' },
      pilasters: { bay: 5.2, w: 0.55, d: 0.35, color: 'b4453a' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'b4453a',
      roof: { type: 'flat', parapet: 1 }
    },
    { of: 'plan', grow: -3, y: 7.4, h: 1, floors: 1, face: 'blank', color: '3f6f5e', roof: { type: 'flat' } },
    {
      of: { rect: [-58,-45,14,7,-45] },
      y: 8.4,
      h: 3,
      floors: 1,
      face: { style: 'ribbon', h: 0.55 },
      roof: { type: 'hip', pitch: 12, over: 0.8 }
    },
    { of: 'plan:1', h: 4, floors: 1, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [50,30,13,1.6,-70] }, y: 3.4, h: 6, floors: 1, face: 'blank', color: '2b302e', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'wall',
      thick: 0.5,
      h: 3,
      color: '2f5540',
      path: [[50,-58],[58,-35],[62,-5],[55,25],[40,48],[16,62],[-14,68],[-46,66]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9a536',
      at: [[57.2,0.5,-30,0.1,1.8,8,-8],[60.3,0.5,-10,0.1,1.8,8,-3],[58,0.5,13,0.1,1.8,8,12]]
    },
    { t: 'rods', color: '55595c', lines: [[[48.5,0,27],[48.5,9,27],0.3],[[52,0,35],[52,9,35],0.3]] },
    { t: 'rods', color: '8d949a', lines: [[[-75,0,-60],[-75,24,-60],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-75,24,-60,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[-20,0,-72],[-20,24,-72],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-20,24,-72,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[-84,0,8],[-84,24,8],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-84,24,8,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[45,0,-62],[45,24,-62],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[45,24,-62,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[62,0,40],[62,24,40],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[62,24,40,3.2,1.2,0.6]] },
    { t: 'rods', color: '8d949a', lines: [[[-20,0,76],[-20,24,76],0.22]] },
    { t: 'boxes', slot: 'trim', color: 'c9ced2', at: [[-20,24,76,3.2,1.2,0.6]] },
    { t: 'relief', mass: 0, edge: 8, w: 9, y: 5, h: 1.8, d: 0.5, color: '2e3440', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 8, w: 7.4, y: 5.5, h: 0.7, d: 0.6, color: 'e8e4da', slot: 'trim' },
    { t: 'canopy', mass: 0, edge: 8, w: 14, depth: 2.4, y: 3.1, color: '2c3036' },
    { t: 'boxes', slot: 'wall2', color: '39684f', at: [[-31,0,-48.9,27,3.4,1.3,0],[-52.9,0,-18,1.3,3.4,26,-16.5]] },
    { t: 'boxes', slot: 'wall2', color: '2f5a45', at: [[-31,0,-47.6,27,2.78,1.3,0],[-51.65,0,-18.36,1.3,2.78,26,-16.5]] },
    { t: 'boxes', slot: 'wall2', color: '39684f', at: [[-31,0,-46.3,27,2.16,1.3,0],[-50.4,0,-18.72,1.3,2.16,26,-16.5]] },
    { t: 'boxes', slot: 'wall2', color: '2f5a45', at: [[-31,0,-45,27,1.54,1.3,0],[-49.15,0,-19.08,1.3,1.54,26,-16.5]] },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '39684f',
      at: [[-31,0,-43.699999999999996,27,0.9199999999999999,1.3,0],[-47.9,0,-19.44,1.3,0.9199999999999999,26,-16.5]]
    }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
