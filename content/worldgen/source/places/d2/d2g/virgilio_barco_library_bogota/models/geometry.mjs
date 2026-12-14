/** Salmona's curved brick library, roof terraces, sunken courts, and reflecting basins. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89, metallic: 0 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.14 },
  grass: { slot: 'foundation', localRef: 'palette:#83906e', roughness: 0.97, metallic: 0 },
  water: { slot: 'foundation', localRef: 'palette:#73928f', roughness: 0.28, metallic: 0.11 },
  glass: { slot: 'window', localRef: 'palette:#708482', roughness: 0.32, metallic: 0.14 },
};

const brick = rgb('c7967b');
const pale = rgb('d4a890');
const paving = rgb('ae8571');
const concrete = rgb('d0bda6');
const coping = rgb('cfbda9');
const guard = rgb('6e7772');
const lawn = rgb('82845f');
const water = rgb('647f7b');
const glass = rgb('6a7b78');
const base = -1.18;
const reading = [-0.5, -2.6];
const salaBogota = [23.5, -6.6];
const mainArc = [-3.31, -0.03];
const hallWing = [[-38.6,5.4],[-25,4.7],[-24.3,23.4],[-23.8,42.3],[-36.2,43.3]];
const entryWing = [[-1.3,11],[8.8,9.2],[19.9,11.1],[21.9,23.1],[21.3,42.7],[12.8,46.4],[3.2,40.4],[2.8,30.7]];
const innerCourt = [[-24.9,9.9],[-4.5,9.7],[-2.6,31.4],[1.4,42.4],[-23.3,44.4]];
const courtyardPool = [[-19.9,15],[-5,14.4],[-3.7,42.7],[-18.5,42.3]];
const roofGarden = [[21.4,12],[32,5.8],[44.5,21],[34,25.1],[24.3,25.3]];
const westernPlaza = [[-61.5,10.6],[-38.4,5.9],[-33.8,21],[-33.8,39],[-40.2,46.9],[-51.6,45.3]];
const westReflector = [[-58.55,20.8],[-54.1,20.36],[-53.7,34.7],[-57.93,35.42]];
const approach = [[-21.6,60.7],[-16.9,55.9],[-8.6,53.5],[-1.6,55.6],[1.5,61.8],[1.1,74.3],[-2.6,81.5],[-12.4,81.5],[-20.5,81.7],[-22.1,78.3]];

// The levels follow separate retaining sections, calibrated to the municipal surface controls.
export const outerBasins = [
  { start:-3.27, end:-2.25, inner:46.8, outer:62.1, y:1.89 },
  { start:-2.25, end:-1.15, inner:47.1, outer:61.4, y:1.84 },
  { start:-1.15, end:0.12, inner:47.4, outer:62.4, y:1.42 },
  { start:0.12, end:0.65, inner:45.0, outer:61.7, y:0.18 },
];

function position(center, angle, radius, y) {
  return [center[0]+radius*Math.cos(angle), y, center[1]+radius*Math.sin(angle)];
}

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0,3)), color);
}

function cap(out, slot, outline, level, color, hole) {
  const points = hole ? [...outline,...hole] : outline;
  const indices = earcut(points.flat(),hole?[outline.length]:undefined);
  for (let i=0;i<indices.length;i+=3) {
    const [a,b,c] = indices.slice(i,i+3).map((index)=>[points[index][0],level,points[index][1]]);
    if (normalFor(a,b,c)[1]>0) tri(out,slot,a,b,c,color);
    else tri(out,slot,a,c,b,color);
  }
}

function prism(out, outline, floor, top, slot, roofSlot, wallColor, roofColor, hole) {
  cap(out, roofSlot, outline, top, roofColor, hole);
  const area = outline.reduce((sum,[x,z],i)=>{
    const [u,v] = outline[(i+1)%outline.length];
    return sum+x*v-z*u;
  },0);
  const boundary = area<0 ? outline.toReversed() : outline;
  for (let i=0;i<boundary.length;i++) {
    const [x,z] = boundary[i], [u,v] = boundary[(i+1)%boundary.length];
    face(out, slot, [[x,floor,z],[x,top,z],[u,top,v],[u,floor,v]], wallColor);
  }
}

function band(out, center, inner, outer, arc, segments, floor, top, slot='brick', color=brick, deckColor=paving) {
  const [start,end] = arc;
  const height = typeof top === 'function' ? top : () => top;
  for (let i=0;i<segments;i++) {
    const f=i/segments,g=(i+1)/segments;
    const a=start+(end-start)*f,b=start+(end-start)*g;
    const ai=position(center,a,inner,height(f)), bi=position(center,b,inner,height(g));
    const ao=position(center,a,outer,height(f)), bo=position(center,b,outer,height(g));
    const lower=([x,,z])=>[x,floor,z];
    face(out, 'paving', [ai,bi,bo,ao], deckColor);
    face(out, slot, [lower(bo),lower(ao),ao,bo], color);
    face(out, slot, [lower(ai),lower(bi),bi,ai], color);
    if (i===0) face(out,slot,[lower(ao),lower(ai),ai,ao],color);
    if (i===segments-1) face(out,slot,[lower(bi),lower(bo),bo,bi],color);
  }
}

function glazing(out, center, radius, arc, bottom, top, segments) {
  const [start,end] = arc;
  for (let i=0;i<segments;i++) {
    const a=start+(end-start)*i/segments,b=start+(end-start)*(i+0.86)/segments;
    face(out,'glass',[position(center,b,radius,bottom),position(center,a,radius,bottom),
      position(center,a,radius,top),position(center,b,radius,top)],glass);
  }
}

function libraryRoof(out, detail) {
  const far=detail==='skyline';
  const mid=detail==='district';
  const segments=far?10:mid?24:42;
  band(out,reading,16.5,41.2,mainArc,segments,base,6.95,'brick',brick,paving);
  band(out,reading,18.7,37.4,[-3.28,-0.11],segments,6.89,9.31,'brick',pale,paving);
  band(out,reading,19.9,33.3,[-3.26,-0.18],segments,9.28,12.75,'brick',brick,paving);
  band(out,reading,15.5,24.8,[-3.13,-0.51],segments,12.68,12.97,'brick',pale,pale);
  if (!far) band(out,reading,9.4,15.2,[-2.86,-0.41],segments,9.66,10.06,'brick',brick,paving);
  band(out,salaBogota,5.9,17.2,[-1.97,1.97],segments,2.4,8.92,'brick',brick,paving);
  band(out,salaBogota,5.8,13.2,[-1.63,1.73],segments,8.86,10.42,'brick',pale,paving);
  band(out,[0,0],4.2,8.2,[0,2*Math.PI],far?12:segments,5.95,9.03,'brick',pale,concrete);
  band(out,[0,0],0.75,4.21,[0,2*Math.PI],far?8:segments,7.99,8.29,'base',concrete,concrete);
  if (far) return;
  band(out,reading,39.36,41.46,mainArc,segments,6.86,7.31,'brick',pale,concrete);
  band(out,reading,32.34,33.55,[-3.24,-0.38],segments,12.51,13.12,'brick',pale,concrete);
  band(out,reading,24.99,25.6,[-3.06,-0.44],segments,12.62,13.37,'brick',pale,concrete);
  band(out,reading,41.19,42.47,[-3.15,-0.02],segments,2.58,(f)=>3.12+3.52*f,'brick',brick,paving);
  glazing(out,reading,41.24,[-3.09,-0.12],3.16,6.62,mid?22:61);
  glazing(out,reading,37.46,[-3.05,-0.25],7.5,8.99,mid?19:45);
  glazing(out,salaBogota,17.3,[-1.66,1.78],4.03,7.86,mid?18:31);
}

export function basinBoundary({start,end,inner,outer},segments=16) {
  const arc=(radius)=>Array.from({length:segments+1},(_,i)=>{
    const [x,,z]=position(reading,start+(end-start)*i/segments,radius,0);
    return [x,z];
  });
  return [...arc(outer),...arc(inner).reverse()];
}

function pools(out, detail) {
  const far=detail==='skyline';
  for (const basin of outerBasins) {
    const {inner,outer,start,end,y}=basin;
    cap(out,'water',basinBoundary(basin,far?5:detail==='district'?11:20),y,water);
    if (far) continue;
    const segments=detail==='district'?10:19;
    band(out,reading,inner-0.55,inner,[start,end],segments,y-0.62,y+0.31,'brick',brick,concrete);
    band(out,reading,outer,outer+0.7,[start,end],segments,y-0.66,y+0.26,'brick',brick,concrete);
    const near=position(reading,end,inner,y+0.18), farEnd=position(reading,end,outer,y+0.18);
    beam(out,'paving',near,farEnd,0.57,0.39,paving);
    band(out,reading,outer+0.7,outer+3.16,[start,end],segments,y-0.45,y+0.02,'brick',brick,paving);
  }
  cap(out,'water',courtyardPool,3.65,water);
  const courtLeft=[[-24.9,9.9],[-19.8,10],[-18.5,42.3],[-23.3,44.4]];
  const courtRight=[[-5,9.7],[-4.5,9.7],[1.4,42.4],[-3.7,42.7]];
  prism(out,courtLeft,2.47,4.15,'brick','paving',brick,paving);
  prism(out,courtRight,2.47,4.16,'brick','paving',brick,paving);
  if (!far) {
    cap(out,'paving',[[...innerCourt[0]],[...innerCourt[1]],[-5,14.4],[-19.9,15]],4.11,paving);
    cap(out,'base',[[-10,29],[-13.2,31.1],[-11.7,27.8]],3.67,concrete);
    for (const z of [35.0,38.45,41.3])
      beam(out,'paving',[-18.5,3.66,z],[-4.24,3.66,z-0.05],0.45,0.25,paving);
  }
}

function pavingRamp(out, a, b, halfWidth, thickness, color) {
  const ox=halfWidth*(b[2]-a[2])/Math.hypot(b[2]-a[2],b[0]-a[0]);
  const oz=halfWidth*(a[0]-b[0])/Math.hypot(b[2]-a[2],b[0]-a[0]);
  const edge=([x,y,z],sign)=>[x+sign*ox,y,z+sign*oz];
  const lower=([x,y,z])=>[x,y-thickness,z];
  const al=edge(a,-1),ar=edge(a,1),bl=edge(b,-1),br=edge(b,1);
  face(out,'paving',[al,bl,br,ar],color);
  face(out,'brick',[lower(al),lower(bl),bl,al],brick);
  face(out,'brick',[lower(br),lower(ar),ar,br],brick);
  face(out,'brick',[lower(ar),lower(al),al,ar],brick);
  face(out,'brick',[lower(bl),lower(br),br,bl],brick);
}

function entrances(out, detail) {
  const far=detail==='skyline';
  prism(out,hallWing,base,7.64,'brick','paving',brick,paving);
  prism(out,entryWing,base,11.61,'brick','paving',pale,paving);
  prism(out,westernPlaza,-0.56,4.17,'brick','paving',brick,pale,westReflector);
  cap(out,'water',westReflector,3.97,water);
  prism(out,approach,0.66,1.33,'brick','paving',brick,paving);
  prism(out,roofGarden,0.58,1.2,'base','grass',concrete,lawn);
  prism(out,[[-24,39],[1.7,39.5],[8.6,49.1],[-20.9,52.5]],0.72,4.16,'brick','paving',brick,paving);
  prism(out,[[-24.7,9.9],[-24.36,2.5],[-18.1,-0.4],[-15.5,-10.3],[-1.5,-12.1],[9.3,-7.7],
    [17.8,3.1],[16.5,11.2],[7.9,13.4],[0.3,10.1]],1.75,4.14,'brick','paving',brick,paving);
  pavingRamp(out,[-51.3,4.17,11.17],[-22.77,7.65,5.62],2.44,0.56,paving);
  pavingRamp(out,[-72.5,2.05,11.9],[-58.8,4.17,11.17],2.85,0.53,pale);
  pavingRamp(out,[-21.1,1.37,64],[-22.0,4.16,45.35],1.63,0.69,paving);
  const steps=far?3:16;
  for (let i=0;i<steps;i++) {
    const from=52.5+i*9.4/steps, end=52.5+(i+1)*9.4/steps;
    box(out,'paving',[-16.5,1.25,from],[-4.0,4.12-(i+1)*2.71/steps,end],paving);
  }
  const centre=[46.2,29.5], arc=[-0.55,2.95];
  const n=far?8:detail==='district'?15:26;
  band(out,centre,3.6,15.7,arc,n,base,7.97,'brick',brick,paving);
  band(out,centre,5.1,14.25,arc,n,7.9,9.41,'brick',pale,paving);
  band(out,centre,6.7,10.8,arc,n,9.39,10.35,'brick',brick,paving);
  if (far) return;
  const gate=[[3.8,4.16,41.21],[15.65,4.16,45.77],[15.65,7.18,45.77],[3.8,7.18,41.21]];
  face(out,'glass',gate,glass);
  const detailCount=detail==='district'?4:9;
  for (let i=1;i<detailCount;i++) {
    const t=i/detailCount;
    const x=gate[0][0]+(gate[1][0]-gate[0][0])*t;
    const z=gate[0][2]+(gate[1][2]-gate[0][2])*t+0.07;
    beam(out,'trim',[x,4.16,z],[x,7.18,z],0.083,0.09,guard);
  }
  for (const z of [12,17.6,23.2,28.8,34.4,40])
    tube(out,'base',[-42.85,2.01,z],[-42.85,4.09,z],0.59,concrete,detail==='master'?12:8);
  beam(out,'trim',[-51.2,5.34,8.13],[-24.8,8.54,7.41],0.13,0.13,guard);
  box(out,'base',[-24.6,7.11,8.28],[1.55,7.68,9.78],concrete);
  for (const x of [-24.3,-19.6,-5.0,1.15])
    box(out,'brick',[x-0.33,4.13,8.37],[x+0.33,7.14,9.12],brick);
  face(out,'glass',[[-18.95,4.16,7.78],[-5.55,4.16,7.78],[-5.55,7.0,7.78],[-18.95,7.0,7.78]],glass);
  for (const x of [-16.72,-14.49,-12.26,-10.03,-7.8])
    beam(out,'trim',[x,4.16,7.81],[x,7.0,7.81],0.077,0.085,guard);
}

function build(out,detail) {
  libraryRoof(out,detail);
  pools(out,detail);
  entrances(out,detail);
}

export const buildModel=(out)=>build(out,'master');
export const buildDistrict=(out)=>build(out,'district');
export const buildSkyline=(out)=>build(out,'skyline');
