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
  "id": "monumental_clock_of_pachuca",
  "title": "Monumental Clock of Pachuca",
  "description": "Pachuca’s monumental clock on a pale sculpted tower with an open balcony stage and a copper-colored cupola.",
  "anchor": [
    -98.73180049,
    20.12757186
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 15 m east and -8 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/monumental-clock-of-pachuca-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Monumental Clock of Pachuca article coordinate -98.731944,20.1275. monument in Mexico"
    },
    {
      "url": "https://en.wikipedia.org/?curid=34402363",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Monumental Clock of Pachuca."
    },
    {
      "url": "https://www.openstreetmap.org/way/207202263",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184579291095, Reloj Monumental de Pachuca bounds 15, -8, 15, -8 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/944437347",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35185316526179, building bounds 8, -15, 22, -1 m in local east and south offsets from story. Height 5 m."
    }
  ],
  "footprint": [
    14,
    14
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let i=0;i<4;i++){let w=13-i*1.21,y=i*8;b(0,y-.39,0,w,8,w,P);b(0,y+7.4,0,w+.61,.84,w+.61,W);for(let s of sides)for(let u of sides){b(s*w*.47,y,u*w*.47,.85,7.67,.85,Q);if(i===1||i===2)b((u+s)*w*.25,y+.6,(u-s)*w*.25,u===s?.26:3.11,5.51,u===s?3.11:.26,I)}}l(0,0,[[32,5.71],[34.41,4.35],[37.6,2.74],[38.54,.73],[40,.14]],C('3e786b'),'roof',8);for(let j=0;j<4;j++){let a=j*tau/4,m=d?24:8,pt=(z,h,r)=>[r*cos(a)-z*sin(a),27.87+h,r*sin(a)+z*cos(a)];let n=(12-3.63)/2+.52;for(let i=0;i<m;i++){let t=tau*i/m,v=t+tau/m;beam(out,'steel',pt(2.32*cos(t),2.32*sin(t),n),pt(2.32*cos(v),2.32*sin(v),n),.48,.25,K);if(d){let a0=pt(0,0,n+.12),r0=pt(2.31*cos(t),2.31*sin(t),n+.12),s0=pt(2.31*cos(v),2.31*sin(v),n+.12),g0=pt(0,0,n-.12);tri(out,'wall',a0,s0,r0,W);tri(out,'wall',g0,r0,s0,W)}}if(d)for(let t of [.46,2.61])beam(out,'steel',pt(0,0,n+.29),pt(1.81*cos(t),1.81*sin(t),n+.29),.18,.11,K);if(d>1)for(let i=0;i<12;i++)beam(out,'steel',pt(1.8*cos(tau*i/12),1.8*sin(tau*i/12),n+.23),pt(2.17*cos(tau*i/12),2.17*sin(tau*i/12),n+.23),.15,.09,I)}
  function exteriorDetails(){
    if(d)for(let j=0;j<4;j++){
 let w=13-1.21*j;
 b(0,7.11+8*j,0,w+.36,.23,w+.36,A,'stone');
 if(j===3)for(let s of sides)for(let v of sides)l(s*4.39,v*4.39,[[31.72,.53],[32.92,.42],[33.62,.09]],P,'stone',9);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
