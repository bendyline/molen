import fit from './exterior-fit.json' with {type:'json'};
import {abox,facade,fbox,wallFace,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 wall:{slot:'wall',graph:'plaster_lime',roughness:.9},
 stone:{slot:'trim',graph:'stone_limestone',roughness:.86},
 terrace:{slot:'foundation',graph:'concrete_plain',roughness:.91},
 metal:{slot:'trim',graph:'metal_painted',roughness:.73},
 glazing:{slot:'window',localRef:'palette:#5d8e93',roughness:.32,baseColorFactor:[.57,.73,.77,1]},
};
const colors={
 wall:rgb('c3c9c5'),pale:rgb('ebe8df'),dark:rgb('737f80'),stone:rgb('bbbdb4'),granite:rgb('a7a9a4'),
 terrace:rgb('a1a9a6'),blue:rgb('688e94'),blueLight:rgb('91b3b8'),glassDark:rgb('406e75'),
 darkMetal:rgb('485b5e'),edge:rgb('a3bbbb'),
};
const glassColors=['758b95','708995','7e939c','728893','80959d','69828b','7b9099','738d97'].map(rgb);
const {shell,entry,top}=fit;
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(u,v,t)=>u.map((a,i)=>lerp(a,v[i],t));
const P=([x,z],y)=>[x,y,z];
const plus=(u,v)=>u.map((a,i)=>a+v[i]);
const minus=(u,v)=>u.map((a,i)=>a-v[i]);
const scale=(v,s)=>v.map(a=>a*s);
const dot=(u,v)=>u.reduce((sum,a,i)=>sum+a*v[i],0);
const normalise=v=>scale(v,1/Math.hypot(...v));
const cross=([a,b,c],[d,e,f])=>[b*f-e*c,c*d-f*a,a*e-d*b];
function plate(out,key,f,a,b,l,h,d,color){
 quad4(out,key,f.P(a,l,d),f.P(b,l,d),f.P(b,h,d),f.P(a,h,d),color);
}

function solid(out,p,low,high,level,style){
 const ringStyles=style==='tall';
 for(const r of p.rings)for(const [i,b] of r.entries()){
  const a=r[(i+r.length-1)%r.length],f=wallFace(a,b);
  if(f.length<.015)continue;
  quad4(out,style==='base'?'terrace':'wall',P(a,low),P(b,low),P(b,high),P(a,high),
   style==='base'?colors.granite:colors.wall);
  if(level&&f.length>.65)plate(out,'stone',f,.008,f.length-.008,high-.36,high-.02,.06,colors.pale);
  if(f.length<1.65||!level||style==='base')continue;
  const w=high-low;
  const windowLow=Math.max(.8,low+w*.19),windowHigh=high-(ringStyles?1.34:.68);
  if(windowHigh-windowLow<.8)continue;
  const count=Math.max(1,Math.round(f.length/(level>1?3.02:5.37)));
  const gap=level>1?.165:.24;
  for(let j=0;j<count;j++){
   const a=(j+gap)*f.length/count,b=(j+1-gap)*f.length/count;
   plate(out,'metal',f,a-.035,b+.035,windowLow-.10,windowHigh+.10,.025,colors.darkMetal);
   plate(out,'glazing',f,a,b,windowLow,windowHigh,.051,j%3?colors.blue:colors.glassDark);
   if(level>1)plate(out,'metal',f,a,b,windowLow+(windowHigh-windowLow)*.57,windowLow+(windowHigh-windowLow)*.57+.065,.073,colors.dark);
  }
 }
 const v=p.rings.flat();
 for(let i=0;i<p.triangles.length;i+=3){
  const [a,b,d]=p.triangles.slice(i,i+3).map(n=>P(v[n],high));
  tri(out,'terrace',a,b,d,style==='base'?colors.stone:colors.terrace);
 }
}

function podium(out,level){
 const detail=level===0?'sky':level===1?'medium':'fine';
 for(const p of shell.base[detail])solid(out,p,shell.bottom,2.25,level,'base');
 for(const part of shell.towers){
  const lo={4:2.25,6.4:2.25,12.8:5.63,13.5:2.24,19.2:11.4}[part.height];
  for(const p of part[detail])solid(out,p,lo,part.height,level,part.height>=12.8?'tall':'ordinary');
 }
}

function graniteBook(out,x,z,side,level){
 const a=[x,0.0,z+1.0],b=[x+side*1.5,0.0,z+1.9],c=[x+side*2.13,0,z-5.5],d=[x+side*.46,0,z-6.24];
 const t0=plus(a,[side*.48,8.78,-.2]),t1=plus(b,[side*.48,8.56,-.2]);
 const t2=plus(c,[side*.48,11.98,-.2]),t3=plus(d,[side*.48,12.26,-.2]);
 const sideQuad=(arr,color)=>quad4(out,'stone',...(side>0?arr:arr.toReversed()),color);
 sideQuad([b,a,t0,t1],colors.granite);
 sideQuad([c,b,t1,t2],colors.stone);
 sideQuad([d,c,t2,t3],colors.granite);
 sideQuad([a,d,t3,t0],colors.pale);
 sideQuad([t1,t0,t3,t2],colors.pale);
 if(!level)return;
 for(let i=1;i<6;i++){
  const y0=i/7,y1=y0+.05;
  const u0=blend(a,d,.17),v0=blend(t0,t3,.17);
  const u1=blend(a,d,.82),v1=blend(t0,t3,.82);
  const lift=[side*-.04,0,.02];
  const plate=[blend(u0,v0,y0),blend(u1,v1,y0),blend(u1,v1,y1),blend(u0,v0,y1)].map(q=>plus(q,lift));
  sideQuad(plate,colors.stone);
 }
}

function entrance(out,level){
 const {x0,x1,threshold,recess,toe,toeXs,toeLevels}=entry;
 const t=threshold, door=facade([0,recess],[1,0]), front=facade([0,79.4],[1,0]);
 fbox(out,'stone',door,x0,x1,t,6.12,-.43,.17,colors.pale);
 for(let i=0;i<10;i++){
  const a=x0+.4+i*(x1-x0-.8)/10,b=x0+.4+(i+.93)*(x1-x0-.8)/10;
  plate(out,'glazing',door,a,b,t,4.83,.189,i%3?colors.blue:colors.glassDark);
  if(level)plate(out,'metal',door,a,b,3.95,4.03,.198,colors.darkMetal);
 }
 fbox(out,'stone',front,x0,x1,6.04,6.42,-6.5,.05,colors.pale);
 fbox(out,'metal',front,x0+.31,x1-.31,5.69,6.04,-1.2,.02,colors.darkMetal);
 for(const side of [-1,1])graniteBook(out,side<0?x0+.36:x1-.36,entry.face-1.89,side,level);
 const n=level===0?2:3;
 const start=75.98,depth=(toe-start)/n;
 for(let j=0;j<toeXs.length-1;j++){
  const a=toeXs[j],b=toeXs[j+1];
  quad4(out,'terrace',[a,t,start],[b,t,start],[b,t,recess],[a,t,recess],colors.granite);
  const high=(k,i)=>lerp(toeLevels[i],t,k/n);
  for(let k=0;k<n;k++){
   const z=toe-k*depth,m=z-depth;
   const l=high(k,j),r=high(k,j+1),up=high(k+1,j),right=high(k+1,j+1);
   quad4(out,'terrace',[a,l,z],[b,r,z],[b,r,m],[a,l,m],colors.stone);
   quad4(out,'terrace',[a,l,m],[b,r,m],[b,right,m],[a,up,m],colors.granite);
   if(j===0)quad4(out,'terrace',[a,-4.4,m],[a,-4.4,z],[a,l,z],[a,l,m],colors.granite);
   if(j===toeXs.length-2)quad4(out,'terrace',[b,-4.4,z],[b,-4.4,m],[b,r,m],[b,r,z],colors.granite);
  }
  quad4(out,'terrace',[a,-4.4,toe],[b,-4.4,toe],[b,toeLevels[j+1],toe],[a,toeLevels[j],toe],colors.granite);
 }
}

const a=top.a,b=a*(1+Math.SQRT2);
const signs=[-1,1];
const basis=[[1,0,0],[0,1,0],[0,0,1]];
const points=basis.flatMap((_,i)=>signs.flatMap(sx=>signs.flatMap(sy=>signs.map(sz=>
 [sx,sy,sz].map((v,j)=>v*(i===j?b:a))))));
const axisPlanes=basis.flatMap(q=>signs.map(s=>[scale(q,s),b]));
const pairPlanes=basis.flatMap((_,i)=>signs.flatMap(x=>signs.map(y=>[
 basis.map((__,j)=>j===i?0:j===(i+1)%3?x:y),a+b,
])));
const diagonalPlanes=signs.flatMap(x=>signs.flatMap(y=>signs.map(z=>[[x,y,z],b+2*a])));
const c=Math.cos(top.turn),s=Math.sin(top.turn);
function fixed([x,y,z]){
 return [top.center[0]+c*x-s*z,lerp(top.bottom,top.top,(y+b)/(2*b)),top.center[1]+s*x+c*z];
}
function hullFace(n,d){
 const verts=points.filter(p=>Math.abs(dot(p,n)-d)<.000001);
 const middle=scale(verts.reduce(plus,[0,0,0]),1/verts.length);
 const n1=normalise(n);
 const vx=normalise(minus(verts[0],middle)),vy=normalise(cross(n1,vx));
 const order=p=>Math.atan2(dot(minus(p,middle),vy),dot(minus(p,middle),vx));
 return verts.toSorted((u,v)=>order(u)-order(v)).map(fixed);
}
const hull=[...axisPlanes,...pairPlanes,...diagonalPlanes].map(([n,d])=>hullFace(n,d));
if(hull.length!==26||hull.filter(face=>face.length===4).length!==18)throw Error('Invalid rhombicuboctahedron');

function squarePanels(out,v,level,face,normal){
 const n=[1,4,8,10][level];
 const P=(x,y)=>plus(blend(blend(v[0],v[1],x),blend(v[3],v[2],x),y),scale(normal,.026));
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const f=level?.037:0;
  const x0=(i+f)/n,x1=(i+1-f)/n,y0=(j+f)/n,y1=(j+1-f)/n;
  quad4(out,'glazing',P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1),glassColors[(face*3+j+i*5)%glassColors.length]);
 }
}
function trianglePanels(out,v,level,face,normal){
 const n=[1,4,7,8][level];
 const P=(x,y)=>plus(v[0],plus(scale(minus(v[1],v[0]),x),plus(scale(minus(v[2],v[0]),y),scale(normal,.026))));
 const emit=(a,b,c,idx)=>{
  const points=[a,b,c],m=scale(points.reduce(plus,[0,0,0]),1/3);
  const inset=level?.91:1;
  tri(out,'glazing',...points.map(p=>blend(m,p,inset)),glassColors[idx%glassColors.length]);
 };
 for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
  emit(P(i/n,j/n),P((i+1)/n,j/n),P(i/n,(j+1)/n),face*5+i*3+j);
  if(i+j<n-1)emit(P((i+1)/n,j/n),P((i+1)/n,(j+1)/n),P(i/n,(j+1)/n),face*5+i*3+j+4);
 }
}
function diamond(out,level){
 for(const [i,v] of hull.entries()){
  const n=normalise(cross(minus(v[1],v[0]),minus(v[2],v[0])));
  const roof=n[1]>.999;
  if(v.length===4){
   quad4(out,roof?'metal':'wall',...v,roof?colors.dark:colors.darkMetal);
   if(!roof)squarePanels(out,v,level,i,n);
  }else{
   tri(out,'metal',...v,colors.darkMetal);
   trianglePanels(out,v,level,i,n);
  }
 }
 const [x,z]=top.center;
 const n=[8,16,24,28][level];
 const of=(r,y,i)=>[x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)];
 for(let i=0;i<n;i++){
  quad4(out,'glazing',of(10.62,top.top-.02,i+1),of(10.62,top.top-.02,i),of(10.62,top.platformTop,i),of(10.62,top.platformTop,i+1),colors.blueLight);
  tri(out,'metal',[x,top.top+.02,z],of(10.62,top.top+.02,i+1),of(10.62,top.top+.02,i),colors.stone);
 }
}

function pavedConnection(out){
 for(let i=1;i<entry.approach.length;i++){
  const [a,b]=entry.approach[i-1], [c,d]=entry.approach[i];
  tri(out,'terrace',a,c,d,colors.pale);
  tri(out,'terrace',a,d,b,colors.pale);
  const base=q=>[q[0],q[1]-.29,q[2]];
  quad4(out,'terrace',base(a),base(c),c,a,colors.granite);
  quad4(out,'terrace',base(d),base(b),b,d,colors.granite);
 }
 const [a,b]=entry.approach.at(-1);
 quad4(out,'terrace',[a[0],a[1]-.29,a[2]],[b[0],b[1]-.29,b[2]],b,a,colors.granite);
}
function make(out,level){
 podium(out,level);
 entrance(out,level);
 pavedConnection(out);
 diamond(out,level);
}
export const buildSkyline=out=>make(out,0);
export const buildDistrict=out=>make(out,1);
export const buildStreet=out=>make(out,2);
export const buildCloseup=out=>make(out,3);
