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
  "id": "v_ques_de_trois_rivi_res_mausoleum",
  "title": "Évêques-de-Trois-Rivières Mausoleum",
  "description": "Cemetery chapel sail facing a low twin saddle-roofed crypt across a clear passage",
  "anchor": [
    -72.57495445,
    46.35254941
  ],
  "heading": 29,
  "estimates": [
    "Offset from the story by 3.5 m east and -5.5 m south using the mapped reference. Local X heads 29 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/v-ques-de-trois-rivi-res-mausoleum-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Évêques-de-Trois-Rivières Mausoleum article coordinate -72.575,46.3525. Two interlocking volumes, an open curving chapel and a low burial chamber, linked by cantilevered concrete. Surface strips suggest formwork and the two saddle roofs. Mapped building sets plan orientation."
    },
    {
      "url": "https://en.wikipedia.org/?curid=74455443",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Évêques-de-Trois-Rivières Mausoleum."
    },
    {
      "url": "https://www.openstreetmap.org/way/516864140",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184888952972, building bounds -10, -15, 17, 4 m in local east and south offsets from story. Height 5 m."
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
const concrete=C('d5d2c7'),n=[11,24,57,102][d],m=[2,5,12,25][d];
 b(-6,-.23,0,11.16,.386,9.6,concrete,'base');
 const surface=(i,j)=>{
 let u=i/n,v=j/m,q=(u-.5)*Math.PI*1.09;
 return [-6+(5.41-3.68*v)*cos(q),.06+v*(5.27+4.14*cos(q)),(4.76-3.36*v)*sin(q)]
 };
 for(let i=0;i<n;i++){
 for(let j=0;j<m;j++){
 let a=surface(i,j),z=surface(i+1,j),q=surface(i,j+1),u=surface(i+1,j+1);
 f(...a,...q,Math.hypot(...a.map((v,k)=>v-z[k]))*1.24,.283,shade(concrete,1+.085*sin(i*9)),'wall');
 }
 defer(1,12,()=>f(...surface(i,m),...surface(i+1,m),.26,.46,A,'wall'));
 }
 l(-7.51,1.94,[[-.26,2.25],[3.17,2.26],[3.27,2.32]],A,'wall',n);
 b(.92,3.37,0,9.91,.496,2.54,concrete,'wall');
 b(7.31,-.29,0,8.48,3.619,11.03,concrete,'wall');
 for(let s of sides){
 b(7.31,2.8,s*5.54,7.56,.41,.157,I,'glass');
 for(let j=0;j<49;j++)defer(2,12,()=>b(3.7+.15*j,2.77,5.64*s,.062,.471,.082,K,'steel'));
 for(let i=0;i<n;i++){
 let x=i/n*8.71+2.95,u=2*i/n-1;
 f(x,3.71-.36*u,0,x,3.71+.36*u,5.68*s,8.81/n,.192,shade(concrete,1+.033*cos(i)),'roof')
 }
 }
 for(let j=0;j<7;j++)for(let s of sides)defer(0,12,()=>b(-10.44+j*.84,.32,1.72*s,.46,.33,2.12,oak,'wall'));
 for(let i=0;i<112;i++)defer(4,12,()=>b(-7.51+2.27*cos(i*tau/112),.016,1.94+2.27*sin(i*tau/112),.084,3.14,.091,P,'wall'))
 
 
  function exteriorDetails(){
    if(d&&room(36)){
 b(-7.46,.16,4.14,3.33,2.47,.14,K,'wall');
 for(let s of sides)b(-7.46+s*1.82,.13,4.08,.24,2.91,.24,concrete,'wall');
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
