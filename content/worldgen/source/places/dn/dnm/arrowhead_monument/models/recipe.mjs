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
  "id": "arrowhead_monument",
  "title": "Arrowhead Monument",
  "description": "Upright granite arrowhead in Old Fort with a narrow haft, broad barbs, long point and masonry footing.",
  "anchor": [
    -82.18146684,
    35.62901797
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 3 m east and -2 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/arrowhead-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Arrowhead Monument article coordinate -82.1815,35.629. Arrowhead Monument"
    },
    {
      "url": "https://en.wikipedia.org/?curid=23610049",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Arrowhead Monument."
    },
    {
      "url": "https://www.openstreetmap.org/node/5054359523",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 17597240403939, Arrowhead Monument bounds 3, -2, 3, -2 m in local east and south offsets from story."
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

 const stone=(x,z,w,h,t,a,c=P,y=0)=>{
 const r=w*.5,v=t*.5;
 l(x,z,[[y-h*.12,r*1.04,v],[y+h*.59,r,v*.86],[y+h*.9,r*.8,v*.84],[y+h,r*.47,v*.63]],c,'stone',5+Math.min(2,d),a);
 };
 const boulders=(x,z,Rx,Rz,count,h,y=0)=>{for(let i=0;i<count;i++){
 let a=tau*i/count,scale=h*(.85+.37*sin(i*4.31));
 stone(x+Rx*cos(a),z+Rz*sin(a),scale*1.32,scale,scale,a,i%3?A:Q,y)
 }};
l(0,0,[[-.34,2.04],[.21,2.12],[.36,2.04],[2.19,2.04]],C('985347'),'stone');l(0,0,[[2.16,2.14],[2.41,2.14],[2.58,2.01]],P,'stone');b(0,2.5,0,1.91,.82,.85,W);l(0,0,[[2.94,2.09,.73],[3.73,1.96,.78],[9.12,.075,.04]],W,'stone',4);for(let s of sides)f(0,3.88,0,s*2,2.54,0,.72,.79,W,'stone');if(d)b(0,3.96,.681,1.18,.88,.211,C('745732'));if(d>1)for(let j=0;j<13;j++)for(let s of sides)f(s*(1.38-.091*j),3.91+j*.35,.23-.015*j,0,3.54+j*.36,.8-.05*j,.055,.059,S,'stone')
  function exteriorDetails(){
    if(d)for(let j=0;j<12;j++){
      let y=.131+j*.166
      l(0,0,[[y,2.069],[y+.016,2.069]],C('d2a589'),'stone')
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
