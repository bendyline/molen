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
  "id": "creevykeel_court_tomb",
  "title": "Creevykeel Court Tomb",
  "description": "Tapering sandstone court cairn with corbel stones, internal gallery and three side cells",
  "anchor": [
    -8.43336098,
    54.43866407
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 9 m east and 4 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/creevykeel-court-tomb-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Creevykeel Court Tomb article coordinate -8.4335,54.4387. Court tomb follows a 55.5 metre east-west taper from a 25 metre frontage to a ten metre tail, with three western subsidiary tombs. Individual settings estimated."
    },
    {
      "url": "https://en.wikipedia.org/?curid=42591601",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Creevykeel Court Tomb."
    },
    {
      "url": "https://www.openstreetmap.org/way/477794741",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184849883573, Creevykeel burial mound bounds 9, 4, 9, 4 m in local east and south offsets from story."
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
const line=(x,z,u,v,t,h)=>{
 f(x,h*.34,z,u,h*.34,v,t,h,slate,'stone');
 let L=Math.hypot(v-z,u-x),k=Math.ceil(L/.84),q=Math.atan2(v-z,u-x);
 for(let i=0;i<k;i++){
 let a=(i+.5)/k,px=x+(u-x)*a,pz=z+(v-z)*a;
 defer(0,60,()=>rock(px,-.1,pz,1.1,h*(1.1+.22*sin(i*9)),t*1.28,q,i+L,i%2?A:S,6,4));
 for(let j of sides)for(let r of sides)defer(4,48,()=>rock(px+.23*j*cos(q)-r*t*.57*sin(q),-.09,pz+.23*j*sin(q)+r*t*.57*cos(q),.56,.42+.1*cos(i),.44,q,i+j,S,6,3))
 }
 };
 for(let s of sides){
 line(-27.7,s*5,27.7,s*12.5,.83,1);line(27.7,s*12.5,27.7,s*1,.92,1.55);
 line(27.7,s*1,23.1,s*1,.76,1.4);
 for(let i=0;i<10;i++){
 let a=.21+i*.27,q=a+.27;
 line(16+7*cos(a),s*4.87*sin(a),16+7*cos(q),s*4.87*sin(q),1,1.38)
 }
 line(9.6,s*1.16,-1,s*1.16,.89,1.67);
 for(let j=0;j<3;j++)line(-11-j*5,-1.4,-11-j*5,1.4,.76,1.16)
 }
 line(-27.7,-5,-27.7,5,.91,.89);line(-1,-1.55,-1,1.55,.74,1.55);
 line(-21.3,1.48,-11,1.48,.71,1.34);
 rock(9.1,1.46,0,1.13,.64,3.77,0,2,slate);
 for(let s of sides){
 for(let i=0;i<6;i++){
 let x=-23.8+6.08*i,r=(4.85+i*.807);
 b(x,-.09,(r+2.05)*s*.5,6.11,.65,r-2.05,S,'stone')
 }
 f(9,.204,s*6.97,24,.204,s*8.86,5.38,.71,S,'stone');
 b(25.66,-.09,6.65*s,3.87,.66,10.2,S,'stone')
 }
 for(let i=0;i<52;i++)for(let j of sides)for(let v=2.5;v<4.92+i*.135;v+=.96)if(i<35||v>5.8){
 defer(3,56,()=>rock(i-26,-.1,v*j,1.23,.75+.22*sin(i*31+v),1.14,.36*sin(i+v),i+v,S,7,3))
 }
 
  function exteriorDetails(){
    if(d)for(let i=-16;i<=16;i++)for(let s of sides)if(room(40))rock(.89*i-8.9,.46,2.51*s,.86,.42+.123*cos(i*8),.88,.15*i,i,shade(A,1.1+.14*cos(i)),5,3);
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
