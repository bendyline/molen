// Mas d'Azil Cave: Mas d Azil: the great southern mouth of the tunnel, about 50 m high in mottled limestone, with the Arize running out of it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mas_d_azil_cave',
  title: 'Mas d\'Azil Cave',
  anchor: [1.3541,43.06789],
  heading: -18,
  description: 'Mas d Azil: the great southern mouth of the tunnel, about 50 m high in mottled limestone, with the Arize running out of it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -76.3,
    z: -158.5,
    step: 9,
    nx: 18,
    h: [73.6,72.6,71.5,70.2,68.8,67.4,66,64.5,62.9,61.3,59.7,58,56.2,54.6,52.9,51,48.8,46.3,73.5,72.4,71.3,69.8,68.3,66.9,65.3,63.7,62.1,60.5,59,57.3,55.6,53.9,52.2,50.4,48.1,45.6,73.3,72,70.6,69.2,67.7,66.3,64.7,63,61.4,59.8,58.3,56.6,55,53.3,51.6,49.7,47.4,44.9,73,71.5,70,68.4,67,65.5,63.9,62.3,60.7,59.3,57.7,56.1,54.4,52.8,50.8,48.8,46.6,44.1,72.5,71,69.4,67.8,66.3,64.8,63.1,61.5,60,58.6,57.1,55.6,53.9,52.1,50.2,47.9,45.7,43.2,71.8,70.3,68.7,67.1,65.7,64.1,62.4,60.7,59.2,57.8,56.2,54.6,53,51.2,49.3,47.1,44.6,42.2,71,69.4,67.8,66.2,64.7,63,61.4,59.9,58.4,56.8,55,53.4,51.8,49.9,47.7,45.4,43.1,40.8,70,68.4,66.7,65.1,63.4,61.8,60.1,58.4,56.8,55.1,53.4,51.8,50,47.9,45.6,43.3,41,38.3,68.5,66.8,65.2,63.7,62,60.1,58.3,56.6,54.9,52.8,50.8,49.1,47.3,45.4,43.1,40.6,38.2,35.2,66.6,64.8,63.2,61.6,59.8,58,56.2,54.4,52.3,49.9,47.7,45.9,43.8,41.5,39.1,36.8,34.5,31.7,64.5,62.5,60.8,59,57.3,55.4,53.3,51.2,48.8,46.3,44.1,41.7,39.4,37,34.5,32.3,29.6,26.6,62,60,58.1,56.2,54.1,51.8,49.6,47.4,44.6,41.8,39.3,36.8,34.4,31.9,29.2,26.8,23.9,21.1,59.3,57.2,55,52.6,50.2,47.7,45.3,42.6,39.4,36.6,33.9,31.2,28.4,25.6,23.1,20.7,17.9,15,56,53.5,51,48.4,45.7,42.8,40,37,33.8,30.8,27.8,24.7,21.8,19,16.5,13.8,10.9,8.2,52.1,49.5,46.3,43.2,40,37,34.2,30.8,27.5,24.4,21.2,18,14.9,12,9.4,6.6,3.7,1.2,47.8,44.9,41.2,37.6,34,30.6,27.4,23.8,20.5,17.5,14.3,11,7.6,4.8,2.1,-0.9,-3.6,-6.1,42.4,39.1,35.4,31.6,27.8,24.2,20.5,16.6,13.3,10,6.7,3.4,0.1,-2.7,-5.5,-8.4,-10.8,-13.1,36.8,32.8,28.9,24.8,20.9,17.3,13.4,9.6,6.1,2.6,-0.8,-4.4,-7.6,-10.3,-13.1,-15.8,-17.9,-19.6,30.9,26.5,22.2,17.9,13.7,9.7,5.7,2,-1.4,-4.8,-8.3,-11.8,-14.8,-17.6,-20.5,-22.8,-24.6,-25.7,24,19.6,15.3,11,6.9,2.6,-1.8,-5.7,-9.3,-12.7,-16,-19.2,-21.8,-24.3,-26.9,-28.7,-30.4,-31.3,16.9,12.1,7.8,3.6,-0.4,-4.7,-8.9,-12.6,-16.3,-19.9,-23.4,-26.4,-28.6,-30.8,-32.9,-34.2,-35.3,-36,10.5,5.5,0.8,-3.6,-7.9,-12.2,-16,-19.6,-23,-26.4,-29.5,-32.1,-34.4,-36.6,-38.3,-39.3,-39.9,-40.3,4,-0.9,-5.7,-9.9,-14.4,-19,-22.8,-26.4,-29.6,-32.5,-35.3,-37.2,-39.1,-40.8,-42.1,-43.2,-43.9,-44.3,-2.5,-7.4,-11.9,-16.2,-20.6,-24.9,-28.4,-31.8,-35.2,-38,-40.4,-41.9,-43.3,-44.7,-45.4,-46.1,-46.6,-46.9,-8.2,-13.3,-17.8,-22.3,-26.6,-30.3,-33.7,-36.8,-39.7,-42.1,-44,-45.6,-46.9,-47.9,-48.4,-48.7,-49.1,-49.3]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'c1af94', wall: '62603b' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '62603b',
      toward: [0.2,0.98],
      w: 53,
      h: 48,
      wide: 140,
      high: 78,
      arch: 2.1,
      stain: '736c64',
      ledges: 0.3,
      seed: 22,
      stream: { w: 20, x: -9, color: '58756c', out: 46 }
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
