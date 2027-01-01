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
  "id": "yonggu_mausoleum",
  "title": "Yonggu Mausoleum",
  "description": "Square Northern Wei tumulus with a flattened summit, low revetment and sloping access ramp.",
  "anchor": [
    113.34596355,
    40.28024102
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 2 m east and 1 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/yonggu-mausoleum-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Yonggu Mausoleum article coordinate 113.34594,40.28025. Square mound about 33 m high over the tomb of Empress Feng. The access treatment is schematic."
    },
    {
      "url": "https://en.wikipedia.org/?curid=14989526",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Yonggu Mausoleum."
    },
    {
      "url": "https://www.openstreetmap.org/node/3781371287",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17595967415703, monument bounds 2, 1, 2, 1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/3781371287",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17595967415703, monument bounds 2, 1, 2, 1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1034377041",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185406465873, 方山永固陵 bounds -7, -6, -7, -6 m in local east and south offsets from story."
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
b(0,-1,0,112,4.18,112,T,'stone');l(0,0,[[3,77.8],[9,71.32],[16,59.27],[25,48.1],[30,39.58],[32.21,34.67],[33,29.1]],C("928a65"),'wall',4,.785398);b(0,3,51,11,6.3,7.6,A);b(0,.11,55,4.11,6.1,3.1,K);f(0,4,51,0,0,69,9,.81,S,'base');for(let s of sides)f(s*4.44,5,51,s*4.44,.71,69,.61,1.71,P,'stone');if(d)for(let j=0;j<4;j++)for(let i=-10;i<11;i++){let a=j*tau/4;l(55.4*cos(a)+i*5*sin(a),55.4*sin(a)-i*5*cos(a),[[2.7,.78],[4.26,.72]],P,'stone',[4,5,7,12][d])}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
