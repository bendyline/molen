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

function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
}
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}


export const site={
  "id": "tellico_dam",
  "title": "Tellico Dam",
  "description": "Grass embankment with compact concrete outlet gates and a narrow walkway above the Little Tennessee.",
  "anchor": [
    -84.25971134,
    35.77785213
  ],
  "heading": 16,
  "estimates": [
    "Follow the mapped crest road from the short western abutment round the bend to the long earth embankment. Use a short tapered transition into the continuing road.",
    "Armour slopes, rail spacing, gate machinery, and the extent of the eastern approach are estimates."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tellico-dam-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Use the article and story location for identification. The mapped spillway sets the anchor."
    },
    {
      "url": "https://en.wikipedia.org/?curid=1457274",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tellico Dam."
    },
    {
      "url": "https://www.openstreetmap.org/way/974374824",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185346463656, dam bounds -75, -57, 95, 29 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/43466929",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184415555761, Little Tennessee River bounds -6, 0, 377, 528 m in local east and south offsets from story."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Tellico_Dam",
      "license": "Wikimedia contributors, CC BY-SA. Factual reference only.",
      "facts": "987 m long and 39 m high."
    },
    {
      "url": "https://www.openstreetmap.org/way/1036340226",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Service road on the crest from Protomaps, snapshot 2026-10-21. The embankment turns northeast of the central outlets."
    },
    {
      "url": "https://www.openstreetmap.org/way/466741440",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Service road on the crest from Protomaps, snapshot 2026-10-21. The embankment turns northeast of the central outlets."
    },
    {
      "url": "https://npgallery.nps.gov/GetAsset/02e4a64d-6f89-4eea-9a14-8a068185dfa2#page=4",
      "license": "US National Park Service. Measurements only.",
      "facts": "The dam deck and earth embankment are at elevation 830 feet. A service road runs along the crest."
    }
  ],
  "camera": [
    0.47,
    0.42
  ],
  "controlPoints": [
    [
      554,
      -15.7,
      -589
    ],
    [
      524,
      0,
      -547
    ],
    [
      422,
      0,
      -405
    ],
    [
      371,
      0,
      -332
    ],
    [
      158,
      0,
      -35
    ],
    [
      143,
      0,
      -18
    ],
    [
      119,
      0,
      -4
    ],
    [
      92,
      0,
      0
    ],
    [
      -153,
      0,
      0
    ],
    [
      -181,
      0,
      6
    ]
  ]
};
const form={"length":987,"height":39,"width":10,"curve":0,"toe":1.97,"gates":4,"bay":15,"color":"9eaa75"};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const {length:L,height:H,width:w,curve:q,toe:T0,gates:m,bay,color}=form;
 // The reservoir lies on the positive-Z side of the spillway. Trace the
 // service road back toward the short abutment so the gates face downstream.
 const p=site.controlPoints,front=()=>0,toe=46;
 sweep(out,p,[[toe,-H],[-44,-H],[-w/2,-.22],[w/2,-.22],[38,-17]],'base',[I,A,S,C(color),C(color)]);
 ribbon(out,p,'base',w,0,-.3,.11,S);
 for(let s of sides)ribbon(out,p,'stone',.45,w*s*.485,-.1,.84,P);
 if(m){
 const h=Math.min(H*.23,12);
 for(let i=0;i<m;i++){
 let x=(i-(m-1)*.5)*bay-5,z=-w*.51;
 b(x,-h,z-T0*h*.68,bay*.9,h+.2,T0*h+.91,G,'steel');
 b(x,.1,z+1,bay*.96,1,1.32,Y,'steel');
 if(d)for(let j=1;j<6;j++)b(x,-h*j/6,z-T0*h*1.17-.49,bay*.91,.25,.29,A,'steel')
 }
 for(let i=0;i<=m;i++){
 let x=(i-m*.5)*bay-5,z=-w*.47;
 b(x,-h-1,z-T0*h*.5,1.6,h+4,T0*h*1.6+2.66,P);
 f(x,-h,z-T0*h*1.15,x,-H+.7,-toe,1.86,H*.07,A,'base');
 }
 }
 if(d){
 // Interpolate posts between the same corner offsets as the rail ribbons.
 const offset=(i,s)=>{
  const a=p[Math.max(0,i-1)],b=p[Math.min(i+1,p.length-1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return [p[i][0]-s*sin(t),p[i][1],p[i][2]+s*cos(t)];
 };
 for(let i=1;i<p.length;i++)for(let side of sides){
  const a=offset(i-1,side*w*.47),c=offset(i,side*w*.47);
  const n=Math.ceil(Math.hypot(a[0]-c[0],a[2]-c[2])/[100,35,10,4.5][d]);
  for(let j=0;j<n;j++){
   const [x,y,z]=a.map((v,k)=>v+(j+.5)/n*(c[k]-v));
   b(x,y+.62,z,.16,.58,.16,K,'steel');
  }
 }
 for(let s of sides)ribbon(out,p,'steel',.13,s*w*.47,1.16,1.29,K)
 }
 for(let s of sides){
  b(38*s-5,.08,0,6,3.8,8,P);
  b(22*s-5,-H,-35,2,34,36,A)
 }
}

export const skyline=(out)=>build(out,0);
export const district=(out)=>build(out,1);
export const street=(out)=>build(out,2);
export const closeup=(out)=>build(out,3);
export const buildMaster=closeup;
