import plan from './exterior-fit.json' with { type:'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces={
 wall:{graph:'stone_sandstone',slot:'wall',roughness:.92},
 ashlar:{graph:'stone_ashlar',slot:'foundation',roughness:.92},
 white:{graph:'stone_marble',slot:'roof',roughness:.79},
 ornament:{graph:'stone_limestone',slot:'trim',roughness:.84},
 trim:{graph:'stone_sandstone',slot:'trim',roughness:.89},
 glass:{localRef:'palette:#4a322b',name:'shaded masonry openings',slot:'window',roughness:.89,baseColorFactor:[.39,.27,.24,1]},
 water:{localRef:'palette:#40706f',name:'reflective ablution basin',slot:'trim',roughness:.38,metallic:.12,baseColorFactor:[.30,.43,.40,1]},
 metal:{graph:'metal_painted',slot:'trim',roughness:.64,metallic:.32},
};
const c={
 wall:[.79,.43,.36], sunlight:[.92,.57,.48], shade:[.60,.32,.28],
 foundation:[.62,.45,.39], white:[.96,.91,.81], marbleShade:[.83,.79,.73],
 edge:[.87,.68,.56], cream:[.97,.82,.67], bevel:[.71,.30,.25],
 glass:[.43,.33,.30], pool:[.39,.61,.60], gold:[.66,.54,.38],
 paving:[.76,.70,.64],
};
const tau=2*Math.PI;
const at=([x,z],y)=>[x,y,z];
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function face(out,role,points,color,up=false){
 let normal=normalFor(points[0],points[1],points[2]);
 if(up&&normal[1]<0){points=points.toReversed();normal=normalFor(points[0],points[1],points[2]);}
 if(points.length===4)quad(out,role,points,normal,color);
 else out.addTriangle(role,'palette:#ffffff',points,normal,[[0,0],[1,0],[.5,1]],color);
}
function prism(out,part,role,low,high,color,cap=true){
 const {ring,tri}=part;
 const signed=ring.reduce((sum,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length];
  return sum+x*v-u*z;
 },0);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const surface=[at(b,low),at(a,low),at(a,high),at(b,high)];
  face(out,role,signed>0?surface:surface.toReversed(),color);
 }
 if(cap)for(let i=0;i<tri.length;i+=3)face(out,role,tri.slice(i,i+3).map(j=>at(ring[j],high)),color,true);
}
function radial(out,x,z,profile,n,role,col,rib=0){
 const rings=profile.map(([r,y],j)=>Array.from({length:n},(_,i)=>{
  const a=tau*(i+.5)/n, scale=1+(i%2===0?rib:0)*(j>0&&j<profile.length-1?1:0);
  return [x+r*scale*Math.sin(a),y,z+r*scale*Math.cos(a)];
 }));
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n;
  face(out,role,[rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i]],col);
 }
 const top=rings.at(-1);
 for(let i=1;i<n-1;i++)face(out,role,[top[0],top[i],top[i+1]],col,true);
}
function onion(out,x,z,y,r,h,detail,small=false){
 const n=small?[4,7,10,12][detail]:[8,12,22,30][detail];
 const form=detail===0?[[.841,0],[1.095,.22],[.86,.48],[.42,.67],[.06,.91]]:
  [[.841,0],[1.056,.10],[1.107,.22],[1.042,.35],[.898,.46],[.695,.56],[.445,.66],[.25,.76],[.085,.89],[.061,.94]];
 radial(out,x,z,form.map(([R,H])=>[r*R,y+h*H]),n,'white',c.white,small?0:.027);
 if(detail>0)radial(out,x,z,[[r*.07,y+h*.93],[r*.10,y+h*.97],[r*.09,y+h],[r*.045,y+h+.13]],Math.min(n,8),'metal',c.gold);
}
function frame(x,z,nx=0,nz=1){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
const shift=(p,dx)=>(x,y,d)=>p(x+dx,y,d);
function panel(out,p,a,b,y0,y1,role,col,d=.05){
 face(out,role,[p(a,y0,d),p(b,y0,d),p(b,y1,d),p(a,y1,d)],col);
}
function cusp(out,p,width,lo,spring,rise,detail,trim=.17,lobes=4){
 const n=[3,3,6,12][detail];
 const branch=Array.from({length:n+1},(_,i)=>{
  const t=i/n,v=2-t,cap=Math.sqrt((4-v*v)/3);
  const offset=detail>=2?.054*Math.sin(Math.PI*t)*Math.abs(Math.sin(Math.PI*t*lobes)):0;
  return [(t-1)*width,spring+(cap+offset)*rise];
 });
 const path=branch.concat(branch.slice(0,-1).toReversed().map(([x,y])=>[-x,y]));
 panel(out,p,-width,width,lo,spring,'glass',c.glass,.049);
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i];
  face(out,'glass',[p(0,spring-.009,.049),p(u,v,.049),p(a,b,.049)],c.glass);
  face(out,'ornament',[p(a,b,.093),p(u,v,.093),p(u*(1+trim/width),v+trim,.128),p(a*(1+trim/width),b+trim,.128)],i%3===0?c.white:c.cream);
 }
 panel(out,p,-width-trim,-width,lo,spring,'ornament',c.edge,.102);
 panel(out,p,width,width+trim,lo,spring,'ornament',c.edge,.102);
}
function fins(out,p,left,right,low,high,detail){
 const n=detail===1?7:detail===2?16:24;
 for(let i=0;i<n;i++){
  const u=left+(right-left)*(i+.5)/n;
  const d=(right-left)/n*.23;
  panel(out,p,u-d,u+d,low,high,'ornament',i%3===0?c.cream:c.edge,.131);
 }
}
function cupola(out,x,z,y,s,detail){
 if(detail<3){
  const radius=detail===1?4:6;
  radial(out,x,z,[[s*.96,y],[s*.96,y+.19*s],[s*.72,y+.42*s],[s*.67,y+1.46*s]],radius,'trim',c.sunlight);
  radial(out,x,z,[[s*.83,y+1.44*s],[s*.85,y+1.57*s],[s*.62,y+2.03*s],[.10*s,y+2.67*s]],radius,'ornament',c.cream);
  return;
 }
 radial(out,x,z,[[s*.99,y],[s*1.08,y+.23*s],[s*.81,y+.46*s]],detail===0?4:8,'trim',c.sunlight);
 if(detail>0){
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*.51*s,Z=z+b*.51*s,t=s*.12;
   box(out,'wall',[X-t,y+.38*s,Z-t],[X+t,y+1.47*s,Z+t],c.sunlight);
  }
 }
 radial(out,x,z,[[s*.96,y+1.42*s],[s*.99,y+1.57*s],[s*.73,y+1.73*s]],6,'ornament',c.cream);
 onion(out,x,z,y+1.67*s,s*.72,s*1.03,detail,true);
}
function finial(out,x,z,y,r,height,detail){
 radial(out,x,z,[[r*.063,y],[r*.075,y+.24],[r*.11,y+.43],[r*.067,y+.66],[r*.042,y+height*.86],[.037,y+height]],detail===0?4:8,'metal',c.gold);
}
function minaret(out,x,z,detail){
 if(detail<=1){
  radial(out,x,z,[[4.65,plan.base],[4.65,2.4],[3.55,15.8],[2.72,18.0],[2.37,40],
  [2.03,59.8],[2.26,60.27],[2.18,62.75],[1.75,66.25]],6,'wall',c.sunlight);
  onion(out,x,z,65.96,1.58,2.46,0,true);
  finial(out,x,z,68.31,1.5,1.18,detail);
  return;
 }
 const n=8;
 const trunk=[[4.65,plan.base],[4.65,-.4],[4.58,1.95],[4.13,2.64],[3.77,15.48],[3.19,16.03],
  [2.68,18.43],[2.29,32.45],[2.20,41.8],[1.91,53.9],[1.73,62.15]];
 radial(out,x,z,trunk,n,'wall',c.sunlight);
 const balcony=detail===0?[[19,3.0],[40,2.58],[60.9,2.23]]:[[4.22,4.44],[17.42,3.2],[31.73,3.03],[44.58,2.68],[57.74,2.48],[62.06,2.20]];
 for(const [y,r] of balcony){
  radial(out,x,z,[[r*.87,y-.39],[r,y],[r,y+.21],[r*.89,y+.43]],n,'ornament',c.edge);
  if(detail>0)radial(out,x,z,[[r*.98,y+.27],[r*.98,y+.76]],n,'trim',c.sunlight);
 }
 const base=62.28;
 if(detail>0)for(let i=0;i<8;i++){
  const a=tau*i/8;
  const p=[x+Math.sin(a)*1.46,z+Math.cos(a)*1.46];
  tube(out,'wall',[p[0],base,p[1]],[p[0],65.57,p[1]],.21,c.wall,4);
  if(detail>1){
   const y0=23.8+1.1*(i%3),f=frame(x+Math.sin(a)*2.55,z+Math.cos(a)*2.55,Math.sin(a),Math.cos(a));
   cusp(out,f,.32,y0,y0+1.29,.48,1,.055);
  }
 }
 radial(out,x,z,[[1.95,65.32],[1.97,65.71],[1.68,65.98]],n,'ornament',c.white);
 onion(out,x,z,65.96,1.58,2.46,detail,true);
 finial(out,x,z,68.31,1.5,1.18,detail);
}
function hall(out,detail){
 prism(out,plan.upperHall,'ashlar',plan.base,1.96,c.foundation,false);
 prism(out,plan.upperHall,'wall',1.96,17.12,c.wall);
 const faceOfHall=frame(0,-42.179);
 for(const [y,h] of [[2.02,.29],[5.1,.21],[11.61,.14],[15.76,.28],[16.72,.25]]){
  panel(out,faceOfHall,-37.49,41.53,y,y+h,'ornament',c.edge,.099);
 }
 const center=3.7;
 box(out,'trim',[center-9.23,2.1,-45.27],[center+9.23,21.49,-40.63],c.sunlight);
 box(out,'ornament',[center-9.55,20.66,-45.49],[center+9.55,21.53,-40.30],c.cream);
 const portal=frame(center,-40.607);
 cusp(out,portal,6.1,2.15,11.11,7.45,detail,.29,4);
 for(const side of [-1,1]){
  const u=side*7.27;
  panel(out,portal,u-.32,u+.32,2.31,20.66,'ornament',c.cream,.135);
  if(detail>0)for(const height of [4.26,8.7,13.23,17.8])panel(out,portal,u-.60,u+.60,height,height+.27,'ornament',c.white,.17);
 }
 for(const x of detail===0?[]:[-28.22,-19.45,-10.47,17.11,26.16,34.98]){
  const p=shift(faceOfHall,x);
  cusp(out,p,2.59,1.98,8.64,3.09,detail,.14,5);
  if(detail>0){
   cusp(out,p,1.08,12.78,14.16,1.22,detail,.13,3);
   for(const side of [-1,1])panel(out,p,side*3.54-.21,side*3.54+.21,2.22,15.68,'trim',c.sunlight,.118);
  }
 }
 for(const {center:[x,z],radius} of plan.domes){
  const main=x===plan.domes[1].center[0],h=main?15.64:12.27;
  const r=radius+.25;
  const t=r+1.37;
  box(out,'trim',[x-t,16.9,z-t],[x+t,17.77,z+t],c.sunlight);
  radial(out,x,z,[[r*1.04,17.68],[r*1.08,18.32],[r*.92,19.01],[r*.88,20.22]],detail===0?8:16,'ornament',c.cream);
  onion(out,x,z,20.18,r,h,detail);
  if(detail>1){
   for(const a of [-1,1])for(const b of [-1,1])cupola(out,x+a*(t-.52),z+b*(t-.52),17.63,.69,detail);
  }
 }
 if(detail>1){
  for(const [x,z] of [[-35.91,-43.91],[39.93,-44.0],[-35.86,-63.38],[39.99,-63.36]])cupola(out,x,z,16.93,1.09,detail);
 }
 const rear=frame(1.96,-64.979,0,-1);
 panel(out,rear,-40.1,39.18,15.48,15.80,'ornament',c.edge,.083);
 if(detail>0)for(let i=0;i<11;i++){
  const x=-35.6+i*7.13;
  cusp(out,shift(rear,x),1.21,4.47,9.19,2.01,detail,.12);
 }
 minaret(out,-43.15,-57.28,detail);
 minaret(out,46.81,-57.29,detail);
}
function court(out,detail){
 const {x,z,water:y}=plan.pool;
 const basin=plan.pool.outline;
 const rim=scale=>basin.map(([a,b])=>[x+(a-x)*scale,z+(b-z)*scale]);
 const outer=rim(1.136),top=rim(1.036),inner=rim(.992);
 for(let i=0;i<basin.length;i++){
  const j=(i+1)%basin.length;
  face(out,'ashlar',[at(outer[j],y-3),at(outer[i],y-3),at(outer[i],y+.18),at(outer[j],y+.18)],c.foundation);
  face(out,'ornament',[at(outer[i],y+.18),at(outer[j],y+.18),at(top[j],y+.30),at(top[i],y+.30)],c.cream,true);
  face(out,'ornament',[at(top[i],y+.30),at(top[j],y+.30),at(inner[j],y+.30),at(inner[i],y+.30)],c.white,true);
 }
 face(out,'water',inner.map(p=>at(p,y)),c.pool,true);
 const src=plan.pavement,step=detail===0?2:1;
 const cells=[2,5,8,11];
 const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 for(let j=0;j<src.length-1;j+=step)for(let i=0;i<src[j].length-1;i+=step){
  const a=src[j][i],b=src[j][i+step],d=src[j+step][i+step],e=src[j+step][i];
  const mid=midpoint(a,d);
  if(Math.abs(mid[0]-x)<7.4&&Math.abs(mid[2]-z)<7.2)continue;
  const tint=(i+j)%6===0?c.paving.map(v=>v*.965):c.paving;
  face(out,'ornament',[a,b,d],tint,true);
  face(out,'ornament',[a,d,e],tint,true);
 }
}
function galleryLevel(x,z){
 const t=Math.max(0,Math.min(1,(z+56)/121));
 const y=-2.5-11.7*t;
 return y+(x>0?-.21:.05);
}
function openGallery(out,detail){
 for(const part of plan.openGallery){
  const {ring,tri}=part;
  const signed=ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z;},0);
  const atHeight=([x,z])=>[x,galleryLevel(x,z)+5.83,z];
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   const wall=[at(b,plan.base),at(a,plan.base),atHeight(a),atHeight(b)];
   face(out,'wall',signed>0?wall:wall.toReversed(),c.wall);
  }
  for(let i=0;i<tri.length;i+=3)face(out,'trim',tri.slice(i,i+3).map(index=>atHeight(ring[index])),c.edge,true);
 }
 if(detail===0)return;
 const add=(a,b,n,side)=>{
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]),spacing=d/n;
  const [u,v]=[(b[0]-a[0])/d,(b[1]-a[1])/d];
  for(let i=0;i<n;i++){
   const x=a[0]+u*spacing*(i+.5),z=a[1]+v*spacing*(i+.5);
   const y=galleryLevel(x,z);
   const p=frame(x+side*v*.018,z-side*u*.018,side*v,-side*u);
   if(detail===1) panel(out,p,-1.19,1.19,y+1.2,y+4.22,'glass',c.glass,.08);
   else cusp(out,p,Math.min(spacing*.36,1.4),y+.81,y+3.15,1.55,detail===3?2:detail,.095);
   panel(out,p,-spacing*.48,spacing*.48,y+5.46,y+5.66,'ornament',c.edge,.115);
  }
 };
 const stride=detail===1?2.9:detail===2?1.60:1;
 const q=(a,b,n,s)=>add(a,b,Math.round(n/stride),s);
 const ring=plan.gallery.ring;
 const atZ=(a,b,z)=>[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z];
 const atX=(a,b,x)=>[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])];
 q(atZ(ring[8],ring[9],-51.8),atZ(ring[8],ring[9],-6.93),10,1);
 q(atZ(ring[9],ring[10],1.92),atZ(ring[9],ring[10],58.18),13,1);
 q(atZ(ring[12],ring[11],-54.83),atZ(ring[12],ring[11],-4.67),12,-1);
 q(atZ(ring[12],ring[11],4.55),atZ(ring[12],ring[11],57.52),13,-1);
 q(atX(ring[10],ring[11],-46.81),atX(ring[10],ring[11],-4.1),10,1);
 q(atX(ring[10],ring[11],10.06),atX(ring[10],ring[11],52.83),10,1);
}
function gate(out,x,z,y,half,depth,h,detail,nx=0,nz=1){
 const p=frame(x,z,nx,nz),w=half*.60;
 const v=(u,a,d)=>p(u,a,d);
 const arc=Array.from({length:[5,8,10,14][detail]+1},(_,i,arr)=>{
  const t=i/([5,8,10,14][detail]);
  const dx=(2*t-1)*w;
  return [dx,y+h*(.53+.28*Math.sqrt(1-(2*t-1)*(2*t-1)))];
 });
 const top=y+h,low=y+.07;
 for(const [a,b] of [[-half,-w],[w,half]]){
  const points=[p(a,plan.base,0),p(b,plan.base,0),p(b,low,-depth),p(a,low,-depth)];
  box(out,'ashlar',[Math.min(...points.map(p=>p[0])),plan.base,Math.min(...points.map(p=>p[2]))],
   [Math.max(...points.map(p=>p[0])),low,Math.max(...points.map(p=>p[2]))],c.foundation);
 }
 for(const q of [0,-depth]){
  const side=q===0?1:-1;
  const draw=(role,points,col)=>face(out,role,side>0?points:points.toReversed(),col);
  draw('wall',[v(-half,low,q),v(-w,low,q),v(-w,top,q),v(-half,top,q)],c.sunlight);
  draw('wall',[v(w,low,q),v(half,low,q),v(half,top,q),v(w,top,q)],c.sunlight);
  for(let i=1;i<arc.length;i++){
   const [a,b]=arc[i-1],[d,e]=arc[i];
   draw('wall',[v(a,b,q),v(d,e,q),v(d,top,q),v(a,top,q)],c.sunlight);
   if(detail>0)draw('ornament',[v(a,b,q+side*.065),v(d,e,q+side*.065),v(d,e+.20,q+side*.065),v(a,b+.20,q+side*.065)],c.cream);
  }
 }
 for(const u of [-half,-w,w,half]){
  const start=u===w||u===-w?y+h*.53:top;
  const a=v(u,low,0),b=v(u,low,-depth),d=v(u,start,-depth),e=v(u,start,0);
  face(out,'wall',u===-half||u===w?[a,b,d,e]:[b,a,e,d],c.shade);
 }
 for(let i=1;i<arc.length;i++){
  const [a,b]=arc[i-1],[d,e]=arc[i];
  face(out,'wall',[v(a,b,-depth),v(d,e,-depth),v(d,e,0),v(a,b,0)],c.shade);
 }
 face(out,'ornament',[v(-half,top,0),v(half,top,0),v(half,top,-depth),v(-half,top,-depth)],c.cream,true);
 const cornice=y+h*.92;
 panel(out,p,-half,half,cornice,cornice+.21,'ornament',c.cream,.079);
 if(detail>0){
  for(const sign of [-1,1]){
   const u=sign*half*.84;
   cusp(out,shift(p,u),half*.115,y+h*.40,y+h*.60,h*.13,detail,.12);
   for(const d of [-depth*.79,-depth*.21]){
    const [X,,Z]=p(u,top,d);
    cupola(out,X,Z,top,half*.17,detail);
   }
  }
  fins(out,p,-w,w,y+h*.932,y+h*.977,detail);
 }
  // The original approaches supply the walking and road surfaces through the open gate barrels.
}
function steps(out,fit,count){
 const {back,threshold,toe}=fit;
 for(let i=1;i<toe.length;i++){
  const [x,z,y]=toe[i-1],[u,v,w]=toe[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const A=mix([x,threshold,back],[x,y,z],a),B=mix([u,threshold,back],[u,w,v],a);
   const E=mix([x,threshold,back],[x,y,z],b),D=mix([u,threshold,back],[u,w,v],b);
   const topE=[E[0],A[1],E[2]],topD=[D[0],B[1],D[2]];
   face(out,'ornament',[A,B,topD,topE],c.paving,true);
   face(out,'ashlar',[E,D,topD,topE],c.foundation);
   const support=Math.min(y,w)-.65;
   if(i===1)face(out,'ashlar',[[x,support,A[2]],[x,support,E[2]],topE,A],c.foundation);
   if(i===toe.length-1)face(out,'ashlar',[[u,support,D[2]],[u,support,B[2]],B,topD],c.foundation);
  }
 }
}
function eastLanding(out){
 const rows=plan.eastLanding;
 for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
  const a=rows[j-1][i-1], b=rows[j-1][i], d=rows[j][i], e=rows[j][i-1];
  face(out,'ornament',[a,b,d],c.paving,true);
  face(out,'ornament',[a,d,e],c.paving,true);
  const bottom=([x,y,z])=>[x,y-.66,z];
  if(i===1)face(out,'ashlar',[bottom(a),bottom(e),e,a],c.foundation);
  if(i===rows[j].length-1)face(out,'ashlar',[bottom(d),bottom(b),b,d],c.foundation);
 }
}
function mosque(out,detail){
 hall(out,detail);
 openGallery(out,detail);
 if(detail>0)court(out,detail);
 gate(out,3.0,65.30,plan.eastStep.threshold,6.53,7.26,13.87,detail);
 if(detail>0){
  gate(out,-53.09,-2.54,-11.34,4.22,5.45,7.8,detail===1?0:detail,-1,0);
  gate(out,56.99,.01,-9.3,4.10,5.15,7.5,detail===1?0:detail,1,0);
  steps(out,plan.stair,[0,5,14,22][detail]);
  eastLanding(out);
  steps(out,plan.eastStep,[0,2,5,6][detail]);
 }
}
function skyline(out){
 // Keep the whole paved court and the three gate openings in the distant silhouette.
 prism(out,plan.upperHall,'wall',plan.base,17.12,c.wall);
 box(out,'trim',[-5.53,2.1,-45.27],[12.93,21.49,-40.63],c.sunlight);
 panel(out,frame(3.7,-40.607),-5.9,5.9,2.2,15.4,'glass',c.glass,.09);
 for(const {center:[x,z],radius} of plan.domes){
  const h=x===plan.domes[1].center[0]?15.64:12.27;
  const r=radius+.25;
  radial(out,x,z,[[r,16.96],[r*.9,20.25]],8,'ornament',c.cream);
  onion(out,x,z,20.18,r,h,0);
 }
 for(const [x,z] of [[-43.15,-57.28],[46.81,-57.29]]){
  radial(out,x,z,[[4.65,plan.base],[4.65,2.4],[2.72,18.0],[2.03,59.8],[1.75,66.25]],6,'wall',c.sunlight);
  onion(out,x,z,65.96,1.58,2.46,0,true);
 }
 openGallery(out,0);
 court(out,0);
 steps(out,plan.stair,1);
 gate(out,3.0,65.30,plan.eastStep.threshold,6.53,7.26,13.87,0);
 gate(out,-53.09,-2.54,-11.34,4.22,5.45,7.8,0,-1,0);
 gate(out,56.99,.01,-9.3,4.10,5.15,7.5,0,1,0);
}
export const buildSkyline=outward(skyline, { grade: -16, maxTriangles: 1000 });
export const buildDistrict=outward(out=>mosque(out,1), { grade: -16, maxTriangles: 4000 });
export const buildStreet=outward(out=>mosque(out,2), { grade: -16 });
export const buildCloseup=outward(out=>mosque(out,3), { grade: -16 });
