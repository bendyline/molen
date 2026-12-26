/** Original CCU6 auditorium, from the plaza fascia to the lower auditorium service wings. */
import {abox,quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {outer,hall,service,stage,grounded,fronts,roofPanels,joinZ,top} from './retained-plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.89},
  whiteWall:{slot:'wall',graph:'plaster_lime',roughness:.85},
  roof:{slot:'roof',graph:'membrane',roughness:.92},
  trim:{slot:'trim',graph:'metal_painted',roughness:.55,metallic:.16},
  vents:{slot:'trim',graph:'metal_standing_seam',roughness:.64,metallic:.18},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.35,metallic:.27},
};
const pale=rgb('e2dfd6'), band=rgb('eceae4'), retaining=rgb('b7b3a8'), steps=rgb('b3b2a8');
const inner=rgb('dcb497'), shade=rgb('35322f'), pipe=rgb('6d7980'), roof=rgb('d2d1c3'), serviceRoof=rgb('babbb5'), trim=rgb('575e61');
const cap=rgb('d4d0c8'), door=rgb('50626c'), backWall=rgb('cbcbbf'), sign=rgb('2c4f9c');
const glass=['8797a1','8d9da6','82939d','8a9ba3','8596a0'].map(rgb);
// Heights and depth of the front, read from an open photograph fitted to the mapped arc (reference-rights/open-review.md).
const hallTop=20.4, fasciaFoot=15, glassTop=13.2, porchCeiling=19.4, terrace=1.7, porch=9.2, serviceTop=7.55;
const frontByIndex=new Map(fronts.map(front=>[front.i,front]));
const edges=hall.map((a,i)=>wallFace(a,hall[(i+1)%hall.length]));
const P=([x,z],y)=>[x,y,z];
const grade=([x,y,z],raise)=>[x,y+raise,z];
function panel(out,F,s,a,b,y0,y1,depth,color){
  if(b-a<.008)return;
  quad4(out,s,F.P(a,y0,depth),F.P(b,y0,depth),F.P(b,y1,depth),F.P(a,y1,depth),color);
}

function foundation(out,tier){
  for(const [i,entries] of grounded.entries()){
    const selected=tier===0?entries.filter((_,n)=>n===0||n===entries.length-1||n%3===0):entries;
    const F=wallFace(outer[i],outer[(i+1)%outer.length]);
    const streetEdge=(outer[i][1]+outer[(i+1)%outer.length][1])*.5>36&&F.normal[1]>.3;
    for(let j=0;j<selected.length-1;j++){
      const a=selected[j],b=selected[j+1];
      const lowEdge=p=>[p[0],streetEdge?p[1]+.025:.83,p[2]];
      quad4(out,'concrete',grade(a,-.59),grade(b,-.59),lowEdge(b),lowEdge(a),retaining);
    }
  }
}

/** The front arc without its small mapped jog, with the plaza level at each corner. */
const arcIndex=[15,0,1,2,3,5,6,7,8,9,10];
const arc=arcIndex.map(i=>hall[i]);
const groundAt=arcIndex.map(i=>{
  const start=fronts.find(front=>front.i===i);
  return start?start.columns[0][1]:fronts.find(front=>front.i===i-1).columns.at(-1)[1];
});
const sideEnds=[hall[14],hall[11]];
/** Corner k of the arc moved `d` toward the hall; the two ends slide along the side walls. */
function setBack(k,d){
  const unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l];};
  const inward=([x,z])=>[z,-x];
  const last=arc.length-1,p=arc[k];
  if(k===0||k===last){
    const along=unit(p,sideEnds[k===0?0:1]);
    const n=inward(k===0?unit(arc[0],arc[1]):unit(arc[last-1],arc[last]));
    const s=d/(along[0]*n[0]+along[1]*n[1]);
    return [p[0]+along[0]*s,p[1]+along[1]*s];
  }
  const n=inward(unit(arc[k-1],p)),v=inward(unit(p,arc[k+1]));
  const s=d/(1+n[0]*v[0]+n[1]*v[1]);
  return [p[0]+(n[0]+v[0])*s,p[1]+(n[1]+v[1])*s];
}
/** The front: a broad stair, a terrace, tall curved glazing far behind, and a white band hanging before it. */
function porchFront(out,tier){
  const last=arc.length-2;
  for(let k=0;k<=last;k++){
    const length=Math.hypot(arc[k+1][0]-arc[k][0],arc[k+1][1]-arc[k][1]);
    const at=(r,y,d)=>{
      const a=setBack(k,d),c=setBack(k+1,d);
      return [a[0]+(c[0]-a[0])*r,y,a[1]+(c[1]-a[1])*r];
    };
    const upright=(slot,r0,r1,y0,y1,d,color)=>quad4(out,slot,at(r0,y0,d),at(r1,y0,d),at(r1,y1,d),at(r0,y1,d),color);
    const flat=(slot,r0,r1,y,d0,d1,color)=>quad4(out,slot,at(r0,y,d0),at(r1,y,d0),at(r1,y,d1),at(r0,y,d1),color);
    const start=k===0?.8/length:0,end=k===last?1-.8/length:1;
    // Stair and terrace.
    const risers=tier===0?2:tier===1?4:9;
    const low=groundAt[k]+(groundAt[k+1]-groundAt[k])*start,high=groundAt[k]+(groundAt[k+1]-groundAt[k])*end;
    for(let j=0;j<risers;j++){
      const f=j/risers,g=(j+1)/risers,near=.06+3.2*f,far=.06+3.2*g;
      const y=(ground,t)=>ground+(terrace-ground)*t;
      const foot=j===0?-.13:0;
      quad4(out,'concrete',at(start,y(low,f)+foot,near),at(end,y(high,f)+foot,near),at(end,y(high,g),near),at(start,y(low,g),near),retaining);
      quad4(out,'concrete',at(start,y(low,g),near),at(end,y(high,g),near),at(end,y(high,g),far),at(start,y(low,g),far),steps);
    }
    flat('concrete',start,end,terrace,3.26,porch,steps);
    // Glazing with its two dark beams, joints and round columns.
    const bays=Math.max(1,Math.round(length/(tier<2?8.4:2.1)));
    for(let j=0;j<bays;j++){
      const r0=start+(end-start)*j/bays,r1=start+(end-start)*(j+1)/bays;
      upright('glass',r0,r1,terrace,glassTop,porch,glass[(k*2+j)%glass.length]);
      if(tier<2)continue;
      if(j>0)upright('trim',r0-.03/length,r0+.03/length,terrace,glassTop,porch-.05,cap);
      if(j%4===1)upright('glass',r0+.2/length,r1-.2/length,terrace,terrace+2.4,porch-.08,door);
    }
    upright('trim',start,end,terrace+2.9,terrace+3.9,porch-.14,shade);
    if(tier>=2)for(const y of [7.9,10.4])upright('trim',start,end,y-.03,y+.03,porch-.05,cap);
    const pipes=Math.round(length/8.4);
    if(tier>0)for(let j=0;j<pipes;j++){
      const r=start+(end-start)*(j+.5)/pipes;
      upright('trim',r-.28/length,r+.28/length,terrace+3.9,glassTop-.5,porch-.1,pipe);
    }
    upright('trim',start,end,glassTop-.5,glassTop,porch-.14,shade);
    // The painted wall over the glass, the open dark ceiling, and the hanging band.
    flat('trim',start,end,glassTop,porch-.4,porch,shade);
    upright('whiteWall',start,end,glassTop,porchCeiling,porch-.4,inner);
    flat('trim',start,end,porchCeiling,.45,porch-.4,shade);
    upright('whiteWall',0,1,fasciaFoot,hallTop,0,band);
    flat('whiteWall',start,end,fasciaFoot,0,.45,inner);
    quad4(out,'trim',at(end,fasciaFoot,.45),at(start,fasciaFoot,.45),at(start,porchCeiling,.45),at(end,porchCeiling,.45),shade);
    if(tier>=2)for(let j=0;j<pipes;j++){
      const r=start+(end-start)*(j+.5)/pipes,w=.14/length;
      for(const side of [-1,1]){
        const x=r+side*w,face=[at(x,porchCeiling,.45),at(x,porchCeiling,porch-.4),at(x,porchCeiling-1.5,porch-.4)];
        tri(out,'trim',...(side<0?face:face.toReversed()),shade);
      }
      quad4(out,'trim',at(r+w,porchCeiling,.45),at(r-w,porchCeiling,.45),at(r-w,porchCeiling-1.5,porch-.4),at(r+w,porchCeiling-1.5,porch-.4),shade);
    }
    // White end walls close the porch.
    for(const [r,side] of [[start,0],[end,1]]){
      if(k!==(side?last:0))continue;
      const ground=groundAt[side?k+1:k]-.13,wall=[at(r,ground,0),at(r,ground,porch),at(r,porchCeiling,porch),at(r,porchCeiling,0)];
      quad4(out,'whiteWall',...(side?wall.toReversed():wall),pale);
      upright('whiteWall',side?end:0,side?1:start,ground,fasciaFoot,0,pale);
    }
  }
}
function hallWalls(out,tier){
  porchFront(out,tier);
  for(const [i,F] of edges.entries()){
    if(i===3||frontByIndex.has(i))continue;
    const a=hall[i],b=hall[(i+1)%hall.length];
    const bottom=Math.abs(a[1]-joinZ)<.008&&Math.abs(b[1]-joinZ)<.008?serviceTop:.83;
    panel(out,F,'whiteWall',0,F.length,bottom,hallTop,0,i%3===1?backWall:pale);
    if(tier>0&&bottom<1&&F.length>4){
      const N=Math.ceil(F.length/[1,11,7,4.8][tier]);
      for(let j=0;j<N;j++){
        const center=(j+.5)*F.length/N;
        const width=Math.min(2.4,F.length*.55/N);
        panel(out,F,'glass',center-width/2,center+width/2,3.6,6.9,.03,glass[j%glass.length]);
        if(tier>=2)panel(out,F,'trim',center-.034,center+.034,3.6,6.9,.06,trim);
      }
    }
    if(tier>0)panel(out,F,'whiteWall',0,F.length,hallTop-.36,hallTop-.10,.03,cap);
  }
}

function wings(out,tier){
  for(const [i,a] of service.entries()){
    const b=service[(i+1)%service.length],F=wallFace(a,b);
    if(Math.abs(a[1]-joinZ)<.008&&Math.abs(b[1]-joinZ)<.008)continue;
    panel(out,F,'whiteWall',0,F.length,.83,serviceTop,0,backWall);
    if(tier===0||F.length<3)continue;
    panel(out,F,'whiteWall',0,F.length,serviceTop-.38,serviceTop-.13,.02,cap);
    const N=Math.ceil(F.length/[1,10.3,7.6,5.9][tier]);
    for(let j=0;j<N;j++){
      const center=(j+.5)*F.length/N,w=Math.min(2.95,F.length*.66/N);
      const loading=j%3===0&&F.normal[1]<-.4;
      if(loading) {
        panel(out,F,'vents',center-w*.5,center+w*.5,1.0,4.17,.034,trim);
        if(tier>=2)for(let y=1.25;y<4;y+=.46)
          panel(out,F,'trim',center-w*.5,center+w*.5,y,y+.045,.051,cap);
      } else {
        panel(out,F,'glass',center-w*.5,center+w*.5,3.78,5.7,.021,glass[(i+j)%glass.length]);
        if(tier>=2)panel(out,F,'trim',center-.041,center+.041,3.78,5.7,.049,trim);
      }
    }
  }
}
// Solid block letters, one unit high, in convex pieces that only touch.
const letters=[
  {w:.92,parts:[[[0,0],[.27,0],[.27,1],[0,1]],[[.27,.78],[.87,.78],[.87,.88],[.76,1],[.27,1]],[[.6,.6],[.87,.6],[.87,.78],[.6,.78]],
    [[.27,.42],[.92,.42],[.87,.6],[.27,.6]],[[.63,.22],[.92,.22],[.92,.42],[.63,.42]],[[.27,0],[.8,0],[.92,.12],[.92,.22],[.27,.22]]]},
  {w:.9,parts:[[[0,.25],[.27,.25],[.27,1],[0,1]],[[.63,.25],[.9,.25],[.9,1],[.63,1]],[[0,.18],[.18,0],[.72,0],[.9,.18],[.9,.25],[0,.25]]]},
  {w:1,parts:[[[0,0],[.28,0],[.5,.74],[.5,1],[.35,1]],[[.72,0],[1,0],[.65,1],[.5,1],[.5,.74]],[[.3335,.18],[.6665,.18],[.607,.38],[.393,.38]]]},
  {w:.86,parts:[[[0,0],[.27,0],[.27,1],[0,1]],[[.27,.78],[.86,.78],[.86,.88],[.74,1],[.27,1]],[[.6,.55],[.86,.55],[.86,.78],[.6,.78]],
    [[.27,.34],[.74,.34],[.86,.46],[.86,.55],[.27,.55]]]},
];
/** BU stands left and AP right of the arc's middle corner, as photographed. */
function lettering(out,tier){
  const size=3.2,foot=16.55,depth=.42;
  const corner=arcIndex.indexOf(5);
  for(const [index,letter] of letters.entries()){
    const right=index>1,a=arc[right?corner:corner-1],b=arc[right?corner+1:corner],F=wallFace(a,b);
    const other=letters[index===0?1:index===3?2:index],gap=.3;
    const u0=right?(index===2?.35:.35+other.w*size+gap):F.length-.35-letter.w*size-(index===0?other.w*size+gap:0);
    for(const part of letter.parts){
      const on=([x,y],d)=>F.P(u0+x*size,foot+y*size,d);
      for(let n=2;n<part.length;n++)tri(out,'trim',on(part[0],depth),on(part[n-1],depth),on(part[n],depth),sign);
      if(tier<2)continue;
      for(const [n,p] of part.entries()){
        const q=part[(n+1)%part.length];
        quad4(out,'trim',on(p,0),on(q,0),on(q,depth),on(p,depth),sign);
      }
    }
  }
}
/** Roof corners at the small mapped jog stay behind the smoothed fascia. */
function behindFascia([x,z]){
  const [a,b]=[hall[3],hall[5]];
  if(x<=a[0]||x>=b[0])return [x,z];
  return [x,Math.min(z,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))];
}
function covers(out,tier){
  for(const [name,height,color] of [['hall',hallTop,roof],['service',serviceTop,serviceRoof],['stage',top,roof]]){
    for(const face of roofPanels[tier][name]){
      const [a,b,c]=face.map(behindFascia);
      if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<.002)continue;
      tri(out,'roof',P(a,height),P(b,height),P(c,height),color);
    }
  }
  for(const [i,a] of stage.entries()){
    const b=stage[(i+1)%stage.length],F=wallFace(a,b);
    panel(out,F,'whiteWall',0,F.length,hallTop,top,0,pale);
    if(tier>0)panel(out,F,'trim',0,F.length,top-.25,top-.10,.012,cap);
  }
  if(tier>1)for(const x of [-11,-1,9,19,29]){
    abox(out,'vents',[x-.6,serviceTop,-27],[x+.6,serviceTop+.47,-24.5],cap,{bottom:false});
  }
}
function build(out,tier){
  foundation(out,tier);
  hallWalls(out,tier);
  wings(out,tier);
  lettering(out,tier);
  covers(out,tier);
}
export const buildSkyline=outward(out=>build(out,0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict=outward(out=>build(out,1), { grade: -2 });
export const buildStreet=outward(out=>build(out,2), { grade: -2 });
export const buildMaster=outward(out=>build(out,3), { grade: -2 });
