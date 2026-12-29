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
  "id": "castalian_spring",
  "title": "Castalian Spring",
  "description": "Castalian spring forecourt with marble basin and seven water outlets",
  "anchor": [
    22.50530309,
    38.48301962
  ],
  "heading": 3,
  "estimates": [
    "Offset from the story by -22 m east and 4 m south using the mapped reference. Local X heads 3 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/castalian-spring-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Castalian Spring article coordinate 22.5055555556,38.4830555556. One illustrative fountain house follows the two survivors at Delphi. Seven spouts and stone benches reference the Roman forecourt while the pale basin recalls the older structure. Model does not span the entire ravine."
    },
    {
      "url": "https://en.wikipedia.org/?curid=80114",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Castalian Spring."
    },
    {
      "url": "https://www.openstreetmap.org/node/1590598355",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17593776642771, Κασταλία κρήνη bounds -22, 4, -22, 4 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/node/5595978121",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17597782022537, Κασταλία Πηγή bounds -42, 3, -42, 3 m in local east and south offsets from story."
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
 const blue=C('46697e'),ash=C('b68773'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

 // Weathered orthostats start as unequal rounded rectangles. Warp successive
 // contour bands independently to form broken edges and weathered upper faces.
 const rock=(x,y,z,w,h,t,a,seed,c,n=[7,13,22,36][d],m=[3,6,12,25][d],amp=1)=>{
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
b(0,-.23,0,14,.35,9.9,Q,'stone');b(0,.02,-4.11,13.7,3.88,1.23,P,'stone');blocks(0,-4.11,.17,13.7,1.23,3.68,P,.38);
 b(0,.13,-2.56,9.38,.58,1.87,W,'stone');b(0,.68,-2.56,9.02,.08,1.58,blue,'glass');
 for(let i=-3;i<=3;i++){
 let x=1.24*i;
 f(x,1.7,-3.72,x,1.7,-3.03,.177,.17,oak);
 defer(0,12,()=>f(x,1.65,-3.07,x,.72,-2.89,.072,.069,mint,'glass'))
 }
 for(let s of sides){
 b(s*6.37,.08,1,.89,.62,7.54,A,'stone');b(3.91*s,.12,4.56,4.7,.59,.84,Q,'stone');
 }
 for(let j=0;j<9;j++){
 let x=(j-4)*1.64;
 rock(x,-.43,-5.42,2.68,5.45+1.77*cos(j*14),2.76,.11*sin(j),j,ash,[5,10,19,38][d],[3,9,18,35][d],.91)
 }
 for(let j=0;j<27;j++)for(let i=0;i<17;i++)defer(4,12,()=>b((j-13)*.51,.084,(i-8)*.55,.496,.073,.541,shade(P,.91+.13*sin(i*27+j)),'stone'))
 
 
  function exteriorDetails(){
    if(d)for(let x of [-2.07,.92])if(room(62))l(x,-4.14,[[2.32,.71,.198],[3.09,.81,.226],[3.53,.53,.17],[3.76,.119,.09]],K,'stone',8);
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
