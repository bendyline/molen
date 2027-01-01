// La Grange Dam: La Grange Dam on the Tuolumne River, finished in 1893: a curved masonry overflow dam about 95 meters along the crest across a narrow rocky canyon, its broad stained face sloping to a pool.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_grange_dam',
  title: 'La Grange Dam',
  anchor: [-120.444,37.6719],
  heading: 78,
  description: 'La Grange Dam on the Tuolumne River, finished in 1893: a curved masonry overflow dam about 95 meters along the crest across a narrow rocky canyon, its broad stained face sloping to a pool.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -50.8,
    z: -16,
    step: 6,
    nx: 12,
    h: [1.8,2.8,2.8,2.8,2.8,1.3,1.3,14.9,18.2,20.3,23.4,25.4,0.9,1.3,1.8,2.8,1.3,1.3,-15.7,-15.7,11.5,12.5,16.6,18.2,0.1,-0.1,-0.3,2.8,1.3,-15.7,-15.7,-15.7,-15.8,-9.6,-10.1,-9.5,-1,-1.9,2.8,1.3,1.3,-15.7,-15.7,-18.2,-21.2,-20,-17,-14.6,-2.4,-3.5,-4.5,1.3,-15.7,-15.7,-16.9,-23.2,-28.4,-21,-18.3,-15.8,-3.9,-5.3,-5.1,-15.7,-15.7,-15.7,-23.3,-27.3,-25.9,-26.1,-22.6,-17,-5.2,-7.1,-5.7,-15.7,-15.7,-20.7,-26.5,-33.2,-28.1,-28.1,-25.8,-22.6,-6.1,-6.3,-15.7,-15.7,-15.7,-24.6,-30.4,-30.7,-30.6,-30.5,-29.1,-26.5,-7,-6.6,-15.7,-15.7,-19.9,-27.2,-35,-30.8,-30.8,-30.8,-29.6,-28.1,-8.4,-7.1,-15.7,-15.7,-23,-29.6,-30.6,-30.7,-30.8,-30.6,-30,-30.1,-8.5,-15.7,-15.7,-15.7,-23.3,-32.8,-30.7,-30.8,-30.8,-30.8,-30.5,-30.6,-9.2,-15.7,-15.7,-15.7,-24.7,-26.1,-30.5,-30.8,-30.8,-30.6,-30.5,-30.5,-9.2,-15.7,-15.7,-15.7,-25.2,-21.2,-26.6,-28.2,-30.2,-30.4,-29.9,-29.2,1.3,-15.7,-15.7,-15.7,-18.2,-17.3,-21.8,-24.9,-25.2,-30.6,-30.6,-30.6,1.3,-15.7,-15.7,-15.7,-11.7,-11,-12.4,-20.6,-21.8,-25.7,-28.1,-29.9,1.3,1.3,-15.7,-15.7,-6.1,-5.7,-6.2,-12.3,-19.5,-20.9,-24,-27.8,1.3,1.2,-9.2,-1.6,-1.7,-2,-3.1,-4.2,-13.4,-14.1,-19.9,-21.5,14.1,3.4,-0.7,-0.8,-1.1,-1.1,-1.4,-0.5,-0.8,-4.4,-11.1,-17]
  }
};

const design = {
  tone: { wall: '9c968a', trim: 'b7b1a3', roof: 'b7b1a3', base: '837b6b', glass: '2c3438', door: '3a3e42' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'arch',
      path: [[-41,80],[-41.2,73.2],[-43.5,63.6],[-44.3,53],[-42.5,40.4],[-37.7,25.9],[-30.8,12.8],[-20,-2],[-11.5,-10.2]],
      down: [40,50],
      y: 3.8,
      h: 39.8,
      walk: 5,
      batter: 0.6,
      neck: 2,
      color: '9a9488',
      road: 'b9b2a2',
      parapet: false,
      spill: [
        {
          at: 50,
          w: 82,
          bays: 1,
          gate: 1,
          pier: 2,
          color: 'a39f93',
          pierColor: '9a9488',
          gates: false,
          bridge: false,
          chute: false,
          flow: '9d988b',
          rise: 0.35
        }
      ]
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
