/** EXPO XXI public foyer and the two attached mapped exhibition halls. */
import {quad4,rgb,tri,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {profileData,profiles} from './retained-plan.mjs';

export const surfaces={
  concrete:{slot:'foundation',graph:'concrete_plain',roughness:.88},
  brick:{slot:'wall',graph:'brick_flemish',roughness:.86},
  metal:{slot:'wall',graph:'metal_standing_seam',roughness:.59,metallic:.17},
  trim:{slot:'trim',graph:'metal_painted',roughness:.65,metallic:.21},
  roof:{slot:'roof',graph:'membrane',roughness:.85},
  glass:{slot:'window',localRef:'palette:#ffffff',roughness:.36,metallic:.27},
};
const cream=rgb('d0d0c2'), light=rgb('d9d7cc'), panelGray=rgb('acb3b0'), base=rgb('aba89a');
const roofWhite=rgb('d3d1c7'), roofGray=rgb('bcc1ba'), reflected=rgb('697c82'), glass=rgb('464f54');
const lime=rgb('d5c3a8'), oxide=rgb('a1634b'), brick=['9a5140','9f5845','995644','a55d48'].map(rgb);
const mullion=rgb('666768'), frames=rgb('777a75'), sign=rgb('ded8c8');
const facadeGlass=['54616b','5e6e75','596773','67767c','536773'].map(rgb);
const foyer=profileData.find(p=>p.name==='foyer');

function pane(out,F,slot,u0,u1,y0,y1,d,finish){
  if(u1-u0<.007||y1-y0<.007)return;
  quad4(out,slot,F.P(u0,y0,d),F.P(u1,y0,d),F.P(u1,y1,d),F.P(u0,y1,d),finish);
}
function gradeAt(points,u){
  const index=points.findIndex(p=>p.u>=u);
  if(index<1)return points[index===0?0:points.length-1].ground;
  const a=points[index-1],b=points[index];
  return a.ground+(b.ground-a.ground)*(u-a.u)/(b.u-a.u);
}

function skirt(out,F,samples){
  for(let j=0;j<samples.length-1;j++){
    const a=samples[j],b=samples[j+1];
    if(b.u-a.u<.009)continue;
    quad4(out,'concrete',F.P(a.u,a.ground-.56,0),F.P(b.u,b.ground-.56,0),F.P(b.u,b.ground+.1,0),F.P(a.u,a.ground+.1,0),base);
  }
}
function freight(out,F,samples,u,w,tier){
  const ground=gradeAt(samples,u)+.08;
  pane(out,F,'trim',u-w*.5-.13,u+w*.5+.13,ground-.13,ground+4.46,.024,frames);
  pane(out,F,'metal',u-w*.5,u+w*.5,ground,ground+4.31,.038,panelGray);
  if(tier>=2)for(let y=ground+.23;y<ground+4.12;y+=tier===3?.28:.38)
    pane(out,F,'trim',u-w*.5+.045,u+w*.5-.045,y,y+.032,.049,frames);
}
function serviceWalls(out,shape,tier){
  const {name,points}=shape;
  for(const {i,samples} of shape.edges){
    const F=wallFace(points[i],points[(i+1)%points.length]);
    const stations=tier===0?samples.filter((_,j)=>j===0||j===samples.length-1||j%5===0||(name!=='annex'&&samples[j].roof===profiles[name].ridge)):samples;
    skirt(out,F,stations);
    for(let k=0;k<stations.length-1;k++){
      const a=stations[k],b=stations[k+1];
      if(b.u-a.u<.009)continue;
      quad4(out,'metal',F.P(a.u,a.ground+.1,0),F.P(b.u,b.ground+.1,0),F.P(b.u,b.roof,0),F.P(a.u,a.roof,0),name==='hall1'?light:cream);
      if(tier>=1&&name!=='annex')
        quad4(out,'trim',F.P(a.u,a.roof-.19,.026),F.P(b.u,b.roof-.19,.026),F.P(b.u,b.roof,.026),F.P(a.u,a.roof,.026),frames);
    }
    if(name==='annex'||F.length<8.8)continue;
    const N=Math.round(F.length/(tier===0?17.6:11.75));
    for(let j=0;j<N;j++){
      const u=(j+.5)*F.length/N,w=Math.min(4.6,F.length/N*.59);
      if((name==='hall3'&&F.normal[1]<-.6)||(name==='hall1'&&F.normal[1]<-.52)||(name==='hall1'&&j%4===0))
        freight(out,F,samples,u,w,tier);
      if(tier>0&&name==='hall1'&&j%2===0){
        pane(out,F,'glass',u-2.75,u+2.75,6.45,8.28,.018,reflected);
        pane(out,F,'trim',u-2.80,u+2.80,6.36,6.49,.033,frames);
        if(tier>=2)
          pane(out,F,'trim',u-.036,u+.036,6.45,8.28,.036,mullion);
      }
    }
  }
}

function archedBay(out,F,edge,tier,color){
  const {samples}=edge;
  const length=F.length;
  const nc=Math.max(1,Math.round(length/4.7)),b=length/nc;
  const slices=[4,7,9,12][tier];
  for(let j=0;j<nc;j++){
    const left=j*b,right=(j+1)*b,u=(left+right)*.5,w=Math.min(2.67,b*.67);
    const a=u-w*.5,c=u+w*.5,y0=gradeAt(samples,u)+1.06,archY=6.5,head=8.77;
    const bottom=Math.min(gradeAt(samples,left),gradeAt(samples,right))+.06;
    pane(out,F,'brick',left,a,bottom,10.37,0,color);
    pane(out,F,'brick',c,right,bottom,10.37,0,color);
    pane(out,F,'brick',a,c,bottom,y0,0,color);
    pane(out,F,'glass',a,c,y0,archY,-.16,facadeGlass[j%facadeGlass.length]);
    const contour=Array.from({length:slices+1},(_,k)=>{
      const t=Math.PI*k/slices;
      return [u-w*.5*Math.cos(t),archY+(head-archY)*Math.sin(t)];
    });
    for(let k=0;k<slices;k++){
      const [x,y]=contour[k],[X,Y]=contour[k+1];
      quad4(out,'brick',F.P(x,y,0),F.P(X,Y,0),F.P(X,10.37,0),F.P(x,10.37,0),color);
      quad4(out,'brick',F.P(X,Y,0),F.P(x,y,0),F.P(x,y,-.166),F.P(X,Y,-.166),oxide);
      const p=F.P(x,archY,-.16),q=F.P(X,archY,-.16);
      const r=F.P(X,Y,-.16),s=F.P(x,y,-.16);
      if(k!==slices-1)tri(out,'glass',p,q,r,reflected);
      if(k!==0)tri(out,'glass',p,r,s,reflected);
    }
    quad4(out,'brick',F.P(a,y0,0),F.P(a,y0,-.16),F.P(a,archY,-.16),F.P(a,archY,0),oxide);
    quad4(out,'brick',F.P(c,y0,-.16),F.P(c,y0,0),F.P(c,archY,0),F.P(c,archY,-.16),oxide);
    quad4(out,'concrete',F.P(a,y0,0),F.P(c,y0,0),F.P(c,y0,-.16),F.P(a,y0,-.16),lime);
    if(tier>0){
      pane(out,F,'trim',a,c,archY-.065,archY+.015,-.15,mullion);
      pane(out,F,'trim',u-.035,u+.035,y0,head-.085,-.145,mullion);
    }
  }
}

function lobby(out,F,edge,tier,color){
  const {samples}=edge;
  const roof=10.37,indent=-.26,lintel=8.24,edgePadding=.13;
  for(let j=0;j<samples.length-1;j++){
    const a=samples[j],b=samples[j+1];
    const x=a.u===0?edgePadding:a.u,X=b.u===F.length?b.u-edgePadding:b.u;
    if(X-x<.02)continue;
    const y0=a.ground+.14,y1=b.ground+.14;
    quad4(out,'glass',F.P(x,y0,indent),F.P(X,y1,indent),F.P(X,lintel,indent),F.P(x,lintel,indent),facadeGlass[j%facadeGlass.length]);
    quad4(out,'concrete',F.P(x,a.ground-.11,0),F.P(X,b.ground-.11,0),F.P(X,y1,indent),F.P(x,y0,indent),base);
    const divisions=Math.max(1,Math.round((X-x)/(tier===0?2.1:1.22)));
    for(let k=0;k<=divisions;k++){
      const u=x+(X-x)*k/divisions;
      pane(out,F,'trim',u-.033,u+.034,y0,lintel,indent+.014,mullion);
    }
    for(const y of (tier===0?[3.36,6.42]:[2.72,4.79,6.65]))
      pane(out,F,'trim',x,X,y-.039,y+.04,indent+.016,mullion);
    if(tier>=2&&j===0&&X-x>1.35){
      const u0=x+.12,u1=Math.min(X-.12,u0+2.21),mid=(u0+u1)*.5;
      pane(out,F,'glass',u0,u1,y0,2.72,indent+.027,glass);
      pane(out,F,'trim',mid-.04,mid+.04,y0,2.73,indent+.044,frames);
      pane(out,F,'trim',u0,u1,2.72,2.79,indent+.043,frames);
    }
  }
  pane(out,F,'brick',0,F.length,lintel,roof,0,color);
  pane(out,F,'brick',0,edgePadding,Math.min(samples[0].ground,samples.at(-1).ground),lintel,0,color);
  pane(out,F,'brick',F.length-edgePadding,F.length,Math.min(samples[0].ground,samples.at(-1).ground),lintel,0,color);
  quad4(out,'brick',F.P(F.length,lintel,0),F.P(0,lintel,0),F.P(0,lintel,indent),F.P(F.length,lintel,indent),oxide);
  quad4(out,'brick',F.P(edgePadding,samples[0].ground+.05,0),F.P(edgePadding,samples[0].ground+.05,indent),
    F.P(edgePadding,lintel,indent),F.P(edgePadding,lintel,0),oxide);
  quad4(out,'brick',F.P(F.length-edgePadding,samples.at(-1).ground+.05,indent),
    F.P(F.length-edgePadding,samples.at(-1).ground+.05,0),
    F.P(F.length-edgePadding,lintel,0),F.P(F.length-edgePadding,lintel,indent),oxide);
}

function publicFoyer(out,tier){
  for(const edge of foyer.edges){
    const {i,samples}=edge,F=wallFace(foyer.points[i],foyer.points[(i+1)%foyer.points.length]);
    const color=brick[i%brick.length];
    const stations=tier===0?samples.filter((_,j)=>j===0||j===samples.length-1||j%2===0):samples;
    skirt(out,F,stations);
    if(edge.entrance)lobby(out,F,edge,tier,color);
    else if(edge.front&&F.length>2.8)archedBay(out,F,edge,tier,color);
    else for(let j=0;j<stations.length-1;j++){
      const a=stations[j],b=stations[j+1];
      quad4(out,'brick',F.P(a.u,a.ground+.1,0),F.P(b.u,b.ground+.1,0),F.P(b.u,10.37,0),F.P(a.u,10.37,0),color);
    }
    if(tier>0)pane(out,F,'concrete',0,F.length,10.07,10.23,.009,lime);
  }
}

const strokes={
  E:[[0,0,0,1],[0,1,.72,1],[0,.52,.63,.52],[0,0,.72,0]],
  X:[[0,0,.80,1],[0,1,.80,0]],
  P:[[0,0,0,1],[0,1,.56,1],[.56,1,.77,.83],[.77,.83,.77,.62],[.77,.62,.56,.50],[.56,.50,0,.50]],
  O:[[.17,0,.62,0],[.62,0,.80,.18],[.80,.18,.80,.82],[.80,.82,.62,1],[.62,1,.17,1],[.17,1,0,.82],[0,.82,0,.18],[0,.18,.17,0]],
  I:[[.39,0,.39,1]],
};
function lettering(out) {
  const faces=foyer.edges.filter(e=>e.entrance).map(({i})=>wallFace(foyer.points[i],foyer.points[(i+1)%foyer.points.length]));
  function point(u,y) {
    let d=u;
    for(const F of faces) {
      if(d<=F.length)return F.P(d,y*1.18+8.55,.019);
      d-=F.length;
    }
    return faces.at(-1).P(faces.at(-1).length,y*1.18+8.55,.019);
  }
  for(const [i,letter] of [...'EXPO XXI'].entries()){
    if(letter===' ')continue;
    const u=7.65+i*1.33;
    for(const [a,b,c,d] of strokes[letter]){
      const l=Math.hypot(c-a,d-b),x=.06*(d-b)/l,y=.060*(a-c)/l;
      quad4(out,'trim',point(u+a+x,b+y),point(u+c+x,d+y),point(u+c-x,d-y),point(u+a-x,b-y),sign);
    }
  }
}
function roofs(out,tier){
  for(const {name,panels} of profileData)
    for(const face of panels[tier])tri(out,'roof',...face,name==='foyer'?roofGray:roofWhite);
  for(const name of ['hall1','hall3']){
    const q=profiles[name];
    const point=(along,across,d)=>{
      const y=q.ridge-(q.ridge-q.eave)*Math.abs(across)/q.half;
      return [q.center[0]+q.axis[0]*along-q.axis[1]*across,y+d,q.center[1]+q.axis[1]*along+q.axis[0]*across];
    };
    for(const cross of [-8.1,5.4]){
      const length=name==='hall1'?46:28;
      const parts=tier===0?2:tier===1?4:6;
      for(let k=0;k<parts;k++){
        const a=-length+2*length*k/parts+.13,b=-length+2*length*(k+1)/parts-.26;
        quad4(out,'trim',point(b,cross-.81,.06),point(a,cross-.81,.06),point(a,cross+.78,.06),point(b,cross+.78,.06),frames);
        quad4(out,'glass',point(b-.12,cross-.65,.08),point(a+.10,cross-.65,.08),point(a+.10,cross+.62,.08),point(b-.12,cross+.62,.08),reflected);
        if(tier>=2)for(let u=a+1.48;u<b-.23;u+=tier===3?1.48:2.85)
          quad4(out,'trim',point(u+.037,cross-.69,.105),point(u-.037,cross-.69,.105),
            point(u-.037,cross+.7,.105),point(u+.037,cross+.7,.105),frames);
      }
    }
  }
}

function build(out,tier){
  for(const shape of profileData)if(shape.name!=='foyer')serviceWalls(out,shape,tier);
  publicFoyer(out,tier);
  lettering(out);
  roofs(out,tier);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
