import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick_flemish', slot: 'wall', roughness: .93 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: .88 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: .95 },
  roof: { graph: 'slate', slot: 'roof', roughness: .82 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: .71, metallic: .37 },
  glass: { localRef: 'palette:#414951', name: 'recessed historic glazing', slot: 'window', roughness: .55, baseColorFactor: [.28,.34,.37,1] },
  door: { localRef: 'palette:#474241', name: 'dark station joinery', slot: 'door', roughness: .77, baseColorFactor: [.31,.28,.26,1] },
};
const c = {
  brick: [.61,.314,.25], brickSun: [.70,.366,.29], brickDark: [.48,.25,.21],
  stone: [.87,.80,.66], light: [.95,.875,.74], blueStone: [.45,.47,.46],
  darkStone: [.35,.37,.38], roof: [.28,.327,.36], roofLight: [.37,.40,.42],
  roofShade: [.24,.28,.30], iron: [.32,.35,.36], brass: [.56,.51,.36],
  glass: [.43,.50,.54], door: [.48,.455,.43],
};
const fullTurn = Math.PI * 2;
const at = ([x,z],y) => [x,y,z];
const mix = (a,b,t) => a.map((n,i) => n+(b[i]-n)*t);
function face(out, role, points, color, up = false) {
  let normal = normalFor(points[0],points[1],points[2]);
  if (up && normal[1] < 0) {
    points = points.toReversed();
    normal = normalFor(points[0],points[1],points[2]);
  }
  if (points.length === 4) quad(out,role,points,normal,color);
  else out.addTriangle(role,'palette:#ffffff',points,normal,[[0,0],[1,0],[.5,1]],color);
}
function prism(out, part, role, low, high, color, cap = true) {
  const { ring, tri } = part;
  const signed = ring.reduce((sum,[x,z],i) => {
    const [u,v] = ring[(i+1)%ring.length];
    return sum+x*v-u*z;
  },0);
  for (let i=0; i<ring.length; i++) {
    const a = ring[i], b = ring[(i+1)%ring.length];
    const wall = [at(b,low),at(a,low),at(a,high),at(b,high)];
    face(out,role,signed>0?wall:wall.toReversed(),color);
  }
  if (cap) for (let i=0; i<tri.length; i+=3) {
    face(out,role,tri.slice(i,i+3).map(j=>at(ring[j],high)),color,true);
  }
}
function hip(out, x0,x1,z0,z1,eave,peak,setback,color=c.roof) {
  const z = (z0+z1)/2;
  const a=[x0,eave,z0], b=[x1,eave,z0], d=[x1,eave,z1], e=[x0,eave,z1];
  const A=[x0+setback,peak,z], B=[x1-setback,peak,z];
  face(out,'roof',[a,b,B,A],c.roofShade,true);
  face(out,'roof',[e,A,B,d],color,true);
  face(out,'roof',[a,A,e],color,true);
  face(out,'roof',[b,d,B],c.roofShade,true);
}
function gable(out,x0,x1,z0,z1,eave,peak,capOffset=.18) {
  const center = (x0+x1)/2;
  const a=[x0,eave,z0], b=[center,peak,z0], d=[x1,eave,z0];
  const A=[x0,eave,z1], B=[center,peak,z1], D=[x1,eave,z1];
  face(out,'roof',[[a[0]-.12,a[1],z0-capOffset],[A[0]-.12,A[1],z1+capOffset],[B[0],B[1],z1+capOffset],[b[0],b[1],z0-capOffset]],c.roofShade,true);
  face(out,'roof',[[b[0],b[1],z0-capOffset],[B[0],B[1],z1+capOffset],[D[0]+.12,D[1],z1+capOffset],[d[0]+.12,d[1],z0-capOffset]],c.roof,true);
  face(out,'wall',[a,b,d],c.brickDark);
  face(out,'wall',[D,B,A],c.brickSun);
}
function strip(out,p,x0,x1,y0,y1,role,color,depth=.045) {
  face(out,role,[p(x0,y0,depth),p(x1,y0,depth),p(x1,y1,depth),p(x0,y1,depth)],color);
}
const front=(x,z,slope=0)=>(u,y,d=0)=>[x+u,y,z+slope*u+d];
function frontSpan(x0,z0,x1,z1) {
  const slope=(z1-z0)/(x1-x0);
  return front(0,z0-x0*slope,slope);
}
function gableDressing(out,p,w,eave,peak) {
  tube(out,'stone',p(-w,eave,.023),p(0,peak,.023),.126,c.light,4);
  tube(out,'stone',p(0,peak,.023),p(w,eave,.023),.126,c.light,4);
}

const rear=(x,z)=>(u,y,d=0)=>[x-u,y,z-d];
function arch(out,p,w,low,spring,rise,detail,opening='glass',trim=.16) {
  const n = [4,6,12,18][detail];
  const inner = i => {
    const angle=Math.PI*i/n;
    return [-w*Math.cos(angle),spring+rise*Math.sin(angle)];
  };
  const color = opening==='door'?c.door:c.glass;
  if (spring>low+.015) strip(out,p,-w,w,low,spring,opening,color,.038);
  for (let i=1; i<=n; i++) {
    const [a,b]=inner(i-1),[u,v]=inner(i);
    face(out,opening,[p(0,spring-.007,.038),p(u,v,.038),p(a,b,.038)],color);
    face(out,'stone',[p(a,b,.088),p(u,v,.088),p(u*(1+trim/w),v+trim*Math.sin(Math.PI*i/n),.107),p(a*(1+trim/w),b+trim*Math.sin(Math.PI*(i-1)/n),.107)],i%3===0?c.light:c.stone);
  }
  if (spring>low+.015) {
    strip(out,p,-w-trim,-w,low,spring,'stone',c.stone,.092);
    strip(out,p,w,w+trim,low,spring,'stone',c.stone,.092);
    if (opening==='glass') strip(out,p,-w-.19,w+.19,low-.11,low,'stone',c.blueStone,.13);
  }
  if (detail<2) return;
  tube(out,'metal',p(0,low,.065),p(0,spring+rise-.06,.065),opening==='door'?.045:.041,c.iron,4);
  if (spring>low+.3) tube(out,'metal',p(-w,low+(spring-low)*.61,.064),p(w,low+(spring-low)*.61,.064),.041,c.iron,4);
  if (opening==='glass' && w>1.8) {
    for (const t of [-.72,-.45,.45,.72]) {
      const peak=spring+rise*Math.sqrt(1-t*t);
      tube(out,'metal',p(w*t,low,.069),p(w*t,peak-.05,.069),.048,c.iron,4);
    }
    const cross=spring+rise*.43;
    const span=w*Math.sqrt(1-.43*.43);
    tube(out,'metal',p(-span,cross,.069),p(span,cross,.069),.054,c.iron,4);
  }
}
function radial(out,x,z,profile,sides,slot,color) {
  const rings = profile.map(([radius,y]) => Array.from({length:sides},(_,i)=>{
    const angle=fullTurn*(i+.5)/sides;
    return [x+Math.sin(angle)*radius,y,z+Math.cos(angle)*radius];
  }));
  for (let j=1; j<rings.length; j++) for (let i=0; i<sides; i++) {
    const k=(i+1)%sides;
    face(out,slot,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],color);
  }
  for (let i=1; i<sides-1; i++) face(out,slot,[rings.at(-1)[0],rings.at(-1)[i],rings.at(-1)[i+1]],color,true);
}
function clock(out,p,y,detail) {
  const resolution=[8,12,18,24][detail];
  const q=(a,r,d)=>p(r*Math.cos(a),y+r*Math.sin(a),d);
  for (let i=0; i<resolution; i++) {
    const a=fullTurn*i/resolution,b=fullTurn*(i+1)/resolution;
    face(out,'stone',[p(0,y,.051),q(a,.72,.051),q(b,.72,.051)],c.light);
    face(out,'metal',[q(b,.72,.07),q(a,.72,.07),q(a,.85,.084),q(b,.85,.084)],c.iron);
  }
  if (detail<2) return;
  for (let i=0; i<12; i++) {
    const a=fullTurn*i/12;
    tube(out,'metal',q(a,.61,.092),q(a,.7,.092),.027,c.iron,4);
  }
  tube(out,'metal',p(0,y,.093),q(2.42,.40,.093),.047,c.iron,4);
  tube(out,'metal',p(0,y,.093),q(.47,.57,.093),.038,c.iron,4);
}
function dormer(out,x,z,y,detail,side=1) {
  const f=side>0?front(x,z):rear(x,z);
  const [frontZ,backZ]=side>0?[z-1.56,z]:[z,z+1.56];
  box(out,'wall',[x-.59,y,frontZ],[x+.59,y+.93,backZ],c.brick);
  gable(out,x-.69,x+.69,frontZ,backZ,y+.93,y+1.58,.1);
  arch(out,f,.33,y+.13,y+.78,.19,detail,'glass',.10);
}
function oldStation(out,detail) {
  box(out,'wall',[-33.7,5.48,-6.15],[-19.99,9.3,6.56],c.brick);
  hip(out,-33.64,-19.91,-6.19,6.62,9.3,13.4,2.9);
  box(out,'wall',[-29.98,5.49,-.38],[-22.59,9.72,6.535],c.brickSun);
  gable(out,-29.98,-22.59,1.87,6.58,9.72,13.27);
  hip(out,-48.66,-36.64,-5.84,3.83,5.51,8.49,2.68);
  hip(out,-19.86,-3.12,-5.94,3.81,5.52,8.54,3.04);
  box(out,'wall',[-36.41,5.12,-2.08],[-30.55,16.01,6.57],c.brick);
  for (const [y,h] of [[7.84,.34],[10.6,.34],[12.88,.29],[14.42,.19],[15.69,.35]]) {
    box(out,'stone',[-36.50,y,-2.17],[-30.46,y+h,6.66],y>15?c.light:c.stone);
  }
  const sides=[5,10,18,24][detail];
  radial(out,-33.48,2.245,[[3.03,15.97],[2.78,16.38],[2.09,17.41],[1.63,18.18],[1.68,18.62],[1.84,19.1],[1.76,19.85],[1.35,20.50],[.68,21.1],[.19,22.61],[.065,23.72]],sides,'roof',c.roof);
  radial(out,-33.48,2.245,[[.18,23.57],[.18,23.94],[.12,24.04],[.038,24.35]],8,'metal',c.iron);
  clock(out,front(-33.48,6.575),14.39,detail);
  if (detail>0) clock(out,rear(-33.48,-2.082),14.39,detail);
  const tower=front(-33.48,6.585);
  for (const u of detail>0?[-1.24,1.24]:[]) arch(out,(x,y,d)=>tower(x+u,y,d),.53,9.45,11.46,.55,detail);
  if (detail>1) for (const x of [-36.23,-30.73]) {
    for (const y of [.84,2.67,4.47,6.30,8.10,9.97,11.73,13.52]) {
      box(out,'stone',[x-.26,y,6.55],[x+.26,y+.47,6.665],c.light);
    }
  }
  const center=front(-26.1,6.63);
  arch(out,center,1.78,.43,3.1,1.72,detail,'door',.25);
  arch(out,center,1.57,6.11,8.22,1.59,detail,'glass',.24);
  for (const x of detail>0?[-29.1,-23.47]:[]) arch(out,front(x,6.641),.64,1.35,3.55,.64,detail);
  for (const [z,bays] of [[3.96,[-47.1,-43.3,-39.3,-17.2,-13.4,-9.6,-5.8]]]) {
    for (const x of detail>0?bays:[]) arch(out,front(x,z),.86,1.26,3.12,.86,detail,'glass',.17);
  }
  if (detail>0) {
    gableDressing(out,front(-26.28,6.61),3.56,9.73,13.18);
    for (const [z,x0,x1] of [[3.98,-49.25,-36.71],[3.987,-19.75,-3.02],[6.68,-30.25,-20.19]]) {
      for (const [y,h] of [[.58,.16],[4.12,.19],[5.14,.29]]) strip(out,front(0,z),x0,x1,y,y+h,'stone',c.stone);
    }
    for (const x of [-45.45,-40.95,-16.2,-8.5]) dormer(out,x,2.26,6.25,detail);
  }
}
function lantern(out,x,z,y,detail) {
  const sides=[5,8,16,20][detail];
  radial(out,x,z,[[1.63,y],[1.66,y+.29],[1.08,y+.48],[.93,y+.82]],sides,'roof',c.roof);
  radial(out,x,z,[[1.38,y+2.51],[1.4,y+2.68],[1.14,y+2.97],[.62,y+3.3],[.12,y+3.6]],sides,'roof',c.roofLight);
  for (let i=0; i<4; i++) {
    const a=fullTurn*(i+.5)/4;
    const p=(r,h)=>[x+Math.sin(a)*r,y+h,z+Math.cos(a)*r];
    tube(out,'metal',p(.87,.74),p(1.32,1.45),.135,c.iron,detail>0?5:4);
    tube(out,'metal',p(1.32,1.45),p(1.14,2.16),.135,c.iron,detail>0?5:4);
    tube(out,'metal',p(1.14,2.16),p(.81,2.62),.132,c.iron,detail>0?5:4);
  }
  radial(out,x,z,[[.11,y+3.53],[.10,y+3.91],[.21,y+4.01],[.17,y+4.24],[.038,y+4.52]],8,'metal',c.brass);
}
function hall(out,detail) {
  prism(out,plan.hall,'wall',5.56,6.84,c.brick);
  hip(out,1.52,10.65,-5.92,16.31,6.83,9.76,2.18);
  hip(out,26.85,40.13,-5.89,16.34,6.83,9.76,2.67);
  box(out,'wall',[8.4,6.76,-6.02],[28.34,12.56,16.39],c.brick);
  hip(out,8.28,28.46,-6.11,16.46,12.57,18.51,5.2);
  box(out,'wall',[12.11,6.72,11.62],[23.8,11.68,18.272],c.brickSun);
  gable(out,11.95,23.97,11.28,18.28,11.68,16.72,.10);
  lantern(out,18.04,5.4,18.41,detail);
  const faceOfHall=frontSpan(12.08,18.381,23.83,18.446);
  const p=(u,y,d)=>faceOfHall(u+17.97,y,d);
  for (const u of [-3.46,0,3.46]) {
    arch(out,(x,y,d)=>p(x+u,y,d),1.24,plan.step.threshold,3.18,.52,detail,'door',.26);
    if (detail>1) strip(out,p,u-1.08,u+1.08,3.17,3.29,'metal',c.iron,.148);
  }
  arch(out,p,4.93,5.18,5.65,4.5,detail,'glass',.35);
  for (const [y,h] of [[.75,.16],[3.85,.22],[4.77,.36],[10.34,.25],[11.17,.23]]) {
    strip(out,p,-5.76,5.76,y,y+h,'stone',c.light,.12);
  }
  for (const u of [-5.56,5.56]) {
    strip(out,p,u-.24,u+.24,.83,11.49,'stone',c.stone,.15);
    if (detail>1) for (const y of [1.2,2.4,3.58,4.79,5.99,7.19,8.4,9.60,10.80]) {
      strip(out,p,u-.38,u+.38,y,y+.31,'stone',c.light,.17);
    }
  }
  if (detail>0) {
    gableDressing(out,front(17.96,18.286),5.96,11.7,16.60);
    const wings = [
      [2.283,17.526,12.014,17.317,[3.58,6.25,8.39,10.51]],
      [23.888,17.240,33.636,17.297,[25.46,27.89,30.63,32.77]],
      [33.586,16.499,39.062,16.556,[35.47,37.49]],
      [39.14,6.809,48.33,6.898,[40.72,43.12,45.73,47.33]],
    ];
    for (const [x0,z0,x1,z1,bays] of wings) {
      const wing=frontSpan(x0,z0,x1,z1);
      for (const x of bays) arch(out,(u,y,d)=>wing(u+x,y,d),.62,1.26,3.59,.67,detail);
      const elevated=x1<40?[[6.49,.28]]:[];
      for (const [y,h] of [[.77,.14],[4.46,.18],[5.21,.23],...elevated]) {
        strip(out,wing,x0+.08,x1-.11,y,y+h,'stone',c.stone,.075);
      }
    }
    for (const x of [10.69,15.46,21.36,26.45]) dormer(out,x,12.81,13.42,detail);
    for (const x of [4.7,8.1,29.9,35.7]) dormer(out,x,12.9,7.56,detail);
  }
}
function remainingRoof(out,detail) {
  hip(out,-3.05,1.67,-5.99,16.25,5.58,8.51,1.93);
  hip(out,39.34,47.98,-6.02,6.66,5.55,8.79,2.66);
  if (detail===0) return;
  const rearBays = [-46,-42,-37.5,-34,-30.3,-26.4,-22.55,-18.64,-14.72,-10.8,-6.88,-2.96,1.5,5.5,9.7,13.72,18.1,22.5,26.82,31,35,39.2,43.4,46.8];
  for (const x of detail===1?rearBays.filter((_,i)=>i%2===0):rearBays) {
    arch(out,rear(x,-6.20),.68,1.17,3.39,.70,detail);
  }
  for (const x of [10.35,14.18,18.27,22.42,26.38]) arch(out,rear(x,-6.04),.72,7.27,9.77,.77,detail);
  for (const [x0,x1,y,z] of [[-49.6,48.23,4.76,-6.191],[8.39,28.36,11.61,-6.032],[-33.65,-20.06,8.77,-6.155]]) {
    strip(out,rear(0,z),-x1,-x0,y,y+.25,'stone',c.stone,.065);
  }
  if (detail>1) {
    for (const x of [-25.3,11.1,16.08,21.12,25.86]) dormer(out,x,-4.23,x<0?10.1:13.19,detail,-1);
    for (const [x,z,y] of [[-40.9,-3.5,8.03],[-20.72,-3.2,10.05],[2.7,-3.53,9.23],[31.28,-3.48,9.14],[43.3,-3.95,8.47]]) {
      box(out,'wall',[x-.38,y-1.55,z-.4],[x+.38,y,z+.4],c.brickDark);
      box(out,'stone',[x-.47,y,z-.49],[x+.47,y+.19,z+.49],c.stone);
    }
  }
}
function stairs(out) {
  const { threshold,front:start,edges } = plan.step;
  const n=2;
  for (let i=1; i<edges.length; i++) {
    const [x,z,y]=edges[i-1], [u,v,w]=edges[i];
    for (let j=0; j<n; j++) {
      const a=j/n,b=(j+1)/n;
      const A=mix([x,threshold,start],[x,y,z],a), B=mix([u,threshold,start],[u,w,v],a);
      const D=mix([u,threshold,start],[u,w,v],b), E=mix([x,threshold,start],[x,y,z],b);
      const topD=[D[0],B[1],D[2]], topE=[E[0],A[1],E[2]];
      face(out,'base',[A,B,topD,topE],c.blueStone,true);
      face(out,'base',[E,D,topD,topE],c.darkStone);
      const floor=Math.min(y,w)-.48;
      if (i===1) face(out,'base',[[x,floor,A[2]],[x,floor,E[2]],topE,A],c.darkStone);
      if (i===edges.length-1) face(out,'base',[[u,floor,D[2]],[u,floor,B[2]],B,topD],c.darkStone);
    }
  }
}
function station(out,detail) {
  prism(out,plan.whole,'base',plan.base,.58,c.darkStone,false);
  prism(out,plan.whole,'wall',.58,5.57,c.brick);
  oldStation(out,detail);
  hall(out,detail);
  remainingRoof(out,detail);
  stairs(out);
}
export const buildSkyline = out => station(out,0);
export const buildDistrict = out => station(out,1);
export const buildStreet = out => station(out,2);
export const buildCloseup = out => station(out,3);
