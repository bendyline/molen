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
  "id": "mount_soledad_cross",
  "title": "The Cross on the Hill",
  "description": "Mount Soledad concrete cross above concentric dark granite commemorative walls",
  "anchor": [
    -117.24468037,
    32.83982896
  ],
  "heading": 27,
  "estimates": [
    "Offset from the story by 404 m east and 353 m south using the mapped reference. Local X heads 27 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/mount-soledad-cross-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "The Cross on the Hill article coordinate -117.249,32.843. Named cross and veteran memorial are 536 m from rounded story point. 29 foot cross with 12 foot span, 43 feet overall. Six memorial rings with symbolic plaque pattern."
    },
    {
      "url": "https://www.openstreetmap.org/node/150964201",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592337008617, Mount Soledad Cross bounds 404, 353, 404, 353 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/956457223",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185328546055, Mount Soledad National Veterans Memorial bounds 403, 356, 403, 356 m in local east and south offsets from story."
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
const N=[12,25,43,84][d];
 b(0,4.19,0,.773,8.92,.694,W,'wall');b(0,10.55,0,3.657,.761,.719,W,'wall');
 l(0,0,[[-.18,4],[.41,4],[1.87,3.22],[2.71,2.15],[4.31,1.71]],A,'stone',[8,14,22,46][d]);
 for(let j=0;j<6;j++){
 let r=5.12+j*1.51;
 for(let i=0;i<N;i++){
 let p=(k,t=0,a=.61)=>[(r+t)*cos(k*tau/N),a,(r+t)*sin(k*tau/N)];
 if(i===Math.floor(N/4))continue;
 f(...p(i),...p(i+1),.421,1.47,I,'stone');
 defer(0,12,()=>f(...p(i,0,1.345),...p(i+1,0,1.345),.57,.095,P,'stone'));
 for(let k=0;k<2;k++)for(let h=0;h<3;h++)defer(4,12,()=>f(...p(i+.5*k+.012,.23,.26+.409*h),...p(i+.5*k+.487,.23,.26+.409*h),.054,.369,(h+k)%2?dusk:I,'stone'))
 }
 }
 
 
  function exteriorDetails(){
    if(d){
      for(let s of sides){
        b(0,4.68,.363*s,.352,8.132,.065,I,'stone')
        b(0,10.742,.389*s,3.323,.368,.063,I,'stone')
      }
      let n=[0,20,44,69][d],pt=i=>[2.026*cos(i*tau/n),3.619,2.026*sin(i*tau/n)]
      for(let i=0;i<n&&room(24);i++){
        let [x,y,z]=pt(i)
        b(x,2.66,z,.068,1.161,.068,K,'steel')
        f(...pt(i),...pt(i+1),.066,.088,K)
      }
    }
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
