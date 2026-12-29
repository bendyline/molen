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
  "id": "meerkat",
  "title": "MeerKAT",
  "description": "A representative cluster of three offset dishes from the 64-element Karoo array.",
  "anchor": [
    21.44305556,
    -30.71322222
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/meerkat-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "MeerKAT article coordinate 21.443055555555556,-30.71322222222222. The article describes 64 offset dishes at 13.5 m diameter. Representative group at the story point."
    },
    {
      "url": "https://en.wikipedia.org/?curid=23446323",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for MeerKAT."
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
for(let k=-1;k<=1;k++){
const x=k*29,z=k*k*18, dish=(u,y,v)=>[x+u,7.1+.8*y-.6*v,z+.6*y+.8*v];
l(x,z,[[-.69,4],[.42,3.71]],A,'base',d?12:6);l(x,z,[[.38,1.18],[5.81,1.09],[7.38,1.32]],W,'steel',d?16:8);
const N=[12,18,34,60][d],m=[2,3,6,14][d]
    const ring=(j,t,h=0)=>dish(6.75*t*cos(tau*j/N),2.1*t*t-h,6.75*t*sin(tau*j/N))
    for(let j=0;j<N;j++){
      const q=(t,h=0)=>ring(j,t,h),p=(t,h=0)=>ring(j+1,t,h)
      tri(out,'roof',q(0),p(1/m),q(1/m),W)
      tri(out,'roof',q(0,.21),q(1/m,.21),p(1/m,.21),A)
      for(let i=1;i<m;i++){
        let t=i/m,u=(i+1)/m
        quad4(out,'roof',q(t),p(t),p(u),q(u),W)
        quad4(out,'roof',q(t,.21),q(u,.21),p(u,.21),p(t,.21),A)
      }
      quad4(out,'roof',q(1),p(1),p(1,.21),q(1,.21),W)
      if(d&&j%2===0){
        const pit=q(.66,1.21)
        for(let t of [.12,1])beam(out,'steel',q(t,.13),pit,.114,.11,W)
        beam(out,'steel',pit,ring(j+2,.66,1.21),.117,.11,W)
        if(d>1){
          for(let t of [.44,.82,1])beam(out,'steel',ring(j+1,t,.14),pit,.083,.084,W)
          beam(out,'steel',q(1,.09),p(1,.09),.176,.193,W)
        }
      }
    }
    for(let s of sides)beam(out,'steel',dish(3.8*s,2,5.44),dish(0,6.5,6),.24,.25,W);b(...dish(0,6.2,6),1.72,.78,1.74,I)}
  function exteriorDetails(){
    if(d)for(let k=-1;k<=1;k++){
      const p=(x,h,v)=>[x+k*29,7.1+.8*h-.6*v,18*k*k+.6*h+.8*v]
      for(let s of sides){
        for(let i=0;i<6;i++){
          let pt=(j,t)=>p(s*(3.77-.618*j),1.928+.773*j,5.446+.088*j+t)
          f(...pt(i,.649),...pt(i+1,.649),.143,.133,W)
          f(...pt(i,.649),...pt(i+1,0),.083,.096,W)
          if(d>1)f(...pt(i,0),...pt(i+1,.649),.079,.085,W)
        }
      }
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
