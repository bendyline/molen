// Disney's Wilderness Lodge — 5-level study with lodge, pavilion, chimney.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "disney_s_wilderness_lodge", "title": "Disney's Wilderness Lodge", "anchor": [-81.5725315, 28.40947783], "heading": -34.287, "description": "Disney's Wilderness Lodge — 5-level study with lodge, pavilion, chimney.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 19 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/disney-s-wilderness-lodge-wp", "license": "Qualla story overlay, textual facts", "facts": "Modeled on Yellowstone's Old Faithful Inn, this Bay Lake resort brings lodgepole pine, totem poles, a Grand Canyon fireplace and even its own geyser to the edge of the Magic Kingdom." }, { "url": "https://www.openstreetmap.org/way/298685366", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 176 × 135 metres." }], "footprint": [176.475, 135.351] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":884,"rings":[[[-88.125,-19.341],[-72.013,-21.67],[-46.212,-22.233],[-46.888,-37.218],[-44.673,-36.917],[-44.635,-40.523],[-43.245,-40.786],[-43.471,-45.781],[5.615,-44.992],[6.065,-61.629],[8.281,-61.329],[9.07,-57.16],[14.065,-57.385],[13.802,-58.775],[9.934,-60.202],[11.398,-67.676],[83.505,-66.924],[83.468,-63.319],[87.073,-63.282],[88.237,-41.912],[84.632,-41.95],[84.594,-38.344],[26.909,-38.945],[26.796,-28.129],[23.191,-28.167],[23.416,-23.172],[27.021,-23.134],[26.646,-13.708],[30.251,-13.67],[30.439,-5.07],[22.402,-5.708],[21.876,-8.488],[-23.604,-9.239],[-23.641,-5.633],[-26.42,-5.108],[-25.669,2.666],[-32.88,2.591],[-32.392,8.976],[-26.007,8.488],[-25.331,23.472],[12.112,23.585],[11.248,26.627],[14.853,26.665],[14.515,32.486],[17.294,31.96],[17.182,42.776],[83.205,41.8],[83.43,46.795],[87.036,46.832],[86.848,64.859],[84.632,64.558],[84.332,66.774],[82.942,67.037],[83.768,67.6],[3.061,67.037],[3.173,56.221],[-2.648,55.883],[-2.009,47.846],[-28.636,47.846],[-28.674,51.451],[-39.49,51.339],[-40.354,54.381],[-41.18,53.817],[-42.156,67.676],[-75.994,67.6],[-75.356,32.936],[-83.393,32.298],[-82.604,9.84],[-83.055,-0.15],[-82.416,-8.187],[-81.59,-7.624],[-81.853,-9.013],[-88.237,-8.525]]],"faces":[71,72,0,71,0,1,71,1,2,2,3,4,4,5,6,6,7,8,8,9,10,8,10,11,8,11,12,13,14,15,13,15,16,13,16,17,13,17,18,13,18,19,13,19,20,13,20,21,13,21,22,13,22,23,13,23,24,13,24,25,25,26,27,27,28,29,27,29,30,27,30,31,27,31,32,32,33,34,34,35,36,37,38,39,39,40,41,41,42,43,43,44,45,45,46,47,47,48,49,47,49,50,47,50,51,47,51,52,52,53,54,52,54,55,55,56,57,58,59,60,60,61,62,62,63,64,62,64,65,65,66,67,65,67,68,65,68,69,65,69,70,70,71,2,2,4,6,2,6,8,12,13,25,25,27,32,32,34,36,39,41,43,39,43,45,45,47,52,45,52,55,45,55,57,45,57,58,60,62,65,60,65,70,60,70,2,8,12,25,8,25,32,39,45,58,39,58,60,2,8,32,2,32,36,2,36,37,37,39,60,37,60,2],"w":176.475,"d":135.351,"h":19,"floors":5,"pitch":4.49,"bays":4.27,"features":["lodge","pavilion","chimney"],"palette":["624539","494744","633f2d","2a3a3d","96634a"]};
function build(out, level) {
  const sink=out;let made=0;
  function room(n=12){return made+n<=[998,3994,15994,63994][level]}
  const counted=k=>(s,m,a,...rest)=>{made+=a.length-2;sink[k](s,m,a,...rest)};
  out={addTriangle:counted('addTriangle'),addQuad:counted('addQuad'),addConvexPolygon:counted('addConvexPolygon')};

  const L = level, S = (a, b, c, d2) => [a, b, c, d2][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w2, h2, d2, c, slot = "stone") {
    abox(out, slot, [x - w2 / 2, y, z - d2 / 2], [x + w2 / 2, y + h2, z + d2 / 2], shade(c));
  }
  function profile(x, z, bands, c, n = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings2 = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n }, (_, i) => {
      const t = phase + tau * i / n, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < rings2.length; j++) {
        const a = rings2[j - 1], b = rings2[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n - 1) {
        const a = rings2[0], b = rings2.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings2.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h2, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h2, a, b], [y + 0.86 * h2, a * 0.79, b * 0.8, a * 0.07], [y + h2, a * 0.42, b * 0.36]], c, n, j);
  }
  function beam(p, q, r, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d2 = Math.hypot(dx, dy, dz);
    if (d2 < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d2, -Math.hypot(dx, dz) / d2, dy * sin(a) / d2];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w2, h2, d2, c, top2 = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w2 / 2, d2 / 2, 0), B = ring(w2 / 2, d2 / 2, over), C = ring(w2 * top2 / 2, d2 * 0.09, h2);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  const { rings, faces, w, d, h, floors, features, palette, pitch, bays } = layout;
  const [body, roof, accent, glass, trim] = palette;
  const pts = rings.flat();
  // Use only points inside the mapped plan. Rise follows the clearance to its edges.
  const ridgeNodes=[[-84.989,0.56308,-14.177],[-76.933,0.98156,-15.3415],[-64.0325,1.09811,-15.623],[-45.4425,0.19414,-29.575],[-43.959,0.12245,-38.8515],[-18.815,0.44057,-42.889],[6.948,0.19627,-53.1605],[7.3425,0.27584,-51.076],[9.84,0.71609,-51.1885],[12.6,0.3593,-63.2255],[48.6535,0.7835,-62.8495],[48.635,1.10175,-61.047],[50.4375,1.1017,-61.0285],[51.0195,2.05669,-50.3435],[49.217,2.05673,-50.3625],[49.198,1.73839,-48.5595],[20.3555,1.87052,-48.86],[20.299,1.41249,-43.452],[18.4965,1.68658,-43.471],[18.609,1.50853,-40.9735],[25.031,0.31812,-18.44],[28.5425,0.31809,-9.389],[24.524,0.51475,-9.708],[24.261,0.62422,-11.098],[1.521,0.4677,-11.4735],[-25.012,0.24483,-7.1735],[-29.65,0.63298,-1.2585],[-28.8615,0.56502,16.224],[-7.0415,0.26877,25.0495],[12.8815,0.3179,29.5565],[15.8485,0.24483,37.631],[50.306,0.44119,44.7855],[85.139,0.31834,55.827],[84.031,0.51423,55.6765],[83.881,0.53867,56.7845],[83.186,0.66113,56.916],[43.0015,0.04919,67.037],[43.0575,1.00404,61.629],[0.582,0.51461,52.0335],[-34.063,0.31826,49.5925],[-40.335,0.08375,52.578],[-58.587,1.22362,60.7085],[-58.268,3.05037,43.3765],[-78.98,0.71102,21.388],[-79.2055,0.64027,16.393],[-78.886,0.67173,12.3745],[-78.473,0.74635,12.656],[-63.901,1.2212,-14.9285],[-44.7285,0.33546,-31.5095],[-20.2985,2.08237,-33.6125],[18.7405,1.46127,-40.2785],[-0.094,1.29833,-16.2055],[-28.242,0.35048,-3.324],[-5.408,0.78511,27.979],[-4.0745,1.69277,33.124],[50.062,2.19952,54.9065],[10.1775,1.71408,49.4985],[7.5865,1.75225,45.311],[-5.727,0.44756,45.311],[-57.423,3.19551,42.1375],[-60.54,3.26624,21.8575],[-42.851,2.0927,14.553],[14.5155,1.85383,-34.082],[-8.9945,3.19722,-27.1155],[-26.9835,2.15167,35.659],[-32.4105,1.96008,37.4055],[-34.908,2.30193,-15.736],[-39.546,2.46231,-9.821],[-39.302,1.98371,-6.6285],[-35.941,2.2141,30.1575],[-86.071667,0.37539,-12.293],[-80.663667,0.65437,-16.674667],[-66.692667,0.73207,-17.638667],[-45.924333,0.12943,-32.122667],[-44.184333,0.08164,-39.408667],[-27.033667,0.29371,-43.853],[6.653667,0.13084,-55.983333],[7.655333,0.31474,-54.493667],[9.583333,0.66129,-53.179],[11.711333,0.23954,-62.217667],[36.235,0.52233,-64.458333],[60.258333,0.7345,-63.006],[61.447667,0.94664,-61.792],[63.037333,2.20347,-54.656333],[62.223667,1.58336,-47.545667],[61.009333,1.37115,-46.356333],[41.768333,1.15892,-45.354667],[22.502333,0.94166,-41.949667],[21.263,0.99569,-38.357],[20.136333,1.19155,-36.704667],[25.694333,0.21208,-20.004667],[29.112,0.21206,-10.816],[26.495667,0.4891,-8.162],[23.641333,0.34317,-9.301333],[8.306,0.3118,-10.478333],[-24.555,0.16322,-6.66],[-28.323,0.42199,0.049667],[-27.91,0.37668,13.645333],[-0.657,0.17918,24.561333],[13.538667,0.21193,28.592667],[16.330333,0.16322,35.740667],[61.272333,0.29413,43.790333],[85.771333,0.21223,52.828667],[84.97,0.34282,58.737333],[84.131333,0.48971,59.375667],[83.568,0.58764,60.202],[56.590333,0.03279,67.224667],[29.725333,0.66936,63.431667],[-0.494667,0.34307,53.316667],[-32.266667,0.21217,50.212],[-40.341333,0.05583,53.179],[-53.11,0.81575,63.031],[-64.176667,2.03358,51.451],[-80.451,0.47402,25.024667],[-80.338333,0.42685,14.208667],[-80.275667,0.42372,8.199667],[-79.787333,0.52969,5.708333],[-69.885,1.54621,-12.956667],[-44.71,0.35307,-33.312],[-27.947333,1.68196,-36.003667],[17.094333,2.00436,-46.444],[8.819333,1.17735,-15.373],[-27.634667,0.23365,-3.918667],[0.144,0.70259,27.528333],[2.122,1.65192,32.911333],[61.184667,1.77897,52.202667],[34.432333,2.10292,55.344667],[6.115333,1.38523,48.947667],[-4.487667,0.29838,46.156],[-52.008667,2.35478,46.030667],[-65.478667,2.17749,25.550333],[-55.764,4.09,7.160667],[14.365333,1.6415,-41.849667],[1.809,2.99777,-25.801],[-12.261667,1.73282,38.031333],[-31.152333,1.30672,40.885667],[-21.400333,2.87486,-25.488],[-34.232,1.59338,-9.627],[-37.161333,1.32247,-3.555333],[-32.404333,1.47607,27.929],[-39.364667,1.39513,12.694]];
  const facets=[143,71,73,143,73,0,143,0,72,143,72,71,144,71,74,144,74,1,144,1,0,144,0,73,144,73,71,145,71,75,145,75,2,145,2,1,145,1,74,145,74,71,146,2,76,146,76,4,146,4,3,146,3,2,147,4,77,147,77,6,147,6,5,147,5,4,148,6,78,148,78,8,148,8,7,148,7,6,149,8,79,149,79,10,149,10,9,149,9,8,150,8,80,150,80,11,150,11,10,150,10,79,150,79,8,151,8,81,151,81,12,151,12,11,151,11,80,151,80,8,152,13,82,152,82,15,152,15,14,152,14,13,153,13,83,153,83,16,153,16,15,153,15,82,153,82,13,154,13,84,154,84,17,154,17,16,154,16,83,154,83,13,155,13,85,155,85,18,155,18,17,155,17,84,155,84,13,156,13,86,156,86,19,156,19,18,156,18,85,156,85,13,157,13,87,157,87,20,157,20,19,157,19,86,157,86,13,158,13,88,158,88,21,158,21,20,158,20,87,158,87,13,159,13,89,159,89,22,159,22,21,159,21,88,159,88,13,160,13,90,160,90,23,160,23,22,160,22,89,160,89,13,161,13,91,161,91,24,161,24,23,161,23,90,161,90,13,162,13,92,162,92,25,162,25,24,162,24,91,162,91,13,163,25,93,163,93,27,163,27,26,163,26,25,164,27,94,164,94,29,164,29,28,164,28,27,165,27,95,165,95,30,165,30,29,165,29,94,165,94,27,166,27,96,166,96,31,166,31,30,166,30,95,166,95,27,167,27,97,167,97,32,167,32,31,167,31,96,167,96,27,168,32,98,168,98,34,168,34,33,168,33,32,169,34,99,169,99,36,169,36,35,169,35,34,170,37,100,170,100,39,170,39,38,170,38,37,171,39,101,171,101,41,171,41,40,171,40,39,172,41,102,172,102,43,172,43,42,172,42,41,173,43,103,173,103,45,173,45,44,173,44,43,174,45,104,174,104,47,174,47,46,174,46,45,175,47,105,175,105,49,175,49,48,175,48,47,176,47,106,176,106,50,176,50,49,176,49,105,176,105,47,177,47,107,177,107,51,177,51,50,177,50,106,177,106,47,178,47,108,178,108,52,178,52,51,178,51,107,178,107,47,179,52,109,179,109,54,179,54,53,179,53,52,180,52,110,180,110,55,180,55,54,180,54,109,180,109,52,181,55,111,181,111,57,181,57,56,181,56,55,182,58,112,182,112,60,182,60,59,182,59,58,183,60,113,183,113,62,183,62,61,183,61,60,184,62,114,184,114,64,184,64,63,184,63,62,185,62,115,185,115,65,185,65,64,185,64,114,185,114,62,186,65,116,186,116,67,186,67,66,186,66,65,187,65,117,187,117,68,187,68,67,187,67,116,187,116,65,188,65,118,188,118,69,188,69,68,188,68,117,188,117,65,189,65,119,189,119,70,189,70,69,189,69,118,189,118,65,190,70,120,190,120,2,190,2,75,190,75,71,190,71,70,191,2,121,191,121,6,191,6,77,191,77,4,191,4,76,191,76,2,192,2,122,192,122,8,192,8,78,192,78,6,192,6,121,192,121,2,193,12,123,193,123,25,193,25,92,193,92,13,193,13,12,194,25,124,194,124,32,194,32,97,194,97,27,194,27,93,194,93,25,195,32,125,195,125,36,195,36,99,195,99,34,195,34,98,195,98,32,196,39,126,196,126,43,196,43,102,196,102,41,196,41,101,196,101,39,197,39,127,197,127,45,197,45,103,197,103,43,197,43,126,197,126,39,198,45,128,198,128,52,198,52,108,198,108,47,198,47,104,198,104,45,199,45,129,199,129,55,199,55,110,199,110,52,199,52,128,199,128,45,200,45,130,200,130,57,200,57,111,200,111,55,200,55,129,200,129,45,201,45,131,201,131,58,201,58,57,201,57,130,201,130,45,202,60,132,202,132,65,202,65,115,202,115,62,202,62,113,202,113,60,203,60,133,203,133,70,203,70,119,203,119,65,203,65,132,203,132,60,204,60,134,204,134,2,204,2,120,204,120,70,204,70,133,204,133,60,205,8,135,205,135,25,205,25,123,205,123,12,205,12,81,205,81,8,206,8,136,206,136,32,206,32,124,206,124,25,206,25,135,206,135,8,207,39,137,207,137,58,207,58,131,207,131,45,207,45,127,207,127,39,208,39,138,208,138,60,208,60,112,208,112,58,208,58,137,208,137,39,209,2,139,209,139,32,209,32,136,209,136,8,209,8,122,209,122,2,210,2,140,210,140,36,210,36,125,210,125,32,210,32,139,210,139,2,211,2,141,211,141,37,211,37,36,211,36,140,211,140,2,212,37,142,212,142,60,212,60,138,212,138,39,212,39,100,212,100,37,213,37,141,213,141,2,213,2,134,213,134,60,213,60,142,213,142,37];
  function mass(lo, hi, colour, slot = "stone") {
    const shaped=slot==='roof' && (L>0||room(8*pts.length+facets.length/3+125));
    if(shaped){
      const mesh=pts.map(([x,z])=>[x,hi,z]).concat(ridgeNodes.map(([x,r,z])=>[x,hi+r,z]));
      for(let j=0;j<facets.length;j+=3)tri(out,slot,mesh[facets[j]],mesh[facets[j+1]],mesh[facets[j+2]],rgb(colour))
    }
    const at = (i2, t) => [pts[i2][0], t, pts[i2][1]];
    for (let i2 = 0; i2 < faces.length; i2 += 3) {
      const [a, b, c] = faces.slice(i2, i2 + 3);
      if(!shaped)tri(out, slot, at(a, hi), at(c, hi), at(b, hi), rgb(colour));
      tri(out, slot, at(a, lo), at(b, lo), at(c, lo), shade(colour, 0.78));
    }
    let i = 0;
    for (let ring of rings) {
      const start = i;
      for (let k = 0; k < ring.length; k++, i++) {
        const j = k + 1 === ring.length ? start : i + 1;
        quad4(out, slot, at(i, lo), at(i, hi), at(j, hi), at(j, lo), rgb(colour));
      }
    }
  }
  const has = (s) => features.includes(s);
  const base = Math.min(0.12 * h, 0.87), edge = Math.min(w, d), unit = h / floors;
  const eave = Math.min(0.4, unit * 0.11);
  const linked = has("ribbon") || has("glass") || has("office");
  const hasPitch = pitch > 0;
  const flat = !hasPitch && !has("round");
  mass(-Math.max(0.69, h * 0.062), h, body);
  if (pts.length > 0) {
    mass(h, h + eave, roof, "roof");
  }

  const panes=[], links=[];
  for (const ring of rings) for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length], length = Math.hypot(u - x, v - z);
    if (length < 1.4) continue;
    const dx = (u - x) / length, dz = (v - z) / length;
    links.push({ x, z, length, dx, dz });
  }
  links.sort((a, b) => b.length - a.length);
  const front = links.filter((x) => x.dx < -0.61).sort((a, b) => b.length + 2 * b.z - a.length - 2 * a.z)[0] || links[0];
  function panel(link, k, y, width, height, deep, offset, c, slot = "trim") {
    const { x, z, dx, dz } = link;
    const p = (u, v, l) => [x + (k + u) * dx + (offset + l) * dz, y + v, z + (k + u) * dz - (offset + l) * dx];
    const a = width * 0.5, P = [p(-a, 0, 0), p(a, 0, 0), p(a, 0, deep), p(-a, 0, deep)];
    const Q = P.map(([x2, y2, z2]) => [x2, y2 + height, z2]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, slot, P[i], P[j], Q[j], Q[i], rgb(c));
    }
    quad4(out, slot, ...Q, rgb(c));
    quad4(out, slot, ...P.reverse(), rgb(c));
  }
  const fill = linked ? 0.68 : has("few") ? 0.3 : 0.54, occupied = has("glass") ? 0.81 : linked ? 0.57 : 0.51;
  const frontWidth = front?.length ?? w;
  let budget = S(0, 132, 264, 528);
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors * S(1, 1, 2, 4)) continue;
    const price = S(1, 1, 2, 4);
    const count = Math.max(1, Math.min(Math.floor(budget / floors / price), Math.round(length / bays)));
    const spacing = length / count;
    const rows = Math.min(floors, Math.max(1, Math.floor(budget / (count * price))));
    for (let i = 0; i < count; i++) {
      let center = spacing * (i + 0.5), width = Math.min(spacing * fill, linked ? 8 : 2.25);
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * h / rows - unit * occupied * 0.5, ph = unit * occupied;
        panel(side, center, y, width, ph, 0.1, -0.025, glass);
        if (L >= 2) panel(side, center, y - 0.112, width * 1.09, 0.149, 0.18, -0.019, trim);
        if (L >= 3) {
          panel(side, center, y + ph - 0.018, width * 1.056, 0.148, 0.17, -0.02, trim);
          panel(side, center, y, 0.084, ph, 0.106, 0.015, accent);
        }
        panes.push({side,center,y,width,ph}); budget -= price;
      }
    }
  }
  if (front) {
    const W = front.length, mid = W * 0.5, s = Math.min(W * 0.64, unit * 1.36);
    panel(front, mid, 0, s, 0.84 * unit, 0.25, -0.037, accent);
    panel(front, mid, 0.035, 0.81 * s, 0.76 * unit, 0.18, 0.135, glass);
    if (L) for (let j = 0; j < 4; j++) panel(front, mid, 0, s + 1.3, 0.34 - 0.073 * j, 0.51 + j * 0.31, 0.176, trim);
    if (has("canopy") || has("glass") || has("hotel")) {
      const u = Math.min(W * 0.78, unit * 3.24);
      panel(front, mid, 0.83 * unit, u, 0.28, unit * 0.86, -0.08, trim);
      for (let k of [-0.42, 0.42]) panel(front, mid + k * u, 0.01, 0.32, unit * 0.88, 0.36, unit * 0.72, accent);
    }
    if (has("portico") || has("veranda")) {
      const ht = has("portico") ? h * 0.94 : unit * 0.97, width = W * (has("veranda") ? 0.94 : 0.61);
      const depth = Math.min(width * 0.34, ht * 0.44);
      const cols = has("six") ? 6 : has("veranda") ? 8 : 4;
      panel(front, mid, ht, width + 1, 0.53, depth + 0.55, -0.12, trim);
      for (let k = 0; k < cols; k++) {
        const u = mid + width * (k / (cols - 1) - 0.5);
        panel(front, u, 0, Math.min(0.68, width / cols * 0.31), ht, 0.53, depth - 0.45, trim);
        if (L) panel(front, u, ht - 0.59, 0.76, 0.55, 0.75, depth - 0.56, accent);
      }
    }
  }
  const top = h + Math.max(pitch, eave);
  if (has("gables") || has("wing") || has("lodge")) {
    for (let s of [-1, 1]) {
      const x = w * s * 0.34;
      box(x, -0.19, d * 0.22, w * 0.217, h * 1.1 + 0.19, d * 0.63, body);
      hip(x, h * 1.1 - 0.03, d * 0.22, w * 0.247, Math.min(10, h * 0.53), d * 0.692, roof, 0.78);
      if (L) for (let j = -1; j <= 1; j++) for (let k = 0; k < floors; k++) {
        box(x + w * 0.064 * j, k * unit + unit * 0.26, d * 0.536, w * 0.04, unit * 0.57, 0.21, glass);
      }
    }
  }
  if (has("lanterns") || has("pavilion")) {
    const n = has("lanterns") ? 3 : 1;
    for (let i = -n; i <= n; i += 2) {
      const x = i * w * 0.38 / n, a = Math.min(w * 0.34 / n, d * 0.55);
      box(x, h * 0.82, 0, a, h * 0.44, a, body);
      hip(x, h * 1.26 - 0.04, 0, a * 1.15, h * 0.43, a * 1.08, roof, 0.24);
      if (L) for (let s of [-1, 1]) for (let k = -1; k <= 1; k++) box(x + k * a * 0.25, h * 1.03, s * a * 0.5, a * 0.17, h * 0.155, 0.16, glass);
    }
  }
  if (has("chimney") || has("millwheel")) {
    const x = w * 0.39, z = d * 0.4;
    if (has("chimney")) profile(x, z, [[-0.61, 2.8], [h * 0.91, 2.6], [h * 2.41, 1.46], [h * 2.5, 1.72]], ["934434", "ae5b44", "c8986b"], S(6, 11, 19, 27));
    else for (let k = 0; k < 14; k++) {
      const p = (t) => [1.92 * cos(t), 2 + 1.92 * sin(t), d * 0.5 + 0.58];
      beam(p(k * tau / 14), p((k + 1) * tau / 14), 0.156, accent);
      if (L) beam([0, 2, d * 0.5 + 0.58], p(k * tau / 14), 0.055, roof);
    }
  }
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["gablefront","balcony","pier"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
  const point=(u,v,y)=>[front.x+u*front.dx+v*front.dz,y,front.z+u*front.dz-v*front.dx];
  const slab=(u,y,width,height,depth,color,v=-.058)=>{if(front&&room())panel(front,u,y,width,height,depth,v,color)};
  const ridge=(u,y,V,U,Y,R,t,color)=>{if(front&&room(16))beam(point(u,V,y),point(U,R,Y),t,color)};
  const gable=(u,y,b,r,D,C)=>{
    const n=S(4,8,18,32);
    if(room(12*n+48)){
      for(let i=0;i<n;i++){
        const q=(i+.5)/n;
        slab(u,y+r*i/n,b*(1-q),r/n+.008,D,C)
      }
      for(let s of sides)ridge(u+s*b*.5,y,D,u,y+r,D,Math.min(.238,r*.095),trim)
      slab(u,y-.172,b+.27,.191,D+.157,trim)
    }
  };
  const curve=(u,y,R,ry,D,C,N=S(6,10,18,29),thick=.152)=>{
    if(!room(N*16))return
    const q=i=>point(u+R*cos(i*Math.PI/N),D,y+ry*sin(i*Math.PI/N));
    for(let i=0;i<N;i++)beam(q(i),q(i+1),thick,C)
  };
  const line=(side,y,t,depth,C)=>{if(room())panel(side,side.length/2,y,side.length,t,depth,-.061,C)};

  gable(M,h-.19,W*(layout.rank===2014?.91:.59),Math.min(.214*W,h*.416),.89,body)



  if(L>0){
    for(const side of links){
      if(!room(48))break
      line(side,h-.235,.149,.234,trim)
      if(tagged("ribbon")||tagged("balcony")||tagged("artdeco")){
        for(let i=1;i<floors&&room(36);i++){
          const y=unit*i;
          line(side,y-.16,.263,tagged('balcony')?.839:.26,trim)
          if(tagged("balcony")){
            line(side,y+.743,.085,.824,trim)
            if(L>1)for(let u=.2;u<side.length&&room(24);u+=2.34)panel(side,u,y,.063,.817,.089,.641,trim)
          }
        }
      }
      if(tagged('cornice')){
        line(side,h-.48,.12,.35,trim)
        line(side,h-.724,.082,.219,body)
      }
      if(tagged('pier')){
        const n=Math.max(2,Math.round(side.length/bays));
        for(let k=0;k<=n&&room(36);k++){
          const u=.36+(side.length-.72)*k/n
          panel(side,u,.182,.41,h-.581,.346,-.089,body)
          if(L>1){
            panel(side,u,.16,.584,.476,.482,-.052,trim)
            panel(side,u,h-.743,.614,.23,.448,-.038,trim)
          }
        }
      }
    }
  }
  if(L>1){
    for(const {side,center:u,y,width:B,ph:H} of panes){
      if(!room(60))break
      for(let s of sides)panel(side,u+s*B*.5,y-.03,.097,H+.123,.194,-.041,trim)
      panel(side,u,y+.624*H,B,.062,.107,.047,trim)
      if(tagged('sash')||tagged('ribbon'))panel(side,u,y,.058,H,.114,.057,trim)
    }
  }
  if(L===3){
    for(const {side,center:u,y,width:B,ph:H} of panes){
      if(!room(192))break
      if(tagged('arch')){
        const ry=Math.min(B*.46,H*.34)
        for(let i=0;i<9;i++){
          const t=Math.PI*(i+.5)/9
          panel(side,u+B*.489*cos(t),y+H-ry+ry*sin(t),B*.171*sin(t)+.093,.14+.29*ry*Math.abs(cos(t)),.282,-.033,trim)
        }
      }else if(tagged('artdeco')){
        for(let i=-2;i<=2;i++)panel(side,u+i*B*.176,y-.479,.119,.411,.259,-.031,trim)
      }else if(tagged('sash')||tagged('ribbon')){
        for(const s of sides)panel(side,u+s*B*.265,y,.033,H,.123,.067,trim)
        panel(side,u,y+H*.332,B,.031,.115,.087,trim)
      }
      panel(side,u,y-.178,B+.235,.067,.269,-.016,trim)
    }
    if(tagged('boards')||tagged('slats'))for(const side of links){
      for(let i=1;i<h/.216&&room();i++)panel(side,side.length/2,i*.216,side.length,.038,.065,-.024,body)
    }
    if(tagged('cornice'))for(const side of links){
      const n=Math.floor(side.length/.438)
      for(let i=0;i<n&&room();i++)panel(side,(i+.5)*side.length/n,h-.644,.167,.178,.239,-.033,trim)
    }
  }

  }

}
export {
  build,
  site,
  surfaces
};

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
