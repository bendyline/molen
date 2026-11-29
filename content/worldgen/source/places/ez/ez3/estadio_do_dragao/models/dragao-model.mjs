import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude, fbox, outwardRing, quad4, rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame, markedFootballPitch, mix, spectatorTier,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type:'json' };

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.96},
  wall:{slot:'wall',graph:'concrete_panel',roughness:.93},
  roof:{slot:'roof',graph:'membrane',roughness:.79},
  frame:{slot:'trim',graph:'metal_painted',roughness:.73},
  seats:{slot:'trim',graph:'metal_painted',roughness:.89},
  glass:{slot:'window',localRef:'palette:#d6e3e5',roughness:.43},
  turf:{slot:'foundation',localRef:'palette:#ffffff',roughness:.99},
  mark:{slot:'trim',localRef:'palette:#f1f3e9',roughness:.93},
};
const blue=['3c6294','42699f','36598d','4c6f9a','4774a6'].map(rgb);
const ivory=['d9d4bc','ddd9c4','d1cdb6','dedaca','dad5bf'].map(rgb);
const white=rgb('dadacf'), gray=rgb('aeb2a8'), light=rgb('c5c9bf');
const steel=rgb('ccd0c4'), slate=rgb('838e89'), shadow=rgb('747e7c'), glass=rgb('5b7481');
const underside=rgb('b7bcb2'), deck=rgb('929a91');
const frame=footballFrame(site),{p,xy}=frame;
const h=y=>site.fieldY+y;
const at=([u,v],y)=>p(u,y,v);
const opening=61.25;
const west=site.truss[1][0],east=site.truss[0][0];
const roofY=(u,v)=>39.13-2.9*Math.abs(u)/122-1.64*Math.abs(v)/121;

/** Intersect the mapped oval with one of the roof's straight panel lines. */
function limits(coordinate,axis){
  const ring=site.apron, other=1-axis, hit=[];
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    if((a[axis]>coordinate)===(b[axis]>coordinate))continue;
    hit.push(mix(a[other],b[other],(coordinate-a[axis])/(b[axis]-a[axis])));
  }
  return [Math.min(...hit),Math.max(...hit)];
}

function patch(out,slot,a,b,c,d,tint){
  if(Math.hypot(...a.map((x,i)=>x-b[i]))>.001&&Math.hypot(...b.map((x,i)=>x-c[i]))>.001)
    tri(out,slot,a,b,c,tint);
  if(Math.hypot(...a.map((x,i)=>x-c[i]))>.001&&Math.hypot(...c.map((x,i)=>x-d[i]))>.001&&Math.hypot(...a.map((x,i)=>x-d[i]))>.001)
    tri(out,slot,a,c,d,tint);
}

function cover(out,level){
  const steps=[7,15,23,31][level];
  const strips=[1,2,3,4][level];
  const pos=([u,v],dy=0)=>p(u,roofY(u,v)+dy,v);
  for(const [index,v] of [east,west].entries()){
    const [a,b]=limits(v,1);
    for(let i=0;i<steps;i++){
      const U=mix(a+.015,b-.015,i/steps),V=mix(a+.015,b-.015,(i+1)/steps);
      const p0=limits(U,0)[index],p1=limits(V,0)[index];
      for(let j=0;j<strips;j++){
        const s=j/strips,t=(j+1)/strips;
        const r=[[U,mix(v,p0,s)],[V,mix(v,p1,s)],[V,mix(v,p1,t)],[U,mix(v,p0,t)]];
        if(index===1)r.reverse();
        const tint=ivory[(i+3*j)%ivory.length];
        patch(out,'roof',...r.map(q=>pos(q)),tint);
        if(level>=1)patch(out,'roof',...r.slice().reverse().map(q=>pos(q,-.24)),underside);
        if(level>=2&&j===strips-1){
          const start=pos([U,v],-.48), end=pos([U,p0],-.69);
          beam(out,'frame',start,end,.14,.167,steel);
          if(level===3&&i%2===0)
            beam(out,'frame',pos([U,mix(v,p0,.27)],-.30),pos([U,mix(v,p0,.7)],-1.14),.092,.118,steel);
        }
      }
    }
  }
  for(const sign of [-1,1]){
    const index=sign<0?0:1, steps=[4,9,13,17][level];
    for(let i=0;i<steps;i++){
      const v=mix(east,west,i/steps), V=mix(east,west,(i+1)/steps);
      const a=limits(v,1)[index],b=limits(V,1)[index];
      const r=[[sign*opening,v],[sign*opening,V],[b,V],[a,v]];
      if(sign<0)r.reverse();
      patch(out,'roof',...r.map(q=>pos(q)),ivory[(3*i+1)%ivory.length]);
      if(level>=1)patch(out,'roof',...r.slice().reverse().map(q=>pos(q,-.25)),underside);
      if(level>=2)beam(out,'frame',pos([a,v],-.39),pos([sign*opening,v],-.57),.13,.16,steel);
    }
    const u=sign*opening;
    const fascia=[pos([u,east]),pos([u,west]),pos([u,west],-.53),pos([u,east],-.53)];
    if(sign<0)fascia.reverse();
    quad4(out,'frame',...fascia,steel);
  }
}

function trusses(out,mesh,level){
  for(const [v,a,b] of site.truss){
    const n=[4,10,16,22][level];
    const chord=(u,arch)=>p(u,roofY(u,v)+.54+(arch?1.1+5.03*Math.sin(Math.PI*(u-a)/(b-a)):0),v);
    for(let i=0;i<n;i++){
      const x=mix(a,b,i/n),y=mix(a,b,(i+1)/n);
      const A=chord(x,false),B=chord(y,false),C=chord(y,true),D=chord(x,true);
      beam(out,'frame',A,B,.34,.40,steel);
      beam(out,'frame',D,C,.32,.36,steel);
      beam(out,'frame',i%2===0?A:D,i%2===0?C:B,.18,.21,steel);
      if(level>=2){
        beam(out,'frame',A,D,.115,.12,light);
        const crossA=chord(mix(x,y,.5),true);
        beam(out,'frame',crossA,B,.104,.11,light);
        const q=chord(mix(x,y,.5),false);
        const dir=v>0?1:-1;
        beam(out,'frame',q,p(mix(x,y,.5),roofY(mix(x,y,.5),v+dir*10.0)-.18,v+dir*10.0),.12,.13,light);
      }
    }
  }
  for(const {id,outline,plan} of site.ext){
    if(id===1427108126||id===1427108127){
      const y=roofY(...plan[0])-.12;
      extrude(mesh,'wall',outline,h(y-.59),h(y+1.58),gray,{topSlot:'frame',topColor:slate});
      continue;
    }
    const u=plan.reduce((s,p)=>s+p[0]/plan.length,0);
    const v=plan.reduce((s,p)=>s+p[1]/plan.length,0);
    const peak=roofY(u,v)+3.25;
    extrude(mesh,'wall',outline,h(12.4),h(peak),light,{topSlot:'concrete',topColor:gray});
    if(level>=2){
      const ring=outwardRing(outline);
      for(const [i,a] of ring.entries()){
        const f=wallFace(a,ring[(i+1)%ring.length]);
        if(f.length<4.6)continue;
        fbox(out,'frame',f,.21,f.length-.24,h(peak-.64),h(peak-.42),.025,.143,slate);
      }
    }
  }
}

function publicDeck(out,level){
  const sections=site.sections.filter((_,i)=>i%[6,4,2,2][level]===0);
  const height=a=>Math.max(a.balcony,a.grade-site.fieldY+.14);
  for(const [i,a] of sections.entries()){
    const b=sections[(i+1)%sections.length], A=height(a),B=height(b);
    const a0=at(a.podium,A),b0=at(b.podium,B), a1=at(a.foot,a.balcony+.35),b1=at(b.foot,b.balcony+.35);
    patch(out,'concrete',a1,b1,b0,a0,i%4===1?gray:deck);
    patch(out,'wall',a0,b0,at(b.podium,Math.min(B-2.0,b.grade-site.fieldY-.4)),
      at(a.podium,Math.min(A-2.0,a.grade-site.fieldY-.4)),light);
    const y=roofY(...a.foot)-.23,Y=roofY(...b.foot)-.23;
    const a2=at(a.foot,y),b2=at(b.foot,Y);
    const A2=a2.map((v,k)=>k===1?v-3.25:v),B2=b2.map((v,k)=>k===1?v-3.25:v);
    patch(out,'wall',b1,a1,A2,B2,gray);
    patch(out,'roof',B2,A2,a2,b2,ivory[(i+3)%ivory.length]);
    if(level===0)continue;
    const f=wallFace(xy(...b.foot),xy(...a.foot)),w=f.length;
    if(w<2.6)continue;
    const grade=Math.max(a.balcony,b.balcony);
    fbox(out,'glass',f,.18,w-.22,h(grade+2.7),h(grade+5.86),.037,.129,glass);
    fbox(out,'frame',f,.02,w-.03,h(grade+6.02),h(grade+6.37),.04,.16,steel);
    if(level>=2){
      fbox(out,'wall',f,w*.39,w*.53,h(grade-.14),h(grade+9.4),.143,.63,light);
      fbox(out,'glass',f,.17,w-.18,h(grade+7.24),h(grade+9.22),.044,.123,glass);
      const step=level===2?4.7:3.8;
      const count=Math.max(1,Math.round(w/step));
      for(let j=0;j<count;j++){
        const u=w*(j+.58)/count;
        fbox(out,'frame',f,u-.084,u+.087,h(grade+2.65),h(grade+9.30),.13,.213,steel);
      }
    }
  }
}

function stands(out,level){
  spectatorTier(out,frame,{front:[58.67,37.8,8.29],back:[78.9,59.2,18.2],height:[.55,15.4],rows:31},blue,level);
  for(const side of ['v-','v+']){
    const basis=standFrame(site,side),{face,p}=basis;
    const span=side==='v-'?[-54.3,53.15]:[-53.3,54.1];
    const [a,b]=span;
    fbox(out,'concrete',face,a-.22,b+.22,h(15.13),h(16.2),60.4,67.2,gray);
    fbox(out,'glass',face,a,b,h(16.19),h(18.22),62.33,64.3,glass);
    straightTier(out,basis,{span,depth:[63.48,86.12],height:[18.21,30.52],rows:27},blue,level);
    const bench=[p(a,30.48,87.6),p(b,30.48,87.6),p(b,34.82,87.6),p(a,34.82,87.6)];
    quad4(out,'wall',...bench.slice().reverse(),gray);
    if(level>=2){
      const y=18.17;
      for(let x=a+2;x<b;x+=4.95)
        fbox(out,'frame',face,x-.08,x+.08,h(y-1.86),h(y+.12),62.12,62.39,steel);
    }
  }
  for(const sign of [-1,1]) {
    const F=wallFace(xy(sign*86.3,-12),xy(sign*86.3,12));
    fbox(out,'glass',F,.9,23.1,h(21.7),h(28.9),-.092,.15,shadow);
  }
}

function build(out,level){
  const mesh=withFootprintCaps(out);
  markedFootballPitch(out,mesh,frame,site,level);
  stands(out,level);
  publicDeck(out,level);
  cover(out,level);
  trusses(out,mesh,level);
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
export const buildMaster=buildCloseup;
