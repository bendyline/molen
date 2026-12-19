import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {box} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {beam} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {face,palette,surface,edge,panel,arch,cap} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces={stone:surface('wall','stone_limestone_raw'),trim:surface('trim','stone_limestone_raw'),roof:surface('roof','metal_painted',.65,.25),glass:surface('trim','metal_painted',.35,.2),metal:surface('trim','metal_painted',.55,.35),wood:surface('door','wood_plain')};
const c=palette({wall:'f2e6cb',trim:'f3eddd',foot:'b7afa0',roof:'8eaaa1',rib:'647c73',glass:'586366',metal:'6e6752',door:'54483a',joints:'c3b79b'});
const W=8.58386,D=8.58386,step=5.3,G=[-7.95,-2.65,2.65,7.95];
const B=(o,s,x,y,z,a,b,d,col)=>box(o,s,[x,y,z],[a,b,d],col);
const rs=[6,8,12,16];
function ring(o,slot,pos,ys,n,col){
 const phase=n===8?Math.PI/8:0;
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<n;i++){
  const [y,r]=ys[j],[top,width]=ys[j+1],a=phase+i*2*Math.PI/n,b=phase+(i+1)*2*Math.PI/n;
  const p=(angle,Y,R)=>[pos[0]+Math.cos(angle)*R,Y,pos[1]+Math.sin(angle)*R];
  face(o,slot,[p(a,y,r),p(b,y,r),p(b,top,width),p(a,top,width)],[Math.cos((a+b)/2),Math.abs(top-y)<.01?1:.1,Math.sin((a+b)/2)],col);
 }
}

function profile(o,slot,x,z,ys,tier,col){ring(o,slot,[x,z],ys,tier===2 && Math.max(...ys.map(p=>p[1]))<.7?6:rs[tier],col);}
function polygonShaft(o,y0,y1,r,n,col,phase=Math.PI/8){
 for(let i=0;i<n;i++){const a=phase+i*2*Math.PI/n,b=phase+(i+1)*2*Math.PI/n;face(o,'stone',[[r*Math.cos(a),y0,r*Math.sin(a)],[r*Math.cos(b),y0,r*Math.sin(b)],[r*Math.cos(b),y1,r*Math.sin(b)],[r*Math.cos(a),y1,r*Math.sin(a)]],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],col);}
}
function archBand(o,w,l,r,spring,top,depth,n,tier){
 const cx=(l+r)/2,rad=(r-l)/2;
 for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n,x=cx+rad*Math.cos(a),v=cx+rad*Math.cos(b),y=spring+rad*Math.sin(a),q=spring+rad*Math.sin(b);
  for(const side of[0,-depth])face(o,'stone',[w.p(x,y,side),w.p(v,q,side),w.p(v,top,side),w.p(x,top,side)],side===0?w.normal:w.normal.map(k=>-k),c.wall);
  face(o,'stone',[w.p(x,y,0),w.p(x,y,-depth),w.p(v,q,-depth),w.p(v,q,0)],[-Math.cos((a+b)/2)*w.normal[2],-Math.sin((a+b)/2),Math.cos((a+b)/2)*w.normal[0]],c.trim);
  if(tier>=2){const rr=rad+.22;face(o,'trim',[w.p(x,y,.025),w.p(v,q,.025),w.p(cx+rr*Math.cos(b),spring+rr*Math.sin(b),.025),w.p(cx+rr*Math.cos(a),spring+rr*Math.sin(a),.025)],w.normal,i%3===0?c.trim:c.wall);}
 }
}
function gallery(o,y,shaftR,outer,n,tier){
 const phase=n===8?Math.PI/8:0,levels=tier===0?[[y-.4,shaftR],[y-.12,outer],[y+.65,outer],[y+.65,shaftR]]:[[y-.52,shaftR],[y-.28,outer-.16],[y-.13,outer],[y+.02,outer],[y+.02,outer-.18],[y+.76,outer-.18],[y+.76,outer],[y+.87,outer],[y+.87,shaftR]];
 if(tier<=1){ring(o,'trim',[0,0],[[y-.4,shaftR],[y-.12,outer],[y+.76,outer],[y+.76,shaftR]],n,c.trim);return;}
 // Solid floor and continuous coping, with original geometric lattice between them.
 ring(o,'trim',[0,0],levels.slice(0,5),n,c.trim);ring(o,'trim',[0,0],[[y+.022,shaftR-.05],[y+.022,outer]],n,c.trim);ring(o,'trim',[0,0],[[y+.76,outer-.23],[y+.76,outer],[y+.87,outer],[y+.87,outer-.23]],n,c.trim);
 for(let i=0;i<n;i++){
  const a=phase+i*2*Math.PI/n,b=phase+(i+1)*2*Math.PI/n;const A=[Math.cos(a)*(outer-.12),Math.sin(a)*(outer-.12)],Z=[Math.cos(b)*(outer-.12),Math.sin(b)*(outer-.12)];
  beam(o,'trim',[...[] ,A[0],y+.02,A[1]],[A[0],y+.8,A[1]],.14,.14,c.trim);
  const sections=tier===1?2:4;
  for(let j=0;j<sections;j++){const t=j/sections,u=(j+1)/sections,P=(f,Y)=>[A[0]+(Z[0]-A[0])*f,Y,A[1]+(Z[1]-A[1])*f];beam(o,'trim',P(t,y+.12),P(u,y+.68),.055,.055,c.trim);if(tier>=2)beam(o,'trim',P(t,y+.68),P(u,y+.12),.055,.055,c.trim);}
  if(tier>=3){const m=(a+b)/2;beam(o,'trim',[Math.cos(m)*shaftR,y-.85,Math.sin(m)*shaftR],[Math.cos(m)*(outer-.18),y-.15,Math.sin(m)*(outer-.18)],.22,.25,c.trim);}
 }
}
function pointedWindow(o,w,x,tier){
 const rx=.48,base=7.7,spring=9.5,ry=.7;
 const shape=tier===1?[[-1,0],[-.65,.55],[0,1],[.65,.55],[1,0]]:[[-1,0],[-.95,.3],[-.68,.56],[-.32,.73],[0,1],[.32,.73],[.68,.56],[.95,.3],[1,0]];
 panel(o,'glass',w,x-rx,x+rx,base,spring,.66,c.glass);
 for(let i=0;i<shape.length-1;i++){
  const [a,b]=shape[i],[d,e]=shape[i+1];
  face(o,'glass',[w.p(x,spring,.66),w.p(x+a*rx,spring+b*ry,.66),w.p(x+d*rx,spring+e*ry,.66)],w.normal,c.glass);
  if(tier>=2)face(o,'trim',[w.p(x+a*rx,spring+b*ry,.705),w.p(x+d*rx,spring+e*ry,.705),w.p(x+d*(rx+.11),spring+e*(ry+.13),.705),w.p(x+a*(rx+.11),spring+b*(ry+.13),.705)],w.normal,c.trim);
 }
 if(tier>=2)for(const side of[-1,1])panel(o,'trim',w,x+side*rx-.055,x+side*rx+.055,base,spring,.705,c.trim);
}
function dome(o,x,z,r,base,height,tier,col=c.roof){
 const ys=tier===0?[[base,r],[base+height*.58,r*.75],[base+height,.08]]:[[base,r],[base+height*.17,r*.97],[base+height*.52,r*.8],[base+height*.82,r*.45],[base+height,.09]];
 profile(o,'roof',x,z,ys,tier,col);
 if(tier>=3)for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let j=0;j<ys.length-1;j++)beam(o,'roof',[x+Math.cos(a)*(ys[j][1]+.02),ys[j][0],z+Math.sin(a)*(ys[j][1]+.02)],[x+Math.cos(a)*(ys[j+1][1]+.02),ys[j+1][0],z+Math.sin(a)*(ys[j+1][1]+.02)],.045,.05,c.rib);}
}
function finial(o,x,z,y,h,tier){
 profile(o,'metal',x,z,tier<=1?[[y,.07],[y+h,.025]]:[[y,.1],[y+h*.22,.1],[y+h*.27,.18],[y+h*.35,.1],[y+h*.62,.06]],tier,c.metal);
 if(tier>=2){const n=8,rr=h*.2;for(let i=0;i<n;i++){const a=Math.PI*.6+Math.PI*1.8*i/n,b=Math.PI*.6+Math.PI*1.8*(i+1)/n;beam(o,'metal',[x+Math.cos(a)*rr,y+h*.8+Math.sin(a)*rr,z],[x+Math.cos(b)*rr,y+h*.8+Math.sin(b)*rr,z],.045,.045,c.metal);}}
}
function turret(o,x,z,tier){
 profile(o,'stone',x,z,tier===1?[[11.4,.27],[12.7,.27],[13,.46],[13.1,.23],[14.95,.23]]:[[11.4,.27],[12.7,.27],[12.78,.49],[13.0,.49],[13.15,.26],[14.8,.22],[14.95,.29]],tier,c.trim);finial(o,x,z,14.95,.85,tier);
 if(tier>=2)for(let j=0;j<8;j++){const a=j*Math.PI/4;beam(o,'trim',[x+.26*Math.cos(a),12.55,z+.26*Math.sin(a)],[x+.46*Math.cos(a),12.86,z+.46*Math.sin(a)],.12,.12,c.foot);}
}
function build(o,tier){
 // Exact square pavilion; ground datum from stock Terrarium, small buried footing covers its 0.33m local variation.
 B(o,'stone',-W,-.38,-D,W,.18,D,c.foot);
 B(o,'stone',-2.65,.18,-2.65,2.65,11.25,2.65,c.wall);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i===0||i===3||j===0||j===3){
  const x=G[i],z=G[j];
  if(tier===0)profile(o,'stone',x,z,[[.18,.58],[3.65,.5]],tier,c.wall);
  else{B(o,'trim',x-.66,.18,z-.66,x+.66,.4,z+.66,c.foot);profile(o,'stone',x,z,tier===1?[[.4,.56],[3.35,.48],[3.68,.62]]:[[.4,.6],[.58,.6],[.7,.53],[3.35,.48],[3.48,.62],[3.68,.62]],tier,c.wall);}
 }
 const walls=[edge([-7.95,7.95],[7.95,7.95],-1),edge([7.95,7.95],[7.95,-7.95],-1),edge([7.95,-7.95],[-7.95,-7.95],-1),edge([-7.95,-7.95],[-7.95,7.95],-1)];
 for(const w of walls){
  for(let i=0;i<3;i++)archBand(o,{...w,p:(u,y,d)=>w.p(u,y,d+.63)},i*step+.49,(i+1)*step-.49,3.62,6.8,1.26,[3,4,8,14][tier],tier);
  if(tier>=1){
   for(let k=0;k<=3;k++)panel(o,'trim',w,Math.max(0,k*step-.62),Math.min(15.9,k*step+.62),3.6,6.8,.02,c.wall);
   for(let i=0;i<3;i++)for(let k=0;k<3;k++){
    const x=(i+.5)*step+(k-1)*1.34;
    pointedWindow(o,w,x,tier);
    if(tier>=2){panel(o,'metal',w,x-.025,x+.025,7.74,9.88,.72,c.metal);panel(o,'metal',w,x-.47,x+.47,8.6,8.65,.72,c.metal);}
   }
  }else for(let i=0;i<3;i++)panel(o,'glass',w,i*step+.75,(i+1)*step-.75,7.75,9.85,.66,c.glass);
 }
 // Upper rooms, continuous cornices and roof terrace.
 B(o,'stone',-W,6.65,-D,W,11.05,D,c.wall);
 for(const [y0,y1,pad]of(tier===0?[[6.7,6.95,.08],[11.05,11.35,.28]]:[[6.67,6.83,.17],[7.0,7.14,.09],[10.9,11.08,.18],[11.08,11.35,.32]]))B(o,'trim',-W-pad,y0,-D-pad,W+pad,y1,D+pad,c.trim);
 B(o,'roof',-W+.2,11.05,-D+.2,W-.2,11.16,D-.2,c.rib);
 if(tier>=1)for(const w of walls){
  for(const x of[0,step,step*2,step*3])panel(o,'trim',w,Math.max(0,x-.1),Math.min(15.9,x+.1),7.14,10.91,.65,c.trim);
  if(tier>=2)for(let i=0;i<3;i++){const y=7.36;for(let j=0;j<9;j++){const a=(i+.5)*step-1.86+j*.44,b=a+.4;const p=(x,yy)=>w.p(x,yy,.69);beam(o,'trim',p(a,y-.16),p(b,y+.16),.035,.04,c.trim);beam(o,'trim',p(a,y+.16),p(b,y-.16),.035,.04,c.trim);}}
 }
 if(tier>=1)for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i===0||i===3||j===0||j===3)turret(o,G[i],G[j],tier);
 for(const x of[-5.3,0,5.3])for(const z of[-5.3,0,5.3])if(x!==0||z!==0)dome(o,x,z,2.12,11.18,1.9,tier);
 // Prismatic shaft, two open polygonal balconies, cylindrical upper shaft and arcaded lantern.
 polygonShaft(o,11.1,22.6,2.8,8,c.wall);
 gallery(o,22.6,2.8,3.55,8,tier);
 polygonShaft(o,22.6,35.3,2.42,8,c.wall);
 if(tier>=1)ring(o,'trim',[0,0],[[28.75,2.43],[28.87,2.46],[29.9,2.46],[30.02,2.43]],8,c.trim);
 if(tier>=2)for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,b=a+Math.PI/4,w=edge([2.44*Math.cos(a),2.44*Math.sin(a)],[2.44*Math.cos(b),2.44*Math.sin(b)]);for(let j=0;j<3;j++){const u=(j+.5)*w.length/3,hy=29.4;for(const sign of[-1,1])beam(o,'trim',w.p(u-.21,hy-.29*sign,.025),w.p(u+.21,hy+.29*sign,.025),.04,.045,c.foot);}}
 gallery(o,35.3,2.42,3.12,8,tier);
 profile(o,'stone',0,0,[[35.3,2.05],[47.65,2.05]],tier,c.wall);
 gallery(o,47.65,2.05,2.55,rs[tier],tier);
 const n=tier===0?6:12,rad=2.0;
 for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,A=[rad*Math.cos(a),rad*Math.sin(a)],B=[rad*Math.cos(b),rad*Math.sin(b)],w=edge(A,B);const len=w.length;
  if(tier===0){beam(o,'stone',[A[0],47.67,A[1]],[A[0],51.7,A[1]],.18,.18,c.trim);}
  else{profile(o,'trim',A[0],A[1],[[47.67,.12],[50.5,.12],[50.68,.18]],tier,c.trim);archBand(o,w,.16,len-.16,50.65,51.62,.18,4,tier);}
 }
 ring(o,'trim',[0,0],[[51.55,2.05],[51.75,2.16],[51.9,2.16]],rs[tier],c.trim);
 profile(o,'stone',0,0,tier===0?[[51.9,2.16],[54.0,1.8],[57.2,.12]]:[[51.9,2.16],[52.35,2.05],[53.2,1.76],[54.25,1.25],[55.4,.67],[56.5,.25],[57.2,.12]],tier,c.wall);
 finial(o,0,0,57.2,2.2,tier);
 if(tier>=1)for(const side of[-1,1])for(const rotate of[false,true]){const w=rotate?edge([side*2.65,side*2.65],[side*2.65,-side*2.65],-1):edge([-side*2.65,side*2.65],[side*2.65,side*2.65],-1);arch(o,w,2.65,.18,3.6,1.15,1.0,.03,tier,{inner:c.trim,trim:c.trim,width:.16},{inner:'stone',trim:'trim'});panel(o,'wood',w,2.05,3.25,.19,2.65,.09,c.door);}
}
export const buildSkyline=outward(o=>build(o,0), { maxTriangles: 1000 });
export const buildDistrict=outward(o=>build(o,1), { maxTriangles: 4000 });
export const buildStreet=outward(o=>build(o,2), { maxTriangles: 16000 });
export const buildCloseup=outward(o=>build(o,3));
export const buildMaster=buildCloseup;
export const reconstruction={height:59.4,baseWidth:17.16772,arcadeSpring:3.62,arcadeCrown:5.78,firstFloor:6.8,pavilionCornice:11.35,balconies:[22.6,35.3,47.65],lanternTop:51.9,crownTop:57.2,method:'Exact mapped square pavilion footprint; tier ratios, domes, balconies and exterior palette reconstructed from ordinary NPÚ daylight photos604–606. Working59.4m reflects official almost60m, not a surveyed height. Tower traced part is retained as separate map identity, not used to offset the photo-centered shaft.'};



