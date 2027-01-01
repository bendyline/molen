// Nantwich Museum: Nantwich Museum on Pillory Street, the former free library of 1888: a red brick and terracotta front of three gabled bays, each with a tall round-headed white window, flower tubs below, and a side gable with a round window beside the Cocoa Yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nantwich_museum',
  title: 'Nantwich Museum',
  anchor: [-2.52064687,53.06569017],
  heading: -9.462,
  description: 'Nantwich Museum on Pillory Street, the former free library of 1888: a red brick and terracotta front of three gabled bays, each with a tall round-headed white window, flower tubs below, and a side gable with a round window beside the Cocoa Yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a2503a', roof: '7a4436', base: '7a4032', trim: 'b2664a', glass: '2c383e', door: '4a2c24' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[-19.3,-1.7],[-15.6,6.4],[-8,3.9],[-11.6,-5]] },
      h: 6.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 38, over: 0.25 }
    },
    {
      of: { rect: [-13.1,-4.1000000000000005,6.199999999999999,4.6000000000000005,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.25, gables: [1,3] },
      y: 0.02
    },
    {
      of: { rect: [0,-1.6999999999999997,22,7.8,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.3, frame: 'e6e2d8' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.25 },
      color: 'a2503a',
      y: 0.03
    },
    {
      of: { rect: [13.3,0.3999999999999999,10.600000000000001,12.399999999999999,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, frame: 'e6e2d8' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 35, over: 0.25 },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: 'a2503a',
      faces: [
        [[-19.305277901298673,6.6,-1.422741738161184],[-18.22499257165533,6.6,0.9422072267336989],[-18.22499257165533,7.1,0.9422072267336989],[-18.765135236477004,9.2,-0.24026725571374263],[-19.305277901298673,7.1,-1.422741738161184]],
        [[-19.305277901298673,7.1,-1.422741738161184],[-18.765135236477004,9.2,-0.24026725571374263],[-18.22499257165533,7.1,0.9422072267336989],[-18.22499257165533,6.6,0.9422072267336989],[-19.305277901298673,6.6,-1.422741738161184]],
        [[-18.10034426438879,6.6,1.2150859534523393],[-17.02005893474545,6.6,3.5800349183472218],[-17.02005893474545,7.1,3.5800349183472218],[-17.560201599567122,9.2,2.3975604358997806],[-18.10034426438879,7.1,1.2150859534523393]],
        [[-18.10034426438879,7.1,1.2150859534523393],[-17.560201599567122,9.2,2.3975604358997806],[-17.02005893474545,7.1,3.5800349183472218],[-17.02005893474545,6.6,3.5800349183472218],[-18.10034426438879,6.6,1.2150859534523393]],
        [[-16.89541062747891,6.6,3.852913645065861],[-15.81512529783557,6.6,6.217862609960744],[-15.81512529783557,7.1,6.217862609960744],[-16.35526796265724,9.2,5.035388127513303],[-16.89541062747891,7.1,3.852913645065861]],
        [[-16.89541062747891,7.1,3.852913645065861],[-16.35526796265724,9.2,5.035388127513303],[-15.81512529783557,7.1,6.217862609960744],[-15.81512529783557,6.6,6.217862609960744],[-16.89541062747891,6.6,3.852913645065861]]
      ]
    },
    {
      t: 'window',
      at: [-18.728751406247852,-0.25688703001594787],
      deg: 65.44954761079258,
      y: 1.8,
      w: 1.75,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e6e2d8',
      trim: 'b2664a'
    },
    {
      t: 'rods',
      lines: [
        [[-19.38062836452016,7.1,-1.4432918644943162],[-18.819710981820734,9.25,-0.21533759426043475],0.1],
        [[-18.819710981820734,9.25,-0.21533759426043475],[-18.258793599121304,7.1,1.0126166759734472],0.1],
        [[-18.819710981820734,9.2,-0.21533759426043475],[-18.819710981820734,9.8,-0.21533759426043475],0.08]
      ],
      color: 'b2664a'
    },
    { t: 'box', at: [-19.06530183586751,0,-0.10315411772054922], size: [1,0.55,1], color: '8a3a30', near: 2 },
    {
      t: 'turned',
      at: [-19.06530183586751,-0.10315411772054922],
      color: 'c8452c',
      layers: [[0.55,0.45],[0.85,0.62],[1.1,0.3]],
      near: 2
    },
    {
      t: 'window',
      at: [-17.52381776933797,2.3809406615975752],
      deg: 65.44954761079258,
      y: 1.8,
      w: 1.75,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e6e2d8',
      trim: 'b2664a'
    },
    {
      t: 'rods',
      lines: [
        [[-18.175694727610278,7.1,1.1945358271192068],[-17.614777344910852,9.25,2.4224900973530885],0.1],
        [[-17.614777344910852,9.25,2.4224900973530885],[-17.053859962211423,7.1,3.6504443675869704],0.1],
        [[-17.614777344910852,9.2,2.4224900973530885],[-17.614777344910852,9.8,2.4224900973530885],0.08]
      ],
      color: 'b2664a'
    },
    { t: 'box', at: [-17.860368198957627,0,2.534673573892974], size: [1,0.55,1], color: '8a3a30', near: 2 },
    {
      t: 'turned',
      at: [-17.860368198957627,2.534673573892974],
      color: 'c8452c',
      layers: [[0.55,0.45],[0.85,0.62],[1.1,0.3]],
      near: 2
    },
    {
      t: 'window',
      at: [-16.31888413242809,5.018768353211098],
      deg: 65.44954761079258,
      y: 1.8,
      w: 1.75,
      h: 4.1,
      head: 'round',
      surround: 'arch',
      lights: [4,6],
      frame: 'e6e2d8',
      trim: 'b2664a'
    },
    {
      t: 'rods',
      lines: [
        [[-16.970761090700396,7.1,3.83236351873273],[-16.40984370800097,9.25,5.0603177889666116],0.1],
        [[-16.40984370800097,9.25,5.0603177889666116],[-15.84892632530154,7.1,6.288272059200493],0.1],
        [[-16.40984370800097,9.2,5.0603177889666116],[-16.40984370800097,9.8,5.0603177889666116],0.08]
      ],
      color: 'b2664a'
    },
    { t: 'box', at: [-16.655434562047745,0,5.172501265506496], size: [1,0.55,1], color: '8a3a30', near: 2 },
    {
      t: 'turned',
      at: [-16.655434562047745,5.172501265506496],
      color: 'c8452c',
      layers: [[0.55,0.45],[0.85,0.62],[1.1,0.3]],
      near: 2
    },
    {
      t: 'rods',
      lines: [[[-19.390959575572882,0,-1.658450564244487],[-19.390959575572882,7.2,-1.658450564244487],0.26]],
      color: 'b2664a'
    },
    {
      t: 'rods',
      lines: [[[-18.165251220785244,0,1.0248569151554765],[-18.165251220785244,7.2,1.0248569151554765],0.26]],
      color: 'b2664a'
    },
    {
      t: 'rods',
      lines: [[[-16.91876814811985,0,3.75364418234188],[-16.91876814811985,7.2,3.75364418234188],0.26]],
      color: 'b2664a'
    },
    {
      t: 'rods',
      lines: [[[-15.69095957557288,0,6.441549435755513],[-15.69095957557288,7.2,6.441549435755513],0.26]],
      color: 'b2664a'
    },
    {
      t: 'sign',
      at: [-18.837902896935308,-0.2070277071093321],
      deg: 65.44954761079258,
      y: 7.2,
      h: 0.3,
      text: 'FREE',
      color: '4a2418',
      w: 2.2
    },
    {
      t: 'sign',
      at: [-17.632969260025426,2.430799984504191],
      deg: 65.44954761079258,
      y: 7.2,
      h: 0.3,
      text: 'LIBRARY',
      color: '4a2418',
      w: 2.2
    },
    {
      t: 'sign',
      at: [-16.428035623115544,5.068627676117714],
      deg: 65.44954761079258,
      y: 7.2,
      h: 0.3,
      text: 'A.D. 1888',
      color: '4a2418',
      w: 2.2
    },
    {
      t: 'sign',
      at: [-17.5783935146817,2.405870323050883],
      deg: 65.44954761079258,
      y: 1,
      h: 0.24,
      text: 'NANTWICH\nMUSEUM',
      color: '33363a',
      board: 'e8e4da',
      w: 2.2
    },
    {
      t: 'window',
      at: [-16.27,-4.1],
      deg: 90,
      y: 3.9,
      w: 1.1,
      h: 1.1,
      head: 'round',
      surround: 'arch',
      trim: 'b2664a',
      frame: 'e6e2d8'
    },
    { t: 'door', at: [-16.3,-4.1], deg: 90, w: 1.4, h: 2.6, head: 'round' },
    { t: 'chimneys', at: [[-10.8,-2,11.4,1.4,0.7],[7,-1.7,9.6,0.7,1.4]], pots: 3 }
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
