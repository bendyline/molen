import fit from './exterior-fit.json' with {type:'json'};
import {abox,facade,fbox,quad4,tri,rgb} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces={
 plaster:{slot:'wall',graph:'plaster_lime',roughness:.91},
 trim:{slot:'trim',graph:'stone_limestone',roughness:.88},
 paving:{slot:'foundation',graph:'concrete_plain',roughness:.92},
 slate:{slot:'roof',graph:'slate',roughness:.84},
 iron:{slot:'trim',graph:'metal_painted',roughness:.72},
 glass:{slot:'window',localRef:'palette:#52686a',roughness:.47,baseColorFactor:[.40,.53,.53,1]},
};
const c={
 ivory:rgb('f2e9d7'), pale:rgb('f1e3c9'), lintel:rgb('e0d6c1'), band:rgb('d8cfb9'),
 stone:rgb('ada18b'), threshold:rgb('baa995'), shutter:rgb('364b41'), inner:rgb('222d27'),
 slat:rgb('506255'), grey:rgb('6f7674'), dark:rgb('424746'), lead:rgb('656a64'),
 panel:rgb('43555e'), pane:rgb('718d90'), clock:rgb('e9dfc9'), dial:rgb('373b33'),
};
const {outline,triangles,cap,bottom}=fit.shell;
const mix=(a,b,t)=>a+t*(b-a);
const point=([x,z],y)=>[x,y,z];
const facePoint=(f,u,y,d)=>f.P(u,y,d);
const wrapped=i=>outline[(i+1)%outline.length];

function plate(out,material,f,x0,x1,y0,y1,d,colour){
 quad4(out,material,f.P(x0,y0,d),f.P(x1,y0,d),f.P(x1,y1,d),f.P(x0,y1,d),colour);
}

function shell(out,level){
 for(const [i,a] of outline.entries()){
  const b=wrapped(i);
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const face=facade(b,[a[0]-b[0],a[1]-b[1]]);
  quad4(out,'paving',point(b,bottom),point(a,bottom),point(a,.15),point(b,.15),c.stone);
  quad4(out,'plaster',point(b,.15),point(a,.15),point(a,cap),point(b,cap),c.ivory);
  if(level)fbox(out,'trim',face,.015,length-.015,.25,.58,-.04,.09,c.band);
  fbox(out,'trim',face,.015,length-.015,8.88,9.59,-.09,.16,c.lintel);
  if(level)fbox(out,'trim',face,.015,length-.015,4.47,4.6,-.02,.10,c.band);
  if(length<8||i===12)continue;
  const count=Math.max(2,Math.round(length/(level>1?5.5:level?8.4:9.9)));
  for(let j=0;j<count;j++){
   const x=(j+.5)*length/count;
   portal(out,face,x,1.42,.35,3.34,.54,level,false);
   portal(out,face,x,1.24,5.12,7.37,.40,level,false);
   if(level>0&&j<count-1)pilaster(out,face,(j+1)*length/count,.33,8.75,level,.39);
  }
 }
 for(let i=0;i<triangles.length;i+=3){
  const p=triangles.slice(i,i+3).map(n=>point(outline[n],cap));
  const [a,b,d]=p;
  if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)p.reverse();
  tri(out,'slate',...p,c.lead);
 }
}

function pilaster(out,f,x,low,high,level,width=.55){
 fbox(out,'trim',f,x-width/2,x+width/2,low+.15,high-.35,.035,.17,c.pale);
 if(level>1){
  fbox(out,'trim',f,x-width*.66,x+width*.66,low,low+.22,.04,.235,c.lintel);
  fbox(out,'trim',f,x-width*.72,x+width*.72,high-.40,high-.18,.036,.245,c.pale);
  fbox(out,'trim',f,x-width*.79,x+width*.79,high-.18,high,.035,.24,c.lintel);
 }
}

function portal(out,f,x,width,low,spring,rise,level,door){
 const h=width/2;
 const dark=door?c.inner:c.shutter;
 const points=[facePoint(f,x-h,low,.115),facePoint(f,x+h,low,.115),
  facePoint(f,x+h,spring,.115),facePoint(f,x-h,spring,.115)];
 quad4(out,'iron',...points,dark);
 const n=level>1?8:level?4:3;
 const rim=(degrees,padding,z)=>facePoint(f,
  x+(h+padding)*Math.cos(degrees),spring+(rise+padding)*Math.sin(degrees),z);
 const centre=facePoint(f,x,spring,.115);
 for(let i=0;i<n;i++){
  const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
  tri(out,'iron',centre,rim(a,0,.115),rim(b,0,.115),dark);
  if(level)quad4(out,'trim',rim(a,0,.132),rim(a,.19,.15),rim(b,.19,.15),rim(b,0,.132),c.pale);
 }
 if(!level)return;
 if(level===1){
  for(const p of [x-h-.09,x+h+.09])plate(out,'trim',f,p-.095,p+.095,low,spring,.153,c.lintel);
  plate(out,'iron',f,x-.035,x+.035,low+.05,spring+rise*.87,.159,c.slat);
  plate(out,'trim',f,x-h-.20,x+h+.20,low-.06,low,.17,c.lintel);
  return;
 }
 for(const p of [x-h-.09,x+h+.09]){
  fbox(out,'trim',f,p-.095,p+.095,low,spring,.076,.153,c.lintel);
 }
 if(level>0){
  fbox(out,'iron',f,x-.035,x+.035,low+.05,spring+rise*.87,.115,.159,c.slat);
  fbox(out,'trim',f,x-h-.20,x+h+.20,low-.06,low,.10,.22,c.lintel);
 }
 if(level>1){
  const bars=door?4:2;
  for(let i=1;i<=bars;i++){
   const y=mix(low,spring,i/(bars+1));
   fbox(out,'iron',f,x-h+.05,x+h-.05,y,y+.025,.115,.145,c.slat);
  }
 }
}

function mainElevation(out,level){
 const f=facade([0,fit.entry.face],[1,0]);
 const t=fit.entry.threshold;
 for(const x of [-23.25,-18.78,-14.30,-9.55,9.55,14.30,18.78,23.25]){
  portal(out,f,x,1.52,.26,3.42,.53,level,false);
  portal(out,f,x,1.31,5.04,7.44,.46,level,false);
 }
 portal(out,f,0,3.87,t,4.58,1.99,level,true);
 for(const x of [-4.2,4.2])portal(out,f,x,1.88,t+.04,3.35,.80,level,true);
 for(const x of [-6.48,-2.45,2.45,6.48])pilaster(out,f,x,.12,8.65,Math.max(1,level),.58);
 fbox(out,'trim',f,-7.32,7.32,8.63,8.98,.04,.28,c.pale);
 fbox(out,'plaster',f,-6.93,6.93,9.36,10.06,-.39,.23,c.ivory);
 fbox(out,'trim',f,-3.94,3.94,9.88,11.14,-.30,.27,c.pale);
 const east=f.P(4.26,10.98,.25),west=f.P(-4.26,10.98,.25),apex=f.P(0,14.64,.25);
 tri(out,'plaster',west,east,apex,c.ivory);
 for(const s of [-1,1]){
  const p=[f.P(s*4.26,10.98,.32),f.P(0,14.64,.32),f.P(0,14.98,.32),f.P(s*4.49,11.12,.32)];
  quad4(out,'trim',...(s===-1?p:p.toReversed()),c.pale);
 }
 const y=11.96,dial=f.P(0,y,.35);
 const n=level>1?24:12;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
  tri(out,'trim',dial,f.P(.76*Math.cos(a),y+.76*Math.sin(a),.35),
   f.P(.76*Math.cos(b),y+.76*Math.sin(b),.35),c.clock);
 }
 fbox(out,'iron',f,-.027,.027,y-.12,y+.47,.352,.389,c.dial);
 fbox(out,'iron',f,-.025,.34,y-.026,y+.026,.353,.387,c.dial);
 for(const s of [-1,1]){
  const x=s*5.75;
  fbox(out,'trim',f,x-.26,x+.26,9.96,10.64,.02,.29,c.pale);
 }
 if(level>1)for(const side of [-1,1]){
  const x=side*1.40;
  fbox(out,'trim',f,x-.24,x+.24,6.74,7.11,.11,.27,c.lintel);
  fbox(out,'trim',f,x-.37,x-.22,7.01,7.18,.14,.27,c.lintel);
  fbox(out,'trim',f,x+.22,x+.37,7.01,7.18,.14,.27,c.lintel);
 }
}

function wingRoof(out,x0,x1,z0,z1,level){
 const nx=[6,8,11,14][level],nz=[4,8,12,16][level];
 const surface=(u,v)=>[mix(x0,x1,u),cap+6*Math.sin(Math.PI*u),mix(z0,z1,v)];
 for(let i=0;i<nx;i++){
  for(let j=0;j<nz;j++){
   const l=i/nx,r=(i+1)/nx,b=j/nz,a=(j+1)/nz;
   const p0=surface(l,b),p1=surface(l,a),p2=surface(r,a),p3=surface(r,b);
   const middle=surface((l+r)/2,(a+b)/2);
   if((i+j)%2){
    tri(out,'slate',p0,p1,middle,c.grey);
    tri(out,'slate',p1,p2,middle,c.dark);
    tri(out,'slate',p2,p3,middle,c.grey);
    tri(out,'slate',p3,p0,middle,c.dark);
   }else{
    tri(out,'slate',p0,p1,middle,c.dark);
    tri(out,'slate',p1,p2,middle,c.grey);
    tri(out,'slate',p2,p3,middle,c.dark);
    tri(out,'slate',p3,p0,middle,c.grey);
   }
  }
  for(const v of [0,1]){
   const p=surface(i/nx,v),q=surface((i+1)/nx,v);
   const a=[p[0],cap,p[2]],b=[q[0],cap,q[2]];
   if(i===0){
    if(v===1)tri(out,'plaster',a,b,q,c.ivory);
    else tri(out,'plaster',a,q,b,c.ivory);
   }else if(i===nx-1){
    if(v===1)tri(out,'plaster',a,b,p,c.ivory);
    else tri(out,'plaster',a,p,b,c.ivory);
   }else if(v===1)quad4(out,'plaster',a,b,q,p,c.ivory);
   else quad4(out,'plaster',p,q,b,a,c.ivory);
  }
 }
}

function centralRoof(out,level){
 const left=-27.3,right=28.4;
 abox(out,'trim',[left,9.6,-14.17],[right,10.23,12.47],c.lintel);
 const slope=[
  [[left,10.23,-11.7],[left,12.52,-3.38],[right,12.52,-3.38],[right,10.23,-11.7]],
  [[left,12.52,3.38],[left,10.23,10.65],[right,10.23,10.65],[right,12.52,3.38]],
 ];
 for(const p of slope)quad4(out,'slate',...p,c.grey);
 abox(out,'glass',[left,11.98,-3.38],[right,12.52,3.38],c.pane);
 if(level){
  const count=level===1?11:20;
  for(let j=0;j<count;j++){
   const x=mix(left+.31,right-.37,(j+.5)/count);
   for(const z of [-7.53,7.0]){
    const points=[[x-.69,11.45,z-1.02],[x-.69,11.45,z+1.02],[x+.69,11.45,z+1.02],[x+.69,11.45,z-1.02]].map(([u,y,v])=>[
     u,z<0?10.29+(v+11.7)*2.29/8.32:12.59-(v-3.38)*2.29/7.27,v,
    ]);
    quad4(out,'iron',...points,c.panel);
   }
  }
 }
}

function approach(out){
 const {toe,threshold,face}=fit.entry;
 const p=toe.map(([x,z,y])=>[x,y+.036,z]);
 const q=toe.map(([x])=>[x,threshold,face+.07]);
 for(let i=1;i<p.length;i++)quad4(out,'paving',q[i],q[i-1],p[i-1],p[i],c.threshold);
 for(const i of [0,2]){
  const [a,b]=[q[i],p[i]];
  const points=[[a[0],a[1]-.46,a[2]],[b[0],b[1]-.46,b[2]],b,a];
  quad4(out,'paving',...(i===0?points.toReversed():points),c.stone);
 }
}

function market(out,level){
 shell(out,level);
 mainElevation(out,level);
 wingRoof(out,-45.92,-30.22,-18.88,16.75,level);
 wingRoof(out,29.62,47.34,-18.13,17.32,level);
 centralRoof(out,level);
 approach(out);
}
export const buildSkyline=out=>market(out,0);
export const buildDistrict=out=>market(out,1);
export const buildStreet=out=>market(out,2);
export const buildCloseup=out=>market(out,3);
