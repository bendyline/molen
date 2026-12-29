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
  "id": "shah_nematollah_vali_shrine",
  "title": "Shah Nematollah Vali Shrine",
  "description": "Twin tiled minarets frame an aquamarine dome, enclosed court and central reflecting pool at Mahan.",
  "anchor": [
    57.29003114,
    30.05987471
  ],
  "heading": -16,
  "estimates": [
    "Offset from the story by 3 m east and -17 m south using the mapped reference. Local X heads -16 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/shah-nematollah-vali-shrine-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Shah Nematollah Vali Shrine article coordinate 57.29,30.059722. The shrine includes a turquoise dome, four courtyards and two tiled minarets. Model shows a representative courtyard and the main mausoleum."
    },
    {
      "url": "https://en.wikipedia.org/?curid=26392335",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Shah Nematollah Vali Shrine."
    },
    {
      "url": "https://www.openstreetmap.org/way/459011369",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184831100201, آرامگاه شاه نعمت الله ولی bounds 3, -17, 3, -17 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/459011369",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184831100201, آرامگاه شاه نعمت الله ولی bounds 3, -17, 3, -17 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/693383805",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185065472637, wood bounds 25, -49, 71, -11 m in local east and south offsets from story."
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
const tile=C('298ba5');b(0,-.32,0,29,13.5,27,Q,'stone');l(0,0,[[12.81,11],[17.41,11],[20.5,11.81],[24,10.25],[28,5],[31.6,.54]],tile,'roof');b(0,31,0,.42,2.31,.42,Y);for(let s of sides){let x=16*s;l(x,10,[[-.44,2.8],[26,1.88],[27,2.56],[28,2.56],[28.41,1.57],[33.1,1.57],[35.6,.38]],tile,'wall');b(19*s,0,33,6.2,6.8,41,P);if(d)for(let j=0;j<9;j++){b(s*15.87,.56,15+j*4.36,.34,4.56,3.51,G,'glass');if(d>1)l(x,10,[[j*2.66+1,2.84-j*.081],[j*2.66+1.44,2.81-j*.081]],Y,'steel',15)}}b(0,0,13.3,11,16.4,3,I);b(0,1,14.82,8.72,13.57,.39,G,'glass');b(0,-.13,32,7,.36,21,tile);if(d>1)for(let i=0;i<22;i++){let a=tau*i/22;f(11.83*cos(a),20.5,11.83*sin(a),10.31*cos(a+.12),24,10.31*sin(a+.12),.15,.18,Y)}
  function exteriorDetails(){
    if(d)for(let i=0;i<24;i++){
      let pt=(k,y)=>[11.059*cos(k*tau/24),y,11.059*sin(k*tau/24)]
      for(let s of sides){
        f(...pt(i,15.88),...pt(i+.5,15.88+1.36*s),.239,.231,s<0?W:C('2a5985'))
        f(...pt(i+.5,15.88+1.36*s),...pt(i+1,15.88),.239,.231,s<0?W:C('2a5985'))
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
