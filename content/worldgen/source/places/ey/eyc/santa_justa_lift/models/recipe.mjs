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
  "id": "santa_justa_lift",
  "title": "Santa Justa Lift",
  "description": "Twin iron-framed lift shafts, projecting neo-Gothic galleries and elevated walkway toward the upper city.",
  "anchor": [
    -9.13937722,
    38.71211966
  ],
  "heading": -19,
  "estimates": [
    "Offset from the story by -18 m east and -20 m south using the mapped reference. Local X heads -19 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/santa-justa-lift-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Santa Justa Lift article coordinate -9.13917,38.71194. cultural heritage monument in Lisboa, Portugal"
    },
    {
      "url": "https://en.wikipedia.org/?curid=1873761",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Santa Justa Lift."
    },
    {
      "url": "https://www.openstreetmap.org/way/115238861",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184487327693, Elevador de Santa Justa bounds -18, -20, -18, -20 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    9,
    8
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
const iron=C('697171');b(0,-.65,0,10,1,8,A);b(0,1,0,6.73,34,4.36,G,'glass');for(let s of sides)for(let u of sides){b(s*3.6,0,u*2.55,.54,40,.54,iron);if(d)for(let i=0;i<8;i++){f(s*3.6,i*4.5,u*2.55,-s*3.6,(i+1)*4.5,u*2.55,.24,.22,iron);f(s*3.6,i*4.5,u*2.55,s*3.6,(i+1)*4.5,-u*2.55,.21,.21,iron)}}for(let i=0;i<=9;i++)b(0,4*i,0,8,.36,5.61,iron);for(let y of [34,37.8,41.6])b(0,y,0,11,.6,8.24,iron);for(let s of sides)for(let j=-2;j<3;j++)b(j*2.49,34,s*3.74,.26,8,.24,iron);roof(out,0,42,0,10,8,2.91,I,2);b(-14,33.9,0,25,.71,3.9,iron);for(let s of sides){b(-14,35.47,s*1.86,25,.15,.18,A);if(d>1)for(let j=0;j<50;j++)b(-26+j*.49,34.53,s*1.86,.073,.97,.072,iron)}
  function exteriorDetails(){
    if(d)for(let s of sides)for(let j=-2;j<2;j++)for(let y of [37.84,41.64]){
      let x=(j+.5)*2.49,z=3.716*s
      for(let q of sides){
        f(x+q*1.22,y-1.68,z,x+q*.87,y-.654,z,.122,.151,iron)
        f(x+q*.88,y-.679,z,x,y-.051,z,.127,.153,iron)
        if(d>1)f(x+q*1.179,y-.22,z,x+q*.62,y-1.09,z,.096,.108,iron)
      }
      if(d>1)for(let k=-4;k<=4;k++)b(x+.226*k,y-3.23,z,.054,.831,.063,iron)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
