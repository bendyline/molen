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
const pale=rgb('dfdbd0'), band=rgb('e5e1d6'), retaining=rgb('b7b3a8'), steps=rgb('b3b2a8');
const underside=rgb('c6c5b9'), roof=rgb('d2d1c3'), serviceRoof=rgb('babbb5'), trim=rgb('575e61');
const cap=rgb('d4d0c8'), door=rgb('50626c'), backWall=rgb('cbcbbf'), sign=rgb('284a69');
const glass=['687984','71838c','657882','75858a','687d87'].map(rgb);
const foyerTop=9.15, hallTop=14.55, serviceTop=7.55;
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

function lipPoint(i,r,y,depth){
  const m=edges.length;
  const at=(p,other)=>{
    const n=edges[i].normal,v=edges[other].normal;
    const s=depth/Math.max(.35,1+n[0]*v[0]+n[1]*v[1]);
    return [p[0]+(n[0]+v[0])*s,p[1]+(n[1]+v[1])*s];
  };
  const a=at(hall[i],(i+m-1)%m),b=at(hall[(i+1)%m],(i+1)%m);
  return [a[0]+(b[0]-a[0])*r,y,a[1]+(b[1]-a[1])*r];
}

function entry(out,i,F,front,tier){
  const N=front.columns.length-1;
  const step=(r,h,d)=>lipPoint(i,r,h,-d);
  function linedPanel(s,r0,r1,a,b,d,tint){
    quad4(out,s,step(r0,a,d),step(r1,a,d),step(r1,b,d),step(r0,b,d),tint);
  }
  const align=F.length/N;
  for(let j=0;j<N;j++){
    const [,y,landing]=front.columns[j], [,otherY]=front.columns[j+1];
    const a=j/N,b=(j+1)/N;
    const risers=tier===0?3:7;
    for(let k=0;k<risers;k++){
      const fraction=(k+1)/risers,current=k/risers;
      const d=.055+1.715*current,following=.055+1.715*fraction;
      const lowerA=k===0?y-.13:y+(landing-y)*current;
      const lowerB=k===0?otherY-.13:otherY+(landing-otherY)*current;
      const upperA=y+(landing-y)*fraction,upperB=otherY+(landing-otherY)*fraction;
      quad4(out,'concrete',step(a,lowerA,d),step(b,lowerB,d),step(b,upperB,d),step(a,upperA,d),retaining);
      quad4(out,'concrete',step(a,upperA,d),step(b,upperB,d),step(b,upperB,following),step(a,upperA,following),steps);
    }
    linedPanel('glass',a,b,landing,foyerTop,1.76,glass[(i+j)%glass.length]);
    if(tier>0){
      const center=(a+b)/2,w=.068/F.length;
      linedPanel('trim',a,a+w,landing,foyerTop,1.72,trim);
      for(const y of (tier===1?[3.78]:[3.23,5.92,7.58]))
        linedPanel('trim',a,b,y-.037,y+.037,1.716,trim);
      if(tier>=2&&align>1.9){
        linedPanel('trim',center-w,center+w,landing,foyerTop,1.713,trim);
        if(j%2===0){
          linedPanel('glass',a+.10/N,b-.10/N,landing,3.17,1.71,door);
          linedPanel('trim',center-.34/F.length,center-.09/F.length,1.55,1.64,1.679,cap);
          linedPanel('trim',center+.09/F.length,center+.34/F.length,1.55,1.64,1.677,cap);
        }
      }
    }
  }
  quad4(out,'whiteWall',step(1,foyerTop,0),step(0,foyerTop,0),step(0,foyerTop,1.76),step(1,foyerTop,1.76),underside);
  for(const [r,adjacent] of [[0,(i+edges.length-1)%edges.length],[1,(i+1)%edges.length]]){
    if(frontByIndex.has(adjacent))continue;
    const [,terrain]=front.columns[r===0?0:N];
    const end=[step(r,terrain-.13,0),step(r,terrain-.13,1.76),step(r,foyerTop,1.76),step(r,foyerTop,0)];
    quad4(out,'whiteWall',...(r===0?end.toReversed():end),underside);
  }
  panel(out,F,'whiteWall',0,F.length,foyerTop,hallTop,0,band);
}
function hallWalls(out,tier){
  for(const [i,F] of edges.entries()){
    const a=hall[i],b=hall[(i+1)%hall.length];
    const front=frontByIndex.get(i);
    if(front)entry(out,i,F,front,tier);
    else{
      const bottom=Math.abs(a[1]-joinZ)<.008&&Math.abs(b[1]-joinZ)<.008?serviceTop:.83;
      panel(out,F,'whiteWall',0,F.length,bottom,hallTop,0,i%3===1?backWall:pale);
      if(tier>0&&bottom<1&&F.length>4){
        const N=Math.ceil(F.length/[1,11,7,4.8][tier]);
        for(let j=0;j<N;j++){
          const center=(j+.5)*F.length/N;
          const width=Math.min(2.4,F.length*.55/N);
          panel(out,F,'glass',center-width/2,center+width/2,3.6,6.9,.012,glass[j%glass.length]);
          if(tier>=2)panel(out,F,'trim',center-.034,center+.034,3.6,6.9,.031,trim);
        }
      }
    }
    if(tier>0)panel(out,F,'whiteWall',0,F.length,hallTop-.36,hallTop-.10,.012,cap);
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
const letterStrokes=[
  [[0,0,0,1],[0,1,.54,1],[.54,1,.75,.86],[.75,.86,.75,.65],[.75,.65,.56,.53],[0,.53,.56,.53],[.56,.53,.79,.39],[.79,.39,.79,.13],[.79,.13,.58,0],[.58,0,0,0]],
  [[0,1,0,.18],[0,.18,.22,0],[.22,0,.56,0],[.56,0,.8,.18],[.8,.18,.8,1]],
  [[0,0,.4,1],[.4,1,.81,0],[.18,.39,.65,.39]],
  [[0,0,0,1],[0,1,.55,1],[.55,1,.79,.84],[.79,.84,.79,.62],[.79,.62,.55,.48],[.55,.48,0,.48]],
];
function lettering(out){
  const i=6,F=edges[i];
  const on=(u,v)=>lipPoint(i,u/F.length,v,.024);
  const scale=2.02,h=.084;
  for(const [index,segments] of letterStrokes.entries()){
    for(const [a,b,c,d] of segments){
      const n=Math.hypot(c-a,d-b),du=(b-d)*h/n,dv=(c-a)*h/n;
      const x=1.5+index*2.48,y=10.47;
      quad4(out,'trim',on(x+(a-du)*scale,y+(b-dv)*scale),on(x+(c-du)*scale,y+(d-dv)*scale),
        on(x+(c+du)*scale,y+(d+dv)*scale),on(x+(a+du)*scale,y+(b+dv)*scale),sign);
    }
  }
}
function covers(out,tier){
  for(const [name,height,color] of [['hall',hallTop,roof],['service',serviceTop,serviceRoof],['stage',top,roof]]){
    for(const face of roofPanels[tier][name])tri(out,'roof',...face.map(p=>P(p,height)),color);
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
  lettering(out);
  covers(out,tier);
}
export const buildSkyline=outward(out=>build(out,0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict=outward(out=>build(out,1), { grade: -2 });
export const buildStreet=outward(out=>build(out,2), { grade: -2 });
export const buildMaster=outward(out=>build(out,3), { grade: -2 });
