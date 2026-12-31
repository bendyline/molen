// Rani Sati Temple: The Rani Sati temple at Jhunjhunu: courts one behind the other between long two-storey ranges in cream yellow with white arcades and red railings, an ornate pale-blue gateway, a taller three-storey front with two white-domed pavilions on its roof, and behind it a white temple hall with rows of small spires and one tall spire. No building is mapped; the place in the block beside the street, the sizes and the arrangement of the courts are an estimate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rani_sati_temple',
  title: 'Rani Sati Temple',
  anchor: [75.4041205,28.1355742],
  heading: -0.15707963267948966,
  description: 'The Rani Sati temple at Jhunjhunu: courts one behind the other between long two-storey ranges in cream yellow with white arcades and red railings, an ornate pale-blue gateway, a taller three-storey front with two white-domed pavilions on its roof, and behind it a white temple hall with rows of small spires and one tall spire. No building is mapped; the place in the block beside the street, the sizes and the arrangement of the courts are an estimate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48,
    z: -46.4,
    step: 6,
    nx: 18,
    h: [-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.7,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.6,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.6,-0.6,-0.4,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,-1.3,-1.2,-1.1,-1.1,-1.1,-1.1,-0.8,-0.6,-0.3,-0.3,-0.2,-0.1,-0.1,0,0,0,0,0,-1.5,-1.4,-1.1,-1.1,-1.1,-1.1,-0.8,-0.4,0,0,0,0,0,0,0,0,0,0,-1.8,-1.5,-1.2,-1,-1,-0.8,-0.6,-0.3,0,0,0,0,0,0,0,0,0,0,-1.9,-1.6,-1.3,-1,-0.8,-0.5,-0.3,-0.1,0,0,0,0,0,0,-0.1,-0.2,-0.2,-0.3,-2,-1.7,-1.3,-1,-0.7,-0.3,0,0,0,0,-0.1,-0.3,-0.4,-0.4,-0.5,-0.5,-0.6,-0.7,-2,-1.7,-1.3,-1.1,-0.7,-0.3,0,0,0,-0.1,-0.3,-0.6,-0.7,-0.8,-0.9,-0.9,-1,-1,-1.6,-1.5,-1.3,-1.1,-0.7,-0.4,0,0,0,-0.1,-0.4,-0.8,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.3,-1.2,-1.1,-1.1,-0.8,-0.4,0,0,0,0,-0.4,-0.8,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.9,-0.5,-0.1,0,0,0,-0.3,-0.7,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.9,-0.5,-0.2,0,0,0,-0.3,-0.7,-1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.6,-0.3,-0.2,-0.2,-0.3,-0.5,-0.8,-1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.9,-1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1]
  }
};

const design = {
  tone: {
    wall: 'e6cd8c',
    wall2: 'ece7da',
    trim: 'f3efe6',
    roof: 'b9a98c',
    roof2: 'eef0f0',
    base: 'c9b48e',
    glass: '5a4638',
    door: '6a3a26',
    gold: 'd0a040'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_marble',
    trim: 'plaster_lime',
    roof: 'membrane',
    roof2: 'plaster_lime',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { rect: [-0.9622179935292854,0.27228024704057435,10,32,-15.8] },
      h: 13.4,
      floors: 3,
      face: { style: 'arched', bay: 3.1, w: 1.7, h: 0.62, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 1, coping: 'a8483a' }
    },
    {
      of: { rect: [-6.843471329605692,-20.511628413191993,8,11.2,-15.8] },
      h: 8.8,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.8, h: 0.64, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [4.919035342547121,21.05618890727314,8,11.2,-15.8] },
      h: 8.8,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.8, h: 0.64, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [-8.27731951003346,-29.251427003290274,72,6.6,-15.8] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.9, h: 0.66, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [8.27731951003346,29.251427003290274,72,6.6,-15.8] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.9, h: 0.66, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [-35.94630959089126,-5.83290894801204,5.8,23.2,-15.8] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.9, h: 0.66, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [-27.560077982041573,23.80340525268995,5.8,23.2,-15.8] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.9, h: 0.66, frame: '8a3f30', surround: 'arch', trim: 'f3efe6' },
      courses: true,
      courseColor: 'a8483a',
      cornice: 'simple',
      corniceColor: 'f3efe6',
      roof: { type: 'flat', parapet: 0.9, coping: 'a8483a' }
    },
    {
      of: { rect: [15.010600699056852,-4.24757185383296,15,15,-15.8] },
      h: 5.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 2.8, w: 1.5, h: 0.6, frame: 'b9a98c' },
      base: { h: 0.7, out: 0.3, color: 'd9d2c2' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0.35541440702605165,-31.798171026008372,5.4,5.4,-15.8] },
      y: 8.8,
      h: 8.6,
      floors: 2,
      face: { bay: 9, n: 1, w: 1.1, h: 0.4, head: 'round', lights: [1,2], surround: 'arch', trim: 'f3efe6' },
      base: false,
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.7, t: 0.3 } }
    },
    {
      of: { rect: [26.557216621408276,-7.514934818319852,9.4,9.4,-15.8] },
      h: 7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.7, out: 0.3, color: 'd9d2c2' },
      cornice: 'corbel',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'arcade',
      mass: 0,
      edge: 3,
      depth: 2.4,
      y: 0,
      h: 4.4,
      bay: 3.1,
      open: 2.2,
      thick: 0.35,
      slot: 'trim',
      color: 'e0c793',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 0,
      edge: 3,
      depth: 2.4,
      y: 4.47,
      h: 4.4,
      bay: 3.1,
      open: 2.2,
      thick: 0.35,
      slot: 'trim',
      color: 'f0dfac',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 0,
      edge: 3,
      depth: 2.4,
      y: 8.94,
      h: 4.4,
      bay: 3.1,
      open: 2.2,
      thick: 0.35,
      slot: 'trim',
      color: 'f0dfac',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 3,
      edge: 0,
      depth: 2,
      y: 0,
      h: 4.4,
      bay: 4.5,
      open: 3.6,
      thick: 0.35,
      slot: 'trim',
      color: 'e0c793',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 3,
      edge: 0,
      depth: 2,
      y: 4.5,
      h: 4.4,
      bay: 3,
      open: 2.2,
      thick: 0.35,
      slot: 'trim',
      color: 'f3efe6',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 4,
      edge: 2,
      depth: 2,
      y: 0,
      h: 4.4,
      bay: 4.5,
      open: 3.6,
      thick: 0.35,
      slot: 'trim',
      color: 'e0c793',
      roof: 0
    },
    {
      near: 1,
      t: 'arcade',
      mass: 4,
      edge: 2,
      depth: 2,
      y: 4.5,
      h: 4.4,
      bay: 3,
      open: 2.2,
      thick: 0.35,
      slot: 'trim',
      color: 'f3efe6',
      roof: 0
    },
    { near: 2, t: 'balustrade', mass: 3, edge: 0, y: 9.9, h: 0.8, color: 'a8483a' },
    { near: 2, t: 'balustrade', mass: 4, edge: 2, y: 9.9, h: 0.8, color: 'a8483a' },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-7.024191352763784,4.31,1.9876458033961928,2.6,0.34,32.3]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-7.024191352763784,8.78,1.9876458033961928,2.6,0.34,32.3]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-7.024191352763784,13.25,1.9876458033961928,2.6,0.34,32.3]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-24.014323109170356,4.34,-20.225535483847313,24.6,0.34,2.2],[11.78018625011906,4.34,-30.35436067375668,32.6,0.34,2.2]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-24.014323109170356,8.84,-20.225535483847313,24.6,0.34,2.2],[11.78018625011906,8.84,-30.35436067375668,32.6,0.34,2.2]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-9.855750263060491,4.34,29.80980017967553,24.6,0.34,2.2],[25.938759096228928,4.34,19.680974989766163,32.6,0.34,2.2]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'b4574a',
      at: [[-9.855750263060491,8.84,29.80980017967553,24.6,0.34,2.2],[25.938759096228928,8.84,19.680974989766163,32.6,0.34,2.2]]
    },
    {
      near: 2,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'a8483a',
      at: [[-8.13074204532246,4.6499999999999995,2.300768087492853,0.16,0.75,32]]
    },
    {
      near: 2,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'a8483a',
      at: [[-8.13074204532246,9.12,2.300768087492853,0.16,0.75,32]]
    },
    {
      near: 2,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'a8483a',
      at: [[-8.13074204532246,13.59,2.300768087492853,0.16,0.75,32]]
    },
    {
      near: 1,
      t: 'wall',
      path: [[26.71095030084119,-35.618606570527035],[41.41408364103221,16.341165080054374]],
      h: 3.6,
      thick: 0.5,
      color: 'e6cd8c'
    },
    {
      t: 'dome',
      at: [-5.224569253581885,-8.91425129298736],
      y: 13.3,
      r: 2.6,
      n: 8,
      drum: 3.6,
      wins: 8,
      rise: 2.4,
      shape: 'dome',
      color: 'efd9a0',
      dome: 'f1f2f2',
      roofSlot: 'roof2',
      ribs: 8,
      finial: 'spire',
      finialH: 1.4
    },
    {
      t: 'dome',
      at: [0.22103568722960132,10.330108577598347],
      y: 13.3,
      r: 2.6,
      n: 8,
      drum: 3.6,
      wins: 8,
      rise: 2.4,
      shape: 'dome',
      color: 'efd9a0',
      dome: 'f1f2f2',
      roofSlot: 'roof2',
      ribs: 8,
      finial: 'spire',
      finialH: 1.4
    },
    {
      near: 1,
      t: 'dome',
      at: [-40.030513296499876,-20.26617885095132],
      y: 9,
      r: 1.9,
      n: 8,
      drum: 2.8,
      wins: 8,
      rise: 1.8,
      shape: 'dome',
      color: 'efd9a0',
      dome: 'f1f2f2',
      roofSlot: 'roof2',
      ribs: 0,
      finial: 'spire',
      finialH: 1
    },
    {
      near: 1,
      t: 'dome',
      at: [-23.47587427643296,38.23667515562923],
      y: 9,
      r: 1.9,
      n: 8,
      drum: 2.8,
      wins: 8,
      rise: 1.8,
      shape: 'dome',
      color: 'efd9a0',
      dome: 'f1f2f2',
      roofSlot: 'roof2',
      ribs: 0,
      finial: 'spire',
      finialH: 1
    },
    {
      t: 'gate',
      at: [-31.945637385172276,9.03970420174707],
      deg: 74.2,
      w: 8,
      h: 11,
      thick: 7,
      slot: 'trim',
      color: 'c3d6da',
      arches: [{"w":3.2,"h":5.4,"head":"pointed"}],
      cornice: 'classical',
      trim: 'f1ede2'
    },
    {
      t: 'column',
      at: [-36.51512830105821,7.214943184617453],
      y: 0,
      h: 9.6,
      r: 0.5,
      order: 'corinthian',
      color: '9fc3cc'
    },
    {
      t: 'column',
      at: [-29.00982795152979,5.091157257700973],
      y: 0,
      h: 9.6,
      r: 0.5,
      order: 'corinthian',
      color: '9fc3cc'
    },
    {
      t: 'column',
      at: [-34.881446818814766,12.988251145793164],
      y: 0,
      h: 9.6,
      r: 0.5,
      order: 'corinthian',
      color: '9fc3cc'
    },
    {
      t: 'column',
      at: [-27.376146469286343,10.864465218876685],
      y: 0,
      h: 9.6,
      r: 0.5,
      order: 'corinthian',
      color: '9fc3cc'
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'e9e6da',
      at: [[-35.5539548609071,6.6,10.060755128149223,0.5,1.6,6.4],[-34.44740416834842,11.3,9.747632844052562,1,1.3,5],[-34.44740416834842,12.6,9.747632844052562,0.8,0.9,2.4]]
    },
    {
      near: 1,
      t: 'boxes',
      deg: -15.8,
      slot: 'trim',
      color: 'e9e6da',
      at: [[-28.337319909437458,6.6,8.018653275344915,0.5,1.6,6.4],[-29.443870601996135,11.3,8.331775559441576,1,1.3,5],[-29.443870601996135,12.6,8.331775559441576,0.8,0.9,2.4]]
    },
    {
      near: 2,
      t: 'statue',
      at: [-35.414922758231185,6.6957632894629056],
      y: 11.2,
      h: 1.7,
      pedestal: [0.7,0.4],
      color: 'f4f2ea'
    },
    {
      near: 2,
      t: 'statue',
      at: [-34.979274362966265,8.235312079109763],
      y: 11.2,
      h: 1.7,
      pedestal: [0.7,0.4],
      color: 'f4f2ea'
    },
    {
      near: 2,
      t: 'statue',
      at: [-34.107977572436425,11.314409658403475],
      y: 11.2,
      h: 1.7,
      pedestal: [0.7,0.4],
      color: 'f4f2ea'
    },
    {
      near: 2,
      t: 'statue',
      at: [-33.672329177171505,12.853958448050331],
      y: 11.2,
      h: 1.7,
      pedestal: [0.7,0.4],
      color: 'f4f2ea'
    },
    {
      near: 2,
      t: 'statue',
      at: [-34.44740416834841,9.74763284405256],
      y: 13.4,
      h: 1.9,
      pedestal: [0.9,0.3],
      color: 'f4f2ea'
    },
    {
      near: 1,
      t: 'arcade',
      mass: 7,
      edges: [0,2,3],
      depth: 1.9,
      y: 0.5,
      h: 4.8,
      bay: 2.6,
      open: 1.9,
      thick: 0.3,
      slot: 'wall2',
      color: 'f0ede4',
      roof: 0
    },
    {
      near: 1,
      t: 'turned',
      at: [6.862912311295779,-8.801160980658452],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [9.364679094471919,-9.509089622963945],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [11.866445877648061,-10.217018265269438],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [14.368212660824204,-10.924946907574933],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [16.869979444000347,-11.632875549880424],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [19.371746227176487,-12.340804192185919],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [10.45701157223136,3.900116533928114],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [12.958778355407501,3.1921878916226207],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [15.460545138583644,2.4842592493171276],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [17.962311921759785,1.7763306070116336],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [20.464078704935925,1.0684019647061413],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [22.965845488112066,0.36047332240064733],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'ece7da',
      layers: [[5.8,1.0752000000000002],[7.359999999999999,1.0174049829094636],[8.92,0.7627434003218317],[10.324,0.3808000000000001],[10.35,0.5824],[10.584,0.5824],[10.61,0.24640000000000004],[11,0.04]]
    },
    {
      t: 'turned',
      at: [26.557216621408276,-7.514934818319852],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'e2d8c4',
      layers: [[7,4.128],[9.200000000000001,4.172950075486187],[9.22,4.381597579260497],[9.42,4.381597579260497],[9.44,4.110355824353895],[11.520000000000001,3.8575864665910804],[11.540000000000001,4.050465789920635],[11.74,4.050465789920635],[11.76,3.799722669592214],[13.840000000000002,3.382105706568362],[13.860000000000001,3.5512109918967805],[14.06,3.5512109918967805],[14.08,3.3313741209698366],[16.16,2.7594265971241465],[16.18,2.897397926980354],[16.380000000000003,2.897397926980354],[16.400000000000002,2.7180351981672843],[18.19,2.1004758870982334],[18.21,2.205499681453145],[18.410000000000004,2.205499681453145],[18.430000000000003,2.06896874879176],[19.615000000000002,1.462],[19.6875,2.2359999999999998],[20.34,2.2359999999999998],[20.4125,0.946],[21.5,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [29.92497959876078,-8.467915682961863],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'e6ddcb',
      layers: [[6.8,1.44],[8.719999999999999,1.3625959592537458],[10.64,1.0215313397167387],[12.368,0.51],[12.4,0.78],[12.688,0.78],[12.72,0.33],[13.2,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [27.510197486050288,-4.147171840967353],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'e6ddcb',
      layers: [[6.8,1.44],[8.719999999999999,1.3625959592537458],[10.64,1.0215313397167387],[12.368,0.51],[12.4,0.78],[12.688,0.78],[12.72,0.33],[13.2,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [23.189453644055778,-6.561953953677842],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'e6ddcb',
      layers: [[6.8,1.44],[8.719999999999999,1.3625959592537458],[10.64,1.0215313397167387],[12.368,0.51],[12.4,0.78],[12.688,0.78],[12.72,0.33],[13.2,0.04]]
    },
    {
      near: 2,
      t: 'turned',
      at: [25.604235756766265,-10.882697795672351],
      y: 0,
      deg: 6.699999999999999,
      n: 8,
      slot: 'wall2',
      color: 'e6ddcb',
      layers: [[6.8,1.44],[8.719999999999999,1.3625959592537458],[10.64,1.0215313397167387],[12.368,0.51],[12.4,0.78],[12.688,0.78],[12.72,0.33],[13.2,0.04]]
    },
    { near: 2, t: 'flag', at: [6.862912311295779,-8.801160980658452], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [9.364679094471919,-9.509089622963945], y: 10.8, h: 1.7, color: 'd86a28' },
    { near: 2, t: 'flag', at: [11.866445877648061,-10.217018265269438], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [14.368212660824204,-10.924946907574933], y: 10.8, h: 1.7, color: 'd86a28' },
    { near: 2, t: 'flag', at: [16.869979444000347,-11.632875549880424], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [19.371746227176487,-12.340804192185919], y: 10.8, h: 1.7, color: 'd86a28' },
    { near: 2, t: 'flag', at: [10.45701157223136,3.900116533928114], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [12.958778355407501,3.1921878916226207], y: 10.8, h: 1.7, color: 'd86a28' },
    { near: 2, t: 'flag', at: [15.460545138583644,2.4842592493171276], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [17.962311921759785,1.7763306070116336], y: 10.8, h: 1.7, color: 'd86a28' },
    { near: 2, t: 'flag', at: [20.464078704935925,1.0684019647061413], y: 10.8, h: 1.7, color: 'c23a2e' },
    { near: 2, t: 'flag', at: [22.965845488112066,0.36047332240064733], y: 10.8, h: 1.7, color: 'd86a28' },
    { t: 'flag', at: [26.557216621408276,-7.514934818319852], y: 21, h: 3, color: 'c23a2e' }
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
