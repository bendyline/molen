/**
 * Daylight scan: where the background shows through a narrow gap between parts of a model.
 *
 * The model is drawn as a depth image from a ring of directions (orthographic, software, the
 * same on every machine). In each image a slit is a short run of background, along a row or a
 * column, between two surfaces at about the same depth: a gap you can see through, as wide in
 * space as it looks. Slits are grouped into regions, regions that are only the notch where two
 * surfaces meet are dropped, and the rest are merged across views into sites in model space.
 *
 * It complements model-contact.mjs, which cannot see a part that touches at one spot and gaps
 * elsewhere. It cannot tell a wanted gap (twin wheels, a flap slot) from an unwanted one, so its
 * findings are compared with a reviewed list.
 */
import { modelTriangles } from './model-contact.mjs';

/** Camera directions: every 45 degrees round the model at five elevations, plus above and below. */
export const DAYLIGHT_VIEWS = (() => {
  const views = [
    { name: 'above', from: [0, 1, 0], up: [0, 0, 1] },
    { name: 'below', from: [0, -1, 0], up: [0, 0, 1] },
  ];
  for (const elevation of [-60, -30, 0, 30, 60])
    for (let azimuth = 0; azimuth < 360; azimuth += 45) {
      const e = (elevation * Math.PI) / 180,
        a = (azimuth * Math.PI) / 180;
      views.push({
        name: `${azimuth}/${elevation}`,
        from: [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)],
        up: [0, 1, 0],
      });
    }
  return views;
})();

const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  unit = (a) => {
    const length = Math.hypot(...a);
    return a.map((n) => n / length);
  };

/**
 * Depth image of the triangles seen from `view.from`, `pixel` metres per pixel. Triangles are
 * drawn half a pixel fat (every pixel a triangle touches), so the hairline cracks between panels
 * that meet at a T do not read as gaps. Background is Infinity.
 */
export function depthImage(positions, view, pixel) {
  const w = unit(view.from.map((n) => -n)),
    u = unit(cross(view.up, w)),
    v = cross(w, u),
    count = positions.length / 3,
    px = new Float64Array(count),
    py = new Float64Array(count),
    pz = new Float64Array(count);
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    const x = positions[i * 3],
      y = positions[i * 3 + 1],
      z = positions[i * 3 + 2];
    px[i] = (x * u[0] + y * u[1] + z * u[2]) / pixel;
    py[i] = (x * v[0] + y * v[1] + z * v[2]) / pixel;
    pz[i] = x * w[0] + y * w[1] + z * w[2];
    if (px[i] < minX) minX = px[i];
    if (px[i] > maxX) maxX = px[i];
    if (py[i] < minY) minY = py[i];
    if (py[i] > maxY) maxY = py[i];
  }
  const left = Math.floor(minX) - 2,
    bottom = Math.floor(minY) - 2,
    width = Math.ceil(maxX) - left + 3,
    height = Math.ceil(maxY) - bottom + 3,
    depth = new Float32Array(width * height).fill(Infinity);
  for (let t = 0; t < count; t += 3) {
    const x0 = px[t] - left,
      y0 = py[t] - bottom,
      x1 = px[t + 1] - left,
      y1 = py[t + 1] - bottom,
      x2 = px[t + 2] - left,
      y2 = py[t + 2] - bottom,
      z0 = pz[t],
      z1 = pz[t + 1],
      z2 = pz[t + 2],
      area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0),
      sign = area < 0 ? -1 : 1,
      // Edge functions, positive inside, pushed out by half a pixel's reach.
      a0 = sign * (y0 - y1),
      b0 = sign * (x1 - x0),
      c0 = -(a0 * x0 + b0 * y0) + (Math.abs(a0) + Math.abs(b0)) / 2,
      a1 = sign * (y1 - y2),
      b1 = sign * (x2 - x1),
      c1 = -(a1 * x1 + b1 * y1) + (Math.abs(a1) + Math.abs(b1)) / 2,
      a2 = sign * (y2 - y0),
      b2 = sign * (x0 - x2),
      c2 = -(a2 * x2 + b2 * y2) + (Math.abs(a2) + Math.abs(b2)) / 2,
      near = Math.min(z0, z1, z2),
      far = Math.max(z0, z1, z2),
      flat = Math.abs(area) < 1e-9,
      // Depth as a plane over the image; an edge-on triangle takes its nearest depth.
      dzdx = flat ? 0 : ((z1 - z0) * (y2 - y0) - (z2 - z0) * (y1 - y0)) / area,
      dzdy = flat ? 0 : ((z2 - z0) * (x1 - x0) - (z1 - z0) * (x2 - x0)) / area,
      xa = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 0.5)),
      xb = Math.min(width - 1, Math.ceil(Math.max(x0, x1, x2) + 0.5)),
      ya = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 0.5)),
      yb = Math.min(height - 1, Math.ceil(Math.max(y0, y1, y2) + 0.5));
    for (let y = ya; y <= yb; y++) {
      // The span of pixel centres inside all three edges on this row.
      const cy = y + 0.5;
      let lo = xa,
        hi = xb;
      for (let e = 0; e < 3; e++) {
        const a = e === 0 ? a0 : e === 1 ? a1 : a2,
          rest = (e === 0 ? b0 : e === 1 ? b1 : b2) * cy + (e === 0 ? c0 : e === 1 ? c1 : c2);
        // A millionth of a pixel of slack, so an edge that runs exactly along a row or column
        // boundary (a flat face seen edge-on) keeps every pixel it touches.
        if (a > 1e-9) lo = Math.max(lo, Math.ceil(-rest / a - 0.5 - 1e-6));
        else if (a < -1e-9) hi = Math.min(hi, Math.floor(-rest / a - 0.5 + 1e-6));
        else if (rest < -1e-6) hi = -1;
      }
      const row = y * width,
        zRow = z0 + dzdy * (cy - y0) - dzdx * x0;
      for (let x = lo; x <= hi; x++) {
        const z = flat ? near : Math.min(far, Math.max(near, zRow + dzdx * (x + 0.5)));
        if (z < depth[row + x]) depth[row + x] = z;
      }
    }
  }
  return { depth, width, height, left, bottom, u, v, w };
}

/**
 * Slit regions of one depth image. A run of at most `width` metres of background between two
 * surfaces no more than `step` metres apart in depth is a slit; `gap` is the distance in space
 * between the two surfaces. A region is kept when it is at least `length` metres long, and
 * either its sides never close on each other or it is at least four times longer than wide.
 * Where the sides do close within a short length it is only the notch at a junction. A slit
 * that is nowhere `hairline` wide (or a pixel or two, on a model drawn coarsely) is dropped
 * too: that is the clearance left round a moving surface, at the limit of what the image
 * resolves.
 */
export function slitRegions(
  image,
  pixel,
  { width = 0.25, step = 0.3, length = 0.2, hairline = 0.03 } = {},
) {
  const { depth, width: W, height: H } = image,
    reach = Math.max(1, Math.round(width / pixel)),
    gap = new Float32Array(W * H),
    middle = new Float32Array(W * H),
    closed = new Uint8Array(W * H);
  const mark = (first, last, stride, before, after) => {
    const run = (last - first) / stride + 1,
      dz = Math.abs(depth[before] - depth[after]);
    if (run > reach || dz > step) return;
    const g = Math.hypot((run + 1) * pixel, dz);
    for (let i = first; i <= last; i += stride) {
      if (!gap[i] || g < gap[i]) {
        gap[i] = g;
        middle[i] = (depth[before] + depth[after]) / 2;
      }
      // One pixel of background between two surfaces that are also together in depth: the
      // sides have met.
      if (run === 1 && g <= pixel * 3) closed[i] = 1;
    }
  };
  for (let y = 0; y < H; y++) {
    let start = -1;
    for (let x = 1; x < W; x++) {
      const i = y * W + x,
        solid = depth[i] !== Infinity;
      if (!solid && start < 0 && depth[i - 1] !== Infinity) start = i;
      else if (solid && start >= 0) {
        mark(start, i - 1, 1, start - 1, i);
        start = -1;
      }
    }
  }
  for (let x = 0; x < W; x++) {
    let start = -1;
    for (let y = 1; y < H; y++) {
      const i = y * W + x,
        solid = depth[i] !== Infinity;
      if (!solid && start < 0 && depth[i - W] !== Infinity) start = i;
      else if (solid && start >= 0) {
        mark(start, i - W, W, start - W, i);
        start = -1;
      }
    }
  }
  const seen = new Uint8Array(W * H),
    stack = [],
    regions = [];
  for (let seed = 0; seed < W * H; seed++) {
    if (!gap[seed] || seen[seed]) continue;
    let n = 0,
      sx = 0,
      sy = 0,
      sxx = 0,
      syy = 0,
      sxy = 0,
      sz = 0,
      narrow = Infinity,
      wide = 0,
      meets = false;
    const members = [];
    seen[seed] = 1;
    stack.push(seed);
    while (stack.length) {
      const i = stack.pop(),
        x = i % W,
        y = (i - x) / W;
      members.push(i);
      n++;
      sx += x;
      sy += y;
      sxx += x * x;
      syy += y * y;
      sxy += x * y;
      sz += middle[i];
      if (gap[i] < narrow) narrow = gap[i];
      if (gap[i] > wide) wide = gap[i];
      if (closed[i]) meets = true;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx,
            yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (gap[j] && !seen[j]) {
            seen[j] = 1;
            stack.push(j);
          }
        }
    }
    // Length along the region's long axis.
    const mx = sx / n,
      my = sy / n,
      cxx = sxx / n - mx * mx,
      cyy = syy / n - my * my,
      cxy = sxy / n - mx * my,
      angle = 0.5 * Math.atan2(2 * cxy, cxx - cyy),
      ax = Math.cos(angle),
      ay = Math.sin(angle);
    let low = Infinity,
      high = -Infinity;
    for (const i of members) {
      const x = i % W,
        t = x * ax + ((i - x) / W) * ay;
      if (t < low) low = t;
      if (t > high) high = t;
    }
    const long = high - low + 1;
    if (long * pixel < length) continue;
    if (meets && (long * long) / n < 8) continue;
    if (wide < Math.max(hairline, 2.5 * pixel)) continue;
    const at = [mx + 0.5 + image.left, my + 0.5 + image.bottom, sz / n];
    regions.push({
      at: [0, 1, 2].map(
        (k) => at[0] * pixel * image.u[k] + at[1] * pixel * image.v[k] + at[2] * image.w[k],
      ),
      length: long * pixel,
      narrow,
      wide,
      pixels: n,
      meets,
    });
  }
  return regions;
}

const round = (n, digits = 2) => Number(n.toFixed(digits));

/**
 * Sites where daylight shows through the model: slit regions of every view, merged when they
 * are within `merge` metres of each other, and kept when at least `views` directions see them
 * (one is enough: a slit under a wide panel shows only from level with it).
 * `pixel` defaults to 1 cm, coarser on a model too large to draw at that scale.
 */
export function daylightScan(
  scene,
  { pixel, directions = DAYLIGHT_VIEWS, merge = 0.3, views = 1, ...slit } = {},
) {
  const { positions } = modelTriangles(scene, { shownOnly: true });
  let extent = 0;
  for (let k = 0; k < 3; k++) {
    let low = Infinity,
      high = -Infinity;
    for (let i = k; i < positions.length; i += 3) {
      if (positions[i] < low) low = positions[i];
      if (positions[i] > high) high = positions[i];
    }
    extent = Math.hypot(extent, high - low);
  }
  const size = pixel ?? Math.max(0.01, extent / 2400),
    sites = [];
  for (const view of directions)
    for (const region of slitRegions(depthImage(positions, view, size), size, slit)) {
      const site = sites.find((s) => Math.hypot(...s.at.map((n, k) => n - region.at[k])) <= merge);
      if (!site) {
        sites.push({ ...region, seen: 1, from: [view.name] });
        continue;
      }
      site.seen++;
      site.from.push(view.name);
      site.narrow = Math.min(site.narrow, region.narrow);
      site.wide = Math.max(site.wide, region.wide);
      // The site sits where its longest view of the slit puts it.
      if (region.length > site.length) {
        site.length = region.length;
        site.at = region.at;
      }
    }
  return {
    pixel: size,
    sites: sites
      .filter((s) => s.seen >= views)
      .sort((p, q) => q.length - p.length)
      .map((s) => ({
        at: s.at.map((n) => round(n)),
        length: round(s.length),
        gap: [round(s.narrow, 3), round(s.wide, 3)],
        seen: s.seen,
        from: s.from.slice(0, 4),
      })),
  };
}
