// Oranje Locks: Oranje Locks: parallel chambers between long grey masonry lock walls on the IJ, closed by dark timber mitre gates, with small control huts and lamp posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oranje_locks',
  title: 'Oranje Locks',
  anchor: [4.9606694,52.3816302],
  heading: 36.76,
  description: 'Oranje Locks: parallel chambers between long grey masonry lock walls on the IJ, closed by dark timber mitre gates, with small control huts and lamp posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  masses: [
    {
      of: { ring: [[-5.6,-35.4],[25.5,-33.4],[43.9,-35.6],[43.9,-30],[-55.2,-29.9],[-55.2,-35.4]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-43.3,29.5],[-54.9,29.4],[-54.9,35.1],[44.5,34.7],[44.5,29.3]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-55.3,-9.6],[-68.3,-9.5],[-68.3,-16],[57.2,-16.2],[57.4,-9.5]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[40.4,9.6],[-68.1,8.6],[-67.7,15.4],[57.7,15.2],[57.5,8.5]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-5.3,-56.1],[-5.3,-58.6],[12.9,-58.4],[14.6,-66.8],[14.8,-57.2]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[5.3,-52.2],[14,-51.6],[14,-49.5],[-5.3,-49.4]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-21.7,-44.7],[14.7,-43.8],[-25.3,-42.2]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[5.5,-38.1],[-25.4,-37.7],[-26,-35.5],[14.8,-35.5]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-5.4,-35.5],[-5.3,-59.4],[0.2,-59.4],[-2.9,-53.8],[0.1,-52],[-2.8,-46.6],[0.1,-44.9],[-2.7,-40.4]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: {
        ring: [[-42.8,133.2],[-46.1,173.1],[-35.3,181.7],[-24.6,181],[-26.4,189.6],[195,137.4],[190.1,117.1],[171.6,116.9],[-14.3,160.8],[-36.6,170.7],[-37.2,151.7],[-31.1,143.7]]
      },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: '77805a' }
    },
    {
      of: {
        ring: [[-66.1,160],[-70.8,158.9],[-70.6,134],[-43,133.2],[-42.9,170.1],[-51.4,170.1],[-52.7,174.3],[-39.8,187.3],[-27,187.6],[-40,187.7],[-53,174.4],[-53,170.4]]
      },
      y: -3.5,
      h: 5.32,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-65.9,124.6],[-36.7,123.5]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-69.6,128.2],[-36.6,129]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: { ring: [[-8.7,50.9],[-19.7,51],[-19.7,45.9],[4.3,46],[4.2,49.5]] },
      y: -3.5,
      h: 5.4,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: 'a49b8e' }
    },
    {
      of: {
        ring: [[-14.9,212.1],[-20.7,213.4],[-11.5,251.4],[4.8,247.7],[0,227.6],[92.3,205.6],[188.6,183],[193.1,203],[209.6,199.2],[200.6,161.1],[194.6,162.6],[203.2,196.6],[197.6,197.8],[190.4,163.6],[-10.4,211.1],[-0.7,248.4],[-6.7,249.9]]
      },
      y: -3.5,
      h: 5.25,
      color: '8d8a81',
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'flat', parapet: 0, color: '77805a' }
    },
    {
      of: { ring: [[-30.6,32],[-25.8,32],[-25.7,33.7],[-30.6,33.7]] },
      y: 1.8,
      h: 3.4,
      color: 'cfc9bb',
      base: false,
      cornice: 'none',
      face: 'modern',
      roof: { type: 'flat', parapet: 0, color: '4c5054' }
    },
    {
      of: { ring: [[-2.9,11.2],[1.9,11.2],[1.9,12.9],[-2.9,12.9]] },
      y: 1.8,
      h: 3.4,
      color: 'cfc9bb',
      base: false,
      cornice: 'none',
      face: 'modern',
      roof: { type: 'flat', parapet: 0, color: '4c5054' }
    },
    {
      of: { ring: [[-3,-13.6],[1.8,-13.6],[1.8,-11.8],[-3.1,-11.8]] },
      y: 1.8,
      h: 3.4,
      color: 'cfc9bb',
      base: false,
      cornice: 'none',
      face: 'modern',
      roof: { type: 'flat', parapet: 0, color: '4c5054' }
    },
    {
      of: { ring: [[-30.9,-34.1],[-26.1,-34.1],[-26,-32.4],[-30.9,-32.3]] },
      y: 1.8,
      h: 3.4,
      color: 'cfc9bb',
      base: false,
      cornice: 'none',
      face: 'modern',
      roof: { type: 'flat', parapet: 0, color: '4c5054' }
    },
    {
      of: {
        ring: [[-6,-44.7],[-5.5,-36.1],[-19.9,-36.2],[-19.8,-44.7],[-11.2,-44.7],[-11.1,-49.3],[-16.6,-49.3],[-16.8,-50.7],[-16.6,-55],[-12.2,-55.1],[-12.3,-64.7],[-6.1,-64.7],[-5.3,-49.4],[-9.2,-49.4]]
      },
      y: 0,
      h: 5,
      floors: 1,
      color: '8a5444',
      base: false,
      cornice: 'eaves',
      face: { style: 'modern', bay: 3.5, w: 1.4 },
      roof: { type: 'hip', pitch: 35, color: '4a4a4d' }
    },
    {
      of: { ring: [[21.2,-35.6],[21.2,-38.8],[19.6,-38.9],[21,-42.3],[29.5,-41.1],[26.8,-34.3]] },
      y: 0,
      h: 4.5,
      floors: 1,
      color: '9a6a55',
      base: false,
      cornice: 'eaves',
      face: { style: 'modern', bay: 3.5, w: 1.4 },
      roof: { type: 'hip', pitch: 35, color: '4a4a4d' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[29.6,14.6],[27.4,22.3],[29.5,30.4]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    { t: 'wall', path: [[29.6,14.6],[27.4,22.3],[29.5,30.4]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    {
      t: 'wall',
      path: [[32.7,30.4],[34.8,22.3],[32.4,14.3]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    { t: 'wall', path: [[32.7,30.4],[34.8,22.3],[32.4,14.3]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    { t: 'wall', path: [[-3.9,35.6],[0.1,40.7],[-3.6,46.8]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[-3.9,35.6],[0.1,40.7],[-3.6,46.8]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    { t: 'wall', path: [[-16.1,46],[-16,36]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[-16.1,46],[-16,36]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    { t: 'wall', path: [[-46.2,127.8],[-46.2,124.8]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[-46.2,127.8],[-46.2,124.8]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    { t: 'wall', path: [[-70.1,133.5],[-70.1,129.9]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[-70.1,133.5],[-70.1,129.9]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    {
      t: 'wall',
      path: [[-43.1,14.6],[-45.4,22.4],[-43.4,30.3]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[-43.1,14.6],[-45.4,22.4],[-43.4,30.3]],
      thick: 0.25,
      y: 1.95,
      h: 0.35,
      color: 'd8d6cc',
      near: 2
    },
    {
      t: 'wall',
      path: [[-43.6,-15],[-45.5,-23],[-43.6,-30.7]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    { t: 'wall', path: [[-43.6,-15],[-45.5,-23],[-43.6,-30.7]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    { t: 'wall', path: [[10.4,-44.9],[10.4,-49.1]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[10.4,-44.9],[10.4,-49.1]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    {
      t: 'wall',
      path: [[29.3,-30.8],[27.2,-23.1],[29.5,-15.2]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[29.3,-30.8],[27.2,-23.1],[29.5,-15.2]],
      thick: 0.25,
      y: 1.95,
      h: 0.35,
      color: 'd8d6cc',
      near: 2
    },
    {
      t: 'wall',
      path: [[32.3,-15.1],[34.6,-23.1],[32.4,-31.1]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[32.3,-15.1],[34.6,-23.1],[32.4,-31.1]],
      thick: 0.25,
      y: 1.95,
      h: 0.35,
      color: 'd8d6cc',
      near: 2
    },
    { t: 'wall', path: [[44.3,9.5],[47,-0.4],[44,-10.6]], thick: 1.4, y: -3.5, h: 4.9, color: '4b3a2f', slot: 'wall' },
    { t: 'wall', path: [[44.3,9.5],[47,-0.4],[44,-10.6]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    {
      t: 'wall',
      path: [[40.7,-10.3],[37.9,-0.2],[40.9,9.4]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    { t: 'wall', path: [[40.7,-10.3],[37.9,-0.2],[40.9,9.4]], thick: 0.25, y: 1.95, h: 0.35, color: 'd8d6cc', near: 2 },
    {
      t: 'wall',
      path: [[-55.4,9.4],[-58.1,-0.1],[-55.6,-10.3]],
      thick: 1.4,
      y: -3.5,
      h: 4.9,
      color: '4b3a2f',
      slot: 'wall'
    },
    {
      t: 'wall',
      path: [[-55.4,9.4],[-58.1,-0.1],[-55.6,-10.3]],
      thick: 0.25,
      y: 1.95,
      h: 0.35,
      color: 'd8d6cc',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[-46.5,1.8,29.7],[-46.5,8.5,29.7],0.14],
        [[-23.1,1.8,29.7],[-23.1,8.5,29.7],0.14],
        [[0.3,1.8,29.7],[0.3,8.5,29.7],0.14],
        [[23.7,1.8,29.7],[23.7,8.5,29.7],0.14],
        [[47.1,1.8,29.7],[47.1,8.5,29.7],0.14],
        [[-51.6,1.8,6.1],[-51.6,8.5,6.1],0.14],
        [[-25.7,1.8,6.1],[-25.7,8.5,6.1],0.14],
        [[0.2,1.8,6.1],[0.2,8.5,6.1],0.14],
        [[26.1,1.8,6.1],[26.1,8.5,6.1],0.14],
        [[52,1.8,6.1],[52,8.5,6.1],0.14],
        [[-55.2,1.8,-18.7],[-55.2,8.5,-18.7],0.14],
        [[-28.6,1.8,-18.6],[-28.6,8.5,-18.6],0.14],
        [[-2,1.8,-18.5],[-2,8.5,-18.5],0.14],
        [[24.6,1.8,-18.4],[24.6,8.5,-18.4],0.14],
        [[51.2,1.8,-18.3],[51.2,8.5,-18.3],0.14],
        [[-47.3,1.8,-33.3],[-47.3,8.5,-33.3],0.14],
        [[-28.6,1.8,-33.3],[-28.6,8.5,-33.3],0.14],
        [[-9.8,1.8,-33.2],[-9.8,8.5,-33.2],0.14],
        [[8.9,1.8,-33.2],[8.9,8.5,-33.2],0.14],
        [[27.7,1.8,-33.1],[27.7,8.5,-33.1],0.14]
      ],
      color: 'aeb2b4',
      near: 2
    }
  ],
  bury: 1.19
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
