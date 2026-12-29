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
  "id": "four_corners_monument",
  "title": "Four Corners Monument",
  "description": "Four Corners marker with bronze center, granite quadrants, seating and flag ring",
  "anchor": [
    -109.04518125,
    36.99898
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -1 m east and 0 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/four-corners-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Four Corners Monument article coordinate -109.04517,36.99898. Mapped boundary lines intersect at the granite and bronze monument. Surrounding circular paths guide symbolic seals, flags and benches. Individual flags simplified."
    },
    {
      "url": "https://en.wikipedia.org/?curid=47270",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Four Corners Monument."
    },
    {
      "url": "https://www.openstreetmap.org/way/15808088",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184387896920, region bounds -471, -413, 537, 594 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/158796015",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592344840431, Four Corners Monument bounds -1, 0, -1, 0 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/567200558",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184939289390, path bounds -57, -63, 54, 70 m in local east and south offsets from story."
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
const n=[12,32,72,145][d],gold=C('bb8542');
 l(0,0,[[-.16,15.09],[.21,14.89],[.24,12.38],[.34,12.24]],P,'stone',n);
 l(0,0,[[.32,4.37],[.454,4.34]],I,'stone',n);l(0,0,[[.45,.544],[.5,.54]],gold,'steel',n);
 b(0,.345,0,24,.075,.163,oak,'stone');b(0,.354,0,.151,.073,24,oak,'stone');
 b(0,.436,0,8.6,.044,.074,gold,'steel');b(0,.438,0,.078,.048,8.64,gold,'steel');
 for(let j=0;j<8;j++){
 let a=tau*(j+.5)/8,x=11.2*cos(a),z=11.2*sin(a);
 b(x,.18,z,.101,5.41,.099,S,'steel');
 b(x+.71,4.62,z,1.36,.871,.049,[blue,mint,russet,Y][j%4],'steel');
 for(let i=0;i<3;i++)defer(1,12,()=>b(x+.7,4.76+.21*i,z,1.36,.078,.065,i%2?W:B,'steel'));
 if(j%2)l(2.53*cos(a+.393),2.53*sin(a+.393),[[.422,.456],[.498,.453]],gold,'steel',[6,16,28,56][d])
 }
 for(let i=0;i<n;i++){
 let a=i*tau/n,u=(i+1)*tau/n;
 for(let [r,h,w,t,c] of [[8.4,.65,.56,.62,ash],[4.46,.369,.14,.079,gold],[12.7,.416,.61,.42,T]]){
 if(r>7&&Math.abs(sin(2*a))<.25)continue;
 defer(1,12,()=>f(r*cos(a),h,r*sin(a),r*cos(u),h,r*sin(u),w,t,c,'stone'))
 }
 for(let k=0;k<21;k++){
 let r=4.82+.36*k;
 defer(4,12,()=>f(r*cos(a),.351,r*sin(a),r*cos(u-.0018),.351,r*sin(u-.0018),.337,.041,shade(P,.925+.094*sin(i*k)),'stone'))
 }
 }
 
 
  function exteriorDetails(){
    if(d)for(let s of sides)if(room(24)){
 b(s*4.21,.368,0,7.32,.04,.067,I,'stone');
 b(0,.369,s*4.21,.064,.041,7.32,I,'stone');
 if(room(96))l(2.81*s,2.81,[[.31,.47],[.42,.47]],gold,'steel',24);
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
