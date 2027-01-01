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
  "id": "northern_dynasties_tombs_of_ci_county",
  "title": "Northern Dynasties Tombs of Ci County",
  "description": "Representative cluster of earthen burial mounds on the plain near Ci County",
  "anchor": [
    114.31642,
    36.3085
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/northern-dynasties-tombs-of-ci-county-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Northern Dynasties Tombs of Ci County article coordinate 114.31642,36.3085. Multiple Northern Dynasties burials are documented in the county. Model represents the group with four low tumuli at the general location. Mound positions, number and profiles are conjectural, with no claim to exact grave locations."
    },
    {
      "url": "https://en.wikipedia.org/?curid=33994225",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Northern Dynasties Tombs of Ci County."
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
for(let [x,z,w,t,h,seed] of [[0,0,41,38,9.3,1],[-36,-29,31,27,6.7,2],[26,38,32,30,6.91,3],[39,-17,21,21,4.2,4]]){
 const m=[4,10,23,46][d],n=[14,35,76,151][d];
 for(let j=0;j<m;j++){
 let point=(k,a)=>{
 let t0=k/m,r=(1-.72*t0)*(1+.025*sin(seed+a*4+t0*6)+.011*sin(a*11-k)-(seed===1?.196*Math.max(0,sin(a)*5-4)*(1-t0):0));
 return [x+w*.5*r*cos(a),-.46+t0*h*(1+.019*sin(3*a+seed)),z+t*.5*r*sin(a)]
 };
 for(let i=0;i<n;i++){
 let a=i*tau/n,q=(i+1)*tau/n,tint=shade(seed===1&&sin(a)>.86+.054*sin(j*.49)&&j<.87*m?C('b18659'):seed%2?U:C('8a8855'),1+.052*sin(i+seed+j*3));
 tri(out,'stone',point(j,a),point(j+1,a),point(j+1,q),tint);tri(out,'stone',point(j,a),point(j+1,q),point(j,q),tint);
 if(j===0)tri(out,'base',point(j,a),point(j,q),[x,-.46,z],I);
 if(j===m-1)tri(out,'stone',point(j+1,q),point(j+1,a),[x,h-.4,z],U);
 }
 }
 }
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
