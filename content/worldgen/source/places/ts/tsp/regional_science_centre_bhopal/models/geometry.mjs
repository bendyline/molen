import plan from './exterior-fit.json' with { type:'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces={
 cream:{graph:'plaster_lime',slot:'wall',roughness:.9},
 ashlar:{graph:'stone_ashlar',slot:'foundation',roughness:.94},
 lintel:{graph:'stone_limestone',slot:'trim',roughness:.86},
 roof:{graph:'concrete_panel',slot:'roof',roughness:.91},
 canopy:{graph:'metal_painted',slot:'roof',roughness:.74,metallic:.15},
 steps:{graph:'stone_limestone',slot:'foundation',roughness:.91},
 glass:{localRef:'palette:#455355',name:'recessed blue-gray gallery glass',slot:'window',roughness:.5,baseColorFactor:[.36,.41,.43,1]},
 joinery:{localRef:'palette:#524740',name:'dark brown glazing frames',slot:'trim',roughness:.76,baseColorFactor:[.42,.33,.28,1]},
};
const c={
 cream:[.87,.81,.71],creamBright:[.94,.87,.77],warm:[.78,.65,.51],foundation:[.50,.47,.41],
 stone:[.53,.49,.38],limestone:[.87,.81,.69],roof:[.69,.66,.59],
 brightOrange:[.71,.31,.19],orange:[.64,.26,.16],rust:[.61,.180,.123],
 blue:[.38,.45,.47],blueDark:[.29,.36,.38],joinery:[.37,.28,.22],
 steps:[.80,.75,.67],
};
const at=([x,z],y)=>[x,y,z];
const lerp=(a,b,u)=>a.map((n,i)=>n+(b[i]-n)*u);
function face(out,role,points,col,up=false){
 let n=normalFor(points[0],points[1],points[2]);
 if(up&&n[1]<0){points=points.toReversed();n=normalFor(points[0],points[1],points[2]);}
 if(points.length===4)quad(out,role,points,n,col);
 else out.addTriangle(role,'palette:#ffffff',points,n,[[0,0],[1,0],[.5,1]],col);
}
function prism(out,part,role,low,high,color,cap=true){
 const {ring,tri}=part;
 const signed=ring.reduce((sum,[x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length];
  return sum+x*v-u*z;
 },0);
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  const loop=[at(b,low),at(a,low),at(a,high),at(b,high)];
  face(out,role,signed>0?loop:loop.toReversed(),color);
 }
 if(cap)for(let i=0;i<tri.length;i+=3)face(out,role,tri.slice(i,i+3).map(k=>at(ring[k],high)),color,true);
}
function frame(x,z,nx=0,nz=1){
 return (u,y,d=0)=>[x+nz*u+nx*d,y,z-nx*u+nz*d];
}
function along(a,b){
 const [x,z]=a,[u,v]=b,dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
 return {L,p:frame((x+u)*.5,(z+v)*.5,dz/L,-dx/L)};
}
function panel(out,p,x0,x1,y0,y1,role,color,d=.055){
 face(out,role,[p(x0,y0,d),p(x1,y0,d),p(x1,y1,d),p(x0,y1,d)],color);
}
function addPane(out,p,x0,x1,y0,y1,detail,color=c.blue){
 panel(out,p,x0-.120,x1+.120,y0-.08,y1+.08,'joinery',c.joinery,.098);
 panel(out,p,x0,x1,y0,y1,'glass',color,.124);
 if(detail>1){
  const mid=(x0+x1)*.5,middle=y0+.61*(y1-y0);
  panel(out,p,mid-.035,mid+.035,y0,y1,'joinery',c.joinery,.150);
  panel(out,p,x0,x1,middle-.048,middle+.048,'joinery',c.joinery,.149);
 }
}
function awning(out,x,z,w,d,y,tier,detail,side=1){
 const P=(u,v,H)=>[x+u,y+H,z+side*v];
 const count=[3,4,8,12][detail];
 const points=Array.from({length:count+1},(_,i)=>{
  const t=i/count,angle=t*Math.PI;
  return [x-w*Math.cos(angle),y+w*.5*Math.sin(angle)];
 });
 for(let i=1;i<points.length;i++){
  const [a,k]=points[i-1],[b,l]=points[i];
  const q=[[a,k,z-d],[b,l,z-d],[b,l,z+d],[a,k,z+d]];
  face(out,'canopy',q,c.brightOrange,true);
  face(out,'canopy',q.map(([X,Y,Z])=>[X,Y-.15,Z]),c.rust);
  const u=[a-x,b-x];
  const fascia=[[a,k,z+side*d],[b,l,z+side*d],P(u[1],side*d,l-y-.15),P(u[0],side*d,k-y-.15)];
  face(out,'canopy',side>0?fascia.toReversed():fascia,side>0?c.orange:c.rust);
  if(detail>1&&i%2===0){
   tube(out,'canopy',[b,l+.029,z-d],[b,l+.029,z+d],.035,c.orange,4);
  }
 }
 if(tier)for(const t of [-.93,.93]){
  const a=P(t*w,-.70*d,-.03),b=P(t*w,.92*d,-.21);
  tube(out,'lintel',a,b,.125,c.limestone,4);
 }
}
function sideBands(out,detail){
 const {ring}=plan.whole;
 for(let i=0;i<ring.length;i++){
  const {L,p}=along(ring[i],ring[(i+1)%ring.length]);
  if(L<3.78)continue;
  const half=L*.5;
  for(const [y,h,role,col] of [[.86,.22,'lintel',c.limestone],[3.59,.14,'lintel',c.limestone],[5.75,.32,'lintel',c.warm]]){
   panel(out,p,-half+.035,half-.035,y,y+h,role,col,.078);
  }
  if(detail===0||L<5.8)continue;
  const center=p(0,0),isEntry=Math.abs(center[0]-2.1)<4.0&&center[2]>18.9;
  if(isEntry)continue;
  const count=Math.max(1,Math.round(L/(detail===1?5.25:3.3)));
  const w=Math.min(1.1,L/count*.34);
  for(let j=0;j<count;j++){
   const x=(j+.5)*L/count-half;
   const pos=p(x,0);
   addPane(out,p,x-w,x+w,2.07,3.37,detail,j%3===0?c.blueDark:c.blue);
   if(detail>1&&pos[0]<-6) addPane(out,p,x-w*.88,x+w*.88,-3.11,-1.47,detail,c.blueDark);
   if(detail>1)panel(out,p,x-w-.19,x+w+.19,3.34,3.51,'lintel',c.limestone,.165);
  }
 }
}
function centralLobby(out,detail){
 const z=19.761, p=frame(2.10,z,-.146,.989);
 const d=plan.steps.threshold;
 const loc=(u,y,depth)=>p(u,y,depth);
 box(out,'cream',[-3.58,6.04,13.24],[7.73,9.87,19.022],c.creamBright);
 box(out,'lintel',[-3.79,9.85,13.06],[7.93,10.14,19.23],c.warm);
 for(const u of [-2.14,2.14]){
  const [X,,Z]=loc(u,0,-.08);
  box(out,'lintel',[X-.27,d,Z-.28],[X+.27,5.97,Z+.28],c.limestone);
 }
 addPane(out,p,-1.85,1.85,d+.01,4.29,detail,c.blueDark);
 if(detail>0){
  panel(out,p,-2.14,2.14,4.30,5.21,'cream',c.creamBright,.173);
  for(const u of [-.69,.69])panel(out,p,u-.035,u+.035,d+.09,4.3,'joinery',c.joinery,.18);
  for(const u of [-.31,.31]){
   const a=p(u,d+1.00,.177),b=p(u,d+1.17,.177);
   tube(out,'lintel',a,b,.038,c.limestone,4);
  }
 }
 const {L,p:lobbyFace}=along([4.798,20.173],[-.581,19.324]);
 panel(out,lobbyFace,-L*.47,L*.47,5.17,5.73,'lintel',c.creamBright,.132);
 awning(out,2.18,20.21,2.96,1.27,5.41,true,detail);
 if(detail!==3)return;
 panel(out,p,-2.42,2.42,7.89,8.56,'joinery',c.joinery,.20);
 lettering(out,p,'REGIONAL SCIENCE CENTRE',8.275);
}
const font={
 A:['010','101','111','101','101'],C:['011','100','100','100','011'],E:['111','100','110','100','111'],
 G:['011','100','101','101','011'],I:['111','010','010','010','111'],L:['100','100','100','100','111'],
 N:['101','111','111','111','101'],O:['010','101','101','101','010'],R:['110','101','110','101','101'],
 S:['011','100','010','001','110'],T:['111','010','010','010','010'],
};
function lettering(out,p,text,y){
 const size=.0505;
 const x0=-text.length*size*2;
 for(let i=0;i<text.length;i++){
  const glyph=font[text[i]];
  if(!glyph)continue;
  for(let row=0;row<glyph.length;row++)for(let j=0;j<glyph[row].length;j++)if(glyph[row][j]==='1'){
   const x=x0+size*(4*i+j),h=y-size*row;
   panel(out,p,x,x+size*.91,h,h+size*.91,'lintel',c.creamBright,.225);
  }
 }
}
function lobbyStair(out,detail){
 const {threshold,back,toe}=plan.steps,count=[2,4,6,6][detail];
 for(let i=1;i<toe.length;i++){
  const [x,z,y]=toe[i-1],[u,v,w]=toe[i];
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   const A=lerp([x,threshold,back],[x,y,z],a),B=lerp([u,threshold,back],[u,w,v],a);
   const D=lerp([u,threshold,back],[u,w,v],b),E=lerp([x,threshold,back],[x,y,z],b);
   const topD=[D[0],B[1],D[2]],topE=[E[0],A[1],E[2]];
   face(out,'steps',[A,B,topD,topE],c.steps,true);
   face(out,'ashlar',[j===count-1?[x,E[1]-.33,E[2]]:E,j===count-1?[u,D[1]-.33,D[2]]:D,topD,topE],c.stone);
   const base=Math.min(y,w)-.56;
   if(i===1)face(out,'ashlar',[[x,base,A[2]],[x,base,E[2]],topE,A],c.stone);
   if(i===toe.length-1)face(out,'ashlar',[[u,base,D[2]],[u,base,B[2]],B,topD],c.stone);
  }
 }
}
function building(out,detail){
 prism(out,plan.whole,'ashlar',plan.base,.64,c.foundation,false);
 prism(out,plan.whole,'cream',.64,6.1,c.cream);
 prism(out,plan.whole,'roof',6.1,6.36,c.roof);
 for(const part of plan.centre){
  prism(out,part,'cream',6.34,8.92,c.cream);
  prism(out,part,'roof',8.92,9.16,c.roof);
 }
 // Shelter the four mapped tips. Use the width of each end wall plus a 30 cm return.
 for(const i of [24,34,4,11]){
  const [a,b]=plan.whole.ring[i],[d,e]=plan.whole.ring[i+1];
  const w=Math.hypot(a-d,b-e)/2+.3;
  awning(out,(a+d)/2,(b+e)/2,w,1.2,5.7,detail>0,detail,Math.sign(b));
 }
 box(out,'cream',[-4.74,8.91,-6.12],[7.39,10.51,8.93],c.creamBright);
 box(out,'roof',[-4.91,10.51,-6.29],[7.56,10.78,9.10],c.roof);
 awning(out,1.31,3.07,4,4.9,10.78,false,detail);
 if(detail>0){
  for(const x of [-3.2,5.48]){
   const p=frame(x,9.108);
   addPane(out,p,-.77,.77,9.34,10.33,detail);
  }
  for(const x of [-31.34,15.11]){
   box(out,'lintel',[x,6.32,-5],[x+7.90,6.69,4.24],c.limestone);
  }
 }
 centralLobby(out,detail);
 sideBands(out,detail);
 lobbyStair(out,detail);
}
export const buildSkyline=out=>building(out,0);
export const buildDistrict=out=>building(out,1);
export const buildStreet=out=>building(out,2);
export const buildCloseup=out=>building(out,3);
