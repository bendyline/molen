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
  "id": "ushiku_daibutsu",
  "title": "Ushiku Daibutsu",
  "description": "Bronze Amitabha with a raised palm, draped sleeves and tiers of petals on a flared lotus throne.",
  "anchor": [
    140.22024447,
    35.98264373
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -3 m east and -16 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ushiku-daibutsu-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Ushiku Daibutsu article coordinate 140.22027777777777,35.9825. The story gives 120 m including 10 m each for the base and the lotus. The nearby incense burner approximately south of the mapped statue suggests the front axis."
    },
    {
      "url": "https://en.wikipedia.org/?curid=1858752",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Ushiku Daibutsu."
    },
    {
      "url": "https://www.openstreetmap.org/way/247290694",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184619379526, building_part bounds -17, -31, 12, -2 m in local east and south offsets from story. Height 20 m."
    },
    {
      "url": "https://www.openstreetmap.org/way/93074492",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184465163324, building_part bounds -26, -37, 21, 4 m in local east and south offsets from story. Height 10 m."
    },
    {
      "url": "https://www.openstreetmap.org/node/332552286",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592518596702, 牛久大仏 bounds -3, -16, -3, -16 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/12791274431",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17604977318847, 大香炉 bounds -2, 86, -2, 86 m in local east and south offsets from story."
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

const c=C('70887e'),u=C('536c64'),p=C('81998d'),t=C('34574f')
l(0,0,[[-1,23,20],[8.7,22,19],[10,23,20]],A,'stone')
l(0,0,[[10,14],[14,17.2],[20,15]],u,'steel')
l(0,0,[[20,14.2,10.4],[36,13.8,10],[67,12.9,10.6],[84,15,10.4],[90,14.1,9.3],[94.2,7.6,6.4]],c,'steel')
l(0,0,[[92,6],[100,6.6]],u,'steel')
l(0,1,[[96.2,2.8,4.1],[100.7,7.5,7.3],[109.4,8.7,8.6],[115.5,6,6]],p,'steel')
l(0,-.4,[[109,9.2],[115,8.1],[118,4.9],[120,1.9]],t,'steel')
for(let s of sides){
 l(8*s,.93,[[97,1.1],[105,1.74],[108,1.16]],c,'steel',d?10:5)
 f(11.4*s,87,0,16.9*s,58,5,12.86,10.6,c)
 let h=s<0?81:50
 f(16.9*s,60,5,s*13,h,14,10.2,9.4,u)
 f(13*s,h,14,12.8*s,h-s*9,15,3.6,6.2,p)
 f(1.4*s,105.3,9.15,5.5*s,105.2,7.7,1,.75,t)
 if(d){
  f(1.4*s,106.9,9.14,6.5*s,107.3,6.5,.97,1,p)
  for(let j=-1;j<=2;j++)f(s*13+j*1.17,h-s*6,15,13*s+j*1.32,h-s*(13.1-j*j*.55),14.2,1.58,1.19,p)
  f(s*12,h-s*4,15,s*8.6,h-s*8,16.4,1.62,1.62,p)
 }
}
f(0,106,8.9,0,102.4,10.25,1.8,1.4,c)
b(0,100.62,8.15,4.1,.59,1.1,u)
if(d){
 for(let j=0;j<18;j++){let a=tau*j/18;l(14.2*cos(a),14.2*sin(a),[[10.3,.78],[14.8,3.75],[19.9,.46]],c,'steel',[0,5,8,11][d])}
 for(let j=-5;j<=5;j++)f(j*2.5,20.4,10.3*cos(j*.203),j*1.95,72-Math.abs(j)*3,10.5*cos(j*.16),1.1,1.6,j%2?p:u)
 f(11,89,5,-13,67,9,4.2,2.9,u)
}
if(d>=2)for(let k=0;k<5;k++)for(let j=0,n=25-3*k;j<n;j++){let a=tau*(j+k*.5)/n,r=8.81-.22*k*k,y=110.3+k*2;l(r*cos(a),-.4+r*sin(a),[[y-1,.42],[y,1.22],[y+1.36,.54]],t,'steel',d===2?6:9)}

  function exteriorDetails(){
    if(d>1)for(let j=0;j<3;j++){
      f(11.88,86.6-j*3.21,4.8,.417,79.2-j*3.42,11.173,.993,1.47,p)
      f(.417,79.2-j*3.42,11.173,-12.82,64.6-j*3.13,8.87,.993,1.47,p)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
