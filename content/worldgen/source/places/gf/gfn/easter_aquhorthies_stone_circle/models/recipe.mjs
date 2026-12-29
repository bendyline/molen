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
  "id": "easter_aquhorthies_stone_circle",
  "title": "Easter Aquhorthies Stone Circle",
  "description": "Inverurie ring, granite recumbent and low encircling field wall",
  "anchor": [
    -2.44557,
    57.27701102
  ],
  "heading": 24,
  "estimates": [
    "Offset from the story by 0 m east and 1 m south using the mapped reference. Local X heads 24 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/easter-aquhorthies-stone-circle-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Easter Aquhorthies Stone Circle article coordinate -2.44557,57.27702. The 18.4 by 18.1 metre circle preserves its 3.8 m flat-topped recumbent, pair of 2.5 m flankers, nine additional monoliths and later enclosing wall."
    },
    {
      "url": "https://en.wikipedia.org/?curid=18502276",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Easter Aquhorthies Stone Circle."
    },
    {
      "url": "https://www.openstreetmap.org/node/254300938",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592440345354, East Aquhorthies Stone Circle bounds 0, 1, 0, 1 m in local east and south offsets from story."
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

 // Weathered orthostats start as unequal rounded rectangles. Warp successive
 // contour bands independently to form broken edges and weathered upper faces.
 const rock=(x,y,z,w,h,t,a,seed,c,n=[7,13,26,54][d],m=[3,6,14,37][d],amp=1)=>{
 const f=(u,k)=>Math.sign(u)*Math.pow(Math.abs(u),k);
 const loop=(i)=>{
 const u=i/m,crust=1-.28*u**10-.09*(1-u)**7;
 return Array.from({length:n},(_,j)=>{
 let q=(j+.44)*tau/n,split=cos(seed+q*3)+.54*sin(q*6-seed)+.27*cos(11*q+seed),grain=sin(14.7*u+6*q+seed)+.54*cos(29*u-9*q+seed)+.23*sin(69*u+29*q-2*seed);
 let radial=crust*(1+amp*(.073*split+.032*grain)),px=w*(.5*f(cos(q),.63)*radial+amp*.116*u*cos(seed)),pz=t*(.5*f(sin(q),.66)*radial+amp*.086*u*sin(seed));
 return [x+px*cos(a)-pz*sin(a),y+h*u*(1+amp*(.053*sin(q+seed)+.019*cos(3*q+seed))),z+pz*cos(a)+px*sin(a)]
 });
 };
 const low=loop(0);let L=low;
 for(let i=1;i<=m;i++){
 let H=loop(i);
 for(let j=0;j<n;j++){
 let k=(j+1)%n,tint=shade(c,.99+.08*sin(seed+j*2+i*3)+.055*sin(i*.42+j*.7));
 tri(out,'stone',L[j],H[j],H[k],tint);tri(out,'stone',L[j],H[k],L[k],tint)
 }
 L=H;
 }
 const mid=[x+.116*amp*cos(seed)*w*cos(a)-.086*amp*sin(seed)*t*sin(a),y+h*1.035,z+.116*amp*cos(seed)*w*sin(a)+.086*amp*sin(seed)*t*cos(a)];
 for(let j=0;j<n;j++){let k=(j+1)%n;tri(out,'stone',low[j],low[k],[x,y,z],c);tri(out,'stone',L[k],L[j],mid,c)}
 };
 const granite=C('887870'),moss=C('74745e'),slate=C('6c7377');
 const rubble=(x,z,r,N,t=.42,flint=false)=>{
 for(let i=0;i<N;i++){
 let q=tau*i/N,L=r+.10*sin(7*i),Y=t*(.83+.38*cos(i*2));
 defer(2,30,()=>rock(L*cos(q)+x,-.08,L*sin(q)+z,t,Y,t*1.16,q,i,flint?(i%2?ash:Q):(i%3?granite:slate),5,2))
 }
 };

 const recumbent=(rx,rz,N,width,height,east,west,fallen=[],split=false)=>{
 if(split)for(let s of sides)rock(0,-.07,rz+s*.29,width,s<0?height:height*.7,.64,0,9*s,granite);
 else rock(0,-.06,rz,width,height,1.14,0,9,granite);
 let edge=(width*.5+.54)/rx;
 for(let i=0;i<N-1;i++){
 let q=edge+(tau-2*edge)*i/(N-2),x=rx*sin(q),z=rz*cos(q),t=i*7.6+N;
 let h=i===0?east:i===N-2?west:.52+.53*(1+cos(q))+.14*(1+sin(t));
 let isDown=fallen.includes(i);
 rock(x,-.09,z,isDown?h+.5:.81+.17*cos(t),isDown?.42:h+.06,.76+.13*sin(t),-q+(isDown?1:.14)*sin(t),t,i===0?C('be9d88'):[ash,slate,granite,moss][i%4])
 }
 }
recumbent(9.2,9.05,12,3.84,1.32,2.66,2.03);
 const N=[14,28,44,56][d];for(let j=0;j<N;j++){let q=tau*j/N,u=tau*(j+1)/N;
 f(11*cos(q),.26,11*sin(q),11*cos(u),.26,11*sin(u),.59,.53,granite,'stone')}
 rubble(0,0,11,113,.75);rubble(0,0,11.42,116,.51);rubble(0,0,10.61,121,.49)
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
