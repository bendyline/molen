/** Fixed foot boxes and brackets in the aircraft's resting frame (metres).
 * The pedal stems travel fore and aft in their shoes. Keep the fixed hardware
 * on the cabin side of the joint, independent of the bound moving meshes. */
const footBoxes = {
  // Station centre, spacing either side, sole, top, fore/aft position.
  'airbus-h145': [0.43, 0.12, 0.61, 0.902, 2.183],
  'bell-206b': [0.34, 0.11, 0.46, 0.589, 1.853],
  'bell-407': [0.36, 0.11, 0.489, 0.604, 2.141],
  'bell-412ep': [0.55, 0.13, 0.56, 0.702, 3.086],
  'uh-1h': [0.43, 0.13, 0.393, 0.473, 2.568],
  'uh-60m': [0.56, 0.14, 0.619, 0.666, 3.49],
  'mv-22b': [0.62, 0.16, 1.376, 1.469, 6.598],
  'dc-3': [0.56, 0.16, 3.56, 3.622, 7.02],
  'f-15c': [0, 0.14, 1.982, 2.045, 7.414],
};
// On curved floors the inboard and outboard shoes have different undersides.
// Heights at the four corners, inboard aft/forward then outboard aft/forward.
const footwell = {
  'airbus-h145': [
    [0.601, 0.627, 0.603, 0.629],
    [0.618, 0.646, 0.634, 0.662],
  ],
  'bell-206b': [
    [0.436, 0.458, 0.438, 0.46],
    [0.444, 0.469, 0.462, 0.491],
  ],
  'bell-407': [
    [0.47, 0.489, 0.472, 0.495],
    [0.479, 0.505, 0.487, 0.534],
  ],
  'bell-412ep': [
    [0.561, 0.561, 0.561, 0.561],
    [0.561, 0.569, 0.562, 0.586],
  ],
  'uh-1h': [
    [0.381, 0.384, 0.383, 0.386],
    [0.39, 0.393, 0.393, 0.396],
  ],
  'dc-3': [
    [3.555, 3.581, 3.555, 3.581],
    [3.555, 3.581, 3.555, 3.581],
  ],
};
const suspended = {
  // Sliding shoes for the upper arms of hung pedals.
  airliner: [0.55, 3.45, 3.775, 17.15],
  'dash-8-q400': [0.46, 1.938, 2.192, 13.955],
  'gulfstream-g650er': [0.44, 2.48, 2.802, 12.925],
};
export function cabinMounts(d, slug, p) {
  const post = (x, y0, y1, z, w, l, mat = p.edge) =>
    d.box([w, y1 - y0, l], [x, (y0 + y1) / 2, z], mat);
  const feet = footBoxes[slug];
  if (feet) {
    const [station, spread, sole, top, z] = feet;
    for (const x of station ? [-station, station] : [0])
      for (const off of [-spread, spread]) {
        const shoe = post(x + off, sole, top - 0.018, z, 0.066, 0.128);
        const corners = footwell[slug]?.[x * off > 0 ? 1 : 0];
        if (corners) {
          const v = shoe.geometry.attributes.position;
          for (let i = 0; i < v.count; i++) {
            if (v.getY(i) >= 0) continue;
            const k = (x * v.getX(i) > 0 ? 2 : 0) + (v.getZ(i) > 0 ? 1 : 0);
            v.setY(i, corners[k] - shoe.position.y);
          }
          shoe.geometry.computeVertexNormals();
        }
        post(x + off, top - 0.019, top, z, 0.078, 0.16, p.rubber);
      }
  }
  for (const side of [-1, 1]) {
    if (suspended[slug]) {
      const [x, y, top, z] = suspended[slug];
      for (const offset of [-0.12, 0.12]) {
        post(side * x + offset, y, top, z + 0.074, 0.04, 0.043);
        post(side * x + offset, top - 0.017, top + 0.019, z, 0.05, 0.174, p.alloy);
      }
    }
    switch (slug) {
      case 'airbus-h125':
        post(side * 0.084, 2.125, 2.288, 1.022, 0.042, 0.356);
        break;
      case 'bell-206b':
        post(side * 0.105, 0.84, 0.926, 1.737, 0.04, 0.114);
        break;
      case 'bell-407':
        post(side * 0.117, 0.559, 0.9, 2.088, 0.04, 0.086);
        post(side * 0.248, 0.477, 0.558, 1.724, 0.058, 0.15);
        break;
      case 'bell-412ep':
        post(side * 0.159, 2.187, 2.252, 1.89, 0.08, 0.44);
        break;
      case 'ov-10':
        for (const [y, z] of [
          [1.12, 2.45],
          [1.32, 1.2],
        ]) {
          post(side * 0.155, y - 0.005, y + 0.209, z, 0.054, 0.392);
          d.rod(
            [side * 0.052, y + 0.343, z + 0.201],
            [side * 0.052, y + 0.398, z + 0.263],
            0.011,
            p.edge,
          );
        }
        post(side * 0.15, 1.114, 1.362, 2.057, 0.042, 0.141);
        break;
      case 'f-15c':
        post(side * 0.27, 1.99, 2.459, 6.49, 0.062, 0.09);
        break;
      case 'fa-18c':
        d.rod([side * 0.15, 2.707, 6.55], [side * 0.15, 2.647, 6.672], 0.014, p.edge);
        break;
      case 'rafale-c':
        d.rod([side * 0.13, 2.594, 4.71], [side * 0.13, 2.55, 4.936], 0.02, p.edge);
        break;
      case 'mig-29a':
        d.rod([side * 0.063, 2.31, 3.637], [side * 0.063, 2.29, 3.567], 0.011, p.rubber);
        break;
      case 'mv-22b':
        post(side * 0.62, 1.373, 1.408, 6.197, 0.125, 0.131, p.rubber);
        break;
      case 'dhc-2':
        post(side * 0.044, 2.631, 2.696, 1.8, 0.014, 0.058);
        break;
      case 'airliner':
        post(side * 0.37, 5.048, 5.325, 15.915, 0.075, 0.174);
        post(side * 1.34, 4.043, 4.101, 16.38, 0.085, 0.076);
        for (const offset of [-0.1, 0.1])
          d.rod(
            [side * 0.55 + offset, 4.54, 15.77],
            [side * 0.55 + offset, 4.561, 15.901],
            0.014,
            p.rubber,
          );
        break;
    }
  }
  // Paired headrest uprights, boot plinths and seat-edge webbing attachments.
  const headrest = {
    'av-8b': [2.767, 2.878, 3.53],
    'f-22a': [2.795, 2.888, 6.89],
    typhoon: [2.868, 2.936, 4.31],
  }[slug];
  if (headrest) for (const x of [-0.073, 0.073]) post(x, ...headrest, 0.027, 0.031, p.alloy);
  const boot = {
    'av-8b': [1.958, 2.006, 4.277],
    'fa-18c': [1.67, 1.725, 6.146],
    'gripen-c': [1.183, 1.469, 3.264],
    typhoon: [1.713, 1.881, 5.151],
    'f-14d': [1.954, 2.055, 8.243],
  }[slug];
  if (boot) post(0, ...boot, 0.126, 0.146, p.rubber);
  if (slug === 'f-35a') post(0, 2.144, 2.211, 5.934, 0.078, 0.033, p.rubber);
  if (slug === 'gripen-c') post(0, 1.655, 1.736, 3.123, 0.083, 0.049, p.rubber);
  if (slug === 'rafale-c') d.box([0.125, 0.112, 0.34], [-0.334, 2.116, 5.011], p.edge);
  if (slug === 'uh-1h') post(0.73, 0.56, 0.625, 1.574, 0.096, 0.127, p.rubber);
  if (slug === 'dc-3') post(0, 4.994, 5.085, 6.694, 0.087, 0.077);
}
