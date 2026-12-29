// Presidential Palace, Naypyidaw — 4-level study with dome, portico.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = { "id": "presidential_palace_naypyidaw", "title": "Presidential Palace, Naypyidaw", "anchor": [96.11832474, 19.76768415], "heading": -18.435, "description": "Presidential Palace, Naypyidaw — 4-level study with dome, portico.", "estimates": ["Principal range aligned with the selected mapped polygon. Smaller offsets and some internal courts are simplified. Estimated 22 m wall height. Roof, openings, extensions, colors and associated displays are illustrative. A selected building or historic exterior represents larger sites."], "sources": [{ "url": "https://qualla.com/a/presidential-palace-naypyidaw-wp", "license": "Qualla story overlay, textual facts", "facts": "A moat-encircled 100-room palace built to legitimize military rule, the Presidential Palace in Naypyidaw embodies the grandiose ambitions and turbulent politics of modern Myanmar." }, { "url": "https://www.openstreetmap.org/way/286695987", "license": "ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.", "facts": "Plan control near the story, approximately 218 × 174 metres." }], "footprint": [217.881, 173.609] };
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };
const layout = {"rank":1728,"rings":[[[-108.8367,36.1342],[-92.3095,28.3149],[-84.4902,44.8421],[-71.5172,38.7999],[-74.4495,32.4912],[-71.9615,31.2472],[-73.472,27.7818],[-71.3395,26.7155],[-84.3124,-1.0075],[-79.0699,-3.4066],[-81.8245,-9.36],[-67.0744,-16.2908],[-64.5864,-11.3148],[-57.4779,-14.869],[-43.7053,14.0091],[-40.2399,12.4986],[-39.2625,14.8977],[-35.0863,13.0317],[-32.6872,18.2742],[-17.5816,11.1658],[-46.3709,-47.3015],[-43.3498,-48.3677],[-44.7715,-55.6539],[-44.2384,-59.0304],[-42.2835,-63.1178],[-38.7293,-66.6721],[-35.4416,-68.538],[-32.4205,-69.6043],[-28.9551,-69.3377],[-25.5786,-68.8046],[-21.2247,-66.7609],[-19.3587,-65.2503],[-17.937,-63.2955],[-16.9596,-60.8964],[-14.827,-61.9627],[11.9186,-5.3614],[36.8871,-17.1792],[9.6084,-72.1811],[41.0634,-86.5757],[67.3647,-35.7501],[97.5757,-50.8556],[109.2158,-26.2425],[80.9596,-11.6701],[93.9886,12.3307],[106.2835,34.9793],[74.2954,50.9733],[45.5061,-3.9397],[19.1159,8.589],[51.3705,66.4342],[46.128,68.8334],[48.3494,73.7204],[43.4623,75.9418],[45.5949,80.2069],[34.3102,86.5157],[32.0888,81.6286],[26.4909,84.2054],[23.6475,78.5186],[20.1821,80.0292],[-11.3617,22.7171],[-29.1329,30.7141],[-27.267,34.8903],[-30.8212,36.6674],[-28.6887,41.8211],[-32.154,43.3316],[-18.3814,72.2098],[-40.5065,82.6059],[-53.1241,55.5937],[-56.9449,57.282],[-58.3666,54.4386],[-62.2762,56.3934],[-64.231,52.4838],[-76.8486,58.3482],[-70.0067,73.3649],[-85.8231,80.8288],[-92.665,66.7007],[-99.5957,69.7218],[-108.1259,51.7729],[-102.528,49.1961]]],"faces":[77,0,1,77,1,2,3,4,5,5,6,7,7,8,9,9,10,11,9,11,12,9,12,13,9,13,14,14,15,16,16,17,18,19,20,21,19,21,22,19,22,23,19,23,24,19,24,25,19,25,26,19,26,27,19,27,28,19,28,29,19,29,30,19,30,31,19,31,32,19,32,33,19,33,34,19,34,35,19,35,36,36,37,38,36,38,39,36,39,40,36,40,41,36,41,42,36,42,43,36,43,44,44,45,46,47,48,49,49,50,51,51,52,53,51,53,54,51,54,55,51,55,56,56,57,58,59,60,61,61,62,63,63,64,65,63,65,66,63,66,67,63,67,68,68,69,70,71,72,73,71,73,74,71,74,75,71,75,76,71,76,77,71,77,2,71,2,3,3,5,7,7,9,14,7,14,16,7,16,18,36,44,46,36,46,47,47,49,51,47,51,56,47,56,58,47,58,59,61,63,68,61,68,70,61,70,71,61,71,3,61,3,7,61,7,18,19,36,47,19,47,59,59,61,18,59,18,19],"w":217.881,"d":173.609,"h":22,"floors":4,"pitch":4.4,"bays":3.56,"features":[],"palette":["eedbb0","a84536","b37850","414955","fef1d4"]};
function build(out, level) {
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
  const cap = [1e3, 4e3, 16e3, 64e3][L];
  let used = 0;
  const sink = out;
  out = { addQuad(...a) {
    used += 2;
    sink.addQuad(...a);
  }, addTriangle(...a) {
    used++;
    sink.addTriangle(...a);
  } };
  function room(n = 12) {
    return used + n <= cap;
  }
  const { rings, faces, w, d, h, floors, features, palette, pitch, bays } = layout;
  const [body, roof, accent, glass, trim] = palette;
  const pts = rings.flat();
  // Use only points inside the mapped plan. Rise follows the clearance to its edges.
  const ridgeNodes=[[-97.41875,1.51421,38.7555],[-93.5091,1.89648,47.0191],[-71.73935,0.29026,35.02355],[-71.6505,0.24855,28.98135],[-75.2047,0.60183,11.65445],[-73.07215,0.68477,-9.8487],[-71.82815,1.26536,-7.3607],[-68.2739,0.89404,-9.1378],[-61.3876,2.54957,5.30125],[-41.4839,0.27035,14.4534],[-35.97485,0.47748,16.58595],[-30.4657,0.3321,-18.60095],[-31.17655,0.53496,-22.24405],[-30.91,0.74059,-23.9323],[-29.93255,1.11216,-25.976],[-28.15545,1.60893,-27.75315],[-26.5116,2.00288,-28.6861],[-25.00105,2.33499,-29.21925],[-23.26835,2.64724,-29.08595],[-21.5801,2.93888,-28.8194],[-19.40315,3.25239,-27.79755],[-18.47015,3.35748,-27.04225],[-17.7593,3.40049,-26.06485],[-17.2706,3.38139,-24.8653],[-16.2043,3.52146,-25.39845],[-2.8315,3.52494,2.9022],[9.65275,0.68226,-3.0067],[38.97525,3.60936,-51.87745],[52.1259,3.71166,-26.46465],[67.2314,0.36283,-34.0174],[73.05145,2.66846,-21.71085],[58.92335,3.55517,-14.42465],[65.43785,3.53868,-2.42425],[71.5853,3.57759,8.90005],[75.8948,3.63767,15.5198],[32.62195,0.59996,38.7112],[44.79515,0.56039,72.3876],[38.88625,0.49726,81.22875],[37.77555,1.05573,78.7852],[34.9766,0.68477,80.0736],[33.5549,0.96798,77.2302],[6.1429,0.39296,50.61785],[-29.97705,0.41443,33.69075],[-31.4876,0.39455,39.9995],[-36.33025,2.52512,62.96875],[-42.63905,2.52691,49.46265],[-44.54945,2.10317,50.3068],[-45.2603,2.15809,48.8851],[-61.2988,0.4563,53.4612],[-81.33585,1.7225,69.5885],[-84.7568,1.864,62.52445],[-88.22215,1.08174,64.035],[-92.48725,2.4277,55.06055],[-89.6883,2.1573,53.77215],[-80.6694,1.61489,51.59515],[-74.1829,1.61489,48.57405],[-71.42835,0.33185,32.7577],[-57.5224,3.17479,20.3623],[-55.301,2.80629,20.8066],[-52.01335,2.47943,22.49485],[41.1966,1.6344,-10.55945],[28.0015,1.6344,-4.2951],[31.2891,1.20439,42.2654],[21.3817,3.142,43.5538],[3.8771,3.49844,15.65305],[-5.0085,1.47066,19.65155],[-44.5939,2.63831,45.553],[-47.5261,2.58026,44.5756],[-53.8349,1.6947,47.5078],[-51.1692,3.75113,37.73365],[-51.08035,4,31.69145],[-31.7542,0.87065,27.4708],[0.76715,3.68763,9.8774],[-23.35725,1.333,20.93995],[-30.91005,1.3365,24.49415],[-101.224733,1.00947,37.881733],[-93.109233,1.26432,40.784367],[-72.642733,0.19351,34.179433],[-72.257667,0.1657,28.5815],[-78.2406,0.40122,7.4338],[-75.9896,0.45651,-9.6858],[-70.243567,0.84357,-10.3374],[-67.044733,0.59603,-9.863467],[-60.084367,1.69971,-1.422167],[-41.069233,0.18023,13.8018],[-35.678667,0.31832,15.4012],[-35.767433,0.2214,-28.1678],[-35.2343,0.57804,-30.951933],[-35.5305,0.85037,-34.506167],[-34.701167,1.23517,-36.994133],[-32.8648,1.81406,-39.541367],[-30.584167,2.40788,-41.3481],[-28.481233,2.89191,-42.3255],[-26.319067,3.32149,-42.592067],[-24.038433,3.49043,-42.3255],[-21.461633,3.08063,-41.466567],[-19.388333,2.79493,-40.2818],[-18.292433,2.6911,-39.126667],[-17.492733,2.66959,-37.675367],[-16.456067,2.51353,-37.2311],[-6.83,2.34764,-18.719433],[10.408033,0.45484,-3.7916],[29.1863,2.40624,-58.645333],[48.4384,2.47776,-46.501667],[67.275833,0.24188,-34.594967],[81.2262,2.10178,-31.425767],[75.6875,1.77897,-18.363933],[70.611767,2.51269,-5.5062],[79.053067,2.51269,10.0436],[75.361667,2.48848,27.337633],[38.871467,0.39997,47.9522],[45.9799,0.37359,72.831867],[41.122467,0.33151,80.888133],[36.620433,0.70382,81.362033],[34.014,0.45652,80.591933],[31.200233,0.47095,79.555267],[10.822633,0.26197,60.421633],[-29.0737,0.27629,34.0906],[-30.554633,0.26303,40.6067],[-30.3473,1.70126,66.0491],[-41.9282,1.68341,60.5104],[-47.407667,1.40211,52.0691],[-49.155167,1.16316,51.684067],[-61.6246,0.3042,54.4386],[-77.559467,1.14833,70.8473],[-85.112233,1.24403,68.6259],[-89.7031,0.72116,64.923567],[-94.856733,1.48232,59.947633],[-95.834167,1.61847,53.105733],[-87.9556,1.4382,50.795467],[-77.618667,1.07659,47.330067],[-71.606067,0.22123,32.2542],[-64.7049,2.51791,12.439333],[-51.435767,1.87086,18.540767],[-47.763067,1.50422,19.962467],[62.892233,2.38506,4.620133],[33.836367,1.0896,-4.176633],[36.2354,1.2029,51.1214],[28.7419,2.8976,54.3498],[10.467233,2.59427,36.608233],[-7.126233,0.98044,20.6734],[-40.447267,1.75888,44.812533],[-51.1396,1.66631,47.863267],[-57.300267,1.12302,49.166467],[-59.729,1.89453,44.605167],[-57.892633,2.9955,34.060933],[-44.9493,2.7702,27.219033],[12.807133,1.31179,0.858533],[-9.199533,1.31078,16.822967],[-30.880433,0.58044,28.5519],[-26.467233,0.88867,20.051367]];
  const facets=[153,77,78,153,78,1,153,1,0,153,0,77,154,77,79,154,79,2,154,2,1,154,1,78,154,78,77,155,3,80,155,80,5,155,5,4,155,4,3,156,5,81,156,81,7,156,7,6,156,6,5,157,7,82,157,82,9,157,9,8,157,8,7,158,9,83,158,83,11,158,11,10,158,10,9,159,9,84,159,84,12,159,12,11,159,11,83,159,83,9,160,9,85,160,85,13,160,13,12,160,12,84,160,84,9,161,9,86,161,86,14,161,14,13,161,13,85,161,85,9,162,14,87,162,87,16,162,16,15,162,15,14,163,16,88,163,88,18,163,18,17,163,17,16,164,19,89,164,89,21,164,21,20,164,20,19,165,19,90,165,90,22,165,22,21,165,21,89,165,89,19,166,19,91,166,91,23,166,23,22,166,22,90,166,90,19,167,19,92,167,92,24,167,24,23,167,23,91,167,91,19,168,19,93,168,93,25,168,25,24,168,24,92,168,92,19,169,19,94,169,94,26,169,26,25,169,25,93,169,93,19,170,19,95,170,95,27,170,27,26,170,26,94,170,94,19,171,19,96,171,96,28,171,28,27,171,27,95,171,95,19,172,19,97,172,97,29,172,29,28,172,28,96,172,96,19,173,19,98,173,98,30,173,30,29,173,29,97,173,97,19,174,19,99,174,99,31,174,31,30,174,30,98,174,98,19,175,19,100,175,100,32,175,32,31,175,31,99,175,99,19,176,19,101,176,101,33,176,33,32,176,32,100,176,100,19,177,19,102,177,102,34,177,34,33,177,33,101,177,101,19,178,19,103,178,103,35,178,35,34,178,34,102,178,102,19,179,19,104,179,104,36,179,36,35,179,35,103,179,103,19,180,36,105,180,105,38,180,38,37,180,37,36,181,36,106,181,106,39,181,39,38,181,38,105,181,105,36,182,36,107,182,107,40,182,40,39,182,39,106,182,106,36,183,36,108,183,108,41,183,41,40,183,40,107,183,107,36,184,36,109,184,109,42,184,42,41,184,41,108,184,108,36,185,36,110,185,110,43,185,43,42,185,42,109,185,109,36,186,36,111,186,111,44,186,44,43,186,43,110,186,110,36,187,44,112,187,112,46,187,46,45,187,45,44,188,47,113,188,113,49,188,49,48,188,48,47,189,49,114,189,114,51,189,51,50,189,50,49,190,51,115,190,115,53,190,53,52,190,52,51,191,51,116,191,116,54,191,54,53,191,53,115,191,115,51,192,51,117,192,117,55,192,55,54,192,54,116,192,116,51,193,51,118,193,118,56,193,56,55,193,55,117,193,117,51,194,56,119,194,119,58,194,58,57,194,57,56,195,59,120,195,120,61,195,61,60,195,60,59,196,61,121,196,121,63,196,63,62,196,62,61,197,63,122,197,122,65,197,65,64,197,64,63,198,63,123,198,123,66,198,66,65,198,65,122,198,122,63,199,63,124,199,124,67,199,67,66,199,66,123,199,123,63,200,63,125,200,125,68,200,68,67,200,67,124,200,124,63,201,68,126,201,126,70,201,70,69,201,69,68,202,71,127,202,127,73,202,73,72,202,72,71,203,71,128,203,128,74,203,74,73,203,73,127,203,127,71,204,71,129,204,129,75,204,75,74,204,74,128,204,128,71,205,71,130,205,130,76,205,76,75,205,75,129,205,129,71,206,71,131,206,131,77,206,77,76,206,76,130,206,130,71,207,71,132,207,132,2,207,2,79,207,79,77,207,77,131,207,131,71,208,71,133,208,133,3,208,3,2,208,2,132,208,132,71,209,3,134,209,134,7,209,7,81,209,81,5,209,5,80,209,80,3,210,7,135,210,135,14,210,14,86,210,86,9,210,9,82,210,82,7,211,7,136,211,136,16,211,16,87,211,87,14,211,14,135,211,135,7,212,7,137,212,137,18,212,18,88,212,88,16,212,16,136,212,136,7,213,36,138,213,138,46,213,46,112,213,112,44,213,44,111,213,111,36,214,36,139,214,139,47,214,47,46,214,46,138,214,138,36,215,47,140,215,140,51,215,51,114,215,114,49,215,49,113,215,113,47,216,47,141,216,141,56,216,56,118,216,118,51,216,51,140,216,140,47,217,47,142,217,142,58,217,58,119,217,119,56,217,56,141,217,141,47,218,47,143,218,143,59,218,59,58,218,58,142,218,142,47,219,61,144,219,144,68,219,68,125,219,125,63,219,63,121,219,121,61,220,61,145,220,145,70,220,70,126,220,126,68,220,68,144,220,144,61,221,61,146,221,146,71,221,71,70,221,70,145,221,145,61,222,61,147,222,147,3,222,3,133,222,133,71,222,71,146,222,146,61,223,61,148,223,148,7,223,7,134,223,134,3,223,3,147,223,147,61,224,61,149,224,149,18,224,18,137,224,137,7,224,7,148,224,148,61,225,19,150,225,150,47,225,47,139,225,139,36,225,36,104,225,104,19,226,19,151,226,151,59,226,59,143,226,143,47,226,47,150,226,150,19,227,59,152,227,152,18,227,18,149,227,149,61,227,61,120,227,120,59,228,59,151,228,151,19,228,19,18,228,18,152,228,152,59];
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

  const panes = [], links = [];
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
  
  let budget = S(0, 132, 460, 1736);
  const totalFrontage = links.reduce((sum,edge)=>sum+edge.length,0)
  const stride = Math.max(bays,totalFrontage*floors*S(1,1,2,4)/Math.max(1,budget))
  
  if (L && !has("court")) for (const side of links) {
    const { length } = side;
    if (length < 1.65 || budget < floors * S(1, 1, 2, 4)) continue;
    const price = S(1, 1, 2, 4);
    const count = Math.max(1, Math.min(Math.floor(budget / floors / price), Math.round(length / stride)));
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
        panes.push({ side, center, y, width, ph });
        budget -= price;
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

  {
  // The visible facade follows the original exterior wall. All offsets are local metres.
  const tagged=k=>["pier","cornice"].includes(k),W=frontWidth,M=W*.5,sides=[-1,1];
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
