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
  "id": "tomb_of_aaron_jordan",
  "title": "Tomb of Aaron (Jordan)",
  "description": "Small sandstone summit shrine at the mapped tomb with a white dome rising above a square room.",
  "anchor": [
    35.40638091,
    30.3169728
  ],
  "heading": -26,
  "estimates": [
    "Offset from the story by -92 m east and 213 m south using the mapped reference. Local X heads -26 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-aaron-jordan-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tomb of Aaron (Jordan) article coordinate 35.4073383,30.3188862. supposed burial place of Aaron, the brother of Moses"
    },
    {
      "url": "https://en.wikipedia.org/?curid=18411283",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tomb of Aaron (Jordan)."
    },
    {
      "url": "https://www.openstreetmap.org/way/108162949",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184480251781, ضريح النبي هارون bounds -92, 213, -92, 213 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/108162949",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184480251781, building bounds -101, 205, -84, 221 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    11,
    11
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.64,0,10,5.22,10,C('a78f73'),'stone');b(0,4.51,0,10.32,.37,10.32,P);l(0,0,[[4.8,3.76],[5.54,3.76],[6.82,3.38],[7.77,2.64],[8.52,1.41],[8.78,.22]],W,'roof');b(0,.1,4.98,1.46,2.57,.33,T);for(let s of sides){b(s*.98,0,5,.5,2.86,.37,P);b(s*3.56,2.42,5,.56,.98,.24,I)}b(0,2.61,5,2.51,.41,.51,P);if(d)for(let i=0;i<13;i++)for(let s of sides){b(s*4.99,.39*i,0,.12,.067,9.9,A);b(0,.39*i,s*4.99,9.9,.067,.12,A)}const n=d?73:36;for(let i=0;i<n;i++){let a=tau*i/n;l(7*cos(a),7*sin(a),[[-.5,1.17],[.4+.24*sin(i),.69]],i%2?P:Q,'stone',d?6:5)}
  function exteriorDetails(){
    if(d>1)for(let s of sides)for(let y=0;y<11;y++)for(let j=-4;j<=4;j++){
      let x=j*1.014+.192*(y%2)
      if(s>0&&(Math.abs(x)<1.58||y>5&&Math.abs(x)>2.89))continue
      b(x,.39*y+.044,s*5.027,.97,.345,.113+.018*sin(y+j),y<3&&cos(j*11+y)<.52?W:(j+y)%2?C('a99882'):C('b39e85'),'stone')
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
