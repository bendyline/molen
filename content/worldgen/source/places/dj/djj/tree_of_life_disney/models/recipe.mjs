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
  "id": "tree_of_life_disney",
  "title": "Tree of Life (Disney)",
  "description": "An original broad-canopied tree with a deeply fluted sculptural trunk, forked limbs and clustered foliage at the park landmark.",
  "anchor": [
    -81.59062804,
    28.35792797
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -5 m east and -2 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tree-of-life-disney-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tree of Life (Disney) article coordinate -81.590577,28.35791. sculpture of a tree at Disney's Animal Kingdom"
    },
    {
      "url": "https://en.wikipedia.org/?curid=4868561",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tree of Life (Disney)."
    },
    {
      "url": "https://www.openstreetmap.org/way/295879946",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184667968778, building bounds -37, -33, 24, 28 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    58,
    59
  ]
};
const form={};
export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
l(0,0,[[-.73,11.53],[6,8.27],[15,5.31],[23,6.13],[35,2.86]],C('76543a'),'stone',d?21:9);const leaves=[C('559243'),C('317338'),C('72a642'),C('3f6237')];let n=d?16:10;for(let i=0;i<n;i++){let a=i*tau/n,z=sin(a),x=cos(a),h=28+5*cos(i*3.11),r=i%2?17:12;f(3*x,12,3*z,9*x,h-5,9*z,3,3.65,T,'stone');f(9*x,h-5,9*z,r*x,h+2,r*z,1.34,2.62,T,'stone');l(r*x,r*z,[[h-2,4.51],[h+2,8.46],[h+7,5.2],[h+8.5,1.54]],leaves[i%4],'wall',d?11:5);if(d){f(6*x,13,6*z,15*x,.34,15*z,2,1.72,B,'stone');if(d>1)for(let j=0;j<12;j++){let t=a+.25*cos(j*7),v=r+5*sin(j*4.12),u=h+4+3*cos(j);f(10*x,h-4,10*z,v*cos(t),u,v*sin(t),.51,.65,T,'stone');l(v*cos(t),v*sin(t),[[u-1,1.63],[u+1.72,3.96],[u+3.68,1.88]],leaves[(i+j)%4],'wall',d===2?7:12)}}}l(0,0,[[29,5.47],[35,12.63],[41,9.05],[44.2,2.85]],leaves[0],'wall',d?17:8)
  function exteriorDetails(){
    if(d>1)for(let i=0;i<24&&room(24);i++){
 let a=tau*i/24,x=cos(a),z=sin(a);
 f(x*12,.15,z*12,7.68*x,7.92,z*7.68,1.47,1.31,i%3?T:B,'stone');
 f(x*7.68,7.9,z*7.68,5.26*x,16.94,z*5.26,.92,1.27,i%3?T:B,'stone');
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
