// Malmesbury Abbey: Malmesbury Abbey: the surviving nave of pale limestone with flying buttresses and pinnacles along the clerestory, a deep Norman south porch with many round orders, and the broken arches of the ruined west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'malmesbury_abbey',
  title: 'Malmesbury Abbey',
  anchor: [-2.0984667,51.5846731],
  heading: 90,
  description: 'Malmesbury Abbey: the surviving nave of pale limestone with flying buttresses and pinnacles along the clerestory, a deep Norman south porch with many round orders, and the broken arches of the ruined west end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c2b59a', trim: 'cdc2a8', roof: '8c8577', base: 'a89c82', glass: '3b4248', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-3.6,-5.2,13,37,0] },
      h: 19.6,
      floors: [11,8.6],
      face: { style: 'gothic', bay: 5.4, w: 2.4, h: 0.72, sillAt: 0.14, frame: 'cdc2a8', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.2, gableColor: 'c2b59a', verge: 'coped' }
    },
    {
      of: { rect: [6.5,-5.2,7.2,37,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'romanesque', bay: 5.4, w: 2.2, h: 0.55, sillAt: 0.25, frame: 'cdc2a8' },
      faces: { "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 18 }
    },
    {
      of: { rect: [-13.4,-5.2,6.6,37,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'romanesque', bay: 5.4, w: 2.2, h: 0.55, sillAt: 0.25, frame: 'cdc2a8' },
      faces: { "1": 'blank' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 18 }
    },
    {
      of: { rect: [13.8,7.4,8,10,0] },
      h: 10.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'box', at: [10.5,0,-20.6], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[10.4,11.4,-20.6],[2.8,18.2,-20.6],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,-20.6], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,-20.6], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,-20.6], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,-20.6], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,-20.6], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,-20.6],[-10,18.2,-20.6],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,-20.6], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,-20.6], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,-20.6], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,-20.6], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [10.5,0,-15.2], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[10.4,11.4,-15.2],[2.8,18.2,-15.2],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,-15.2], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,-15.2], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,-15.2], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,-15.2], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,-15.2], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,-15.2],[-10,18.2,-15.2],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,-15.2], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,-15.2], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,-15.2], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,-15.2], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [10.5,0,-9.8], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[10.4,11.4,-9.8],[2.8,18.2,-9.8],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,-9.8], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,-9.8], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,-9.8], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,-9.8], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,-9.8], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,-9.8],[-10,18.2,-9.8],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,-9.8], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,-9.8], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,-9.8], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,-9.8], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [10.5,0,-4.4], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[10.4,11.4,-4.4],[2.8,18.2,-4.4],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,-4.4], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,-4.4], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,-4.4], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,-4.4], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,-4.4], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,-4.4],[-10,18.2,-4.4],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,-4.4], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,-4.4], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,-4.4], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,-4.4], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [10.5,0,1], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[10.4,11.4,1],[2.8,18.2,1],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,1], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,1], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,1], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,1], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,1], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,1],[-10,18.2,1],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,1], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,1], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,1], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,1], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'rods', lines: [[[10.4,11.4,6.4],[2.8,18.2,6.4],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,6.4], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,6.4], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,6.4], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,6.4], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,6.4], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,6.4],[-10,18.2,6.4],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,6.4], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,6.4], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,6.4], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,6.4], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'rods', lines: [[[10.4,11.4,11.8],[2.8,18.2,11.8],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [10.5,11.8,11.8], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [10.5,11.8], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [3.15,19.8,11.8], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [3.15,11.8], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-17,0,11.8], size: [1.4,11.8,1.2], color: 'c2b59a' },
    { t: 'rods', lines: [[[-16.9,11.4,11.8],[-10,18.2,11.8],0.32]], color: 'cdc2a8', near: 1 },
    { t: 'box', at: [-17,11.8,11.8], size: [0.8,2.6,0.8], color: 'cdc2a8', near: 1 },
    { t: 'turned', at: [-17,11.8], layers: [[14.4,0.55],[17.2,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'box', at: [-10.35,19.8,11.8], size: [0.5,1.2,0.5], color: 'cdc2a8', near: 2 },
    { t: 'turned', at: [-10.35,11.8], layers: [[21,0.36],[22.4,0.03]], color: 'cdc2a8', n: 4, near: 1 },
    { t: 'door', mass: 3, edge: 1, w: 4.6, h: 7, head: 'round', surround: 'arch', color: '2a2018' },
    {
      t: 'rods',
      lines: [
        [[17.9,4.9,4.300000000000001],[17.9,5.702339039817815,4.405629938503889],0.3],
        [[17.9,5.702339039817815,4.405629938503889],[17.9,6.45,4.715321248268241],0.3],
        [[17.9,6.45,4.715321248268241],[17.9,7.092031021678297,5.207968978321703],0.3],
        [[17.9,7.092031021678297,5.207968978321703],[17.9,7.58467875173176,5.85],0.3],
        [[17.9,7.58467875173176,5.85],[17.9,7.894370061496112,6.597660960182186],0.3],
        [[17.9,7.894370061496112,6.597660960182186],[17.9,8,7.4],0.3],
        [[17.9,8,7.4],[17.9,7.894370061496112,8.202339039817815],0.3],
        [[17.9,7.894370061496112,8.202339039817815],[17.9,7.58467875173176,8.95],0.3],
        [[17.9,7.58467875173176,8.95],[17.9,7.092031021678298,9.592031021678297],0.3],
        [[17.9,7.092031021678298,9.592031021678297],[17.9,6.45,10.08467875173176],0.3],
        [[17.9,6.45,10.08467875173176],[17.9,5.702339039817815,10.394370061496112],0.3],
        [[17.9,5.702339039817815,10.394370061496112],[17.9,4.9,10.5],0.3]
      ],
      color: 'cdc2a8'
    },
    {
      t: 'rods',
      lines: [
        [[17.95,4.999999999999999,3.7],[17.95,5.957630466879326,3.8260744427304476],0.3],
        [[17.95,5.957630466879326,3.8260744427304476],[17.95,6.849999999999999,4.195706005997577],0.3],
        [[17.95,6.849999999999999,4.195706005997577],[17.95,7.616295090390224,4.783704909609774],0.3],
        [[17.95,7.616295090390224,4.783704909609774],[17.95,8.204293994002422,5.55],0.3],
        [[17.95,8.204293994002422,5.55],[17.95,8.573925557269552,6.442369533120674],0.3],
        [[17.95,8.573925557269552,6.442369533120674],[17.95,8.7,7.4],0.3],
        [[17.95,8.7,7.4],[17.95,8.573925557269552,8.357630466879328],0.3],
        [[17.95,8.573925557269552,8.357630466879328],[17.95,8.204293994002423,9.25],0.3],
        [[17.95,8.204293994002423,9.25],[17.95,7.616295090390225,10.016295090390226],0.3],
        [[17.95,7.616295090390225,10.016295090390226],[17.95,6.849999999999999,10.604293994002424],0.3],
        [[17.95,6.849999999999999,10.604293994002424],[17.95,5.957630466879327,10.973925557269553],0.3],
        [[17.95,5.957630466879327,10.973925557269553],[17.95,5,11.100000000000001],0.3]
      ],
      color: 'a89c82'
    },
    {
      t: 'wall',
      path: [[2.8,13.7],[2.8,24]],
      thick: 1.1,
      h: [19.6,16.5],
      ragged: 0.14,
      step: 1.6,
      holes: [
        { edge: 0, at: 0.5, n: 2, bay: 4.6, w: 2.8, h: 5.6, sill: 11.4, head: 'pointed' },
        { edge: 0, at: 0.5, n: 2, bay: 4.6, w: 2.4, h: 4, sill: 2.6, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-10,13.7],[-10,22]],
      thick: 1.1,
      h: [19.6,12],
      ragged: 0.24,
      step: 1.6,
      holes: [{"edge":0,"at":0.4,"n":1,"w":2.8,"h":5,"sill":10,"head":"pointed"}]
    },
    { t: 'wall', path: [[2.8,24],[8.6,24]], thick: 1.3, h: [16.5,7], ragged: 0.22 },
    {
      t: 'tower',
      at: [8.2,22.6],
      w: 3,
      h: 22,
      stages: [1,1,1],
      belfry: false,
      buttress: false,
      top: 'flat',
      quoins: false
    },
    { t: 'window', mass: 1, edge: 0, y: 2, w: 3, h: 5, head: 'round' }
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
