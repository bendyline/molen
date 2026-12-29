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
  "id": "tomb_of_king_tongmyong",
  "title": "Tomb of King Tongmyong",
  "description": "Square 34 m earthen tumulus of King Tongmyong with a stone base and formal avenue of markers.",
  "anchor": [
    125.92303611,
    38.89530083
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 0 m east and 3 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-king-tongmyong-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tomb of King Tongmyong article coordinate 125.92303611111,38.895327777778. Tomba"
    },
    {
      "url": "https://en.wikipedia.org/?curid=22610036",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tomb of King Tongmyong."
    },
    {
      "url": "https://www.openstreetmap.org/way/427808641",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184799897473, building bounds -18, -15, 18, 21 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    35,
    35
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const stone=(x,z,w,h,t,a,c=P,y=0)=>{
 const r=w*.5,v=t*.5;
 l(x,z,[[y-h*.12,r*1.04,v],[y+h*.59,r,v*.86],[y+h*.9,r*.8,v*.84],[y+h,r*.47,v*.63]],c,'stone',5+Math.min(2,d),a);
 };
 const boulders=(x,z,Rx,Rz,count,h,y=0)=>{for(let i=0;i<count;i++){
 let a=tau*i/count,scale=h*(.85+.37*sin(i*4.31));
 stone(x+Rx*cos(a),z+Rz*sin(a),scale*1.32,scale,scale,a,i%3?A:Q,y)
 }};
const square=(y1,y2,a,e,c)=>l(0,0,[[y1,a*Math.SQRT2],[y2,e*Math.SQRT2]],c,'stone',4,Math.PI/4);square(-.67,2.1,17,17,A);square(2,11.51,16.91,3.58,U);b(0,0,17,4.2,2.3,.56,K);for(let s of sides)for(let i=0;i<4;i++)stone(s*12,21+i*5,1.07,1.91,.79,.57,P);if(d)for(let j=0;j<16;j++)for(let s of sides){b(s*17.1,.54,j*2-15,.34,1.65,1.92,P);b(j*2-15,.54,s*17.1,1.92,1.65,.34,P)}if(d>1)boulders(0,0,23,23,28,.8)
  function exteriorDetails(){
    if(d)for(let s of sides){
      for(let j=0;j<4;j++){
        let x=12*s,z=21+j*5
        l(x,z,[[1.74,.22],[1.968,.24],[2.172,.189],[2.423,.197]],P,'stone',d>1?11:6)
        b(x,2.101,z,.519,.112,.478,P,'stone')
        b(x,1.292,z,1.069,.417,.744,P,'stone')
      }
      let x=12*s,z=23.47
      for(let i of sides)for(let j of sides)b(x+.224*i,-.058,z+.636*j,.204,1.226,.26,P,'stone')
      l(x,z,[[.887,.251,.682],[1.295,.436,1.119],[1.584,.321,.912]],P,'stone',9)
      f(x,1.278,z+.703,x,2.092,z+.971,.365,.485,P,'stone')
      f(x,2.073,z+.935,x,1.86,z+1.52,.332,.342,P,'stone')
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
