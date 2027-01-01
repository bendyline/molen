// Highland Park Dentzel Carousel and Shelter Building: Highland Park carousel shelter in Meridian, Mississippi: a square board-sided pavilion with low eaves, an octagonal ring of clerestory windows and a pointed eight-sided roof over the Dentzel carousel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'highland_park_dentzel_carousel_and_shelter_building',
  title: 'Highland Park Dentzel Carousel and Shelter Building',
  anchor: [-88.71864834,32.37686625],
  heading: 0,
  description: 'Highland Park carousel shelter in Meridian, Mississippi: a square board-sided pavilion with low eaves, an octagonal ring of clerestory windows and a pointed eight-sided roof over the Dentzel carousel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.49,11.24],[11.97,11.49],[12.22,-11.7],[-12.24,-11.7]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9d2ae', trim: 'f0ecda', roof: '8d8a84', roof2: '5f5750', base: 'a89a86', glass: '34434a', door: '8a7a68' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', roof2: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.6, w: 2.6, h: 0.55, lights: [3,3], frame: 'f0ecda' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 13, over: 0.7, top: 6.2 }
    },
    {
      of: { circle: [0,0,7.8,8,22.5] },
      y: 5.4,
      h: 2.6,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.3 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 4, over: 0.8, color: '5f5750', finial: 'ball' }
    }
  ],
  parts: [
    { t: 'door', edge: 1, u: 0.7, w: 2.6, h: 2.8, color: '8a7a68' },
    { t: 'gable', edge: 1, u: 0.7, w: 4.4, h: 0.1, rise: 1.5, out: 0.9 },
    { t: 'gable', edge: 0, u: 0.5, w: 4.4, h: 0.1, rise: 1.5, out: 0.5 }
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
