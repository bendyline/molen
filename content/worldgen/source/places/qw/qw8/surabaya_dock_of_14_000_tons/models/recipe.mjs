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
  "id": "surabaya_dock_of_14_000_tons",
  "title": "The Floating Colossus of Surabaya",
  "description": "Historic three-section Surabaya floating dry dock on the Madura Strait",
  "anchor": [
    112.729993,
    -7.201023
  ],
  "heading": 72,
  "estimates": [
    "Offset from the story by 0 m east and 0 m south using the mapped reference. Local X heads 72 degrees clockwise from east. Origin height 0 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/surabaya-dock-of-14-000-tons-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "The Floating Colossus of Surabaya article coordinate 112.729993,-7.201023. Historic 140 m dock with three sections and clear 25 m interior. Moored parallel to the mapped industrial waterfront. Depiction predates its disappearance."
    },
    {
      "url": "https://en.wikipedia.org/?curid=68298880",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for The Floating Colossus of Surabaya."
    },
    {
      "url": "https://www.openstreetmap.org/way/669873127",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185041961959, industrial bounds 39, -82, 98, 34 m in local east and south offsets from story."
    }
  ],
  "historical": true,
  "appearance": {
    "kind": "historical",
    "currentWorldEligible": false,
    "representedDate": "1930-01-01",
    "validFrom": "1916-01-01",
    "validUntil": "1942-01-01"
  },
  "elevation": 0
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');
const plate=C('4f595a');
 for(let i=-1;i<=1;i++){
 let x=i*46.67;
 b(x,-.61,0,46.56,2.98,34.16,plate,'steel');
 b(x,2.31,0,46.51,.31,34.24,I,'steel');
 for(let s of sides){
 b(x,2.47,14.77*s,46.51,8.54,4.55,plate,'steel');b(x,10.91,14.77*s,46.59,.44,4.83,A,'steel');
 b(x,11.21,15.33*s,6.28,2.23,2.61,cream,'wall');
 for(let j=0;j<23;j++){
 let u=x+2.01*(j-11);
 defer(0,24,()=>{b(u,2.53,s*12.32,.181,8.45,.531,S,'steel');b(u,11.3,s*16.89,.098,1.26,.089,W,'steel')});
 for(let k=0;k<6;k++)defer(4,24,()=>{b(u,2.74+1.32*k,s*17.07,1.96,1.29,.103,shade(plate,.98+.137*sin(j*k)),'steel');b(u,2.71+1.32*k,s*12.483,1.958,1.29,.128,plate,'steel')});
 for(let k=0;k<9;k++)defer(6,24,()=>l(u+.19*(k-4),16.83*s,[[11.31,.108],[11.42,.111],[11.48,.066]],I,'steel',4))
 }
 for(let j=0;j<5;j++)defer(2,12,()=>b(x,11.61+.218*j,s*16.89,46.59,.061,.065,W,'steel'))
 }
 for(let j=-14;j<=14;j++)defer(1,12,()=>b(x+1.55*j,2.59,0,.76,.746,2.65,T,'wall'))
 }
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
