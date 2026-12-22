import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
  base:{slot:'foundation',graph:'concrete_plain',roughness:.93},
  limestone:{slot:'wall',graph:'stone_sandstone',roughness:.83},
  steps:{slot:'foundation',graph:'stone_travertine',roughness:.87},
  stage:{slot:'foundation',graph:'stone_granite',roughness:.84},
  detail:{slot:'trim',graph:'stone_marble',roughness:.86},
  rail:{slot:'trim',graph:'metal_painted',roughness:.77},
};
const tones=Object.fromEntries(Object.entries({
  floor:'d8cbb2',foot:'b3a48a',wall:'d5c4a8',light:'e8d9be',highlight:'efdfc4',
  tread:'e0d1b7',riser:'cbb99c',shadow:'a99b80',stage:'d8ceb9',
  ring:'bdaf92',metal:'8a8170',cream:'e5d3b7',sand:'dbc8a9',
}).map(([key,value])=>[key,rgb(value)]));
const {plinth,edgeGrade,stageCenter,stepToes,deck,footing,roofHeight}=controls;
const [ox,oz]=stageCenter;
const rad=d=>d*Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
const cross=([x,z],[a,b])=>x*b-z*a;
const diff=([x,z],[a,b])=>[x-a,z-b];
const point=([x,z],y)=>[x,y,z];
const up=[0,1,0];
const outerR=(a)=>[Math.sin(a),Math.cos(a)];
function radiusAt(a,ring=plinth) {
  const d=outerR(a);
  for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length],e=diff(q,p),o=[p[0]-ox,p[1]-oz];
    const div=cross(d,e);
    if(Math.abs(div)<1e-9)continue;
    const r=cross(o,e)/div,t=cross(o,d)/div;
    if(r>0&&t>=-1e-9&&t<=1+1e-9)return r;
  }
  throw new Error('The mapped seating envelope must contain the stage origin');
}
function polar(a,r,y){
  return [ox+Math.sin(a)*r,y,oz+Math.cos(a)*r];
}
function faceted(out,key,ps,tint,face){
  const n=normalFor(ps[0],ps[1],ps[2]);
  const aligned=n.reduce((s,c,i)=>s+c*face[i],0)>=0;
  quad(out,key,ps,aligned?n:n.map(v=>-v),tint);
}
const horizontal=([x,_,z])=>[x-ox,0,z-oz];
const inward=n=>n.map(v=>-v);
function polarQuad(out,mat,a,b,ar,br,cr,dr,ah,bh,ch,dh,tint,n){
  faceted(out,mat,[polar(a,ar,ah),polar(b,br,bh),polar(b,cr,ch),polar(a,dr,dh)],tint,n);
}
function band(out,mat,a,b,r,s,y,h,tint,n){
  polarQuad(out,mat,a,b,r(a),r(b),s(b),s(a),y,y,h,h,tint,n);
}
const flat=x=>()=>x;

function platform(out,tier){
  const edge=tier>1?edgeGrade:edgeGrade.filter((_,i)=>i%2===0);
  const y=.32;
  for(let i=0;i<edge.length;i++){
    const [x,level,z]=edge[i], [a,other,b]=edge[(i+1)%edge.length];
    const n=[x+a-2*ox,0,z+b-2*oz];
    const top0=Math.max(level+.10,.06),top1=Math.max(other+.10,.06);
    const q0=point([x,z],top0),q1=point([a,b],top1);
    const inset=([x,z])=>[ox+(x-ox)*.94,oz+(z-oz)*.94];
    faceted(out,'base',[point([x,z],footing),point([a,b],footing),q1,q0],tones.foot,n);
    const p0=point(inset([x,z]),y),p1=point(inset([a,b]),y);
    faceted(out,'steps',[q0,q1,p1,p0],tones.floor,up);
    const corner=[ox,y,oz];
    const normal=normalFor(p0,p1,corner);
    out.addTriangle('steps','stone-terrace',[p0,p1,corner],normal[1]>=0?normal:normal.map(v=>-v),
      [[p0[0],p0[2]],[p1[0],p1[2]],[ox,oz]],tones.floor);
  }
}

function circularStage(out,tier){
  const count=[18,32,48,72][tier],shell=flat(12.6),edge=flat(12.72);
  for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count,b=2*Math.PI*(i+1)/count;
    if(tier>0){
      band(out,'limestone',a,b,shell,shell,.33,deck-.10,tones.ring,horizontal(polar((a+b)*.5,12.6,0)));
      band(out,'detail',a,b,edge,edge,deck-.10,deck,tones.highlight,horizontal(polar((a+b)*.5,12.6,0)));
      band(out,'stage',a,b,edge,shell,deck,deck,tones.stage,up);
    }else band(out,'limestone',a,b,shell,shell,.32,deck,tones.ring,horizontal(polar((a+b)*.5,12.6,0)));
    const p=polar(a,12.6,deck),q=polar(b,12.6,deck),o=polar(a,0,deck);
    const n=normalFor(p,q,o);
    out.addTriangle('stage','circular-performance-deck',[p,q,o],n[1]>=0?n:n.map(v=>-v),
      [[p[0],p[2]],[q[0],q[2]],[o[0],o[2]]],tones.stage);
  }
}

const start=rad(63),finish=rad(297),fan=7,seatFoot=15.6,crest=12.65;
const upper=a=>radiusAt(a)-4.45;
function treadRadius(a,t){
  return lerp(seatFoot,upper(a),t);
}
function grandstand(out,tier){
  const rows=[3,8,17,30][tier],slices=[3,5,8,11][tier],arc=(finish-start)/fan;
  for(let wing=0;wing<fan;wing++){
    const from=start+wing*arc,to=from+arc;
    const gap=tier===0?0:rad(tier===1?1.4:1.20);
    for(let j=0;j<slices;j++){
      const a=lerp(from+gap,to-gap,j/slices),b=lerp(from+gap,to-gap,(j+1)/slices);
      const normal=inward(horizontal(polar((a+b)*.5,1,0)));
      for(let i=0;i<rows;i++){
        const lo=i/rows,hi=(i+1)/rows;
        const at=x=>r=>treadRadius(r,x);
        const y=lerp(.54,crest,lo), next=lerp(.54,crest,hi);
        const tint=(i===0||i%7===0)?tones.light:tones.tread;
        band(out,'steps',a,b,at(lo),at(hi),y,y,tint,up);
        band(out,'limestone',a,b,at(hi),at(hi),y,next,tones.riser,normal);
      }
      band(out,'steps',a,b,upper,a=>upper(a)+1.4,crest,crest,tones.light,up);
    }
    if(tier>=1&&wing>0){
      const n=tier>=2?rows*2:rows;
      for(let j=0;j<n;j++){
        const lo=j/n,hi=(j+1)/n,y=lerp(.54,crest,lo);
        band(out,'steps',from-gap,from+gap,r=>treadRadius(r,lo),r=>treadRadius(r,hi),y,y,tones.highlight,up);
        if(tier>=2)
          band(out,'limestone',from-gap,from+gap,r=>treadRadius(r,hi),r=>treadRadius(r,hi),
            y,lerp(.54,crest,hi),tones.riser,inward(horizontal(polar(from,1,0))));
      }
    }
  }
}

function archSection(out,a,b,base,height,top,depth,sides,tint) {
  const jamb=.17,at=radial=>radiusAt(radial)-depth,inner=radial=>at(radial)-1.05;
  const outerNormal=horizontal(polar((a+b)*.5,1,0));
  const d=height-base;
  for(let i=0;i<sides;i++){
    const lo=i/sides,hi=(i+1)/sides,left=lerp(a,b,lo),right=lerp(a,b,hi);
    const arch=t=>t<=jamb||t>=1-jamb
      ?base:base+d*(.52+.48*Math.sin(Math.PI*(t-jamb)/(1-2*jamb)));
    const cap0=arch(lo),cap1=arch(hi);
    polarQuad(out,'limestone',left,right,at(left),at(right),at(right),at(left),cap0,cap1,top,top,tint,outerNormal);
    polarQuad(out,'limestone',left,right,inner(left),inner(right),inner(right),inner(left),cap0,cap1,top,top,tones.shadow,inward(outerNormal));
    polarQuad(out,'detail',left,right,inner(left),inner(right),at(right),at(left),cap0,cap1,cap1,cap0,tones.light,[0,-1,0]);
    band(out,'detail',left,right,at,inner,top,top,tones.highlight,up);
  }
}
function drums(out,tier){
  const div=[16,22,27,32][tier],a0=start,a1=finish;
  for(let j=0;j<div;j++){
    const a=lerp(a0,a1,j/div),b=lerp(a0,a1,(j+1)/div);
    const n=horizontal(polar((a+b)*.5,1,0));
    const outer=r=>radiusAt(r)-.5;
    if(tier===0)band(out,'limestone',a,b,outer,outer,.21,crest,tones.wall,n);
    else{
      const sill=.30;
      archSection(out,a,b,sill,5.55,6.55,.52,tier>2?12:7,tones.wall);
      band(out,'steps',a,b,outer,outer,6.55,6.96,tones.cream,n);
      band(out,'limestone',a,b,outer,outer,6.96,11.65,tones.sand,n);
      band(out,'detail',a,b,outer,outer,11.65,12.7,tones.highlight,n);
      if(tier>=2)band(out,'detail',a,b,outer,r=>outer(r)-1.45,12.7,12.7,tones.light,up);
    }
    if(tier>=1){
      const high=j%7===0?roofHeight:18.0;
      if(j%2===0||tier>=2)archSection(out,a,b,crest,17.0,high,1.78,tier>2?11:6,tones.light);
      else band(out,'limestone',a,b,r=>outer(r)-1.2,r=>outer(r)-1.2,crest,15.2,tones.wall,n);
    }else{
      const high=j%5===0?roofHeight:17.9;
      band(out,'limestone',a,b,r=>outer(r)-.3,r=>outer(r)-.3,crest,high,tones.light,n);
    }
  }
}
function approach(out,tier){
  for(let group=0;group<2;group++){
    const line=stepToes.slice(group*5,group*5+5);
    const stepCount=tier===0?1:tier===1?3:6;
    for(let i=0;i<line.length-1;i++){
      const from=line[i],to=line[i+1];
      const direction=group===0?-1:1;
      const y=group===0?1.0:1.32;
      const dt=group===0?3.1:4.25;
      for(let j=0;j<stepCount;j++){
        const lo=j/stepCount,hi=(j+1)/stepCount;
        const move=(p,t,e)=>[p[0],lerp(p[1],y,e),p[2]+direction*dt*t];
        const a=move(from,lo,lo),b=move(to,lo,lo),c=move(to,hi,lo),d=move(from,hi,lo);
        faceted(out,'steps',[a,b,c,d],tones.tread,up);
        faceted(out,'limestone',[d,c,move(to,hi,hi),move(from,hi,hi)],tones.riser,[0,0,-direction]);
      }
    }
  }
}
function rails(out,tier){
  if(tier<2)return;
  const count=24;
  for(let i=0;i<count;i++){
    const a=lerp(start,finish,i/count),b=lerp(start,finish,(i+1)/count);
    const k=t=>upper(t)+.08;
    const v=horizontal(polar((a+b)*.5,1,0));
    band(out,'rail',a,b,k,k,13.25,13.32,tones.metal,v);
  }
}
function build(out,tier){
  platform(out,tier);
  circularStage(out,tier);
  grandstand(out,tier);
  drums(out,tier);
  approach(out,tier);
  rails(out,tier);
}
export const buildSkyline=outward(out=>build(out,0));
export const buildDistrict=outward(out=>build(out,1), { maxTriangles: 4000 });
export const buildStreet=outward(out=>build(out,2));
export const buildCloseup=outward(out=>build(out,3));
