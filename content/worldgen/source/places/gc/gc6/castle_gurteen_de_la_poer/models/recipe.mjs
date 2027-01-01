// Castle Gurteen de la Poer: Gurteen Castle: a Victorian Tudor house of grey-brown stone with steep front gables, mullioned windows, red creeper, and a tall battlemented tower with a turret rising behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_gurteen_de_la_poer',
  title: 'Castle Gurteen de la Poer',
  anchor: [-7.59309036,52.3603856],
  heading: 12.52880771,
  description: 'Gurteen Castle: a Victorian Tudor house of grey-brown stone with steep front gables, mullioned windows, red creeper, and a tall battlemented tower with a turret rising behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  tone: { wall: '8c8172', trim: 'c8beaa', roof: '56575e', base: '6e665a', glass: '2c3238', door: '4a3426' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [4,-1,36,12.6,0] },
      h: 10.6,
      y: 0,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-10.5,2.2,7.4,15,0] },
      h: 10.8,
      y: 0.02,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [8.5,2.2,9.4,20,0] },
      h: 10.8,
      y: 0.03,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [25.4,2.2,9.4,20,0] },
      h: 10.8,
      y: 0.04,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [26,-3,9.6,11,0] },
      h: 10.4,
      y: 0.05,
      floors: 3,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-22.2,-0.6,16.4,9.6,0] },
      h: 6.8,
      y: 0.06,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [13.5,-8.2,6.8,7.4,0] },
      h: 19,
      y: 0.07,
      floors: 5,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.75 }, coping: 'b0a594' }
    },
    {
      of: { rect: [-29,-0.6,3.4,10.4,0] },
      h: 9,
      y: 0.08,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.9, h: 0.64, trim: 'c8beaa', frame: 'd8d0c0', surround: 'hood' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.75 }, coping: 'b0a594' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [17.2,-11.6],
      r: 1.7,
      n: 8,
      h: 23.5,
      stages: [5,1],
      belfry: { n: 1, w: 0.6, h: 0.6 },
      top: 'crenel',
      y: 0.02
    },
    { t: 'turret', mass: 0, corner: 0, w: 2, h: 4, y: 8.6 },
    { t: 'bay', mass: 2, edge: 0, w: 4, depth: 1.3, h: 7.2, shape: 'cant', floors: 2 },
    { t: 'bay', mass: 3, edge: 0, w: 4, depth: 1.3, h: 7.2, shape: 'cant', floors: 2 },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      u: 0.56,
      w: 1.9,
      h: 3.2,
      steps: 2,
      head: 'pointed',
      surround: 'arch',
      color: '4a3426'
    },
    { t: 'chimneys', at: [[-3,-1,20,2,0.8],[1,-1,20,2,0.8],[18,-1,20,2,0.8],[-20,-0.6,13,1.6,0.8]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '80362a',
      at: [[-7.7,0.715120946550087,5.45,0.7190091465832665,1.0935846329884953,0.08],[-6.592921148012101,2.015701412496128,5.463,1.3475534617733502,1.5013047701191682,0.08],[-4.949265032722906,0.5215102597139776,5.476,1.1431625597339008,2.049835663320846,0.08],[-5.2309982505263175,1.8388286203153257,5.489,1.4533752539751732,1.7787360097929197,0.08],[-4.657968781726959,1.5510061737513752,5.502,1.2161671252266388,1.886396104290907,0.08],[-5.937282015137316,3.056251422100104,5.515000000000001,1.4289911592551108,2.1608338592370275,0.08],[-5.847294665387016,4.230898687565059,5.5280000000000005,1.3291109713842162,1.2879526163975243,0.08],[-6.404225780379056,0.300294846970246,5.541,0.9013640698045492,1.3995515828202771,0.08],[-7.000255147417192,3.3248973753834434,5.554,1.1919194221787621,0.8888533991455916,0.08],[-12.561376539709453,2.8244321040901923,9.85,0.8335103413633987,1.6375525583564015,0.08],[-13.990635148980072,0.927780376165174,9.863,1.0381010063953,2.111309525674733,0.08],[-12.599785835121292,2.4308459470709813,9.876,1.1011996082066617,0.803820828809694,0.08],[-12.94059565058269,2.7078806175195496,9.889,0.7684736196111771,0.889983826304524,0.08],[-12.642994342703968,0.09955746633750095,9.902,1.1577859535806057,1.444775394417229,0.08],[-13.075237530315643,0.457834443252068,9.915,1.1006357046186168,2.5184866741368754,0.08],[-12.236106984105572,0.24962577866608626,9.927999999999999,0.7068987657272373,2.5340473475633187,0.08],[-12.36429001247161,0.8130931513987889,9.940999999999999,1.105735656406614,2.3055180051924253,0.08],[-12.555381200934061,4.116420943830235,9.953999999999999,0.9856067084125243,1.7591578102568746,0.08],[1.5101320167974335,3.9037370616169937,5.45,0.7322662259553908,2.0382323237761737,0.08],[2.9383625075141024,3.914552347971039,5.463,1.0877031902578893,1.5854488449214843,0.08],[4.007891303973156,2.0136877098466357,5.476,1.166335528581476,2.186989658630955,0.08],[3.859257607712061,0.8921376752114156,5.489,1.5600586767555797,2.5277457042539027,0.08],[3.124788772348256,2.5995177643690113,5.502,1.5195749601657043,2.2756505867779198,0.08],[4.283543481922242,4.0702860697383585,5.515000000000001,1.0240788368842915,1.2598749485201552,0.08],[3.4830319951783166,0.9239703664279659,5.5280000000000005,0.7342081680850242,2.236836035827582,0.08],[3.8336836773727554,4.35522600157492,5.541,0.7137946755770826,1.8038597004997428,0.08],[3.3533729409246007,4.087028551664389,5.554,0.6184985715713992,1.5256511600062368,0.08],[29.494834047477344,1.044955074597965,12.35,0.7837243685149587,2.0944627647688323,0.08],[28.945327808211733,3.620192806561363,12.363,0.9660584666504292,1.509752107829263,0.08],[29.8161979264376,2.8441383029639837,12.376,1.0687139351808583,2.4031686411122792,0.08],[29.318194157365543,1.677083884750573,12.389,1.5423776050789457,1.646828084284789,0.08],[28.412105237698416,4.4796678860839165,12.402,0.915535534718947,1.2086559857416432,0.08],[28.515026980964468,4.399276980275317,12.415,1.1391023346746807,2.2884592506845367,0.08],[29.62763897847326,3.107693051049864,12.427999999999999,0.6255377313405915,1.9173683746606174,0.08],[28.906692319830473,0.7809404718937003,12.440999999999999,1.1158919611712919,1.8744286806468153,0.08],[29.136355937688496,4.168229523987975,12.453999999999999,1.4176842829452654,2.0994503612218978,0.08]]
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
