// Disney's Animal Kingdom Lodge — 4-level study with lobby, thatch.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "disney_s_animal_kingdom_lodge", "title": "Disney's Animal Kingdom Lodge", "anchor": [-81.60311215, 28.35305792], "heading": 29.055, "description": "Disney's Animal Kingdom Lodge — 4-level study with lobby, thatch.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 14 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/disney-s-animal-kingdom-lodge-wp", "license": "Qualla story overlay, textual facts", "facts": "At this African-themed Walt Disney World resort, giraffes, zebras and flamingos graze on savannas just beyond the balconies, and even the restaurant names speak Swahili." }, { "url": "https://www.openstreetmap.org/relation/12704673", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 318 × 285 metres." }], "footprint": [317.513, 285.17] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":559,"rings":[[[-129.715,117.428],[-120.779,106.744],[-109.124,117.428],[-49.001,79.451],[-49.681,74.109],[-35.112,69.447],[-33.946,75.663],[-29.964,74.595],[-27.342,42.251],[-61.142,26.71],[-84.55,3.108],[-133.309,34.772],[-147.587,15.249],[-98.44,-17.775],[-109.415,-43.708],[-112.815,-80.714],[-158.757,-87.221],[-153.997,-111.601],[-108.93,-104.607],[-100.285,-142.585],[-77.654,-136.854],[-91.738,-90.135],[-89.698,-53.518],[-74.935,-22.825],[-48.71,3.788],[-10.538,27.196],[6.653,31.373],[45.408,6.41],[50.361,17.386],[55.12,13.598],[47.642,6.313],[73.769,-20.786],[86.882,-48.661],[96.886,-45.068],[98.44,-50.507],[87.659,-51.381],[89.795,-84.599],[96.109,-83.531],[95.332,-91.107],[89.601,-89.067],[77.072,-130.152],[112.329,-101.694],[149.627,-108.687],[149.821,-104.219],[113.398,-77.12],[112.815,-49.341],[100.285,-49.244],[99.605,-44.291],[109.221,-39.337],[94.652,-14.084],[144.673,24.476],[84.842,7.382],[51.915,32.538],[58.229,54.198],[34.626,77.606],[58.714,85.959],[54.732,97.323],[65.319,93.729],[91.641,112.281],[86.104,118.788],[91.252,123.936],[97.76,119.177],[102.908,124.325],[86.493,138.02],[81.928,125.684],[79.014,130.735],[18.406,106.064],[-53.955,109.658],[-55.023,105.676],[-82.316,126.559],[-85.619,122.673],[-100.868,142.585]]],"faces":[70,71,0,0,1,2,3,4,5,3,5,6,8,9,10,10,11,12,10,12,13,10,13,14,10,14,15,15,16,17,15,17,18,15,18,19,15,19,20,15,20,21,15,21,22,15,22,23,26,27,28,29,30,31,31,32,33,34,35,36,34,36,37,38,39,40,38,40,41,38,41,42,38,42,43,38,43,44,38,44,45,38,45,46,47,48,49,49,50,51,49,51,52,52,53,54,54,55,56,56,57,58,56,58,59,56,59,60,60,61,62,60,62,63,60,63,64,64,65,66,66,67,68,68,69,70,70,0,2,70,2,3,70,3,6,70,6,7,10,15,23,10,23,24,10,24,25,29,31,33,37,38,46,37,46,47,47,49,52,56,60,64,56,64,66,56,66,68,68,70,7,8,10,25,8,25,26,34,37,47,54,56,68,54,68,7,54,7,8,54,8,26,54,26,28,54,28,29,33,34,47,33,47,52,52,54,29,52,29,33],"w":317.513,"d":285.17,"h":14,"floors":4,"pitch":3.49,"bays":4.37,"features":["lobby","thatch"],"palette":["a67751","9d573c","633f2d","2a3a3d","b07d55"]};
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
  const ridgeNodes=[[-107.667,0.30319,120.0505],[-119.4195,0.68386,117.428],[-42.0565,0.26756,74.449],[-41.4735,0.58468,77.557],[-55.946,0.58945,22.6795],[-116.0685,1.2203,9.1785],[-91.495,1.26725,-7.3335],[-96.9825,0.2351,-20.3],[-98.6825,0.80567,-38.803],[-133.406,1.22315,-96.1575],[-110.8725,1.22315,-92.6605],[-106.55,0.07656,-111.6495],[-95.2345,0.8823,-108.784],[-102.2765,1.08986,-85.4245],[-101.2565,1.03748,-67.116],[-93.875,0.45762,-51.7695],[28.507,0.6018,24.3795],[64.4445,0.52753,-3.594],[85.3275,0.53471,-32.927],[94.1175,0.54648,-67.553],[97.2745,0.86834,-67.019],[86.202,0.30706,-110.6295],[103.8305,0.95572,-96.4005],[122.4795,0.36753,-99.897],[122.5765,0.59124,-97.663],[104.365,0.83643,-84.1135],[104.0735,0.92751,-70.224],[97.8085,0.90172,-70.1755],[97.1285,0.54598,-29.1875],[89.747,1.16171,-3.351],[73.2835,0.56099,9.227],[43.2705,1.00179,55.072],[44.679,0.60846,87.4645],[73.1865,0.45663,104.802],[70.418,0.88658,108.0555],[72.992,0.94934,110.6295],[97.08,0.36353,124.1305],[88.8725,0.39241,130.978],[86.59,0.39561,124.81],[50.167,0.29191,115.874],[-18.3085,0.20364,105.87],[-70.321,0.25737,114.1745],[-97.3715,0.85836,120.0505],[-67.31,0.85836,101.062],[-59.7825,0.81482,99.168],[-57.7915,0.76469,98.634],[-79.7425,1.26583,-9.8585],[-66.63,1.26166,3.448],[-47.544,0.91743,15.152],[76.003,0.51683,-15.735],[98.197,0.96547,-66.3875],[97.857,0.94724,-63.911],[75.76,1.19067,-5.8765],[68.33,1.29296,111.5035],[36.569,1.10114,101.6935],[-0.1455,0.55373,101.4995],[-42.4935,1.26413,90.1355],[-18.94,1.0924,34.7235],[-10.3445,0.93971,36.812],[99.0225,0.10104,-47.399],[-10.1985,1.59921,91.641],[2.331,3.105,76.1005],[3.642,2.90184,59.9285],[20.6395,2.6541,54.4895],[42.4935,1.33715,47.496],[44.873,1.05272,45.602],[98.2455,0.14146,-44.6795],[74.4005,1.06451,-6.265],[53.5175,0.65689,23.068],[-105.400667,0.84317,127.562],[-119.872667,0.46872,113.866667],[-44.598,0.17838,74.335667],[-39.353,0.38978,74.853667],[-57.678,0.39296,24.023],[-121.815333,0.81353,17.709667],[-110.192333,0.84488,0.194],[-97.468333,0.15673,-19.458333],[-102.26,0.53711,-40.438],[-141.856333,0.83566,-93.178667],[-125.247333,0.81543,-98.974],[-107.343333,0.05104,-109.302],[-96.918,0.83724,-120.051],[-94.069,0.5882,-102.567667],[-98.083667,0.72657,-74.789],[-92.482667,0.30508,-52.352333],[34.140667,0.4012,18.389667],[58.843667,0.35168,-0.291667],[85.845667,0.35647,-38.171667],[91.964667,0.36432,-62.162333],[94.781333,0.57889,-72.879],[87.335,0.20471,-103.442],[94.911,0.63715,-107.651],[119.096,0.24502,-100.496],[131.593333,0.39416,-101.337667],[119.517,0.74131,-90.815333],[107.181667,0.61834,-72.522667],[102.810667,1.04028,-63.230667],[101.159333,0.36398,-32.570667],[108.055667,0.77447,5.924667],[77.136333,0.37399,8.612],[48.256667,0.66786,54.780667],[49.357333,0.40564,86.962667],[70.564,0.30442,101.111],[77.492333,0.59105,109.464],[77.362667,0.91952,113.349],[97.306667,0.24235,122.479333],[93.551,0.26161,128.760333],[86.557667,0.31501,129.213333],[59.782667,0.19461,120.827667],[-30.190667,0.13576,107.132667],[-74.319333,0.17158,118.302667],[-108.152667,0.20213,119.176333],[-81.248,0.57224,106.517333],[-56.188667,0.7352,92.595667],[-49.843,0.93937,90.977],[-90.766667,0.97523,-33.477],[-69.398333,0.84389,-5.309667],[-47.932667,0.61162,11.364],[75.258333,0.34455,-17.418667],[97.242,0.81572,-74.627333],[98.666333,0.85957,-59.022],[82.057333,1.38776,-8.612333],[75.970667,1.07213,115.647667],[51.688667,0.9287,109.690333],[6.038333,0.36915,103.021],[-56.868667,0.5098,100.981333],[-40.81,1.09023,24.185],[-10.409,0.62647,33.606667],[98.051333,0.89695,-59.443],[11.445,1.29953,93.535],[-16.787,1.7585,85.959],[-7.56,2.17692,64.817333],[4.645667,1.93456,50.41],[30.546667,2.22082,42.121667],[46.702333,0.60922,36.196667],[98.310333,0.09526,-46.622],[82.802,0.90545,-18.940333],[47.220333,0.70181,41.247333],[67.973667,1.06136,0.356]];
  const facets=[141,70,72,141,72,0,141,0,71,141,71,70,142,0,73,142,73,2,142,2,1,142,1,0,143,3,74,143,74,5,143,5,4,143,4,3,144,3,75,144,75,6,144,6,5,144,5,74,144,74,3,145,8,76,145,76,10,145,10,9,145,9,8,146,10,77,146,77,12,146,12,11,146,11,10,147,10,78,147,78,13,147,13,12,147,12,77,147,77,10,148,10,79,148,79,14,148,14,13,148,13,78,148,78,10,149,10,80,149,80,15,149,15,14,149,14,79,149,79,10,150,15,81,150,81,17,150,17,16,150,16,15,151,15,82,151,82,18,151,18,17,151,17,81,151,81,15,152,15,83,152,83,19,152,19,18,152,18,82,152,82,15,153,15,84,153,84,20,153,20,19,153,19,83,153,83,15,154,15,85,154,85,21,154,21,20,154,20,84,154,84,15,155,15,86,155,86,22,155,22,21,155,21,85,155,85,15,156,15,87,156,87,23,156,23,22,156,22,86,156,86,15,157,26,88,157,88,28,157,28,27,157,27,26,158,29,89,158,89,31,158,31,30,158,30,29,159,31,90,159,90,33,159,33,32,159,32,31,160,34,91,160,91,36,160,36,35,160,35,34,161,34,92,161,92,37,161,37,36,161,36,91,161,91,34,162,38,93,162,93,40,162,40,39,162,39,38,163,38,94,163,94,41,163,41,40,163,40,93,163,93,38,164,38,95,164,95,42,164,42,41,164,41,94,164,94,38,165,38,96,165,96,43,165,43,42,165,42,95,165,95,38,166,38,97,166,97,44,166,44,43,166,43,96,166,96,38,167,38,98,167,98,45,167,45,44,167,44,97,167,97,38,168,38,99,168,99,46,168,46,45,168,45,98,168,98,38,169,47,100,169,100,49,169,49,48,169,48,47,170,49,101,170,101,51,170,51,50,170,50,49,171,49,102,171,102,52,171,52,51,171,51,101,171,101,49,172,52,103,172,103,54,172,54,53,172,53,52,173,54,104,173,104,56,173,56,55,173,55,54,174,56,105,174,105,58,174,58,57,174,57,56,175,56,106,175,106,59,175,59,58,175,58,105,175,105,56,176,56,107,176,107,60,176,60,59,176,59,106,176,106,56,177,60,108,177,108,62,177,62,61,177,61,60,178,60,109,178,109,63,178,63,62,178,62,108,178,108,60,179,60,110,179,110,64,179,64,63,179,63,109,179,109,60,180,64,111,180,111,66,180,66,65,180,65,64,181,66,112,181,112,68,181,68,67,181,67,66,182,68,113,182,113,70,182,70,69,182,69,68,183,70,114,183,114,2,183,2,73,183,73,0,183,0,72,183,72,70,184,70,115,184,115,3,184,3,2,184,2,114,184,114,70,185,70,116,185,116,6,185,6,75,185,75,3,185,3,115,185,115,70,186,70,117,186,117,7,186,7,6,186,6,116,186,116,70,187,10,118,187,118,23,187,23,87,187,87,15,187,15,80,187,80,10,188,10,119,188,119,24,188,24,23,188,23,118,188,118,10,189,10,120,189,120,25,189,25,24,189,24,119,189,119,10,190,29,121,190,121,33,190,33,90,190,90,31,190,31,89,190,89,29,191,37,122,191,122,46,191,46,99,191,99,38,191,38,37,192,37,123,192,123,47,192,47,46,192,46,122,192,122,37,193,47,124,193,124,52,193,52,102,193,102,49,193,49,100,193,100,47,194,56,125,194,125,64,194,64,110,194,110,60,194,60,107,194,107,56,195,56,126,195,126,66,195,66,111,195,111,64,195,64,125,195,125,56,196,56,127,196,127,68,196,68,112,196,112,66,196,66,126,196,126,56,197,68,128,197,128,7,197,7,117,197,117,70,197,70,113,197,113,68,198,8,129,198,129,25,198,25,120,198,120,10,198,10,76,198,76,8,199,8,130,199,130,26,199,26,25,199,25,129,199,129,8,200,34,131,200,131,47,200,47,123,200,123,37,200,37,92,200,92,34,201,54,132,201,132,68,201,68,127,201,127,56,201,56,104,201,104,54,202,54,133,202,133,7,202,7,128,202,128,68,202,68,132,202,132,54,203,54,134,203,134,8,203,8,7,203,7,133,203,133,54,204,54,135,204,135,26,204,26,130,204,130,8,204,8,134,204,134,54,205,54,136,205,136,28,205,28,88,205,88,26,205,26,135,205,135,54,206,54,137,206,137,29,206,29,28,206,28,136,206,136,54,207,33,138,207,138,47,207,47,131,207,131,34,207,34,33,208,33,139,208,139,52,208,52,124,208,124,47,208,47,138,208,138,33,209,52,140,209,140,29,209,29,137,209,137,54,209,54,103,209,103,52,210,52,139,210,139,33,210,33,121,210,121,29,210,29,140,210,140,52];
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
  if (L) for (const side of links) {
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
  hip(0, h - 0.12, 46, 78, 18, 70, "a57c4a", 0.44);
  for (let j = -2; j <= 2; j++) hip(36 * j, h - 0.11, 62, 34, 9.15, 25, "b48c5e", 0.35);
  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["balcony","pier","gablefront"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
