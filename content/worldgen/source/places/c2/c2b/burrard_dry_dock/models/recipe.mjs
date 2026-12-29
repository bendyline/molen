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
  "id": "burrard_dry_dock",
  "title": "Burrard Dry Dock",
  "description": "Pair of preserved dry dock cranes overlooking a paved North Vancouver plaza.",
  "anchor": [
    -123.07886133,
    49.30858486
  ],
  "heading": -8,
  "estimates": [
    "Offset from the story by 2 m east and -28 m south using the mapped reference. Local X heads -8 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/burrard-dry-dock-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Burrard Dry Dock article coordinate -123.07888888888888,49.30833333333333. Two restored cranes at the public plaza. Relative spacing is representative. The modeled apron lies inland from the article point."
    },
    {
      "url": "https://en.wikipedia.org/?curid=7560356",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Burrard Dry Dock."
    },
    {
      "url": "https://www.openstreetmap.org/node/12530569978",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17604716614394, bench bounds 44, -34, 44, -34 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1568927098",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185941015930, playground bounds 49, -43, 67, -25 m in local east and south offsets from story."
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
b(0,-.41,0,61,.56,21,A);for(let s of sides){let x=s*17;for(let u of sides)for(let k of sides)f(x+u*5,0,5*k,x+u*1.86,11,k*1.83,1.16,1.41,I);l(x,0,[[10,3.64],[12.11,3.45],[16,2.36]],Y,'steel');b(x,15,0,6,3.24,5.5,Y);b(x+2*s,16,0,2.27,2.15,4.61,G,'glass');for(let z of [-1,1]){f(x,16,z,x+13*s,32,z,.48,.51,Y);f(x,19,z,x+13*s,32,z,.48,.51,Y);f(x,17,z,x-8*s,23,z,.74,.85,Y);if(d)for(let i=0;i<(d===1?5:13);i++){let n=d===1?5:13,a=i/n,c=(i+1)/n;f(x+13*s*a,16+16*a,z,x+13*s*c,19+13*c,z,.19,.19,Y)}}b(x-8*s,21,0,3.14,3.12,3.6,S);if(d>1){f(x+13*s,32,0,x+13*s,18,0,.08,.08,K);b(x+13*s,31.61,0,.7,.71,2.48,B);if(d===3)b(x+13*s,17.63,0,.54,.85,.63,T)}}
  function exteriorDetails(){
    for(let s of sides)for(let t of sides){
      let x=s*17
      if(d>1){
        for(let j=0;j<11;j++){
          let a=j/11,c=(j+1)/11
          f(x+13*s*a,19+13*a,t,x+13*s*c,16+16*c,t,.137,.129,Y)
          if(t>0)f(x+13*s*a,19+13*a,t,x+13*s*a,19+13*a,-t,.12,.12,Y)
        }
        b(x,17.053,2.744*t,4.31,.943,.068,G,'glass')
        for(let j=-3;j<=3;j++)b(x+j*.623,17.053,2.786*t,.067,.943,.084,Y)
      }
      f(x-8*s,23,t,x-3.51*s,27.51,t,.374,.416,Y)
      f(x-3.51*s,27.51,t,x,19.03,t,.429,.461,Y)
      f(x-3.51*s,27.51,t,x+13*s,32,t,.098,.103,I)
      for(let i=1;i<=3;i++){
        let y=2.617*i,r=5-.281*y
        f(x+r,y,t*r,x-r,y,t*r,.31,.313,I)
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
