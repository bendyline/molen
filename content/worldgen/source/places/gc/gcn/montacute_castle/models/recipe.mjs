// Montacute Castle: The tower on St Michael’s Hill, Montacute: a slender round folly of warm brown stone, slightly tapering, with a few small openings, a projecting ring near the top, a narrower lookout stage and an iron rail round its flat top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'montacute_castle',
  title: 'Montacute Castle',
  anchor: [-2.7224013,50.9499],
  heading: 63,
  description: 'The tower on St Michael’s Hill, Montacute: a slender round folly of warm brown stone, slightly tapering, with a few small openings, a projecting ring near the top, a narrower lookout stage and an iron rail round its flat top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8f7a5c', trim: '9d8a6c', door: '4a3424', glass: '14120f' },
  mat: { wall: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'turned',
      at: [0.15,0.35],
      color: '8f7a5c',
      n: 16,
      layers: [[0,1.95],[0.5,1.82],[9.7,1.45],[9.8,1.75],[10.1,1.75],[10.2,1.42],[12.2,1.32],[12.3,1.5],[12.6,1.5],[12.62,0.1]]
    },
    {
      t: 'rods',
      color: '2a2a2a',
      near: 1,
      lines: [
        [[1.5499999999999998,13.7,0.35],[1.2826237921249262,13.7,1.1728993532094623],0.05],
        [[1.5499999999999998,12.6,0.35],[1.5499999999999998,13.7,0.35],0.04],
        [[1.2826237921249262,13.7,1.1728993532094623],[0.5826237921249264,13.7,1.6814791228132147],0.05],
        [[1.2826237921249262,12.6,1.1728993532094623],[1.2826237921249262,13.7,1.1728993532094623],0.04],
        [[0.5826237921249264,13.7,1.6814791228132147],[-0.2826237921249263,13.7,1.681479122813215],0.05],
        [[0.5826237921249264,12.6,1.6814791228132147],[0.5826237921249264,13.7,1.6814791228132147],0.04],
        [[-0.2826237921249263,13.7,1.681479122813215],[-0.9826237921249262,13.7,1.1728993532094625],0.05],
        [[-0.2826237921249263,12.6,1.681479122813215],[-0.2826237921249263,13.7,1.681479122813215],0.04],
        [[-0.9826237921249262,13.7,1.1728993532094625],[-1.25,13.7,0.35000000000000014],0.05],
        [[-0.9826237921249262,12.6,1.1728993532094625],[-0.9826237921249262,13.7,1.1728993532094625],0.04],
        [[-1.25,13.7,0.35000000000000014],[-0.9826237921249262,13.7,-0.4728993532094622],0.05],
        [[-1.25,12.6,0.35000000000000014],[-1.25,13.7,0.35000000000000014],0.04],
        [[-0.9826237921249262,13.7,-0.4728993532094622],[-0.2826237921249266,13.7,-0.9814791228132148],0.05],
        [[-0.9826237921249262,12.6,-0.4728993532094622],[-0.9826237921249262,13.7,-0.4728993532094622],0.04],
        [[-0.2826237921249266,13.7,-0.9814791228132148],[0.5826237921249261,13.7,-0.981479122813215],0.05],
        [[-0.2826237921249266,12.6,-0.9814791228132148],[-0.2826237921249266,13.7,-0.9814791228132148],0.04],
        [[0.5826237921249261,13.7,-0.981479122813215],[1.2826237921249262,13.7,-0.47289935320946264],0.05],
        [[0.5826237921249261,12.6,-0.981479122813215],[0.5826237921249261,13.7,-0.981479122813215],0.04],
        [[1.2826237921249262,13.7,-0.47289935320946264],[1.5499999999999998,13.7,0.34999999999999964],0.05],
        [[1.2826237921249262,12.6,-0.47289935320946264],[1.2826237921249262,13.7,-0.47289935320946264],0.04]
      ]
    },
    { t: 'box', at: [0.15,0,2.21], size: [0.95,2,0.2], color: '3a2a1c', deg: 0 },
    { t: 'box', at: [0.15,4.4,2.01], size: [0.35,0.95,0.12], color: '17130f', deg: 0 },
    { t: 'box', at: [0.15,7.6,1.86], size: [0.3,0.75,0.12], color: '17130f', deg: 0 },
    { t: 'box', at: [0.15,10.8,1.7], size: [0.6,0.75,0.12], color: '17130f', deg: 0 },
    { t: 'box', at: [1.55,10.8,0.35], size: [0.12,0.75,0.6], color: '17130f', deg: 0 },
    { t: 'box', at: [0.15,10.8,-1], size: [0.6,0.75,0.12], color: '17130f', deg: 0 }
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
