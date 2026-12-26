import {extrude,facade,fan,fbox,lathe,outwardRing,quad4,rgb,wallFace} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {loft} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {withFootprintCaps} from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {curvedPlan,eastWing,deckPath} from './site-geometry.mjs';

export const surfaces={
  base:{slot:'foundation',graph:'concrete_panel',roughness:.86},
  wing:{slot:'wall',graph:'stone_limestone',roughness:.78},
  skin:{slot:'wall',graph:'metal_painted',roughness:.78},
  disc:{slot:'trim',graph:'metal_stainless',roughness:.48},
  button:{slot:'trim',localRef:'palette:#ffffff',name:'satin aluminium cladding',
    roughness:.50,metallic:.37},
  roof:{slot:'roof',graph:'metal_standing_seam',roughness:.80},
  darkglass:{slot:'window',localRef:'palette:#ffffff',roughness:.29},
  canopy:{slot:'window',localRef:'palette:#d2ebf7',name:'translucent canopy',
    roughness:.39,alphaMode:'BLEND',baseColorFactor:[.71,.86,.94,.48],doubleSided:true},
};
const primary=rgb('164d8e');
const shadowBlue=rgb('1b4672');
const silver=['e0e4e2','c7d0d3','e4e8e6','c5d0d2','dce4e6','c3cdd2'].map(rgb);
const framing=rgb('7b8e94');
const grey=rgb('85867e');
const wingColor=rgb('aca18c');
const greyStone=rgb('99998d');
const roofColor=rgb('969a91');
const slate=rgb('607474');
const glazing=rgb('435f6b');

const seamA=curvedPlan[0],seamB=curvedPlan.at(-1);
const centre=[-41,25];
const skinLevels=[[-3.2,.936],[-.15,.936],[3.55,.948],[7.25,.972],
  [13.9,.991],[18.45,1],[22.9,.977],[25.83,.93],[27.28,.875],[27.84,.84]];
const closestMix=([x,z])=>{
  const u=seamB[0]-seamA[0],v=seamB[1]-seamA[1];
  const seam=Math.abs(u*(z-seamA[1])-v*(x-seamA[0]))/Math.hypot(u,v);
  return Math.min(seam/17,1);
};

function sampleSkin(y){
 const index=skinLevels.findIndex(row=>row[0]>=y);
 if(index<=0)return skinLevels[index<0?skinLevels.length-1:0][1];
 const [a,b]=skinLevels.slice(index-1,index+1);
 return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);
}
function atProfile(p,y){
  const scale=1+(sampleSkin(y)-1)*closestMix(p);
  return [centre[0]+(p[0]-centre[0])*scale,y,centre[1]+(p[1]-centre[1])*scale];
}

// Keep the attached mall seam fixed and round only the exposed Bullring frontage.
function curvedPath(detail){
  if(detail===0)return curvedPlan.slice().reverse();
  const path=curvedPlan.slice().reverse();
  const controls=[path[0]];
  for(let i=1;i<path.length-1;i++){
    const [a,p,b]=path.slice(i-1,i+2);
    const move=(q,l)=>p.map((v,j)=>v+(q[j]-v)*Math.min(l/Math.hypot(q[0]-p[0],q[1]-p[1]),.33));
    const incoming=move(a,1.35),outgoing=move(b,1.35);
    controls.push(incoming,p.map((v,j)=>v*.6+incoming[j]*.2+outgoing[j]*.2),outgoing);
  }
  controls.push(path.at(-1));
  return controls;
}

function wall(out,path,detail){
 const ring=outwardRing(path);
 const cap=p=>[p[0],p[2]];
 const levels=detail===0?[-3.2,3.55,13.9,18.45,25.83,27.84]:skinLevels.map(row=>row[0]);
 for(let i=1;i<levels.length;i++){
  const y0=levels[i-1],y1=levels[i];
  const layers=[ring.map(p=>atProfile(p,y0)),ring.map(p=>atProfile(p,y1))];
  loft(out,y1<=3.55?'base':'skin',layers,y1<=3.55?grey:y0>22?shadowBlue:primary,{cap:false});
 }
 const upper=ring.map(p=>atProfile(p,27.84));
 extrude(out,'roof',upper.map(cap),27.76,28.0,roofColor);
}

function aperture(out,x,z,width,bottom,top){
  const F=facade([x,z+width/2],[0,-1]);
  fbox(out,'disc',F,-.32,width+.32,bottom-.18,top+.28,-.2,.05,framing);
  fbox(out,'darkglass',F,0,width,bottom,top,.05,.10,glazing);
  for(let i=1;i<4;i++){
    const u=i*width/4;
    fbox(out,'disc',F,u-.055,u+.055,bottom,top,.09,.14,framing);
  }
}

function shopFronts(out,detail){
 // Wrap the exposed glazing over the same breakpoints as the blue wall.
 const path=curvedPath(detail),amber=rgb('caa640');
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  if(z<22||x< -56)continue;
  const F=wallFace(a,b),entry=x> -11&&z>58;
  const count=Math.max(1,Math.ceil(F.length/3.1));
  const at=(u,y,d)=>{
    const v=atProfile([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])],y);
    return [v[0]+F.normal[0]*d,y,v[2]+F.normal[1]*d];
  };
  const panel=(slot,l,r,h,k,d,color)=>quad4(out,slot,at(l,h,d),at(r,h,d),at(r,k,d),at(l,k,d),color);
  const floor=x< -41?3.28:x< -19?1.16:-1.15,head=x< -41?7.54:4.18;
  for(let i=0;i<count;i++){
   const l=i/count,r=(i+1)/count,m=Math.min(.15/count,.06/F.length);
   panel('darkglass',l,r,floor,head,.075,entry?rgb('3a4a4c'):glazing);
   if(detail>1)panel('disc',l,l+m,floor,head,.112,framing);
   if(entry)panel('disc',l,r,head-.95,head,.133,amber);
  }
 }
 aperture(out,5.48,-23.05,4.72,17.99,22.46);
}
function discField(out,path,detail){
 const spacing=[0,4.8,1.55,.73][detail];
 const rise=[0,3.9,1.63,.66][detail];
 const radius=[0,1.28,.68,.300][detail];
 const segments=path.slice(0,-1).map((p,i)=>({a:p,b:path[i+1],length:Math.hypot(path[i+1][0]-p[0],path[i+1][1]-p[1])}));
 const length=segments.reduce((n,f)=>n+f.length,0);
 for(let row=0;5.1+row*rise<=26.6;row++){
  const y=5.1+row*rise;
  let segment=0,origin=0;
  for(let k=0,d=1+(row%2)*spacing*.5;d<length-1;d+=spacing,k++){
   while(d-origin>segments[segment].length&&segment+1<segments.length){
    origin+=segments[segment].length;segment++;
   }
   const {a,b,length:l}=segments[segment];
   const t=(d-origin)/l;
   const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   if(p[1]>67&&p[0]<-36&&y<8.2)continue;
   if(p[0]>3&&p[1]>-26.6&&p[1]<-20.5&&y>17.5&&y<22.7)continue;
   const tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;
   const nx=-tz,nz=tx;
   const color=silver[(row*5+k*7+segment*11)%silver.length];
   const lift=detail===3?.116:.165;
   const mark=Array.from({length:6},(_,i)=>{
     const angle=i*Math.PI/3+(row%2)*.08;
     const u=t+radius*Math.cos(angle)/l, py=y+radius*Math.sin(angle);
     const left=atProfile(a,py),right=atProfile(b,py);
     return [left[0]+(right[0]-left[0])*u+nx*lift,py,left[2]+(right[2]-left[2])*u+nz*lift];
   });
   fan(out,'button',mark,color);
  }
 }
}

function wing(out,detail){
  extrude(out,'base',eastWing,-3.2,10.6,greyStone);
  extrude(out,'wing',eastWing,10.55,26.1,wingColor,{topSlot:'roof',topColor:roofColor});
  extrude(out,'roof',eastWing,26.08,27.73,roofColor);
  if(detail>0){
   const ring=outwardRing(eastWing);
   for(let i=0;i<ring.length;i++){
    const F=wallFace(ring[i],ring[(i+1)%ring.length]);
    if(F.length<6||F.length>93)continue;
    fbox(out,'disc',F,.22,F.length-.22,23.68,24.06,-.11,.065,framing);
    const bays=Math.ceil(F.length/4.8);
    for(let b=0;b<bays;b++){
      const lo=b*F.length/bays+.23,hi=(b+1)*F.length/bays-.23;
      quad4(out,'darkglass',F.P(lo,12.2,.076),F.P(hi,12.2,.076),F.P(hi,18.46,.076),F.P(lo,18.46,.076),glazing);
    }
   }
  }
}

function bridge(out,detail){
 const sample=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const path=deckPath.flatMap((p,i)=>i===deckPath.length-1?[p]:detail>=2?
  [p,sample(p,deckPath[i+1],.5)]:[p]);
 const frames=path.map((p,i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  return {p,nx:-dz/len,nz:dx/len};
 });
 const width=i=>2.42+.18*Math.sin(Math.PI*i/(frames.length-1));
 const point=({p,nx,nz},w,h)=>[p[0]+nx*w,p[1]+h,p[2]+nz*w];
 for(let i=1;i<frames.length;i++){
  const a=frames[i-1],b=frames[i],wa=width(i-1),wb=width(i);
  quad4(out,'base',point(a,wa,0),point(b,wb,0),point(b,-wb,0),point(a,-wa,0),greyStone);
  quad4(out,'disc',point(a,wa,-.47),point(b,wb,-.47),point(b,wb,.12),point(a,wa,.12),framing);
  quad4(out,'disc',point(b,-wb,-.47),point(a,-wa,-.47),point(a,-wa,.12),point(b,-wb,.12),framing);
  quad4(out,'disc',point(b,wb,-.48),point(a,wa,-.48),point(a,-wa,-.48),point(b,-wb,-.48),slate);
  const segments=detail===0?3:7;
  const arch=(f,w,j)=>{
    const q=Math.PI*j/segments;
    return point(f,Math.cos(q)*w,.68+3.07*Math.sin(q));
  };
  for(let j=0;j<segments;j++){
    quad4(out,'canopy',arch(a,wa,j),arch(a,wa,j+1),arch(b,wb,j+1),arch(b,wb,j),silver[0]);
    if(detail>0){
      const start=arch(a,wa,j),end=arch(a,wa,j+1);
      const n=[.115,0,0];
      quad4(out,'disc',start,end,end.map((v,k)=>v+n[k]),start.map((v,k)=>v+n[k]),framing);
    }
  }
 }
 if(detail>=1){
   const anchor=[1.54,26.06,-25.32];
   for(const i of [Math.floor(frames.length*.45),Math.floor(frames.length*.68)]){
     const end=point(frames[i],-width(i),.1);
     const vector=[end[0]-anchor[0],end[2]-anchor[2]],length=Math.hypot(...vector);
     const n=[-.072*vector[1]/length,0,.072*vector[0]/length];
     const a=anchor.map((x,k)=>x+n[k]),b=end.map((x,k)=>x+n[k]);
     quad4(out,'disc',anchor,end,b,a,framing);
     quad4(out,'disc',a,b,end,anchor,framing);
   }
 }
}

function build(sink,detail){
 const out=withFootprintCaps(sink);
 const path=curvedPath(detail);
 wall(out,path,detail);
 wing(out,detail);
 bridge(out,detail);
 if(detail>0){
   discField(out,path,detail);
   shopFronts(out,detail);
   for(const [x,z,r] of [[-26,-1,6.3],[-44,36,6.7]]){
     lathe(out,'roof',[x,z],[[27.94,r,r],[28.41,r*.91,r*.91],[29.35,r*.73,r*.73]],detail===3?14:8,slate);
   }
 }
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildMaster=out=>build(out,3);
