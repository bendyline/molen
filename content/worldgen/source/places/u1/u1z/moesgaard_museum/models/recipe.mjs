// Long grass-covered ramp over a wedge of glazing.
import { abox, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const site = {"id":"moesgaard_museum","title":"Moesgaard Museum","anchor":[10.22355645,56.08872817],"heading":68.265,"description":"Moesgaard’s rising lawn roof with a divided stair, pale concrete margins, recessed glass curtain walls and stepped facade bands.","estimates":["The southwest view places the high corner toward local negative X. Dimensions, stair spacing, roof access and secondary elevations are inferred within the existing mapped bounds."],"sources":[{"url":"https://qualla.com/a/moesgaard-museum-wp","license":"Qualla story overlay, textual facts","facts":"A museum of prehistory buried in a Jutland hillside, with a grass roof the public can climb, a reconstructed Viking stave church, and four kilometres of trail running down to the sea."},{"url":"https://www.openstreetmap.org/relation/12695640","license":"ODbL 1.0 © OpenStreetMap contributors. Qualla Protomaps z15, sequence 123645 on 2026-10-21. Per-element versions unavailable.","facts":"Plan control near the story, approximately 162 × 82 metres."}],"footprint":[162.33938593612393,81.8946185074249]};
const surfaces = { "stone": { "slot": "wall", "graph": "stone_ashlar", "roughness": 0.88, "metallic": 0 }, "roof": { "slot": "roof", "graph": "metal_painted", "roughness": 0.8, "metallic": 0.1 }, "trim": { "slot": "trim", "graph": "concrete_plain", "roughness": 0.83, "metallic": 0 } };

function build(out, level) {
  const L = level, S = (a, b, c, d) => [a, b, c, d][L], tau = 2 * Math.PI, cos = Math.cos, sin = Math.sin;
  const shade = (color, f = 1) => rgb(color).map((v) => Math.min(1, v * f));
  function box(x, y, z, w, h, d, c, slot = "stone") {
    abox(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], shade(c));
  }
  function profile(x, z, bands, c, n = 8, jitter = 0, slot = "stone", phase = 0) {
    const rings = bands.map(([y, a, b = a, u = 0, v = 0], j) => Array.from({ length: n }, (_, i) => {
      const t = phase + tau * i / n, k = 1 + jitter * (0.6 * sin(3 * t + x) + 0.3 * cos(5 * t - z) + 0.1 * cos(j + t * 2));
      return [x + u + a * k * cos(t), y, z + v + b * k * sin(t)];
    }));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < rings.length; j++) {
        const a = rings[j - 1], b = rings[j], v = shade(Array.isArray(c) ? c[(j - 1) % c.length] : c, 1 + jitter * cos(3 * i));
        tri(out, slot, a[i], b[i], b[k], v);
        tri(out, slot, a[i], b[k], a[k], v);
      }
      if (i > 0 && i < n - 1) {
        const a = rings[0], b = rings.at(-1);
        tri(out, slot, a[0], a[i], a[k], shade(Array.isArray(c) ? c[0] : c));
        tri(out, slot, b[0], b[k], b[i], shade(Array.isArray(c) ? c[(rings.length - 2) % c.length] : c));
      }
    }
  }
  function rock(x, y, z, a, h, b, c, n = S(5, 8, 11, 16), j = 0.14) {
    profile(x, z, [[y, a * 0.92, b * 0.87], [y + 0.52 * h, a, b], [y + 0.86 * h, a * 0.79, b * 0.8, a * 0.07], [y + h, a * 0.42, b * 0.36]], c, n, j);
  }
  function beam(p, q, r2, c, slot = "stone") {
    const [dx, dy, dz] = q.map((v2, i) => v2 - p[i]), d = Math.hypot(dx, dy, dz);
    if (d < 1e-5) return;
    const a = Math.atan2(dz, dx), u = [-sin(a), 0, cos(a)], v = [dy * cos(a) / d, -Math.hypot(dx, dz) / d, dy * sin(a) / d];
    const ring = (b) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => b.map((a2, i) => a2 + r2 * (s * u[i] + t * v[i])));
    const A = ring(p), B = ring(q);
    for (let i = 0; i < 4; i++) {
      let k = (i + 1) % 4;
      quad4(out, slot, A[i], A[k], B[k], B[i], rgb(c));
    }
    quad4(out, slot, ...A.reverse(), rgb(c));
    quad4(out, slot, ...B, rgb(c));
  }
  function hip(x, y, z, w, h, d, c, top = 0.54, over = 0.1) {
    const ring = (u, v, t) => [[-u, -v], [-u, v], [u, v], [u, -v]].map(([a, b]) => [a + x, t + y, b + z]);
    const A = ring(w / 2, d / 2, 0), B = ring(w / 2, d / 2, over), C = ring(w * top / 2, d * 0.09, h);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad4(out, "roof", A[i], A[j], B[j], B[i], shade(c, 0.79));
      quad4(out, "roof", B[i], B[j], C[j], C[i], rgb(c));
    }
    quad4(out, "roof", ...A.reverse(), rgb(c));
    quad4(out, "roof", ...C, rgb(c));
  }
  // Local -X is the high, northwestern end. Continuous sloped slabs keep
  // the roof and the raised margins joined at every viewing distance.
  const Y=x=>.19+14.96*(79-x)/158
  const concrete='c7c5bd', glazing='324658', seam='8d908b'
  function prism(x0,x1,z0,z1,lo,hi,c,slot='stone'){
    const ring=f=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]].map(([x,z])=>[x,f(x),z])
    const a=ring(lo),b=ring(hi)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      quad4(out,slot,a[j],a[k],b[k],b[j],shade(c,.91))
    }
    quad4(out,slot,...b,shade(c))
    quad4(out,slot,...a.reverse(),shade(c,.71))
  }
  prism(-75,65,-36.4,36.4,()=>-.64,x=>Y(x)-1.12,glazing)
  prism(-79,79,-38.5,38.5,x=>Y(x)-1.25,Y,concrete)
  const bands=S(2,6,16,32)
  for(let j=0;j<bands;j++){
    const z=-38+76*j/bands
    prism(-78.8,78.8,z,z+76/bands,Y,x=>Y(x)+.107,['687e50','6a8150','708354','708452'][j%4],'roof')
  }
  for(const z of [-38,-9,9,37.55]){
    prism(-79,79,z,z+.51,Y,x=>Y(x)+.56,concrete)
  }
  // Divided stair and paved approach to the upper terrace.
  prism(-78.9,79,-8.6,9,x=>Y(x)+.11,x=>Y(x)+.16,'cdcac2')
  const count=S(7,28,88,88)
  for(let k=0;k<count;k++){
    const width=157/count,x=-78+k*width
    box(x+width/2,Y(x+width)-.04,.18,width,.31+width*.095,16.94,'c5c2ba')
  }
  box(-52,Y(-52)-1,16,13,3.52,11,glazing)
  box(-52,Y(-52)+2.46,16,14,.51,12,concrete)
  for(let s of [-1,1]){
    const z=s*36.6
    box(-42,3.04,z,66,1.15,.69,concrete)
    box(-58,8.28,z,34,.77,.68,concrete)
    box(-41.3,3.4,z,1,5.65,.74,concrete)
    for(let j=0;j<10;j++){
      const x=-74+j*13.4
      box(x,-.49,s*36.97,.63,Y(x)-.62,.81,concrete)
    }
    if(!L)continue
    const bays=S(0,24,77,99)
    for(let j=0;j<bays;j++){
      const x=-74+j*136/bays
      box(x,-.12,s*36.44,.133,Y(x)-1.1,.18,'202a30')
      if(L>=2){
        for(let y=1.86;y<Y(x)-1.47;y+=2.25)box(x+.5*136/bays,y,s*36.46,136/bays,.082,.091,'222c35')
      }
      if(L===3){
        const dz=s*36.47
        box(x+.12,0,dz,.052,Y(x)-1.23,.076,'849198')
        for(let k=0;k<3;k++)box(x+.33+.34*k,0,dz-.061*s,.26,Y(x)-1.37,.041,k===0?'465965':'425565')
      }
    }
    const steps=S(0,9,20,36)
    for(let j=0;j<steps;j++){
      const x=-77+j*153/steps,Z=s*7.72
      beam([x,Y(x)+.26,Z],[x,Y(x)+1.43,Z],.056,seam)
      beam([x,Y(x)+1.43,Z],[x+153/steps,Y(x+153/steps)+1.43,Z],.056,seam)
    }
  }
  if(L>=2)for(let j=-23;j<=23;j++){
    const z=j*1.52
    box(-75.04,-.14,z,.22,13.68,.099,'27323c')
    for(let k=1;k<6;k++)box(-75.04,k*2.2,z,.17,.096,1.53,k%2?seam:concrete)
  }
  if(L===3)for(let j=0;j<88;j++){
    const x=-78+(j+.5)*157/88
    for(let s of [-1,1]){
      box(x,Y(x)+.31,s*4.24,.056,.098,8.38,'918d84')
      box(x,Y(x)+.32,s*7.71,.26,.12,.26,concrete)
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
