import fit from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {buildChineseHipRoof} from '../../../../../../../../packages/worldgen/scripts/chinese-roof-geometry.mjs';
import {abox,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 stone:{slot:'wall',graph:'stone_granite',roughness:.94},
 brick:{slot:'wall',graph:'brick_flemish',roughness:.94,baseColorFactor:[.54,.65,.70,1]},
 paving:{slot:'foundation',graph:'stone_limestone_weathered',roughness:.96},
 clay:{slot:'roof',graph:'tile_ceramic',roughness:.91},
 lacquer:{slot:'trim',graph:'wood_vertical',roughness:.79},
 bronze:{slot:'trim',graph:'metal_bronze_cast',roughness:.74},
 shade:{slot:'window',localRef:'palette:#ffffff',roughness:.83},
};
const c={
 grey:rgb('858e8d'), slate:rgb('686f70'), granite:rgb('96968a'), light:rgb('969e98'),
 dark:rgb('3c4243'), stone:rgb('8f8b79'), brick:rgb('858a86'), passage:rgb('a69b80'),
 red:rgb('a74739'), redDark:rgb('75352e'), redLight:rgb('bc5541'), lattice:rgb('684a34'),
 leaf:rgb('626c61'), roof:rgb('52615a'), corner:rgb('6b7160'), green:rgb('416b62'),
 blue:rgb('3f5960'), gold:rgb('b99d60'), pale:rgb('a9a27f'),
};
const {half,opening,bottom,deck,height}=fit.shell;
const spring=2.43,rise=2.14;
const vaultSegments=[6,10,14,18];
const turn=([x,y,z],i)=>[[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][i];
const archY=x=>spring+rise*Math.sqrt(Math.max(0,1-x*x/(opening*opening)));
const mix=(a,b,t)=>a+(b-a)*t;

function oriented(out,material,points,target,tint){
 const n=normalFor(...points.slice(0,3));
 const p=n.reduce((sum,v,i)=>sum+v*target[i],0)<0?points.toReversed():points;
 if(p.length===3)tri(out,material,...p,tint);
 else if(p.length===4)quad4(out,material,...p,tint);
 else for(let i=1;i<p.length-1;i++)tri(out,material,p[0],p[i],p[i+1],tint);
}
function localFace(out,material,points,i,normal,tint){
 oriented(out,material,points.map(p=>turn(p,i)),turn(normal,i),tint);
}

function cornerBodies(out,detail){
 for(const [x0,x1] of [[-half,-opening],[opening,half]]){
  for(const [z0,z1] of [[-half,-opening],[opening,half]]){
   abox(out,'brick',[x0,bottom,z0],[x1,deck,z1],c.brick);
  }
 }
 if(!detail)return;
 for(const [face,tint] of [[.31,c.slate],[7.77,c.grey],[8.06,c.light]]){
  for(let i=0;i<4;i++){
   for(const [left,right] of [[-half,-opening],[opening,half]]){
    localFace(out,'stone',[[left,face,half+.008],[right,face,half+.008],
     [right,face+.20,half+.008],[left,face+.20,half+.008]],i,[0,0,1],tint);
   }
  }
 }
}
function archArms(out,detail){
 const count=vaultSegments[detail];
 for(let i=0;i<4;i++){
  for(let j=0;j<count;j++){
   const a=-opening+2*opening*j/count,b=-opening+2*opening*(j+1)/count;
   const ya=archY(a),yb=archY(b),depth=half;
   localFace(out,'brick',[[a,ya,depth],[b,yb,depth],[b,deck,depth],[a,deck,depth]],i,[0,0,1],c.brick);
   localFace(out,'stone',[[a,ya,opening],[b,yb,opening],[b,yb,depth],[a,ya,depth]],i,[0,-1,0],c.slate);
   localFace(out,'paving',[[a,deck,opening],[b,deck,opening],[b,deck,depth],[a,deck,depth]],i,[0,1,0],c.granite);
  }
  const rim=(a,t)=>[(opening+t)*Math.cos(a),spring+(rise+t)*Math.sin(a),half+.018];
  const steps=detail?count:6;
  for(let j=0;j<steps;j++){
   const a=j*Math.PI/steps,b=(j+1)*Math.PI/steps;
   localFace(out,'stone',[rim(a,0),rim(a,.36),rim(b,.36),rim(b,0)],i,[0,0,1],
    detail&&j%2===0?c.light:c.grey);
  }
  for(const s of [-1,1]){
   const a=s*opening,b=s*(opening+.35);
   localFace(out,'stone',[[a,bottom,half+.018],[b,bottom,half+.018],
    [b,spring,half+.018],[a,spring,half+.018]],i,[0,0,1],c.grey);
  }
  localFace(out,'stone',[[-1.43,5.21,half+.027],[1.43,5.21,half+.027],
   [1.43,6.04,half+.027],[-1.43,6.04,half+.027]],i,[0,0,1],c.granite);
  localFace(out,'shade',[[-1.15,5.36,half+.033],[1.15,5.36,half+.033],
   [1.15,5.88,half+.033],[-1.15,5.88,half+.033]],i,[0,0,1],c.dark);
  if(detail>1){
   for(const x of [-.60,.60]){
    localFace(out,'bronze',[[x-.20,5.44,half+.037],[x+.20,5.44,half+.037],
     [x+.20,5.79,half+.037],[x-.20,5.79,half+.037]],i,[0,0,1],c.pale);
   }
  }
 }
}
function crossVault(out,detail){
 const count=vaultSegments[detail];
 const p=(x,z)=>[x,Math.max(archY(x),archY(z)),z];
 for(let a=0;a<count;a++){
  for(let b=0;b<count;b++){
   const x=-opening+2*opening*a/count,z=-opening+2*opening*b/count,d=2*opening/count;
   oriented(out,'stone',[p(x,z),p(x+d,z),p(x+d,z+d),p(x,z+d)],[0,-1,0],c.slate);
  }
 }
 oriented(out,'paving',[[-opening,deck,-opening],[opening,deck,-opening],[opening,deck,opening],
  [-opening,deck,opening]],[0,1,0],c.granite);
}
function sidePortals(out,detail){
 const mid=[-6.17,6.17];
 const n=detail?10:4;
 for(const x of mid){
  const a=x-.82,b=x+.82,top=2.21,z=half+.031;
  quad4(out,'shade',[a,-.88,z],[b,-.88,z],[b,top,z],[a,top,z],c.dark);
  for(let j=0;j<n;j++){
   const angle=j*Math.PI/n,next=(j+1)*Math.PI/n;
   const p=(t,r)=>[x+r*Math.cos(t),top+r*Math.sin(t),z];
   tri(out,'shade',[x,top,z],p(angle,.82),p(next,.82),c.dark);
   quad4(out,'stone',p(angle,.82),p(angle,.99),p(next,.99),p(next,.82),c.light);
  }
 }
}
function tunnelFloor(out){
 const {arms,centreGrid,stations,surfaceOffset}=fit.floor;
 const marks=[-2.18,0,2.18];
 for(let i=0;i<4;i++){
  const at=(r,j)=>[marks[j],arms[i][r][j]+surfaceOffset,stations[r]];
  for(let r=1;r<stations.length;r++){
   for(let j=1;j<marks.length;j++){
    localFace(out,'paving',[at(r-1,j-1),at(r-1,j),at(r,j),at(r,j-1)],i,[0,1,0],c.passage);
   }
  }
 }
 const at=(x,z)=>[marks[x],centreGrid[x][z]+surfaceOffset,marks[z]];
 for(let x=1;x<marks.length;x++){
  for(let z=1;z<marks.length;z++){
   oriented(out,'paving',[at(x-1,z-1),at(x,z-1),at(x,z),at(x-1,z)],[0,1,0],c.passage);
  }
 }
}

function roof(out,x,z,w,d,y,riseM,detail,tint,angle=0){
 buildChineseHipRoof((role,p,n)=>oriented(out,role,p,n,tint),
  {x,z,width:w,depth:d,low:y,rise:riseM,angle},Math.min(detail,2),'clay');
}
function box(out,role,x,z,wide,depth,a,b,col){
 abox(out,role,[x-wide/2,a,z-depth/2],[x+wide/2,b,z+depth/2],col);
}
function railing(out,halfX,halfZ,y,detail){
 box(out,'lacquer',0,-halfZ,2*halfX,.18,y+.58,y+.75,c.redDark);
 box(out,'lacquer',0,halfZ,2*halfX,.18,y+.58,y+.75,c.redDark);
 box(out,'lacquer',-halfX,0,.18,2*halfZ,y+.58,y+.75,c.redDark);
 box(out,'lacquer',halfX,0,.18,2*halfZ,y+.58,y+.75,c.redDark);
 if(detail>0)for(let i=0;i<4;i++){
  const span=i%2?halfZ:halfX,z=i%2?halfX:halfZ;
  const count=detail>1?7:4;
  for(let j=0;j<count;j++){
   const u=mix(-span+.1,span-.1,j/(count-1)),p=turn([u,0,z],i);
   box(out,'lacquer',p[0],p[2],.11,.11,y+.02,y+.62,c.red);
  }
 }
}
function gallery(out,w,d,y,h,detail){
 const low=y+.17,tall=h-.08;
 box(out,'lacquer',0,0,w,d,y,low,c.redLight);
 box(out,'shade',0,0,w*.74,d*.71,low,tall,c.lattice);
 box(out,'lacquer',0,0,w,d,h-.43,h+.04,c.redDark);
 box(out,'lacquer',0,0,w+.26,d+.25,h-.33,h-.12,c.green);
 if(!detail)return;
 for(let i=0;i<4;i++){
  const width=i%2?d:w,depth=i%2?w:d;
  const count=detail===1?4:6;
  for(let j=0;j<count;j++){
   const u=mix(-width*.46,width*.46,j/(count-1));
   const [x,,z]=turn([u,0,depth*.458],i);
   box(out,'lacquer',x,z,detail>1?.22:.27,detail>1?.22:.27,low,h-.18,c.red);
   if(detail>1){
    box(out,'lacquer',x,z,.40,.40,h-.70,h-.53,c.blue);
    box(out,'bronze',x,z,.55,.48,h-.53,h-.36,c.gold);
   }
  }
  if(detail>1){
   const h0=h-.93;
   for(const t of [.22,.40,.58,.76]){
    const u=(t-.5)*width*.82,z=depth*.382;
    localFace(out,'lacquer',[[u-.026,low,z],[u+.026,low,z],[u+.026,h0,z],[u-.026,h0,z]],i,[0,0,1],c.red);
   }
  }
 }
}
function upper(out,detail){
 gallery(out,11.3,10.7,deck,13.85,detail);
 roof(out,0,0,12.88,12.35,13.72,2.01,detail,c.leaf);
 gallery(out,8.69,8.17,14.87,18.55,detail);
 roof(out,0,0,10.12,9.53,18.43,1.96,detail,c.roof);
 gallery(out,6.79,6.11,19.76,23.58,detail);
 roof(out,0,0,8.35,6.43,23.49,2.42,detail,c.leaf);
 roof(out,0,0,7.94,5.6,23.55,2.22,detail,c.roof,Math.PI/2);
 box(out,'bronze',0,0,.28,.23,25.88,height,c.gold);
 if(detail>1){
  for(const s of [-1,1])box(out,'bronze',s*2.11,0,.37,.20,25.80,26.18,c.gold);
 }
 if(detail){
  railing(out,10.44,10.44,deck,detail);
  railing(out,5.39,5.05,deck+.02,detail);
  railing(out,4.09,3.87,14.87,detail===3?2:1);
  railing(out,3.23,2.93,19.76,detail===3?2:1);
 }
 for(const x of [-7.9,7.9]){
  for(const z of [-7.9,7.9]){
   box(out,'brick',x,z,2.65,2.73,deck,deck+.64,c.grey);
   box(out,'shade',x,z,1.79,1.85,deck+.64,11.11,c.lattice);
   const width=detail?2.31:2.07;
   if(detail)for(const ox of [-width/2,width/2])for(const oz of [-width/2,width/2])
    box(out,'lacquer',x+ox,z+oz,.21,.21,deck+.54,11.43,c.red);
   box(out,'lacquer',x,z,2.71,2.76,11.08,11.43,c.green);
   roof(out,x,z,2.91,2.98,11.35,1.39,detail===3?2:detail?1:0,c.corner);
  }
 }
}
function tower(out,detail){
 cornerBodies(out,detail);
 archArms(out,detail);
 crossVault(out,detail);
 sidePortals(out,detail);
 tunnelFloor(out);
 upper(out,detail);
}
export const buildSkyline=out=>tower(out,0);
export const buildDistrict=out=>tower(out,1);
export const buildStreet=out=>tower(out,2);
export const buildCloseup=out=>tower(out,3);
