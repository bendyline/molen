import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import controls from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
  footing:{slot:'foundation',graph:'concrete_panel',roughness:.89},
  deck:{slot:'foundation',graph:'concrete_plain',roughness:.92},
  roof:{slot:'roof',graph:'metal_standing_seam',roughness:.68},
  frame:{slot:'trim',graph:'metal_painted',roughness:.72},
  metal:{slot:'trim',graph:'metal_stainless_beadblasted',roughness:.64},
  window:{slot:'window',graph:'window_grid',roughness:.58},
  glass:{slot:'window',localRef:'palette:#416276',name:'Blue charcoal arena curtain wall',roughness:.35,metallic:.12},
};
const c=Object.fromEntries(Object.entries({
  roof:'d9dfdc',trim:'e8edeb',back:'c8cdca',wall:'a4a6a5',concrete:'aeaeaa',landing:'c4c1b9',
  base:'a3a8aa',glass:'274d60',glassLight:'365a66',glassBright:'436773',door:'375363',silver:'b5c2ca',
  fascia:'465863',shadow:'394957',ivory:'e2e2d9',white:'e6edf0',
}).map(([key,value])=>[key,rgb(value)]));
const {siteGrade,entries,entranceDeck,footing,roofHeight}=controls;
const ring=siteGrade.map(([x,y,z])=>({p:[x,z],grade:y}));
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,f)=>a.map((n,i)=>lerp(n,b[i],f));
const up=[0,1,0], down=[0,-1,0];
const point=([x,z],r,y)=>[x*r,y,z*r];
function facing(out,slot,points,tint,wanted) {
  const n=normalFor(points[0],points[1],points[2]);
  const dot=n.reduce((d,x,i)=>d+x*wanted[i],0);
  quad(out,slot,points,dot>=0?n:n.map(v=>-v),tint);
}
const flat=y=>()=>y;
const visor=s=>19.5+1.6*s.p[1]/54;
const roofEdge=s=>visor(s)+1.22;
const low=s=>Math.min(entranceDeck-0.18,s.grade+1.26);
const terrace=s=>Math.max(s.grade+.05,Math.min(entranceDeck-.03,s.grade+.45));
const upperWall=s=>Math.min(entranceDeck+2.25,Math.max(s.grade+2.16,entranceDeck-.65));
function band(out,slot,a,b,r0,r1,h0,h1,tint,direction){
  facing(out,slot,[point(a.p,r0,h0(a)),point(b.p,r0,h0(b)),point(b.p,r1,h1(b)),point(a.p,r1,h1(a))],tint,direction);
}
function beam(out,a,b,width,tint) {
  const dx=b[0]-a[0],dz=b[2]-a[2],hyp=Math.hypot(dx,dz);
  const along=hyp>1e-8?[-dz/hyp*width,dx/hyp*width]:[width,0];
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const ring=p=>corners.map(([x,z])=>[p[0]+along[0]*x+along[1]*z,p[1],p[2]+along[1]*x-along[0]*z]);
  const start=ring(a),end=ring(b);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    const n=normalFor(start[i],end[i],end[j]);
    quad(out,'frame',[start[i],end[i],end[j],start[j]],n,tint);
  }
}
function bowl(out,tier){
  const ringSamples=tier===0?ring.filter((_,i)=>i%2===0):ring;
  const roofs=[2,3,5,8][tier];
  for(let i=0;i<ringSamples.length;i++) {
    const a=ringSamples[i], b=ringSamples[(i+1)%ringSamples.length];
    const outward=[a.p[0]+b.p[0],0,a.p[1]+b.p[1]];
    const publicFace=(a.p[1]+b.p[1])*.5>42;
    band(out,'footing',a,b,1,1,flat(footing),terrace,c.wall,outward);
    band(out,'deck',a,b,1,.865,terrace,low,c.landing,up);
    band(out,'footing',a,b,.865,.865,low,upperWall,c.concrete,outward);
    if(tier>=1) {
      const plinth=s=>lerp(low(s),upperWall(s),.53);
      band(out,'frame',a,b,.867,.867,plinth,s=>plinth(s)+.10,c.base,outward);
      const glassBand=s=>lerp(upperWall(s),visor(s),.50);
      band(out,'glass',a,b,.866,.874,upperWall,glassBand,i%4===0?c.glassBright:c.glass,outward);
      band(out,'glass',a,b,.874,.88,glassBand,visor,i%5===0?c.glassLight:c.glass,outward);
      band(out,'metal',a,b,.8805,.881,glassBand,s=>glassBand(s)+.12,c.silver,outward);
    } else {
      band(out,'glass',a,b,.866,.88,upperWall,visor,c.glass,outward);
    }
    band(out,'frame',a,b,.88,1.0,visor,visor,c.shadow,down);
    band(out,'metal',a,b,1,1,visor,roofEdge,c.trim,outward);
    if(tier>=2) band(out,'frame',a,b,.992,1, s=>visor(s)+.25,s=>visor(s)+.36,c.fascia,outward);
    const roofProfile=(s,r)=>lerp(roofHeight,roofEdge(s),Math.pow(r,2));
    for(let k=0;k<roofs;k++) {
      const r0=1-k*(.965/roofs),r1=1-(k+1)*(.965/roofs);
      band(out,'roof',a,b,r0,r1,s=>roofProfile(s,r0),s=>roofProfile(s,r1),i%7===0?c.back:c.roof,up);
    }
    const tip=[0,roofHeight,0];
    const ar=point(a.p,.035,roofProfile(a,.035)), br=point(b.p,.035,roofProfile(b,.035));
    const n=normalFor(ar,br,tip);
    out.addTriangle('roof','rooftop', [ar,br,tip],n[1]>=0?n:n.map(v=>-v),[[0,0],[0,1],[1,0]],c.roof);
    if ((tier>=1&&i%2===0)||(tier===0&&i%3===0)) {
      const floor=Math.max(a.grade+.18,low(a));
      beam(out,point(a.p,.93,floor),point(a.p,.974,visor(a)-.13),tier===0?.45:.34,c.white);
      if(tier>=2) {
        beam(out,point(a.p,.882,upperWall(a)+.035),point(a.p,.883,visor(a)-.05),.085,c.silver);
        if(publicFace){
          const doorBottom=entranceDeck+.05;
          const doorTop=doorBottom+3.25;
          const [left,right]=[.20,.81].map(t=>mix(a.p,b.p,t));
          facing(out,'window',[point(left,.876,doorBottom),point(right,.876,doorBottom),point(right,.876,doorTop),point(left,.876,doorTop)],c.door,outward);
        }
      }
    }
  }
}
function forecourt(out,tier){
  const top=entries.map(([x,,z,back])=>[x,entranceDeck,back-5.52]);
  const mid=entries.map(([x,,z,back])=>[x,entranceDeck,back]);
  for(let i=0;i<entries.length-1;i++){
    const [a,b]=[entries[i].slice(0,3),entries[i+1].slice(0,3)];
    const [p,q]=[mid[i],mid[i+1]];
    const [u,v]=[top[i],top[i+1]];
    facing(out,'deck',[p,q,v,u],c.landing,up);
    if(tier===0) facing(out,'deck',[a,b,q,p],c.landing,up);
    else {
      const steps=tier===1?3:5;
      for(let j=0;j<steps;j++){
        const f=j/steps, g=(j+1)/steps;
        const tread=(from,to,t,elevation)=>[lerp(from[0],to[0],t),lerp(from[1],to[1],elevation),lerp(from[2],to[2],t)];
        const t0=tread(a,p,f,f),t1=tread(b,q,f,f);
        const s0=tread(a,p,g,f),s1=tread(b,q,g,f);
        const r0=tread(a,p,g,g),r1=tread(b,q,g,g);
        facing(out,'deck',[t0,t1,s1,s0],c.landing,up);
        facing(out,'footing',[s0,s1,r1,r0],c.concrete,[0,0,1]);
      }
    }
  }
}
function build(out,tier){bowl(out,tier);forecourt(out,tier);}
export const buildSkyline=outward(out=>build(out,0), { grade: -14 });
export const buildDistrict=outward(out=>build(out,1), { grade: -14 });
export const buildStreet=outward(out=>build(out,2), { grade: -14 });
export const buildCloseup=outward(out=>build(out,3), { grade: -14 });
