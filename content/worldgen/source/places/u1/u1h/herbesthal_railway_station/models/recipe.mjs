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
  "id": "herbesthal_railway_station",
  "title": "Herbesthal railway station",
  "description": "Former border station with low passenger-hall remains, a fragment of platform and interpretive panels.",
  "anchor": [
    5.98625748,
    50.66049957
  ],
  "heading": -23,
  "estimates": [
    "Offset from the story by -3 m east and 0 m south using the mapped reference. Local X heads -23 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/herbesthal-railway-station-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Herbesthal railway station article coordinate 5.98629999,50.66049957. Footprint outline, signage and an overgrown eastern end survive. Align west to east along the adjacent railway."
    },
    {
      "url": "https://en.wikipedia.org/?curid=48256021",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Herbesthal railway station."
    },
    {
      "url": "https://www.openstreetmap.org/way/142172112",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184514260944, forest bounds -43, -88, 100, 17 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1240008107",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185612096939, railway bounds -308, -48, 100, 78 m in local east and south offsets from story."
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
for(let s of sides){b(0,-.24,s*7.42,81,1.08,.65,B);b(40*s,-.2,0,.68,1.21,15,P)}b(0,-.14,10,109,.57,3.66,A);for(let j=0;j<5;j++){let x=j*8-33;b(x,1.38,9,2,1.46,.18,I);for(let s of sides)b(x+s*.81,0,9,.16,2.71,.17,T);if(d)for(let i=0;i<5;i++)b(x,1.65+i*.18,9.1,1.51,.076,.037,Q)}for(let i=0;i<18;i++)l(7+i*1.98,5.3*sin(i*4),[[-.37,2.14],[1.79+i%3,1.6],[3+i%3,.68]],U,'wall',[5,8,11,14][d])
  function exteriorDetails(){
    for(let s of sides)b(-16,.041,-3.66+s*.72,24,.153,.117,I,'steel')
    for(let i=0;i<2;i++){
      let x=-21.21+10.48*i,z=-3.66,c=i?C('84453b'):C('487f7a')
      b(x,.742,z,9.79,.271,2.643,K)
      b(x,.963,z,9.631,2.334,2.511,c)
      b(x,3.226,z,9.865,.167,2.738,I)
      if(d){
        for(let s of sides){
          for(let j of [-1,1]){
            b(x+j*3.014,.187,z+s*.758,.837,.664,.279,K)
            b(x+j*1.42,.963,z+s*1.29,.098,2.386,.112,K)
          }
          for(let j=-5;j<=5;j++)b(x+j*.936,1,z+s*1.26,.061,2.28,.074,K)
          f(x,3.344,z,x,3.245,z+s*1.377,9.981,.123,I)
          if(d>1)for(let j=1;j<12;j++)b(x,1+j*.172,z+s*1.261,9.576,.017,.028,I)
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
