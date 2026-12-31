// Barrett Dam: Barrett: a plain curved concrete arch, warm grey, in a rocky gorge, with a small outlet tower on the lake side. The one photograph of this dam is a distant hazy view; color, face profile and tower are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barrett_dam',
  title: 'Barrett Dam',
  anchor: [-116.67035248,32.67900707],
  heading: 45.6,
  description: 'Barrett: a plain curved concrete arch, warm grey, in a rocky gorge, with a small outlet tower on the lake side. The one photograph of this dam is a distant hazy view; color, face profile and tower are estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -127.4,
    z: -1.1,
    step: 6,
    nx: 39,
    h: [17.4,14.5,11.9,9.8,8.1,6.8,6,5.3,4.5,3.9,3.6,3.5,2.4,1.9,1.9,-33.1,-0.1,-0.4,-0.3,-0.5,-0.5,0.3,0.7,0.7,1.3,2.6,3.2,3,3,3.3,3.8,5.3,7.5,10.4,14.2,18.2,22.3,26.5,30.3,17,14,11.4,9.1,7.1,5.8,-8.8,-12.6,-16.1,-19.4,-23,-26.4,-28.8,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.9,1.3,2.4,3.9,6.1,9.2,12.8,16.8,21,25.5,29.6,16.1,13.2,6.7,2.7,-1,-4.9,-8.8,-12.6,-16.1,-19.4,-23,-26.4,-28.8,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.9,-22.9,-20.8,-18,-15.2,-12.5,-10,-5.2,19.9,24.6,28.9,15.2,10.5,6.7,2.7,-1,-4.9,-8.8,-12.6,-16.1,-19.4,-23,-26.4,-28.8,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.9,-22.9,-20.8,-18,-15.2,-12.5,-10,-5.1,2.7,10.5,28.3,14.6,10.5,6.7,2.7,-1,-4.9,-8.8,-12.6,-16.1,-19.4,-23,-26.4,-28.8,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.9,-22.9,-20.8,-18,-15.2,-12.5,-10,-5.1,2.7,10.5,28.8,14.4,10.5,6.7,2.7,-1,-4.9,-8.8,-12.6,-16.1,-19.4,-23,-26.4,-28.8,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.9,-22.9,-20.8,-18,-15.2,-12.5,-10,-5.1,2.7,10.5,29.9,15.1,10.5,6.6,2.7,-1.1,-4.9,-8.9,-12.7,-16.1,-19.5,-23,-26.4,-28.9,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.8,-22.9,-20.7,-18,-15.2,-12.5,-10,-5.1,2.7,10.5,31.7,16.4,10.5,6.6,2.7,-1.1,-4.9,-8.9,-12.7,-16.1,-19.5,-23,-26.4,-28.9,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.8,-22.9,-20.7,-18,-15.2,-12.5,-10,-5.1,2.7,10.5,33.4,18.2,10.5,6.6,2.7,-1.1,-4.9,-8.9,-12.7,-16.1,-19.5,-23,-26.4,-28.9,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.8,-22.9,-20.7,-18,-15.2,-12.5,-10,-5,2.8,10.6,33.4,19.9,10.5,6.6,2.7,-1.1,-4.9,-8.9,-12.7,-16.1,-19.5,-23,-26.4,-28.9,-30.9,-32.7,-33.1,-33,-32.9,-32.8,-32.2,-31.8,-31.5,-31.3,-30.6,-29.9,-29.2,-28.3,-26.6,-24.8,-22.9,-20.7,-18,-15.2,-12.5,-10,-5,2.8,10.6,32.8]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'arch',
      path: [[-122.8,23.9],[-84.7,15],[-40.9,10.3],[1.5,11.3],[46.8,16.5],[95,24.5]],
      down: [-20.1,106.3],
      y: 11,
      h: 52,
      walk: 5,
      batter: 0.35,
      neck: 4,
      color: 'b4a894',
      road: 'b9b0a0',
      houses: [{"at":62,"w":7,"d":7,"up":true,"drop":14,"h":7,"color":"b4a894"}]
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
