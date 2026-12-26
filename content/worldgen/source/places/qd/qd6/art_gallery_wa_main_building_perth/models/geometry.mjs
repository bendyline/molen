import fit from './exterior-fit.json' with {type:'json'};
import {abox,facade,fbox,wallFace,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces={
 concrete:{slot:'wall',graph:'concrete_plain',roughness:.91},
 paving:{slot:'foundation',graph:'stone_limestone',roughness:.94},
 metal:{slot:'trim',graph:'metal_painted',roughness:.78},
 deck:{slot:'roof',graph:'wood_plain',roughness:.88},
 glass:{slot:'window',localRef:'palette:#577171',roughness:.4,baseColorFactor:[.44,.58,.60,1]},
};
const C={
 stone:rgb('bdad93'),stoneLight:rgb('c5b69e'),stoneDark:rgb('a5967f'),course:rgb('a99b85'),
 podium:rgb('938d81'),sideGlass:rgb('47616b'),lightGlass:rgb('63858e'),veil:rgb('4b5558'),
 frame:rgb('394446'),black:rgb('252d2c'),pave:rgb('a7a39b'),tread:rgb('b8b3aa'),
 wood:rgb('a48d73'),lightWood:rgb('b29a7c'),lowGreen:rgb('788268'),bronze:rgb('766855'),rail:rgb('c9c4b6'),
};
const {shell,entry,roof}=fit;
const pos=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a+(b-a)*t;
function plate(out,key,f,a,b,c,d,z,color){
 quad4(out,key,f.P(a,c,z),f.P(b,c,z),f.P(b,d,z),f.P(a,d,z),color);
}
function roofCap(out,plan,h,material,color){
 for(let i=0;i<plan.tri.length;i+=3){
  const [a,b,d]=plan.tri.slice(i,i+3).map(i=>pos(plan.p[i],h));
  tri(out,material,a,b,d,color);
 }
}
function faceCoursing(out,f,a,b,i,level){
 if(!level||f.length<.8)return;
 for(let y=a+.43;y<b-.16;y+=level===1?1.48:.76){
  plate(out,'concrete',f,.013,f.length-.013,y,y+.023,.018,C.course);
  if(level>1&&i%2===0){
   const n=Math.max(2,Math.round(f.length/(level===2?4.5:2.8)));
   for(let j=1;j<n;j++){
    const u=(j+(Math.round(y)%2)*.33)*f.length/n;
    if(u+.02<f.length)plate(out,'concrete',f,u-.009,u+.01,y-.70,y-.014,.019,C.course);
   }
  }
 }
}

function lowerWall(out,a,b){
 const {tunnel,gapEnd}=entry;
 if(Math.abs(a[0]-gapEnd)>.00001||Math.abs(b[0]-gapEnd)>.00001){
  quad4(out,'concrete',pos(a,shell.bottom),pos(b,shell.bottom),pos(b,-.52),pos(a,-.52),C.podium);
  return;
 }
 const sites=[0,1,...[tunnel.minimumZ,tunnel.maximumZ].map(z=>(z-a[1])/(b[1]-a[1]))
  .filter(f=>f>0&&f<1)].sort((x,y)=>x-y);
 for(let i=1;i<sites.length;i++){
  const p=[a[0],mix(a[1],b[1],sites[i-1])],q=[b[0],mix(a[1],b[1],sites[i])];
  const middle=(p[1]+q[1])/2;
  const bottom=middle>=tunnel.minimumZ&&middle<=tunnel.maximumZ?tunnel.roofY:shell.bottom;
  quad4(out,'concrete',pos(p,bottom),pos(q,bottom),pos(q,-.52),pos(p,-.52),C.podium);
 }
}
function podium(out,level){
 for(const [i,b] of shell.lower.p.entries()){
  const a=shell.lower.p[(i+shell.lower.p.length-1)%shell.lower.p.length];
  lowerWall(out,a,b);
  quad4(out,'concrete',pos(a,-.52),pos(b,-.52),pos(b,entry.ceiling),pos(a,entry.ceiling),C.stoneDark);
  const f=wallFace(a,b);
  if(level&&f.length>5){
   const [x,z]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   plate(out,'paving',f,.02,f.length-.02,.18,.48,.035,C.stone);
   if(z<entry.recess-.03&&z>10&&x<-16){
    const n=Math.floor(f.length/3.8);
    for(let j=0;j<n;j++){
     const u=(j+.52)*f.length/n;
     plate(out,'glass',f,u-1.46,u+1.46,.48,3.11,.031,j%3?C.lightGlass:C.sideGlass);
     plate(out,'metal',f,u-.034,u+.033,.48,3.11,.044,C.black);
    }
   }
  }
 }
}

function upper(out,level){
 const p=shell.base.p;
 for(const [i,b] of p.entries()){
  const a=p[(i+p.length-1)%p.length],f=wallFace(a,b);
  const low=entry.ceiling,high=roof.deck;
  const tint=i%4===1?C.stoneLight:C.stone;
  quad4(out,'concrete',pos(a,low),pos(b,low),pos(b,high),pos(a,high),tint);
  faceCoursing(out,f,low,high,i,level);
  const l=f.length;
  fbox(out,'concrete',f,.012,l-.012,low-.27,low+.10,-.02,.119,C.stoneLight,{bottom:true});
  if(level)plate(out,'concrete',f,.02,l-.02,low+.45,low+.56,.036,C.stoneDark);
  if(level>1&&l>8){
   const n=Math.max(2,Math.round(l/5.5));
   for(let j=1;j<n;j++){
    const u=j*l/n;
    plate(out,'concrete',f,u-.014,u+.015,low+.33,high-.33,.021,C.course);
   }
  }
  if(Math.abs((a[1]+b[1])/2-roof.west)>.01){
   fbox(out,'concrete',f,.004,l-.004,high-.21,roof.parapet,-.58,.06,C.stoneLight);
   if(level)fbox(out,'paving',f,.010,l-.01,roof.parapet-.12,roof.parapet+.02,-.59,.08,C.tread);
  }else{
   fbox(out,'concrete',f,.009,l-.009,high-.18,high+.31,-.4,.08,C.stoneLight);
   if(level){
    plate(out,'glass',f,.07,l-.07,high+.27,high+1.09,-.12,C.lightGlass);
    for(let j=0;j<=Math.round(l/2.5);j++){
     const u=.11+(l-.22)*j/Math.round(l/2.5);
     fbox(out,'metal',f,u-.035,u+.035,high+.24,high+1.08,-.19,-.08,C.veil);
    }
   }
  }
 }
 roofCap(out,shell.base,roof.deck,'paving',C.pave);
 for(const p of [[-22,-12,12,-4],[17,-22,28,-11],[-15,18,15,26]]){
  const [x0,z0,x1,z1]=p;
  abox(out,'deck',[x0,roof.deck-.035,z0],[x1,roof.deck+.18,z1],C.wood);
  if(level>1){
   for(let z=z0+.38;z<z1-.04;z+=.61)
    quad4(out,'deck',[x0+.02,roof.deck+.183,z+.11],[x1-.02,roof.deck+.183,z+.11],
     [x1-.02,roof.deck+.183,z],[x0+.02,roof.deck+.183,z],C.lightWood);
  }
 }
}

function glazedFoyer(out,level){
 const {gapStart:x0,gapEnd:x1,recess,ceiling,sill}=entry;
 const f=facade([0,recess],[1,0]);
 fbox(out,'concrete',f,x0,x1,-5.3,sill,-.32,-.002,C.podium);
 const n=level>0?9:5;
 fbox(out,'metal',f,x0,x1,sill,ceiling-.12,-.41,.016,C.black);
 for(let i=0;i<n;i++){
  const a=mix(x0+.08,x1-.08,(i+.055)/n),b=mix(x0+.08,x1-.08,(i+.945)/n);
  plate(out,'glass',f,a,b,sill+.035,ceiling-.25,.063,i%3===0?C.sideGlass:C.lightGlass);
  if(level)plate(out,'metal',f,a,b,ceiling-1.23,ceiling-1.17,.082,C.frame);
  if(level>1)plate(out,'metal',f,(a+b)/2-.02,(a+b)/2+.02,sill+.1,ceiling-1.17,.09,C.frame);
 }
 const entryLine=facade([0,roof.west],[1,0]);
 fbox(out,'metal',entryLine,x0+.12,x1-.1,ceiling-.20,ceiling+.05,-4.92,.18,C.veil,{bottom:true});
 if(level)for(let i=0;i<7;i++){
  const x=mix(x0+.31,x1-.28,i/6);
  fbox(out,'paving',entryLine,x-.04,x+.04,ceiling-.27,ceiling-.22,-4.81,.10,C.tread);
 }
 forecourt(out,level);
}

/** The public walkway along the entrance: paving at the sill, walls down to Roe Street, steel rail. */
function forecourt(out,level){
 const {gapStart:x0,gapEnd:x1,recess,sill:y,west}=entry;
 const {toe,end:x2,bottom,bridgeStart,bridgeEnd,railStart}=entry.forecourt;
 const deck=(a,b,c,d)=>quad4(out,'paving',[a,y,d],[b,y,d],[b,y,c],[a,y,c],C.tread);
 deck(x0,x1,recess,toe);
 deck(x1,x2,west,toe);
 const inner=shell.base.p[0][0];
 const walls=[[[x0,west],[x0,toe]],[[x0,toe],[x2,toe]],[[x2,toe],[x2,west]],[[x2,west],[inner,west]]];
 for(const [i,[a,b]] of walls.entries()){
  quad4(out,'concrete',pos(a,bottom),pos(b,bottom),pos(b,y),pos(a,y),C.podium);
  const f=wallFace(a,b);
  plate(out,'paving',f,0,f.length,y-.31,y,.012,C.pave);
  if(i)faceCoursing(out,f,bottom,y-.31,i,level);
 }
 if(level>1){
  // Darker paving band along the walkway, as photographed.
  const c=(bridgeStart+bridgeEnd)/2;
  quad4(out,'paving',[x0,y+.006,c+.9],[x2,y+.006,c+.9],[x2,y+.006,c-.9],[x0,y+.006,c-.9],C.pave);
 }
 if(!level)return;
 const rails=[[[railStart,toe-.1],[x2-.1,toe-.1]],[[x2-.1,toe-.1],[x2-.1,bridgeEnd]],
  [[x2-.1,bridgeStart],[x2-.1,west+.1]],[[x2-.1,west+.1],[inner,west+.1]]];
 for(const [a,b] of rails){
  const f=wallFace(a,b),l=f.length,n=Math.max(1,Math.round(l/2));
  fbox(out,'metal',f,0,l,y+1.0,y+1.07,-.035,.035,C.rail,{bottom:true});
  fbox(out,'metal',f,0,l,y+.12,y+.16,-.02,.02,C.rail,{bottom:true});
  for(let i=0;i<=n;i++){
   const u=mix(.03,l-.03,i/n);
   fbox(out,'metal',f,u-.03,u+.03,y,y+1.0,-.03,.03,C.rail);
  }
  if(level<2)continue;
  const m=Math.round(l/(level>2?.14:.28));
  for(let i=1;i<m;i++){
   const u=l*i/m,w=.011;
   plate(out,'metal',f,u-w,u+w,y+.16,y+1.0,.004,C.rail);
   quad4(out,'metal',f.P(u+w,y+.16,-.004),f.P(u-w,y+.16,-.004),f.P(u-w,y+1.0,-.004),f.P(u+w,y+1.0,-.004),C.rail);
  }
 }
}

function liftAndGallery(out,level){
 const {liftBase}=entry,y=roof.glassTowerTop;
 const lift=entry.lift.toReversed();
 const point=(p,n)=>pos(p,n);
 for(const [i,b] of lift.entries()){
  const a=lift[(i+lift.length-1)%lift.length],f=wallFace(a,b);
  quad4(out,'metal',point(a,liftBase),point(b,liftBase),point(b,y),point(a,y),C.veil);
  if(i!==2)plate(out,'glass',f,.10,f.length-.1,liftBase+.17,y-.39,.024,
   i===0?C.sideGlass:C.lightGlass);
  if(level)for(let k=1;k<7;k++){
   const h=mix(liftBase,y,k/7);
   plate(out,'metal',f,.05,f.length-.05,h-.075,h+.075,.052,C.frame);
  }
  if(level>1)fbox(out,'metal',f,.06,.14,liftBase+.10,y-.14,.02,.064,C.frame);
 }
 tri(out,'metal',point(lift[0],y),point(lift[1],y),point(lift[2],y),C.veil);
 const x0=-10.85,x1=-8.6,z0=25.1,z1=33.3,t=roof.deck+.22;
 abox(out,'metal',[x0,t-.22,z0],[x1,t,z1],C.veil);
 for(const side of [-1,1]){
  const f=side===-1?facade([x0,z0],[0,1]):facade([x1,z1],[0,-1]);
  plate(out,'glass',f,0,z1-z0,t+.08,t+2.3,0,C.lightGlass);
  for(const c of [.09,(z1-z0)*.5,z1-z0-.09])
   plate(out,'metal',f,c-.031,c+.031,t+.02,t+2.35,.029,C.frame);
 }
 abox(out,'metal',[x0-.06,t+2.25,z0],[x1+.06,t+2.53,z1],C.veil);
 const g0=-18.41,g1=15.59,z=-9.9,front=facade([0,z+12.42],[1,0]);
 fbox(out,'metal',front,g0,g1,roof.deck+.03,roof.galleryTop,-12.4,-.22,C.bronze);
 if(level){
  const m=level>1?23:11;
  for(let i=0;i<m;i++){
   const a=mix(g0+.1,g1-.1,i/m),b=mix(g0+.1,g1-.1,(i+.87)/m);
   plate(out,'metal',front,a,b,roof.deck+.22,roof.galleryTop-.18,-.20,i%4===0?C.bronze:C.veil);
  }
  fbox(out,'metal',front,g0-.055,g1+.055,roof.galleryTop-.16,roof.galleryTop,-12.46,-.17,C.veil);
 }
 if(level>0)for(const [x,z,w] of [[-19.1,20.2,5.04],[19,20.3,4.6],[20,-23.7,5.47],[-11,23,3.8]]){
  abox(out,'paving',[x,roof.deck,z],[x+w,roof.deck+.52,z+1.44],C.pave);
  abox(out,'paving',[x+.19,roof.deck+.51,z+.21],[x+w-.20,roof.deck+.64,z+1.23],C.lowGreen);
 }
}

function make(out,level){
 podium(out,level);
 upper(out,level);
 glazedFoyer(out,level);
 liftAndGallery(out,level);
}
export const buildSkyline=layered(out=>make(out,0));
export const buildDistrict=layered(out=>make(out,1));
export const buildStreet=layered(out=>make(out,2));
export const buildCloseup=layered(out=>make(out,3));
