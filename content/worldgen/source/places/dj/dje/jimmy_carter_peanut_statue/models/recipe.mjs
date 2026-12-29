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
  "id": "jimmy_carter_peanut_statue",
  "title": "Jimmy Carter Peanut Statue",
  "description": "Two-lobed painted peanut with modeled shell ridges and broad toothy smile",
  "anchor": [
    -84.39228,
    32.04175102
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 0 m east and 1 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/jimmy-carter-peanut-statue-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Jimmy Carter Peanut Statue article coordinate -84.39228,32.04176. Thirteen foot roadside peanut rendered with a broad grin and warm shell pattern. Original geometry simplifies tooth and shell contours."
    },
    {
      "url": "https://en.wikipedia.org/?curid=65574727",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Jimmy Carter Peanut Statue."
    },
    {
      "url": "https://www.openstreetmap.org/node/9366507716",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17601552552132, Jimmy Carter Peanut Statue bounds 0, 1, 0, 1 m in local east and south offsets from story."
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
const peanut=C('c59050'),skin=C('d69753');
 const radius=v=>.025+Math.pow(sin(v*Math.PI),.53)*(.768+.211*cos(4*Math.PI*(v-.223))-.068*v);
 const N=[15,36,75,130][d],M=[14,24,50,97][d];
 l(0,0,Array.from({length:M+1},(_,j)=>{let r=radius(j/M);return [.04+3.92*j/M,r,r*.864]}),peanut,'wall',N);
 l(0,0,[[-.09,.65],[.185,.611]],A,'stone',[6,12,18,23][d]);
 for(let i=0;i<16;i++){
 let u=(i-7.5)/8,y=1.89+.405*u*u,x=.622*u,r=radius((y-.04)/3.92);
 let z=.855*Math.sqrt(Math.max(.019,r*r-x*x));
 b(x,y,z+.05,.087,.326-.154*u*u,.128,K,'wall');
 b(x,y+.027,z+.108,.073,.266-.16*u*u,.086,W,'wall')
 }
 for(let k=0;k<22;k++)for(let j=0;j<32;j++){
 let pt=(a,v)=>[radius(v)*cos(a),.04+v*3.92,radius(v)*sin(a)*.864];
 let v=(j+.2)/33;
 for(let s of sides){
 let a=k*tau/22+.063*cos(j*Math.PI/2+s);
 defer(1,12,()=>f(...pt(a,v),...pt(a+s*.146,v+.0285),.027,.044,skin,'wall'))
 }
 }
 
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
