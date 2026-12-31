// La Grange Dam: La Grange: a short curved masonry overflow dam in a narrow canyon, water sliding over its whole middle. No photograph shows the dam: form and colors are estimated from the records and the mapped crest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_grange_dam',
  title: 'La Grange Dam',
  anchor: [-120.444,37.6719],
  heading: 78,
  description: 'La Grange: a short curved masonry overflow dam in a narrow canyon, water sliding over its whole middle. No photograph shows the dam: form and colors are estimated from the records and the mapped crest.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -59.5,
    z: -51.3,
    step: 6,
    nx: 13,
    h: [17,18.9,20.9,23.5,26.1,28.9,32.2,35.3,38,40.3,42.4,43.9,45.4,13.5,15.2,17.1,19.9,22.5,25.7,29.2,32.6,35.5,38.3,40.6,42.5,44.4,10,11.5,13.4,16.2,18.9,22.6,26.4,30.1,33.2,36.3,38.7,40.7,42.6,6.4,7.6,9.7,12.4,15.2,19.2,23.3,27.1,30.7,34.2,36.8,38.9,40.7,4,4.4,6.1,-4.1,-2.8,-1.4,0,1.3,27.5,31.1,33.3,35.6,37.5,2.6,2.9,4.4,6.3,-10.4,-9.1,-7.7,-6.4,-5,-3.7,-2.3,-1,0.4,1.1,1.5,2.5,3.8,-18.1,-16.8,-15.4,-14.1,-12.7,-11.4,-10,-8.6,-7.3,0.9,0.8,1,1.4,2.3,-24.4,-23.1,-21.7,-20.4,-19,-17.7,-16.3,-15,0.7,0.2,-0.2,-0.4,-0.6,-32,-30.8,-29.4,-28.1,-26.7,-25.4,-24,-22.7,0.3,-0.7,-1.7,-2.7,-32.2,-32.2,-32.2,-32.2,-32.1,-32.1,-32,-31.7,-30.3,-0.8,-2,-3.2,-4.8,-31.9,-31.9,-32,-32,-32.1,-32.2,-32.2,-32.2,-32.2,-2,-3.4,-4.8,-31.5,-31.6,-31.6,-31.7,-31.7,-31.8,-31.8,-31.9,-31.9,-32,-2.8,-4.5,-6.2,-31.4,-31.4,-31.4,-31.4,-31.4,-31.5,-31.5,-31.6,-31.6,-31.7,-3.4,-5.3,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-4.4,-6.2,-31.6,-31.5,-31.5,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-31.4,-5.9,-7.7,-31.9,-31.9,-31.8,-31.7,-31.7,-31.6,-31.6,-31.5,-31.4,-31.4,-31.4,-7.4,-9.1,-32.2,-32.2,-32.1,-32.1,-32,-32,-31.9,-31.8,-31.9,-31.7,-31.7,-7.9,-9.9,-32.3,-32.3,-32.3,-32.3,-32.3,-32.3,-32.2,-32.2,-32.1,-32.2,-32,-7.8,-9.9,-29.9,-31.3,-32.3,-32.3,-32.3,-32.3,-32.3,-32.3,-32.3,-32.8,-32.3,-7.5,-20.9,-22.2,-23.6,-24.9,-26.3,-27.6,-29,-30.3,-31.7,-32.3,-32.3,-32.7,-3.3,-13.2,-14.6,-15.9,-17.3,-18.6,-20,-21.3,-23.7,-25.9,-27.8,-29.4,-30.3,-4.2,-5.5,-6.9,-8.2,-9.6,-11.2,-13.6,-16.4,-19.4,-22.3,-25,-26.8,-28.2,5.7,1.9,-1.6,-3.9,-5.2,-6.7,-8.6,-10.8,-13.4,-16.3,-19.2,-22.1,-24.7,12.9,8.2,3.8,1.2,-0.5,-2.1,-3.5,-5,-7.4,-10.3,-13.2,-16.7,-19.9,19.6,14.1,8.9,6.3,4.3,2.5,1.2,-0.1,-2.3,-4.9,-7.7,-11.6,-15.5,25.4,19.4,13.8,11.2,8.9,7.2,6,4.8,2.5,0.1,-3,-7.1,-11.1,30.8,24.3,18.8,15.5,12.5,10.8,9.7,8.7,6.9,5.2,1.7,-2.6,-6.8]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'arch',
      path: [[-53.9,80.5],[-44,72.4],[-40.4,50.7],[-37.6,27.8],[-26.4,8.7],[-14.8,-7.2],[-22.7,-18.1],[-34.3,-30.8]],
      down: [91.6,50.1],
      y: 2,
      h: 38,
      walk: 5,
      batter: 0.6,
      neck: 2,
      color: '837b6b',
      road: '8d8676',
      parapet: false,
      spill: [
        {
          at: 58,
          w: 78,
          bays: 1,
          gate: 1,
          pier: 2,
          color: 'a9ab9f',
          pierColor: '837b6b',
          gates: false,
          bridge: false,
          chute: false,
          flow: '99a29c',
          rise: 0.35
        }
      ]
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
