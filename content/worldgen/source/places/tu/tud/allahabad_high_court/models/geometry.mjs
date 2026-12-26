import plan from './exterior-fit.json' with {type:'json'};
import {normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {box,quad,tube} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
 wall:{graph:'plaster_lime',slot:'wall',roughness:.89},
 stone:{graph:'stone_limestone',slot:'trim',roughness:.84},
 base:{graph:'stone_ashlar',slot:'foundation',roughness:.94},
 roof:{graph:'tile_flat',slot:'roof',roughness:.85},
 iron:{graph:'metal_painted',slot:'trim',roughness:.65,metallic:.14},
 pane:{localRef:'palette:#485354',name:'recessed shutters',slot:'window',roughness:.54,baseColorFactor:[.27,.32,.33,1]},
 wood:{localRef:'palette:#605043',name:'dark timber doors',slot:'door',roughness:.76,baseColorFactor:[.34,.28,.23,1]},
};
const c={wall:[.88,.79,.63],pale:[.94,.89,.77],base:[.73,.66,.54],shade:[.63,.56,.47],
 cream:[.91,.85,.72],glass:[.37,.45,.47],green:[.37,.46,.42],wood:[.48,.38,.30],tile:[.64,.37,.28],
 brick:[.54,.32,.25],dome:[.90,.89,.79],grey:[.68,.68,.61]};
const center=11.86;
const at=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function face(out,role,pts,color,up=false){
 let n=normalFor(pts[0],pts[1],pts[2]);
 if(up&&n[1]<0){pts=pts.toReversed();n=normalFor(pts[0],pts[1],pts[2]);}
 if(pts.length===4)quad(out,role,pts,n,color);
 else out.addTriangle(role,'palette:#ffffff',pts,n,[[0,0],[1,0],[.5,1]],color);
}
const area=ring=>ring.reduce((sum,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;
},0);
function skin(out,role,lo,hi,outside,inside,cap=false){
 for(const [index,ring] of plan.rings.entries()){
  const reverse=(area(ring)>0)!==(index>0);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   const p=[at(a,lo),at(b,lo),at(b,hi),at(a,hi)];
   face(out,role,reverse?p.toReversed():p,index===0?outside:inside);
  }
 }
 if(cap)for(let i=0;i<plan.triangles.length;i+=3){
  face(out,role,plan.triangles.slice(i,i+3).map(j=>at(plan.verts[j],hi)),outside,true);
 }
}
function frame([nx,nz],x,z){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function panel(out,role,p,a,b,lo,hi,depth,col){
 face(out,role,[p(a,lo,depth),p(b,lo,depth),p(b,hi,depth),p(a,hi,depth)],col);
}
function ledge(out,p,a,b,lo,hi,d,col=c.cream){
 panel(out,'stone',p,a,b,lo,hi,d+.045,col);
 face(out,'stone',[p(a,hi,d-.08),p(b,hi,d-.08),p(b,hi,d+.045),p(a,hi,d+.045)],col,true);
}
function roundArch(out,p,w,lo,spring,rise,detail,col=c.glass,isDoor=false){
 const role=isDoor?'wood':'pane';
 const trim=isDoor?.27:.16;
 panel(out,role,p,-w,w,lo,spring+.01,.088,col);
 const n=[5,7,11,15][detail];
 const curve=(a,rx,ry,d)=>p(rx*Math.sin(a),spring+ry*Math.cos(a),d);
 for(let i=0;i<n;i++){
  const a=(-.5+i/n)*Math.PI,b=(-.5+(i+1)/n)*Math.PI;
  face(out,role,[p(0,spring,.089),curve(b,w,rise,.089),curve(a,w,rise,.089)],col);
  face(out,'stone',[curve(a,w,rise,.115),curve(b,w,rise,.115),
   curve(b,w+trim,rise+trim,.165),curve(a,w+trim,rise+trim,.165)],c.pale);
 }
 panel(out,'stone',p,-w-trim,-w,lo,spring,.122,c.pale);
 panel(out,'stone',p,w,w+trim,lo,spring,.122,c.pale);
 if(detail===0)return;
 ledge(out,p,-w-.24,w+.24,lo-.15,lo-.02,.105);
 const colours=isDoor?c.shade:c.cream;
 for(const u of [-.48,0,.48])panel(out,'iron',p,w*u-.024,w*u+.024,lo,spring+rise*(u===0?.9:.73),.131,colours);
 if(detail>1)panel(out,'iron',p,-w,w,spring-.10,spring-.048,.127,colours);
}
function hip(out,x0,x1,z0,z1,eave,top,seam=c.tile){
 const width=x1-x0, depth=z1-z0, ridge=(z0+z1)/2;
 const shift=Math.min(width*.275,depth*.43);
 const a=[x0,eave,z0],b=[x1,eave,z0],c0=[x1,eave,z1],d=[x0,eave,z1];
 const p=[x0+shift,top,ridge],q=[x1-shift,top,ridge];
 face(out,'roof',[a,p,q,b],c.brick,true);
 face(out,'roof',[c0,q,p,d],seam,true);
 face(out,'roof',[a,d,p],c.brick,true);
 face(out,'roof',[b,q,c0],seam,true);
}
function roofs(out,detail){
 hip(out,-48.27,.83,11.06,24.95,9.32,14.07);
 hip(out,-38.15,1.24,-7.78,7.20,9.31,13.24);
 hip(out,22.99,68.18,-7.78,22.91,9.32,14.65);
 hip(out,-64.93,-38.83,-25.32,-10.73,9.27,13.61);
 hip(out,58.88,87.21,-25.97,-10.59,9.31,13.64);
 hip(out,70.26,80.72,-10.29,6.69,9.32,12.69);
 hip(out,-58.47,-48.74,-6.02,6.24,9.31,12.31);
 if(detail===0)return;
 for(const [xs,z0,y] of [[[-41.2,-31.7,-22.4,-13,-3.62],21.23,10.76],[[28.2,37.6,46.9,56.3,65.5],18.69,10.68]]){
  for(const x of xs){
   box(out,'wall',[x-.73,y,z0-1.95],[x+.73,y+1.13,z0+.29],c.cream);
   hip(out,x-.88,x+.88,z0-1.98,z0+.38,y+1.09,y+1.69);
   if(detail>1)roundArch(out,frame([0,1],x,z0+.29),.34,y+.15,y+.64,.31,0,c.glass);
  }
 }
}
function elevation(out,detail){
 if(detail===0)return;
 for(const [index,ring] of plan.rings.entries()){
  const sign=(area(ring)>0)!==(index>0)?1:-1;
  for(let k=0;k<ring.length;k++){
   const a=ring[k],b=ring[(k+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
   if(width<7.3||index===0&&k===0)continue;
   const count=Math.max(1,Math.round(width/(detail===1?10.5:6.20)));
   for(let i=0;i<count;i++){
    const [x,z]=mix(a,b,(i+.5)/count);
    const place=frame([sign*dz/width,-sign*dx/width],x,z);
    const p=index===0?place:(u,y,d)=>place(u,y,d*.30);
    roundArch(out,p,1.40,1.33,3.14,1.03,detail===1?0:2,i%5===0?c.green:c.glass);
    roundArch(out,p,1.19,5.76,7.31,.87,detail===1?0:2,c.glass);
    if(detail>1){
     for(const col of [-1.93,1.93]){
      panel(out,'stone',p,col-.17,col+.17,.66,8.92,.064,c.pale);
      ledge(out,p,col-.27,col+.27,4.63,4.84,.095,c.cream);
     }
     ledge(out,p,-1.68,1.68,4.62,4.84,.17);
    }
    if(detail===3)for(const y of [1.71,2.21,2.7,6.04,6.52]){
     const v=y>5.9?1.14:1.34;
     panel(out,'iron',p,-v,v,y,y+.028,.129,c.green);
    }
   }
  }
 }
}
function dome(out,detail){
 const x=center,z=25.2;
 const n=[10,18,28,40][detail];
 const shape=[
  [7.48,12.69],[7.48,13.19],[7.15,13.59],[7.15,16.21],[7.37,16.52],
  [7.14,16.79],[6.96,17.90],[6.67,19.35],[6.10,20.9],[5.32,22.4],
  [4.42,23.67],[3.24,24.78],[2.09,25.54],[1.08,26.03],[.46,26.33],[.31,26.74],
  [.25,27.13],[.12,27.94],[.062,28.44],
 ];
 const profile=detail===0?shape.filter((_,i)=>i%3===0||i===8||i===shape.length-1):shape;
 const sample=([r,y])=>Array.from({length:n},(_,i)=>{
  const t=2*Math.PI*i/n;return [x+r*Math.sin(t),y,z+r*Math.cos(t)];
 });
 const rings=profile.map(sample);
 for(let j=1;j<rings.length;j++){
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   face(out,j<5?'stone':'wall',[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],j<4?c.pale:c.dome);
  }
 }
 const cap=rings.at(-1);
 for(let i=1;i<n-1;i++)face(out,'stone',[cap[0],cap[i],cap[i+1]],c.pale,true);
 if(detail>1)for(let i=0;i<n;i+=Math.ceil(n/10)){
  const t=2*Math.PI*i/n;
  for(let j=7;j<15;j++){
   const a=profile[j-1],b=profile[j];
   const coord=([r,y])=>[x+(r+.019)*Math.sin(t),y,z+(r+.019)*Math.cos(t)];
   tube(out,'stone',coord(a),coord(b),.047,c.grey,4);
  }
 }
}
function portico(out,detail){
 const z=41.405,p=frame([0,1],center,z);
 box(out,'wall',[.99,9.02,24.78],[22.65,13.92,z],c.wall);
 box(out,'stone',[.92,12.91,24.55],[22.73,13.18,z+.16],c.pale);
 box(out,'stone',[.65,13.82,24.35],[22.92,14.10,z+.22],c.cream);
 const A=[.50,14.1,z+.11],B=[center,18.32,z+.11],C=[23.17,14.1,z+.11];
 face(out,'wall',[C,B,A],c.pale);
 face(out,'roof',[[.50,14.1,35.3],A,B,[center,18.32,35.3]],c.tile,true);
 face(out,'roof',[[center,18.32,35.3],B,C,[23.17,14.1,35.3]],c.brick,true);
 if(detail>0){
  tube(out,'stone',A,B,.155,c.pale,4);
  tube(out,'stone',B,C,.155,c.pale,4);
  // The west portico has a flat head and three upper bays.
  panel(out,'wood',p,-2.81,2.81,.8,4.50,.16,c.wood);
  box(out,'stone',[center-4.53,4.49,z-.14],[center+4.53,4.92,z+1.14],c.cream);
  for(const dx of [-4.12,-1.46,1.46,4.12]){
    box(out,'stone',[center+dx-.26,.78,z+.28],[center+dx+.26,4.54,z+.81],c.pale);
  }
  for(const dx of [-3.79,0,3.79]){
    panel(out,'pane',p,dx-1.32,dx+1.32,7.38,10.89,.074,c.glass);
    ledge(out,p,dx-1.45,dx+1.45,7.22,7.52,.17);
    if(detail>1)panel(out,'stone',p,dx-.062,dx+.062,7.52,10.89,.18,c.cream);
  }

  for(const x of [-7.84,7.84]){
   roundArch(out,frame([0,1],center+x,z),1.20,1.86,3.54,1.01,detail,c.glass);
   roundArch(out,frame([0,1],center+x,z),1.15,7.90,9.35,.93,detail,c.glass);
  }
  for(const x of [4.74,8.33,15.40,18.99]){
   box(out,'stone',[x-.49,.77,z-.15],[x+.49,12.71,z+.36],c.pale);
   box(out,'stone',[x-.67,.78,z-.20],[x+.67,1.17,z+.48],c.cream);
   box(out,'stone',[x-.67,12.68,z-.18],[x+.67,13.15,z+.46],c.cream);
  }
 }
 dome(out,detail);
}
function steps(out,detail){
 const {front,threshold,edges}=plan.step,n=[3,4,4,4][detail];
 for(let i=1;i<edges.length;i++){
  const [xa,za,ya]=edges[i-1],[xb,zb,yb]=edges[i];
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n;
   const qa=front+(za-front)*a,qb=front+(zb-front)*a,ra=front+(za-front)*b,rb=front+(zb-front)*b;
   const highA=threshold+(ya-threshold)*a,highB=threshold+(yb-threshold)*a;
   const lowA=threshold+(ya-threshold)*b,lowB=threshold+(yb-threshold)*b;
   face(out,'stone',[[xa,highA,qa],[xb,highB,qb],[xb,highB,rb],[xa,highA,ra]],c.pale,true);
   face(out,'base',[[xa,j===n-1?lowA-.5:lowA,ra],[xb,j===n-1?lowB-.5:lowB,rb],[xb,highB,rb],[xa,highA,ra]],c.base);
   const floor=Math.min(ya,yb)-.52;
   if(i===1)face(out,'base',[[xa,floor,ra],[xa,floor,qa],[xa,highA,qa],[xa,highA,ra]],c.base);
   if(i===edges.length-1)face(out,'base',[[xb,floor,qb],[xb,floor,rb],[xb,highB,rb],[xb,highB,qb]],c.base);
  }
 }
}
function build(out,detail){
 skin(out,'base',plan.base,.48,c.base,c.shade);
 skin(out,'wall',.48,4.61,c.wall,c.cream);
 skin(out,'stone',4.61,4.89,c.pale,c.cream);
 skin(out,'wall',4.89,8.98,c.wall,c.cream);
 skin(out,'stone',8.98,9.32,c.pale,c.pale,true);
 elevation(out,detail);
 roofs(out,detail);
 portico(out,detail);
 steps(out,detail);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
