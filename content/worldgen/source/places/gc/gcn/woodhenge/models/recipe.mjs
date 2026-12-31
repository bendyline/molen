// Woodhenge: Six concentric ovals of short concrete posts with colored tops mark where the timber posts of the henge stood.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodhenge',
  title: 'Woodhenge',
  anchor: [-1.7857797,51.1893785],
  heading: -39,
  description: 'Six concentric ovals of short concrete posts with colored tops mark where the timber posts of the henge stood.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  mat: { base: 'concrete_plain' },
  parts: [
    {
      t: 'turned',
      at: [21.382,-2.247],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5885453021234193,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [21.476,-0.229],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6438164145605085,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [21.334,1.792],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6263879966647481,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [20.959,3.794],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6155111266745953,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [20.354,5.754],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5974221531311283,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [19.526,7.651],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6520861120909919,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [18.484,9.464],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6450819536688273,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [17.24,11.173],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6203725843158201,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [15.807,12.76],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6223250523209731,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [14.2,14.208],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6221602822143935,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [12.438,15.499],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5723735936672194,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [10.54,16.621],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6291600934821181,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [8.526,17.56],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6310228788712994,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [6.419,18.308],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.610211218427238,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [4.241,18.854],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6546271207245765,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [2.017,19.194],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6042076790258055,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-0.229,19.324],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6123026377979491,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-2.472,19.242],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5939903090364532,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-4.689,18.949],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6683413586178796,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-6.854,18.449],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6408302516046446,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-8.944,17.746],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6562631157193333,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-10.936,16.849],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6549143807698508,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-12.808,15.768],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5747108310031821,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-14.54,14.514],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6327036596690431,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-16.113,13.1],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.663005483578716,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-17.509,11.543],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5930326582346577,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-18.713,9.86],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6463724957511062,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-19.712,8.069],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.585759463437507,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-20.496,6.189],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6608602141976123,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-21.054,4.241],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5880569912455743,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-21.382,2.247],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6044955011123966,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-21.476,0.229],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6263172069849737,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-21.334,-1.792],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6068809757783195,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-20.959,-3.794],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.61050869281427,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-20.354,-5.754],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6269592378148577,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-19.526,-7.651],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5817659846487223,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-18.484,-9.464],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6338510783626117,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-17.24,-11.173],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6656972719796119,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-15.807,-12.76],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5950842039404713,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-14.2,-14.208],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5964058977699722,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-12.438,-15.499],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6479971722334391,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-10.54,-16.621],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6551161184032681,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-8.526,-17.56],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6338716289932607,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-6.419,-18.308],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5783322549060453,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-4.241,-18.854],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6198050456527389,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-2.017,-19.194],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6506210865852248,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [0.229,-19.324],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6436507450986013,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [2.472,-19.242],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.5791811752933427,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [4.689,-18.949],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6133737435287098,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [6.854,-18.449],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6681335309559712,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [8.944,-17.746],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6604431273074355,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [10.936,-16.849],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6181647408409626,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [12.808,-15.768],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6052386076527241,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [14.54,-14.514],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6191097451450914,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [16.113,-13.1],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5779995620851754,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [17.509,-11.543],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6607130395765882,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [18.713,-9.86],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.5995396917606471,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [19.712,-8.069],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6042408842613688,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [20.496,-6.189],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.21],[0.6315795961138094,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [21.054,-4.241],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.21],[0.6293810844927678,0.2037]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [17.568,-0.935],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5083852218541143,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [17.343,2.087],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5125035611183558,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [16.451,5.029],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5380524408146885,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [14.928,7.777],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5354977408850683,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [12.83,10.227],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.588788370669936,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [10.24,12.283],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5533316198507674,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [7.256,13.868],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5560501827043481,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [3.993,14.919],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5558536190020678,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [0.576,15.397],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5565831843977214,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.862,15.284],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5560069917436522,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.19,14.583],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5392428234161053,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.281,13.322],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5866041229267721,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.015,11.549],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5774737044335926,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-14.287,9.332],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5233819125843584,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-16.01,6.756],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5718158448163887,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-17.118,3.921],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5645679681930633,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-17.568,0.935],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5902404850903114,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-17.343,-2.087],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5461152288637096,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-16.451,-5.029],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5874594532302291,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-14.928,-7.777],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5500989918423584,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.83,-10.227],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5521620942621376,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.24,-12.283],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5498101114715683,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.256,-13.868],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5149518485566369,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.993,-14.919],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5134303250743105,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.576,-15.397],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5421671070201847,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [2.862,-15.284],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5832432125927299,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [6.19,-14.583],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5566095847031103,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [9.281,-13.322],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5190634038656136,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [12.015,-11.549],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5539567797195633,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [14.287,-9.332],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5736310880985694,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [16.01,-6.756],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5073047016667551,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [17.118,-3.921],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5614463145237788,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [13.724,-1.442],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8186431800659629,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [13.144,3.082],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.34],[0.8391064012320713,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [10.562,7.138],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.34],[0.8223201323292851,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [6.372,10.106],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.9048477773345949,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [1.213,11.536],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8660150116261212,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-4.132,11.21],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.9052797913533869,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-8.847,9.178],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8755794677403755,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-12.216,5.747],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.7984481022543041,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-13.724,1.442],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8968603223954561,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-13.144,-3.082],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.7900115519611282,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-10.562,-7.138],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8209301581015898,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-6.372,-10.106],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.34],[0.8827926642677921,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-1.213,-11.536],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.8679617628277047,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [4.132,-11.21],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.800108069335809,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [8.847,-9.178],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.7905966571689351,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [12.216,-5.747],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.34],[0.810257091083855,0.32980000000000004]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [10.975,-0.239],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.495990084039094,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [10.231,2.759],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5470739928868134,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [8.254,5.425],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5232172424108024,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [5.28,7.437],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.48125641616227516,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [1.67,8.551],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.4873062434022315,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.141,8.634],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5006300680691842,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.695,7.676],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5594485300279223,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.561,5.792],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5140104501834606,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.395,3.209],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.4786617198422086,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.975,0.239],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5199856927732938,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.231,-2.759],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5264312621086429,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.254,-5.425],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.5397283250141889,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.28,-7.437],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5309148570944323,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.67,-8.551],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.48006323609636165,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [2.141,-8.634],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.5133921122154221,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [5.695,-7.676],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.2],[0.507614594555786,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [8.561,-5.792],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.4985999347731471,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [10.395,-3.209],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.2],[0.517183753990254,0.194]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [8.255,-0.868],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4273321060294053,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [7.982,1.328],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.18],[0.4346603900542716,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [6.747,3.363],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.18],[0.43140758842433574,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [4.698,4.992],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.482834929903585,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [2.082,6.02],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.43783992257872895,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.785,6.321],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.437025613211107,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.557,5.86],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.47326795208859257,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.9,4.692],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.49176273649684155,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.531,2.958],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4726474819129799,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-8.255,0.868],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4949796411501942,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.982,-1.328],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.48735832425541015,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.747,-3.363],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4620398450070094,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.698,-4.992],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4910121205277392,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.082,-6.02],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.46188231494100773,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [0.785,-6.321],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.18],[0.44673020374611955,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [3.557,-5.86],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.18],[0.47361162179198585,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [5.9,-4.692],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4629005890025525,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [7.531,-2.958],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.18],[0.4575321162619046,0.17459999999999998]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [4.965,-0.003],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.5379957555280999,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [4.082,1.659],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.5252657659171382,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [2.104,2.877],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.4628613392816624,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.437,3.323],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.4618148959206883,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.861,2.879],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.5258034733118985,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.519,1.664],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.46686493465313106,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.965,0.003],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.48078310842131033,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.082,-1.659],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.4714172784885159,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.104,-2.877],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.5135761797841406,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [0.437,-3.323],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.493365356408176,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [2.861,-2.879],
      slot: 'base',
      color: '8d8173',
      layers: [[-0.3,0.19],[0.5191225167218363,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [4.519,-1.664],
      slot: 'base',
      color: '827568',
      layers: [[-0.3,0.19],[0.5275401910689834,0.1843]],
      capBottom: false,
      near: 1
    },
    {
      t: 'turned',
      at: [21.382,-2.247],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6235453021234193,0.1722],[0.6585453021234193,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [21.476,-0.229],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6788164145605086,0.1722],[0.7138164145605086,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [21.334,1.792],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6613879966647481,0.1722],[0.6963879966647482,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [20.959,3.794],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6505111266745953,0.1722],[0.6855111266745952,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [20.354,5.754],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6324221531311284,0.1722],[0.6674221531311284,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [19.526,7.651],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6870861120909919,0.1722],[0.7220861120909918,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [18.484,9.464],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6800819536688273,0.1722],[0.7150819536688273,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [17.24,11.173],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6553725843158201,0.1722],[0.6903725843158202,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [15.807,12.76],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6573250523209732,0.1722],[0.6923250523209732,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [14.2,14.208],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6571602822143935,0.1722],[0.6921602822143935,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [12.438,15.499],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6073735936672194,0.1722],[0.6423735936672195,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.54,16.621],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6641600934821181,0.1722],[0.699160093482118,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.526,17.56],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6660228788712994,0.1722],[0.7010228788712993,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [6.419,18.308],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.645211218427238,0.1722],[0.680211218427238,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.241,18.854],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6896271207245765,0.1722],[0.7246271207245765,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.017,19.194],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6392076790258056,0.1722],[0.6742076790258056,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.229,19.324],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6473026377979492,0.1722],[0.6823026377979491,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.472,19.242],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6289903090364533,0.1722],[0.6639903090364532,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.689,18.949],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.7033413586178796,0.1722],[0.7383413586178795,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-6.854,18.449],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6758302516046446,0.1722],[0.7108302516046445,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.944,17.746],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6912631157193333,0.1722],[0.7262631157193333,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.936,16.849],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6899143807698508,0.1722],[0.7249143807698508,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-12.808,15.768],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6097108310031821,0.1722],[0.6447108310031822,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-14.54,14.514],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6677036596690431,0.1722],[0.702703659669043,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-16.113,13.1],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6980054835787161,0.1722],[0.7330054835787161,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-17.509,11.543],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6280326582346577,0.1722],[0.6630326582346577,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-18.713,9.86],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6813724957511063,0.1722],[0.7163724957511062,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-19.712,8.069],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.620759463437507,0.1722],[0.655759463437507,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-20.496,6.189],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6958602141976123,0.1722],[0.7308602141976124,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-21.054,4.241],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6230569912455743,0.1722],[0.6580569912455743,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-21.382,2.247],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6394955011123966,0.1722],[0.6744955011123965,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-21.476,0.229],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6613172069849738,0.1722],[0.6963172069849737,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-21.334,-1.792],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6418809757783195,0.1722],[0.6768809757783194,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-20.959,-3.794],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.64550869281427,0.1722],[0.6805086928142701,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-20.354,-5.754],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6619592378148578,0.1722],[0.6969592378148577,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-19.526,-7.651],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6167659846487223,0.1722],[0.6517659846487223,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-18.484,-9.464],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6688510783626117,0.1722],[0.7038510783626117,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-17.24,-11.173],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.700697271979612,0.1722],[0.735697271979612,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-15.807,-12.76],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6300842039404714,0.1722],[0.6650842039404714,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-14.2,-14.208],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6314058977699722,0.1722],[0.6664058977699723,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-12.438,-15.499],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6829971722334391,0.1722],[0.7179971722334391,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.54,-16.621],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6901161184032681,0.1722],[0.7251161184032682,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.526,-17.56],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6688716289932607,0.1722],[0.7038716289932607,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-6.419,-18.308],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6133322549060454,0.1722],[0.6483322549060453,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.241,-18.854],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6548050456527389,0.1722],[0.6898050456527389,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.017,-19.194],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6856210865852248,0.1722],[0.7206210865852247,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [0.229,-19.324],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6786507450986013,0.1722],[0.7136507450986014,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.472,-19.242],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6141811752933427,0.1722],[0.6491811752933427,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.689,-18.949],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6483737435287098,0.1722],[0.6833737435287097,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [6.854,-18.449],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.7031335309559712,0.1722],[0.7381335309559711,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.944,-17.746],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6954431273074355,0.1722],[0.7304431273074354,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.936,-16.849],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6531647408409627,0.1722],[0.6881647408409626,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [12.808,-15.768],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6402386076527241,0.1722],[0.6752386076527241,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [14.54,-14.514],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6541097451450915,0.1722],[0.6891097451450914,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [16.113,-13.1],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6129995620851755,0.1722],[0.6479995620851755,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [17.509,-11.543],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6957130395765883,0.1722],[0.7307130395765882,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [18.713,-9.86],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6345396917606472,0.1722],[0.6695396917606471,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [19.712,-8.069],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6392408842613688,0.1722],[0.6742408842613687,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [20.496,-6.189],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6665795961138095,0.1722],[0.7015795961138094,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [21.054,-4.241],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.6643810844927678,0.1722],[0.6993810844927677,0.168]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [17.568,-0.935],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5433852218541143,0.164],[0.5783852218541143,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [17.343,2.087],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5475035611183559,0.164],[0.5825035611183558,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [16.451,5.029],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5730524408146885,0.164],[0.6080524408146886,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [14.928,7.777],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5704977408850683,0.164],[0.6054977408850684,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [12.83,10.227],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.623788370669936,0.164],[0.658788370669936,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.24,12.283],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5883316198507674,0.164],[0.6233316198507675,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [7.256,13.868],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5910501827043482,0.164],[0.6260501827043481,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [3.993,14.919],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5908536190020678,0.164],[0.6258536190020678,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [0.576,15.397],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5915831843977214,0.164],[0.6265831843977214,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.862,15.284],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5910069917436522,0.164],[0.6260069917436522,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-6.19,14.583],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5742428234161053,0.164],[0.6092428234161054,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-9.281,13.322],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6216041229267721,0.164],[0.6566041229267721,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-12.015,11.549],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6124737044335926,0.164],[0.6474737044335925,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-14.287,9.332],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5583819125843584,0.164],[0.5933819125843585,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-16.01,6.756],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6068158448163887,0.164],[0.6418158448163886,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-17.118,3.921],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5995679681930633,0.164],[0.6345679681930634,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-17.568,0.935],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6252404850903114,0.164],[0.6602404850903114,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-17.343,-2.087],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5811152288637096,0.164],[0.6161152288637095,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-16.451,-5.029],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6224594532302291,0.164],[0.6574594532302291,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-14.928,-7.777],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5850989918423585,0.164],[0.6200989918423585,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-12.83,-10.227],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5871620942621376,0.164],[0.6221620942621375,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.24,-12.283],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5848101114715684,0.164],[0.6198101114715684,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-7.256,-13.868],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5499518485566369,0.164],[0.584951848556637,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-3.993,-14.919],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5484303250743106,0.164],[0.5834303250743105,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.576,-15.397],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5771671070201847,0.164],[0.6121671070201846,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.862,-15.284],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.61824321259273,0.164],[0.6532432125927299,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [6.19,-14.583],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5916095847031103,0.164],[0.6266095847031103,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [9.281,-13.322],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5540634038656136,0.164],[0.5890634038656135,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [12.015,-11.549],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5889567797195633,0.164],[0.6239567797195633,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [14.287,-9.332],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.6086310880985695,0.164],[0.6436310880985694,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [16.01,-6.756],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5423047016667552,0.164],[0.5773047016667552,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [17.118,-3.921],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5964463145237788,0.164],[0.6314463145237788,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [13.724,-1.442],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.853643180065963,0.2788],[0.8886431800659629,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [13.144,3.082],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8741064012320713,0.2788],[0.9091064012320713,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.562,7.138],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8573201323292852,0.2788],[0.8923201323292851,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [6.372,10.106],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9398477773345949,0.2788],[0.9748477773345949,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [1.213,11.536],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9010150116261212,0.2788],[0.9360150116261212,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.132,11.21],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9402797913533869,0.2788],[0.9752797913533868,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.847,9.178],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9105794677403756,0.2788],[0.9455794677403755,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-12.216,5.747],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8334481022543041,0.2788],[0.868448102254304,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-13.724,1.442],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9318603223954561,0.2788],[0.9668603223954562,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-13.144,-3.082],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8250115519611282,0.2788],[0.8600115519611282,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.562,-7.138],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8559301581015898,0.2788],[0.8909301581015898,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-6.372,-10.106],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9177926642677922,0.2788],[0.9527926642677922,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.213,-11.536],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.9029617628277047,0.2788],[0.9379617628277046,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.132,-11.21],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8351080693358091,0.2788],[0.870108069335809,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.847,-9.178],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.8255966571689352,0.2788],[0.8605966571689352,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [12.216,-5.747],
      slot: 'base',
      color: 'a35a4c',
      layers: [[0.845257091083855,0.2788],[0.880257091083855,0.272]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.975,-0.239],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.530990084039094,0.164],[0.565990084039094,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.231,2.759],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5820739928868134,0.164],[0.6170739928868134,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.254,5.425],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5582172424108024,0.164],[0.5932172424108024,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [5.28,7.437],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5162564161622751,0.164],[0.5512564161622752,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [1.67,8.551],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5223062434022315,0.164],[0.5573062434022316,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.141,8.634],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5356300680691842,0.164],[0.5706300680691843,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-5.695,7.676],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5944485300279223,0.164],[0.6294485300279222,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.561,5.792],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5490104501834606,0.164],[0.5840104501834606,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.395,3.209],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5136617198422087,0.164],[0.5486617198422086,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.975,0.239],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5549856927732938,0.164],[0.5899856927732938,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-10.231,-2.759],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5614312621086429,0.164],[0.596431262108643,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.254,-5.425],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5747283250141889,0.164],[0.6097283250141889,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-5.28,-7.437],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5659148570944323,0.164],[0.6009148570944323,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.67,-8.551],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5150632360963616,0.164],[0.5500632360963617,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.141,-8.634],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5483921122154222,0.164],[0.5833921122154222,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [5.695,-7.676],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.542614594555786,0.164],[0.577614594555786,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.561,-5.792],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.5335999347731472,0.164],[0.5685999347731472,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [10.395,-3.209],
      slot: 'base',
      color: '7d9a86',
      layers: [[0.552183753990254,0.164],[0.587183753990254,0.16000000000000003]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [8.255,-0.868],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.46233210602940533,0.14759999999999998],[0.4973321060294053,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [7.982,1.328],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.4696603900542716,0.14759999999999998],[0.5046603900542717,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [6.747,3.363],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.4664075884243357,0.14759999999999998],[0.5014075884243357,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.698,4.992],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.517834929903585,0.14759999999999998],[0.5528349299035851,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.082,6.02],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.472839922578729,0.14759999999999998],[0.5078399225787289,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.785,6.321],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.47202561321110703,0.14759999999999998],[0.5070256132111071,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-3.557,5.86],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5082679520885925,0.14759999999999998],[0.5432679520885926,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-5.9,4.692],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5267627364968416,0.14759999999999998],[0.5617627364968416,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-7.531,2.958],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5076474819129799,0.14759999999999998],[0.5426474819129798,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-8.255,0.868],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5299796411501942,0.14759999999999998],[0.5649796411501942,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-7.982,-1.328],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5223583242554102,0.14759999999999998],[0.5573583242554101,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-6.747,-3.363],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.4970398450070094,0.14759999999999998],[0.5320398450070094,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.698,-4.992],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5260121205277392,0.14759999999999998],[0.5610121205277392,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.082,-6.02],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.49688231494100776,0.14759999999999998],[0.5318823149410077,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [0.785,-6.321],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.4817302037461195,0.14759999999999998],[0.5167302037461196,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [3.557,-5.86],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.5086116217919858,0.14759999999999998],[0.5436116217919859,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [5.9,-4.692],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.4979005890025525,0.14759999999999998],[0.5329005890025524,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [7.531,-2.958],
      slot: 'base',
      color: 'b5a45c',
      layers: [[0.49253211626190463,0.14759999999999998],[0.5275321162619047,0.144]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.965,-0.003],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5729957555280999,0.1558],[0.6079957555280999,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.082,1.659],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5602657659171383,0.1558],[0.5952657659171383,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.104,2.877],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.49786133928166243,0.1558],[0.5328613392816623,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.437,3.323],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.4968148959206883,0.1558],[0.5318148959206883,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.861,2.879],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5608034733118985,0.1558],[0.5958034733118984,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.519,1.664],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5018649346531311,0.1558],[0.5368649346531311,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.965,0.003],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5157831084213104,0.1558],[0.5507831084213104,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-4.082,-1.659],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5064172784885159,0.1558],[0.5414172784885158,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.104,-2.877],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5485761797841406,0.1558],[0.5835761797841406,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [0.437,-3.323],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5283653564081761,0.1558],[0.563365356408176,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [2.861,-2.879],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5541225167218363,0.1558],[0.5891225167218364,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'turned',
      at: [4.519,-1.664],
      slot: 'base',
      color: '8fb0b4',
      layers: [[0.5625401910689835,0.1558],[0.5975401910689835,0.15200000000000002]],
      capBottom: false,
      near: 2
    },
    {
      t: 'rock',
      at: [-0.5,-0.019],
      w: 1.8,
      d: 1.3,
      h: 0.28,
      shape: 'boulder',
      rough: 0.12,
      color: '8c877c',
      seed: 3,
      near: 1
    },
    { t: 'turned', at: [2.232,0.263], slot: 'base', color: 'a8a59c', layers: [[-0.2,0.55],[0.07,0.55]], near: 1 }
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
