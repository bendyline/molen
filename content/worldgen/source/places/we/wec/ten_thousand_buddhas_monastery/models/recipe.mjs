// Ten Thousand Buddhas Monastery: The red nine-storey pagoda of the Ten Thousand Buddhas Monastery at Sha Tin: a six-sided tower with a gilt figure in every arched niche, tiled eaves at each floor, a red plinth with seated golden arhats and a gilt finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ten_thousand_buddhas_monastery',
  title: 'Ten Thousand Buddhas Monastery',
  anchor: [114.18486795,22.3873428],
  heading: -21.80140949,
  description: 'The red nine-storey pagoda of the Ten Thousand Buddhas Monastery at Sha Tin: a six-sided tower with a gilt figure in every arched niche, tiled eaves at each floor, a red plinth with seated golden arhats and a gilt finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'cn',
  tone: { wall: 'b8302a', trim: 'e6c67a', roof: 'b84a2c', base: 'a8322a', glass: '6a4a1a', door: '8a2a1e', gold: 'd9a82e' },
  mat: { wall: 'stucco', roof: 'tile_glazed', trim: 'plaster_lime', base: 'stucco' },
  masses: [
    {
      of: { circle: [0,0,4.3,6,0] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b8302a',
      cornice: 'band',
      corniceColor: 'e8e2d4',
      roof: { type: 'flat', color: 'e8e2d4' }
    },
    {
      of: { circle: [0,0,3.5,6,0] },
      y: 1.2,
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b8302a',
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.3,6,0] },
      y: 2.2,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.85,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,3.17,6,0] },
      y: 4.7010000000000005,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.83,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,3.04,6,0] },
      y: 7.202,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.8099999999999999,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.9099999999999997,6,0] },
      y: 9.703,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.79,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.78,6,0] },
      y: 12.203999999999999,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.77,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.65,6,0] },
      y: 14.705,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.75,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.5199999999999996,6,0] },
      y: 17.206,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.73,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.3899999999999997,6,0] },
      y: 19.707,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.71,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.26,6,0] },
      y: 22.208,
      h: 1.9,
      floors: 1,
      color: 'b8302a',
      face: {
        style: 'arched',
        n: 1,
        w: 0.69,
        h: 0.72,
        edge: 0.1,
        sillAt: 0.08,
        trim: 'e6c67a',
        frame: 'e6c67a',
        surround: 'arch'
      },
      base: false,
      cornice: 'band',
      corniceColor: 'e6c67a',
      roof: { type: 'flared', rise: 0.55, over: 0.85, lift: 0.35, top: 0.5 }
    },
    {
      of: { circle: [0,0,2.15,6,0] },
      y: 24.7,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b8302a',
      cornice: 'none',
      roof: { type: 'spire', rise: 2.2, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[26.5,0.5],[26.9,0.75],[27.4,0.25],[27.8,0.55],[28.2,0.2],[28.6,0.4],[30,0.03]],
      color: 'd9a82e',
      n: 8
    },
    {
      near: 2,
      t: 'turned',
      at: [2.5615299393136124,1.4788999999999997],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.8111301512590205e-16,2.9577999999999998],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.561529939313612,1.4789000000000008],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.561529939313613,-1.478899999999999],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.433390453777062e-16,-2.9577999999999998],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.561529939313613,-1.478899999999999],
      layers: [[2.5500000000000003,0.22],[2.95,0.16],[3.25,0.13],[3.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.4640327993555604,1.4226099999999997],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.742194782935016e-16,2.84522],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.46403279935556,1.4226100000000008],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.464032799355561,-1.422609999999999],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.226584348805048e-16,-2.84522],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.464032799355561,-1.422609999999999],
      layers: [[5.05,0.22],[5.45,0.16],[5.75,0.13],[5.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.3665356593975084,1.3663199999999998],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.6732594146110117e-16,2.73264],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.366535659397508,1.3663200000000009],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.366535659397509,-1.3663199999999993],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-5.019778243833035e-16,-2.73264],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.366535659397509,-1.366319999999999],
      layers: [[7.55,0.22],[7.95,0.16],[8.25,0.13],[8.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.269038519439456,1.3100299999999996],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.6043240462870069e-16,2.6200599999999996],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.2690385194394556,1.3100300000000007],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.2690385194394564,-1.3100299999999991],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-4.81297213886102e-16,-2.6200599999999996],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.2690385194394564,-1.310029999999999],
      layers: [[10.049999999999999,0.22],[10.45,0.16],[10.75,0.13],[10.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.171541379481404,1.2537399999999996],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.5353886779630023e-16,2.5074799999999997],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.1715413794814036,1.2537400000000007],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.1715413794814045,-1.2537399999999992],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-4.606166033889007e-16,-2.5074799999999997],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.1715413794814045,-1.253739999999999],
      layers: [[12.549999999999999,0.22],[12.95,0.16],[13.25,0.13],[13.42,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.074044239523352,1.1974499999999997],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.466453309638998e-16,2.3949],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.0740442395233516,1.1974500000000008],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-2.0740442395233525,-1.1974499999999992],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-4.3993599289169935e-16,-2.3949],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [2.0740442395233525,-1.197449999999999],
      layers: [[15.049999999999999,0.22],[15.45,0.16],[15.75,0.13],[15.92,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.9765470995653,1.1411599999999997],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.3975179413149935e-16,2.28232],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.9765470995652996,1.1411600000000006],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.9765470995653003,-1.1411599999999993],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-4.19255382394498e-16,-2.28232],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.9765470995653003,-1.1411599999999993],
      layers: [[17.55,0.22],[17.95,0.16],[18.25,0.13],[18.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.879049959607248,1.0848699999999998],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.3285825729909892e-16,2.16974],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.8790499596072476,1.0848700000000007],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.8790499596072483,-1.0848699999999993],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-3.9857477189729667e-16,-2.16974],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.8790499596072483,-1.0848699999999993],
      layers: [[20.05,0.22],[20.45,0.16],[20.75,0.13],[20.919999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.7815528196491957,1.0285799999999996],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.2596472046669844e-16,2.0571599999999997],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.7815528196491952,1.0285800000000005],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-1.7815528196491959,-1.0285799999999992],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [-3.778941614000953e-16,-2.0571599999999997],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 2,
      t: 'turned',
      at: [1.7815528196491959,-1.0285799999999992],
      layers: [[22.55,0.22],[22.95,0.16],[23.25,0.13],[23.419999999999998,0.02]],
      color: 'd9a82e',
      n: 6
    },
    {
      near: 1,
      t: 'statue',
      at: [-2.2,3.55],
      y: 1.2,
      h: 1.5,
      deg: 0,
      pose: 'lotus',
      wear: 'robe',
      color: 'd9a82e',
      pedestal: [0.6,0.5],
      stone: '3f7a52'
    },
    {
      near: 1,
      t: 'statue',
      at: [0,3.8],
      y: 1.2,
      h: 1.5,
      deg: 0,
      pose: 'lotus',
      wear: 'robe',
      color: 'd9a82e',
      pedestal: [0.6,0.5],
      stone: '3f7a52'
    },
    {
      near: 1,
      t: 'statue',
      at: [2.2,3.55],
      y: 1.2,
      h: 1.5,
      deg: 0,
      pose: 'lotus',
      wear: 'robe',
      color: 'd9a82e',
      pedestal: [0.6,0.5],
      stone: '3f7a52'
    },
    {
      near: 1,
      t: 'statue',
      at: [-3.8,0],
      y: 1.2,
      h: 1.5,
      deg: -90,
      pose: 'lotus',
      wear: 'robe',
      color: 'd9a82e',
      pedestal: [0.6,0.5],
      stone: '3f7a52'
    },
    {
      near: 1,
      t: 'statue',
      at: [3.8,0],
      y: 1.2,
      h: 1.5,
      deg: 90,
      pose: 'lotus',
      wear: 'robe',
      color: 'd9a82e',
      pedestal: [0.6,0.5],
      stone: '3f7a52'
    }
  ],
  bury: 1.46
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
