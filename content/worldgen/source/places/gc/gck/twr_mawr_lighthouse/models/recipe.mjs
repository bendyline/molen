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
  "id": "twr_mawr_lighthouse",
  "title": "Tŵr Mawr Lighthouse",
  "description": "White conical tower with rounded cap and broad lantern opening in a low projecting room.",
  "anchor": [
    -4.41543577,
    53.1352104
  ],
  "heading": 24,
  "estimates": [
    "Offset from the story by 8 m east and 7.5 m south using the mapped reference. Local X heads 24 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/twr-mawr-lighthouse-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tŵr Mawr Lighthouse article coordinate -4.4155555555556,53.135277777778. Day mark adapted as a lighthouse with attached lantern room."
    },
    {
      "url": "https://en.wikipedia.org/?curid=39347593",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tŵr Mawr Lighthouse."
    },
    {
      "url": "https://www.openstreetmap.org/way/256330904",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184628419736, building bounds 5, 4, 11, 11 m in local east and south offsets from story."
    },
    {
      "url": "https://en.wikipedia.org/wiki/T%C5%B5r_Mawr_Lighthouse",
      "license": "Wikimedia contributors, CC BY-SA. Factual reference only.",
      "facts": "11 m white cone with prominent cap."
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
l(0,0,[[-.34,3.38],[.52,3.34],[9.22,2.47],[9.45,2.55]],W);b(0,0,3,3.34,3.44,3.69,W);l(0,0,[[9.37,2.63],[9.51,2.66],[10.42,.37]],I,'roof')
 l(0,0,[[10.38,.42],[10.75,.43]],W)
 for(let s of sides)l(s*.27,0,[[10.68,.106],[11.12,.106]],K,'steel',d?12:5)
 for(let j=0;j<(d?24:5);j++){
   const n=d?24:5,z=2.18+(j+.5)*2.83/n,h=5.13-1.65*j/n
   b(0,3.33,z,3.36,h-3.28,2.84/n,W)
   b(0,h,z,3.56,.094,2.89/n,I,'roof')
 }b(0,1.59,4.84,2.05,.81,.18,G,'glass');b(0,.09,-3.2,1.26,2.06,.38,T);if(d){for(let i=-4;i<=4;i++)b(i*.236,1.52,4.93,.064,.97,.09,K);for(let j=0;j<3;j++)b(0,4+j*1.56,2.94-j*.154,.59,.93,.39,G,'glass')}if(d)for(let i=0;i<12;i++)b(0,-.1,-3.58-i*.28,2,.17,.27,A)


 if(d){
  for(let s of sides){
    b(s*.92,.07,-3.15,.46,1.02,.28,G,'glass')
    if(s>0)for(let j=0;j<3;j++){
     let y=4+j*1.56,z=2.94-j*.154
     for(let side of sides)b(.343*side,y-.04,z,.071,.99,.44,A)
     b(0,y-.09,z,.78,.098,.48,A)
     if(d>1){
       b(0,y+.455,z+.208,.63,.035,.049,I,'steel')
       b(0,y,z+.197,.032,.93,.044,I,'steel')
     }
    }
  }
 }
 if(d>1)for(let j=0;j<18;j++){
   let y=1+j*.43,r=3.34-.87*(y-.52)/8.7
   l(0,0,[[y,r+.019],[y+.018,r+.019]],C('d2d0c8'),'wall',d===3?50:22)
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
