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
  "id": "aloalo",
  "title": "Aloalo",
  "description": "A humped zebu crowns a pierced wooden memorial post with stacked open diamonds, cut shoulders and a low stone surround.",
  "anchor": [
    44.564316,
    -23.166428
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/aloalo-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Aloalo article coordinate 44.564316,-23.166428. The article describes carved openwork and horned cattle. Representative original example at the article coordinate, not a claim of a specific grave there."
    },
    {
      "url": "https://en.wikipedia.org/?curid=15621757",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Aloalo."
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

const c=C('664432'),u=C('835a41')
l(0,0,[[-.08,1.3,.88],[.21,1.07,.69]],A)
b(0,.17,0,.28,.71,.21,c)
for(let i=0;i<3;i++){
 let y=.8+.53*i;
 b(0,y-.06,0,.33,.13,.19,c)
 for(let s of sides){
 f(0,y,0,.213*s,y+.26,0,.14,.1,u)
 f(.213*s,y+.26,0,0,y+.53,0,.14,.1,u)
 }
 if(d>1)for(let j of [-1,0,1])b(0,y+j*.035,0,.34,.012,.193,T)
}
b(0,2.36,0,.83,.14,.27,c)
b(0,2.66,0,.56,.24,.21,u)
for(let s of sides)for(let t of sides)f(.18*s,2.71,.063*t,.207*s,2.49,.063*t,.061,.061,c)
l(.13,0,[[2.82,.123],[2.96,.094],[3,.04]],u,'steel')
f(.22,2.73,0,.36,2.94,0,.155,.155,c);b(.398,2.8,0,.214,.159,.143,c)
f(-.24,2.85,0,-.358,2.6,0,.037,.044,c)
for(let s of sides){
 f(.348,2.91,s*.04,.34,3.043,.159*s,.037,.047,u)
 f(.34,3.043,.159*s,.377,3.177,.115*s,.033,.032,u)
 if(d)b(.41,2.91,s*.071,.023,.018,.01,K)
}
if(d)for(let j=0;j<15;j++)l(cos(j*tau/15)*.89,sin(j*tau/15)*.476,[[.17,.169],[.267,.153],[.334,.075]],j%2?P:S,'stone',d===1?5:8)

  function exteriorDetails(){
    if(d>1)for(let j=0;j<3;j++)for(let s of sides){
 f(0,.86+.53*j,.069,.174*s,1.057+.53*j,.069,.038,.041,c);
 f(.174*s,1.057+.53*j,.069,0,1.268+.53*j,.069,.038,.041,c);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
