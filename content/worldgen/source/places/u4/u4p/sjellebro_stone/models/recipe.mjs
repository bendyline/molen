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
  "id": "sjellebro_stone",
  "title": "Sjellebro Stone",
  "description": "Uneven granite stele with concentric eyes and a braided mask in low relief, without lettering.",
  "anchor": [
    10.24120027,
    56.40380946
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 3 m east and -1 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/sjellebro-stone-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Sjellebro Stone article coordinate 10.241151570049,56.403800474499. The story identifies grey granite approximately 1.7 m high and 1 m wide, round eyes and woven beard. Facial markings are interpretive."
    },
    {
      "url": "https://en.wikipedia.org/?curid=30230885",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Sjellebro Stone."
    },
    {
      "url": "https://www.openstreetmap.org/node/1093324420",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593279368836, Sjellebrostenen bounds 3, -1, 3, -1 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('867b62'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

const c=C('94886a'),p=C('a89d7a')
l(0,0,[[-.09,.49,.39],[.38,.54,.44],[1.19,.486,.415],[1.46,.402,.33],[1.62,.284,.274],[1.73,.119,.104]],c,'stone',[9,13,20,31][d],.19)
const line=(x,y,x1,y1,w=.03,z=.425,zz=.425,color=I)=>f(x,y,z,x1,y1,zz,.042,w,color,'stone')
for(let s of sides){
 let n=[8,12,20,30][d]
 for(let j=0;j<n;j++){
 let pt=i=>[s*(.181+.115*cos(tau*i/n)),1.15+.119*sin(tau*i/n),.387-.058*cos(tau*i/n)]
 let [x,y,z]=pt(j),[X,Y,Z]=pt(j+1)
 line(x,y,X,Y,.037,z,Z);if(d)line(x,y,X,Y,.015,z+.013,Z+.013,p)
 }
 b(s*.18,1.12,.388,.064,.069,.047,I)
 line(0,1.37,s*.24,1.31,.035,.386,.329)
 line(s*.063,1.13,s*.075,.905,.043)
 line(s*.281,1.046,s*.076,.75,.041,.326,.43)
 for(let j=0;j<5;j++){
 let x=.22*cos(j*1.3),X=.22*cos((j+1)*1.3)
 line(x*s,.854-.116*j,X*s,.738-.116*j,.038,.418,.418)
 }
}
line(-.145,.863,.145,.863,.057)
if(d>1)for(let i=0;i<9;i++){let x=i*.097-.4;l(x,-.24,[[.02,.098],[.095,.07]],i%2?A:S,'stone',6)}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
