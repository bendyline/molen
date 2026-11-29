import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  cornice: { slot: 'trim', graph: 'brick_longformat', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  lattice: { slot: 'window', graph: 'wood_plain', roughness: 0.91 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const brick = rgb('ac9276');
const eave = rgb('a08d73');
const stone = rgb('aaa18e');
const tile = rgb('958a77');
const trim = rgb('9c836a');
const interior = rgb('6e736e');
const timber = rgb('796b5e');
const ornament = rgb('b4a186');
const { center, axis, cross, grade, foundation, outline, stages } = site;
const H = h => grade + h;
const xy = (u,v) => center.map((x,i) => x + axis[i]*u + cross[i]*v);
const corners = (width,depth) =>
  [[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]
    .map(([u,v])=>xy(u,v));
const vertex = ([x,z],y) => [x,H(y),z];

function band(out, A, B, h, top, slot, tint) {
  for (const [i, a] of A.entries()) {
    const j = (i+1)%A.length;
    quad4(out,slot,vertex(a,h),vertex(A[j],h),vertex(B[j],top),vertex(B[i],top),tint);
  }
}

function bay(out, F, index, bottom, top, level) {
  const c=F.length/2, r=1.29-index*.077;
  const start=bottom+(index===0?.77:1.08);
  const spring=start+(index===0?2.27:1.55-index*.035);
  const q = (u,y,d) => F.P(c+u,H(y),d);
  const arch=roundArch(r,[4,6,8,12][level]);
  fbox(out,'brick',F,0,c-r,H(bottom),H(top),-.82,0,brick);
  fbox(out,'brick',F,c+r,F.length,H(bottom),H(top),-.82,0,brick);
  fbox(out,'brick',F,c-r,c+r,H(bottom),H(start),-.83,0,brick);
  for(const [i,[u,h]] of arch.slice(0,-1).entries()){
    const [v,k]=arch[i+1],y=spring+h,z=spring+k;
    quad4(out,'brick',q(u,y,0),q(v,z,0),q(v,top,0),q(u,top,0),brick);
    quad4(out,'cornice',q(v,z,0),q(u,y,0),q(u,y,-.74),q(v,z,-.74),trim);
    quad4(out,'shadow',q(u,start,-.747),q(v,start,-.747),q(v,z,-.747),q(u,y,-.747),interior);
    if(level>=1)
      quad4(out,'cornice',q(u,y,.045),q(v,z,.045),q(v,z+.18,.045),q(u,y+.18,.045),eave);
  }
  if(level>=1){
    fbox(out,'stone',F,c-r-.17,c+r+.17,H(start-.22),H(start-.014),-.53,.26,stone);
    const width = index === 0 ? .14 : .079;
    for(const u of (level===1 ? [-.4,.4] : [-.72,-.37,0,.37,.72])){
      const h = spring + r*Math.sqrt(1-u*u)-.08;
      fbox(out,'lattice',F,c+r*u-width/2,c+r*u+width/2,H(start+.047),H(h),
        -.73,-.58,timber);
    }
    fbox(out,'lattice',F,c-r*.94,c+r*.94,H(spring-.115),H(spring-.034),-.73,-.56,timber);
  }
  if(level>=2){
    const count=index<3?4:2;
    for(let i=0;i<count;i++){
      const u=(i+.51)*F.length/count;
      if(Math.abs(u-c)<r+1.3)continue;
      fbox(out,'brick',F,u-.21,u+.21,H(bottom+.41),H(top-.22),-.015,.147,brick);
    }
  }
}

function story(out, mesh, {body, eave: cap}, index, level) {
  const ring = outwardRing(corners(body.width,body.depth));
  if (level <= 1) {
    extrude(mesh,'brick',ring,H(body.lo),H(body.hi),brick,{top:false});
    for (const [i, p] of ring.entries()) {
      const F=wallFace(p,ring[(i+1)%ring.length]), c=F.length/2, r=1.12-index*.071;
      const lo=H(body.lo+.72), hi=H(body.lo+3.27-index*.073);
      if (level === 0)
        quad4(out,'shadow',F.P(c-r,lo,.025),F.P(c+r,lo,.025),F.P(c+r,hi,.025),F.P(c-r,hi,.025),interior);
      else
        fan(out,'shadow',[F.P(c-r,lo,.033),F.P(c+r,lo,.033),
          ...roundArch(r,5).reverse().map(([x,y])=>F.P(c+x,hi-r+y,.033))],interior);
    }
  } else {
    for (const [i, p] of ring.entries())
      bay(out,wallFace(p,ring[(i+1)%ring.length]),index,body.lo,body.hi,level);
  }
  const A=outwardRing(corners(cap.width,cap.depth));
  const following=stages[index+1]?.body;
  const B=following?outwardRing(corners(following.width+.045,following.depth+.045))
    :outwardRing(corners(1.86,1.86));
  const h=cap.lo, top=cap.hi;
  band(out,A,ring,h,h-.012,'cornice',eave);
  if(!following){
    const curves=[[.0,1],[.11,.81],[.35,.53],[.63,.35],[.85,.22],[1,.166]];
    let prev=A, prevH=h;
    for(const [fraction,width] of (level<2?curves.filter((_,i)=>i%2===0||i===5):curves).slice(1)){
      const next=outwardRing(corners(cap.width*width,cap.depth*width));
      const y=h+(top-h)*fraction;
      band(out,prev,next,prevH,y,'roof',tile);
      prev=next;
      prevH=y;
    }
  }else{
    band(out,A,A,h,h+.24,'cornice',eave);
    band(out,A,B,h+.24,top,'brick',brick);
  }
  if(level>=1)for(const [i,p] of A.entries()){
    const F=wallFace(p,A[(i+1)%A.length]);
    for(const [offset,width] of (level===1 ? [[.08,.15],[.41,.16]] : [[.08,.15],[.35,.15],[.63,.13]])){
      fbox(out,'cornice',F,.025,F.length-.025,H(h-offset),H(h-offset+width),-.78,-.07,eave);
    }
    if(level===3){
      const step=F.length/Math.max(1,Math.round(F.length/1.83));
      for(let x=step*.5;x<F.length-.21;x+=step)
        fbox(out,'cornice',F,x-.20,x+.20,H(h-.69),H(h-.51),-.79,-.112,trim);
    }
  }
  if(!following)
    extrude(mesh,'cornice',B,H(top-.13),H(top+.04),eave);
}

function crown(out, level) {
  const rings=[[58.36,1.07],[59.19,1.17],[59.64,.81],[60.38,.96],[61.12,.83],
    [61.32,.66],[61.82,.70],[62.18,.64],[62.74,.42],[63.18,.22],[63.44,.095],[64.10,0]];
  lathe(out,'stone',center,(level===0?rings.filter((_,i)=>i%2===0||i===rings.length-1):rings)
    .map(([y,r])=>[H(y),r,r]),[6,8,12,14][level],ornament);
}

function draw(out, level) {
  const mesh=withFootprintCaps(out);
  extrude(mesh,'stone',outline,foundation,H(.24),stone);
  const south=wallFace(outline[3],outline[2]);
  for(let k=0;k<3;k++){
    const w=south.length/2;
    fbox(out,'stone',south,w-2.96,w+2.96,H(-.56),H(.245-k*.13),-.25,.44+.35*k,stone);
  }
  for(const [index, tier] of stages.entries())
    story(out,mesh,tier,index,level);
  crown(out,level);
}

export const buildSkyline = out => draw(out,0);
export const buildDistrict = out => draw(out,1);
export const buildStreet = out => draw(out,2);
export const buildCloseup = out => draw(out,3);
export const buildMaster = buildCloseup;
