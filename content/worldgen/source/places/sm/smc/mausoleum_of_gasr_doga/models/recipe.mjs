import {abox,lathe,rgb,quad4,tri,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={
 stone:{slot:'wall',graph:'stone_ashlar',roughness:.92,metallic:0},
 base:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0},
 steel:{slot:'trim',graph:'metal_painted',roughness:.57,metallic:.25},
 glass:{slot:'window',graph:'window_grid',roughness:.28,metallic:.21},
 roof:{slot:'roof',graph:'metal_painted',roughness:.66,metallic:.21},
 wall:{slot:'wall',graph:'concrete_plain',roughness:.91,metallic:0}
}
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

function roof(out,x,y,z,w,l,rise,c,inset=0,ridgeX=true){
 const a=(w+.57)/2,b=(l+.57)/2;
 const ring=(x1,z1,h)=>[[-x1,-z1],[-x1,z1],[x1,z1],[x1,-z1]].map(([u,v])=>[x+u,y+h,z+v]);
 const B=ring(a,b,0),A=ring(a,b,.17),T=ring(ridgeX?a-inset:.078,ridgeX?.078:b-inset,rise);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  quad4(out,'roof',B[j],B[k],A[k],A[j],c);
  quad4(out,'roof',A[j],A[k],T[k],T[j],c);
 }
 quad4(out,'roof',...B.reverse(),c);quad4(out,'roof',...T,c);
}


export const site={
  "id": "mausoleum_of_gasr_doga",
  "title": "Mausoleum of Gasr Doga",
  "description": "Libyco-Punic tomb on a limestone terrace, Corinthian remnants above ashlar steps",
  "anchor": [
    13.69880556,
    32.48802778
  ],
  "heading": -30,
  "estimates": [
    "Offset from the story by 0 m east and 0 m south using the mapped reference. Local X heads -30 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mausoleum-of-gasr-doga-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Mausoleum of Gasr Doga article coordinate 13.698805555555555,32.48802777777778. Sixteen by eleven metres, nine metres tall. Corinthian fragments, Libyco-Punic inscription blocks and ashlar survive. Larger enclosing mapped footprint supplies a possible bearing only. Wall breaks and shaft positions estimated."
    },
    {
      "url": "https://en.wikipedia.org/?curid=76701138",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Mausoleum of Gasr Doga."
    },
    {
      "url": "https://www.openstreetmap.org/way/399487483",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184771576315, building bounds -27, -40, 41, 43 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

 const blocks=(x,z,y,w,t,h,c,rise=.31)=>{
 let M=Math.max(2,Math.round(h/rise)),H=h/M;
 for(let q=0;q<M;q++)for(let s of sides)for(let side of [1,0]){
 const L=side?w:t,l=Math.max(1,Math.round(L/(rise*2.3))),Z=(side?t:w)*.5+.009;
 defer(7,12*l,()=>{for(let k=0;k<l;k++){
 let a=k===0?0:(k-(q%2)*.5)*L/l,b1=k===l-1?L:(k+1-(q%2)*.5)*L/l;
 let X=(a+b1-L)*.5,dy=(b1-a)*.975,cl=shade(c,.87+.113*(1+cos(k*7.73+q*21))),Y=y+H*q;
 if(side)b(x+X,Y,z+Z*s,dy,H*.957,.069,cl,'stone');else b(x+Z*s,Y,z+X,.068,H*.957,dy,cl,'stone')
 }})
 }
 };

 const col=(x,z,y,h,r,c,leaves=false)=>{
 const N=[5,10,25,53][d],t=d===0?[[0,1.08],[.91,.856],[1,1.19]]:[[0,1.1],[.043,1.09],[.084,1],[.56,.944],[.905,.822],[.92,.926],[.969,1.178],[1,1.209]];
 l(x,z,t.map(([a,b])=>[y+a*h,b*r]),c,'stone',N);
 defer(0,24,()=>{b(x,y+h*.958,z,r*2.39,h*.049,r*2.39,c,'stone');b(x,y,z,r*2.3,h*.035,r*2.3,c,'stone')});
 for(let v of [.054,.073,.89,.912,.94,.957])defer(2,N*4,()=>l(x,z,[[y+v*h,r*(v<.1?1.08:v<.94?.926:1.186)],[y+(v+.009)*h,r*(v<.1?1.109:v<.94?.93:1.212)]],shade(c,1.096),'stone',N));
 const count=leaves?16:20;
 for(let k=0;k<count;k++){
 let a=tau*k/count,u=cos(a)*r,v=sin(a)*r;
 defer(3,24,()=>{
 f(x+u*.98,y+.084*h,z+v*.98,x+u*.923,y+.56*h,z+v*.923,r*.088,r*.114,c,'stone');
 f(x+u*.924,y+.56*h,z+v*.924,x+u*.807,y+.9*h,z+v*.807,r*.088,r*.119,c,'stone')})
 if(leaves)for(let p of [.86,.91])defer(1,24,()=>{
 let s=p===.86?1:1.2;
 f(x+u*.813,y+h*p,z+v*.813,x+u*s,y+(p+.041)*h,z+v*s,.23*r,.18*r,c,'stone');
 f(x+u*s,y+(p+.041)*h,z+v*s,x+u*1.122*s,y+(p+.031)*h,z+v*1.122*s,.188*r,.13*r,c,'stone')
 })
 }
 };
 const peristyle=(w,t,h,r,c)=>{
 let y=h*.123,z0=h*.827,X=w*.5-r*1.68,Z=t*.5-r*1.68;
 for(let i=0;i<3;i++)b(0,i*y/3-.1,0,w-r*.389*i,y/3+.107,t-r*.389*i,c,'stone');
 for(let s of sides){
 for(let i=0;i<7;i++)col((i-3)*X/3,Z*s,y,z0-y,r,c);
 for(let i of sides)col(X*s,Z*i/3,y,z0-y,r,c);
 b(0,z0-.024,Z*s,w-.91*r,h-z0,2.39*r,c,'stone');b(X*s,z0-.028,0,2.39*r,h-z0,Z*2-2.27*r,c,'stone');
 for(let [j,v] of [[.831,.018],[.94,.032],[.982,.018]])defer(0,24,()=>{
 b(0,j*h,Z*s,w-.5*r,v*h,2.78*r,c,'stone');b(X*s,j*h,0,2.78*r,v*h+.003,Z*2-2.69*r,c,'stone')
 });
 for(let side of [0,1])for(let i=0;i<=(side?12:6);i++){
 let a=side?(i-6)*X/6:(i-3)*Z/3,u=side?a:s*(X+1.22*r),v=side?s*(Z+1.22*r):a;
 defer(2,12,()=>b(u,.869*h,v,side?.788*r:.144*r,.07*h,side?.144*r:.788*r,shade(c,.878),'stone'));
 for(let j of [-1,0,1])defer(4,12,()=>b(u+(side?j*r*.24:s*r*.065),.87*h,v+(side?s*r*.065:j*r*.24),side?r*.119:r*.09,.069*h,side?r*.091:r*.117,c,'stone'))
 }
 }
 };
const c=C('bdae92')
  for(let k=0;k<4;k++)b(0,k*.43-.19,0,16-.413*k,.521,11-.398*k,c,'stone')
  for(let [y,w,t,h] of [[1.54,13.72,8.74,3.45],[4.99,12.1,7.18,2.9]]){
    b(0,y,0,w,.28,t,P,'stone')
    b(0,y+.233,0,w-.479,h-.51,t-.515,c,'stone')
    blocks(0,0,y+.28,w-.479,t-.515,h-.56,c,.519)
    b(0,y+h-.311,0,w+.08,.317,t+.071,P,'stone')
    for(let s of sides)for(let q of sides)b(s*(w*.5-.426),y+.245,q*(t*.5-.398),.461,h-.52,.425,P,'stone')
  }
  for(let s of sides)for(let i of [-1,1]){
    let x=i*4.819
    b(x,4.811,s*3.839,1.427,.428,1.132,c,'stone')
    l(x,s*3.872,[[5.224,.53],[5.372,.489],[5.61+.114*i,.363]],P,'stone',[6,10,14,24][d])
  }
  b(-1.5,7.83,-1,8.06,.76,4.56,c,'stone')
  blocks(-1.5,-1,7.91,8.06,4.56,.68,c,.34)
  b(-3.4,8.53,-.79,4.24,.441,4.13,c,'stone')
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
