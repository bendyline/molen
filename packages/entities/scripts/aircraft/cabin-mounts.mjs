/** Fixed foot boxes and brackets in the aircraft's resting frame (metres).
 * The pedal stems travel fore and aft in their shoes. Keep the fixed hardware
 * on the cabin side of the joint, independent of the bound moving meshes. */
const footBoxes = {
  // Station centre, spacing either side, sole, top, fore/aft position.
  'bell-412ep': [0.55, 0.13, 0.56, 0.702, 3.086],
  'uh-1h': [0.43, 0.13, 0.393, 0.473, 2.568],
  'uh-60m': [0.56, 0.14, 0.619, 0.666, 3.49],
  'mv-22b': [0.62, 0.16, 1.376, 1.469, 6.598],
};
// On curved floors the inboard and outboard shoes have different undersides.
// Heights at the four corners, inboard aft/forward then outboard aft/forward.
const footwell = {
  'bell-412ep': [
    [0.561, 0.561, 0.561, 0.561],
    [0.561, 0.569, 0.562, 0.586],
  ],
  'uh-1h': [
    [0.381, 0.384, 0.383, 0.386],
    [0.39, 0.393, 0.393, 0.396],
  ],
};
const suspended = {
  // Sliding shoes for the upper arms of hung pedals.
  'dash-8-q400': [0.46, 1.938, 2.192, 13.955],
  'gulfstream-g650er': [0.44, 2.48, 2.802, 12.925],
};
export function cabinMounts(d, slug, p) {
  const post = (x, y0, y1, z, w, l, mat = p.edge) =>
    d.box([w, y1 - y0, l], [x, (y0 + y1) / 2, z], mat);
  const feet = footBoxes[slug];
  if (feet) {
    const [station, spread, sole, top, z] = feet;
    for (const x of [-station, station])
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
    if (slug === 'bell-412ep') post(side * 0.159, 2.187, 2.252, 1.89, 0.08, 0.44);
    if (slug === 'mv-22b') post(side * 0.62, 1.373, 1.408, 6.197, 0.125, 0.131, p.rubber);
  }
  if (slug === 'uh-1h') post(0.73, 0.56, 0.625, 1.574, 0.096, 0.127, p.rubber);
}
