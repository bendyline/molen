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
  "id": "christchurch_tramway_system",
  "title": "Christchurch Tramway System",
  "description": "Heritage tram car in cream and green with enclosed end cabins, trolley pole and a short display track.",
  "anchor": [
    172.63444444,
    -43.53096158
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 0 m east and 5 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/christchurch-tramway-system-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Christchurch Tramway System article coordinate 172.63444444444443,-43.53091666666666. Representative heritage vehicle on Worcester Boulevard. Aligned east–west on the mapped tram line at south offset 5 m."
    },
    {
      "url": "https://en.wikipedia.org/?curid=12562775",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Christchurch Tramway System."
    },
    {
      "url": "https://www.openstreetmap.org/way/92770408",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184464859240, rail bounds -520, -247, 354, 133 m in local east and south offsets from story."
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
for(let s of sides){b(0,-.05,.72*s,21,.16,.09,I);for(let t of sides){b(t*3.52,.09,s*.73,1.34,.74,.27,K);b(t*5,.45,s*1,1,.21,.23,I)}}b(0,.65,0,11.7,1.02,2.51,C('294f36'));b(0,1.53,0,11.57,1.55,2.46,W);b(0,2.91,0,12.23,.28,2.67,I);b(0,3.12,0,8.76,.36,1.45,I);f(0,3.27,0,-4.73,5.46,0,.084,.1,K);for(let s of sides){b(5.8*s,1.81,0,.14,.99,1.98,G,'glass');b(5.8*s,.74,0,.51,.41,2.3,A);for(let i=-5;i<=5;i++){b(i,1.76,s*1.24,.84,1.01,.079,G,'glass');if(d)b(i,1.77,1.29*s,.063,1,.074,Q);if(d>1)b(i,2.56,1.28*s,.86,.059,.072,Q)}if(d>2)for(let i=-21;i<=21;i++)b(i*.256,.89,s*1.26,.04,.58,.07,Y)}
  function exteriorDetails(){
    for(let s of sides){
      b(5.88*s,1.56,0,.101,1.356,.128,C('25432c'))
      b(5.924*s,.861,0,.132,.816,2.161,C('304b33'))
      b(5.98*s,.37,0,.08,.478,2.221,A,'steel')
      b(5.993*s,1.263,0,.121,.19,.196,W,'glass')
      if(d){
        b(6.001*s,3.556,0,.097,.073,2.449,W)
        for(let i=-6;i<=6;i++)b(6.008*s,3.166,.19*i,.032,.392,.033,A)
        b(0,3.53,1.216*s,12.01,.074,.076,A)
        if(d>1)for(let i=-31;i<=31;i++)b(i*.188,3.148,1.215*s,.047,.42,.052,A)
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
