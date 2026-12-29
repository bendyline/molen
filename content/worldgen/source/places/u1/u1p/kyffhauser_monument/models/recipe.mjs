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
  "id": "kyffhauser_monument",
  "title": "Kyffhäuser Monument",
  "description": "Red sandstone monument with crown, stepped east terraces and paired imperial figures",
  "anchor": [
    11.10867081,
    51.41330709
  ],
  "heading": -88,
  "estimates": [
    "Offset from the story by -73 m east and -28 m south using the mapped reference. Local X heads -88 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/kyffhauser-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Kyffhäuser Monument article coordinate 11.10972222,51.41305556. Mapped 81 m main tower rises on a terraced base. Crown and strongly tapered upper shaft, copper equestrian group above stone Barbarossa relief. Sculpture simplified to major shapes."
    },
    {
      "url": "https://en.wikipedia.org/?curid=8224809",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Kyffhäuser Monument."
    },
    {
      "url": "https://www.openstreetmap.org/way/272552476",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184644641308, building_part bounds -88, -42, -58, -14 m in local east and south offsets from story. Height 81 m."
    },
    {
      "url": "https://www.openstreetmap.org/relation/2320968",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 52776560454216, building bounds -100, -58, -15, 1 m in local east and south offsets from story."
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

 const blocks=(x,z,y,w,t,h,c,rise=.31)=>{
 let M=Math.max(2,Math.round(h/rise)),H=h/M;
 for(let q=0;q<M;q++)for(let s of sides)for(let side of [1,0]){
 const L=side?w:t,l=Math.max(1,Math.round(L/(rise*2.3))),Z=(side?t:w)*.5+.009;
 defer(7,12*l,()=>{for(let k=0;k<l;k++){
 let a=k===0?0:(k-(q%2)*.5)*L/l,b1=k===l-1?L:(k+1-(q%2)*.5)*L/l;
 let X=(a+b1-L)*.5,dy=(b1-a)*.975,cl=shade(c,.87+.113*(1+cos(k*7.73+q*21))),Y=y+H*q;
 if(side)b(x+X,Y,z+Z*s,dy,H*.957,.069,cl,'stone');else b(x+Z*s,Y,z+X,.068,H*.957,dy,cl,'stone')
 }})
 }
 };

 // Local circular profiles between arbitrary points. basis has Y aligned with A to B.
 const tube=(a,b,profile,c,slot='stone',n=[7,12,20,34][d])=>{
 const delta=b.map((v,i)=>v-a[i]),L=Math.hypot(...delta),Y=delta.map(v=>v/L),t=Math.atan2(Y[2],Y[0]);
 const X=[sin(t),0,-cos(t)],Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
 const coords=([x,y,z])=>X.map((v,i)=>v*x+Y[i]*y+Z[i]*z);
 const transform=method=>(s,r,pts,N,...rest)=>method(s,r,pts.map(p=>coords(p).map((v,i)=>v+a[i])),coords(N),...rest);
 const local={addQuad:transform(out.addQuad),addTriangle:transform(out.addTriangle),addConvexPolygon:transform(out.addConvexPolygon)};
 lathe(local,slot,[0,0],profile.map(([v,r,w=r])=>[v*L,r,w]),n,c,{capBottom:true})
 };
 const ball=(x,y,z,w,h,t,color,slot='stone',n=[7,11,18,31][d],m=[4,6,9,16][d])=>{
 l(x,z,Array.from({length:m+1},(_,i)=>{let a=(i/m-.5)*3.092;return [y+h*sin(a),w*cos(a),t*cos(a)]}),color,slot,n)
 };
const sand=C('9f6247'),copper=C('527565');
 for(let i=0;i<4;i++)b(0,i*2.6-.43,13,53-i*2,3.1,61-i*2.6,sand,'stone');
 b(0,9,0,35,15.1,33,sand,'stone');blocks(0,0,10.18,35,33,13.61,sand,1.08);
 l(0,0,[[23.72,21.13],[33.71,19.89],[36.51,18.29],[61.78,13.56],[63.18,14.07],[66.4,14.4],[68.2,12.74]],sand,'stone',4,Math.PI/4);
 for(let s of sides)for(let j of sides){
 l(s*10.61,j*10.61,[[24,5.44],[34,4.93],[58.6,2.51],[62.54,2.05]],sand,'stone',6)
 b(10.41*s,8.31,18*j,6.7,15.92,4.74,sand,'stone')
 }
 l(0,0,[[67.72,10.31],[70.23,11.07],[71.66,10.87],[74.1,9.77],[76.73,3.5]],ash,'stone',[8,18,34,58][d]);
 b(0,76.45,0,.86,4.55,.86,ash,'stone');b(0,78.95,0,3.24,.91,.96,ash,'stone');
 for(let i=0;i<12;i++){
 let q=i*tau/12;defer(0,12,()=>f(10.81*cos(q),70.11,10.81*sin(q),2.08*cos(q),77.3,2.08*sin(q),1.16,1.2,P,'stone'))
 }
 b(0,9.92,19,15,15.23,7.24,sand,'stone');
 const piece=(x,y,z,r,h,t,c)=>ball(x,y,z,r,h,t,c,'stone',[4,8,14,24][d],[2,4,7,14][d]);
 piece(0,29.46,21,4.62,1.81,1.52,copper);
 for(let s of sides)for(let j of sides)f(s*2.82,29.48,21+j*.83,s*3.17,25,21+j*.95,.655,.665,copper,'stone');
 piece(3.52,31.61,21,1.19,2.57,1.11,copper);piece(4.41,33.26,21,1.62,.87,.83,copper);
 piece(-.4,32.68,21,1.22,2.55,1.21,copper);piece(-.38,35.34,21,.786,.964,.781,copper);
 piece(0,13.1,25,2.79,3.03,2.12,ash);piece(.01,15.98,25.26,1.24,1.31,1.29,P);
 for(let j of sides){
 defer(0,24,()=>{f(-.48,33.94,21+j*.878,1.71,32.53,21+j*1.07,.531,.526,copper,'stone');f(-.57,31,21+j*1.511,-.826,28.58,21+j*1.63,.72,.791,copper,'stone')});
 for(let i=0;i<27;i++){
 let y=36+i*.91,v=13.01-.131*i;
 for(let k=0;k<17;k++){
 let x=(k-8)*v*.118;
 defer(6,24,()=>{b(x,y,v*j,v*.114,.865,.41,shade(sand,.91+.124*cos(k*i)),'stone');b(v*j,y,x,.41,.868,v*.114,shade(sand,.91+.124*sin(k*i)),'stone')})
 }
 }
 }
 
 
  function exteriorDetails(){
    if(d)for(let s of sides)for(let v of sides)if(room(56))l(10.61*s,10.61*v,[[61.84,2.29],[62.42,2.81],[63.73,2.31],[64.91,.53]],sand,'stone',7);
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
