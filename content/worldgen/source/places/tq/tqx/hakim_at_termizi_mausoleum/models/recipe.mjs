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
  "id": "hakim_at_termizi_mausoleum",
  "title": "Hakim at-Termizi Mausoleum",
  "description": "Shrine chambers with linked brick vaults and domed prayer range",
  "anchor": [
    67.189202,
    37.265866
  ],
  "heading": -6.71,
  "estimates": [
    "Center on the named OSM worship building at Old Termez. Local X heads 6.71 degrees north of east along the 25 m long wall. Fit local zero to terrain at this corrected anchor.",
    "Individual chambers, trim and colors are interpretive within the mapped 25 by 19 m outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/hakim-at-termizi-mausoleum-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Hakim at-Termizi Mausoleum article coordinate 67.07931,37.67575. The story describes a tomb of Hakim, eight-domed mosque and southern entrance. The Sherobod story pin is at a different shrine named Iso at-Termiziy. OSM identifies Hakim’s complex in Old Termez at the revised location."
    },
    {
      "url": "https://en.wikipedia.org/?curid=75231804",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Hakim at-Termizi Mausoleum."
    },
    {
      "url": "https://www.openstreetmap.org/way/351273147",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184723361979 for both building and POI Hakim At-Termiziy maqbarasi. Corners in meters east and south from [67.1891,37.2661] are [-5,18],[20,15],[23,34],[-3,37]."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/Category:Al-Khakim_at-Termezi_mavsoleum",
      "license": "Wikimedia Commons, coordinate metadata only. No media reused.",
      "facts": "The category coordinate 37°15′56.91″N, 67°11′20.84″E provided an independent lookup location in Old Termez for the named footprint."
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
 const blue=C('b3926f'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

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

 // Arch opening. Follow one continuous intrados and close the wall up to a horizontal coping.
 const portal=(x,z,r,y,rise,h,t,c,trim=c,point=.0,n=[10,22,43,75][d])=>{
 const edge=(j,s,b=0,offset=.0)=>{
 const a=(j/n-.5)*Math.PI;
 return [x+r*sin(a),y+rise*cos(a)*(1-point*Math.abs(sin(a)))+offset,z+s*(t*.5+b)]
 };
 const profile=j=>[edge(j,1),edge(j,-1),[edge(j,-1)[0],h,z-t*.5],[edge(j,1)[0],h,z+t*.5]];
 for(let i=0;i<n;i++){
 let a=profile(i),b=profile(i+1);
 for(let u=0;u<4;u++){let k=(u+1)%4;tri(out,'stone',a[u],a[k],b[k],c);tri(out,'stone',a[u],b[k],b[u],c)}
 if(i===0)quad4(out,'stone',...a.reverse(),c);if(i===n-1)quad4(out,'stone',...b,c);
 for(let s of sides){
 let D=r*.146;
 defer(0,12,()=>f(...edge(i,s,.061,D*.5),...edge(i+1,s,.061,D*.5),.23,D,trim,'stone'));
 for(let k of [1.36,1.71])defer(2,12,()=>f(...edge(i,s,.058,k*D),...edge(i+1,s,.058,k*D),.296,.17*D,trim,'stone'))
 for(let k=0;k<4;k++)defer(4,12,()=>f(...edge(i+(k+.03)/4,s,.159,D*.54),...edge(i+(k+.97)/4,s,.159,D*.54),.109,.74*D,shade(trim,1+.14*sin(i+k)),'stone'))
 }
 let K=Math.ceil(t/.48);
 for(let k=0;k<K;k++){
 let U=2*(k+.5)/K-1;
 defer(6,12,()=>f(...edge(i+.013,U,0,-.012),...edge(i+.987,U,0,-.012),t*.965/K,.069,shade(c,.97+.18*sin(k*11+i)),'stone'))
 }
 }
 };

 const dome=(x,z,y,r,rise,c,flutes=0,n=[10,20,36,70][d])=>{
 const m=[4,7,12,28][d],profile=Array.from({length:m+1},(_,i)=>{
 let a=i/m*1.539;return [y+rise*sin(a),r*cos(a)]
 });
 l(x,z,profile,c,'roof',n);
 if(flutes)for(let k=0;k<flutes;k++){
 let a=k*tau/flutes;
 for(let i=0;i<m;i++){
 let point=j=>[x+profile[j][1]*cos(a),profile[j][0],z+profile[j][1]*sin(a)];
 defer(3,12,()=>f(...point(i),...point(i+1),r*.023,r*.018,shade(c,1.32),'roof'))
 }
 }
 };

 b(-5.5,-.2,-1.47,13.73,8.6,15.61,P,'stone');blocks(-5.5,-1.47,.1,13.73,15.61,8.25,P,.224);
 l(-5.5,-1.54,[[8.22,4.55],[9.02,4.31],[10.42,4.08]],Q,'stone');dome(-5.5,-1.54,10.39,4.11,3.58,P,19);
 portal(-5.5,7.21,2.07,4.27,2.61,9.99,2.18,P,blue,.182);
 b(-5.5,0,6.38,3.95,4.55,.13,oak,'wall');
 for(let s of sides){
 b(-5.5+3.19*s,-.2,7.26,2.39,8.73,2.24,Q,'stone');
 b(-5.5+2.09*s,-.04,8.399,.18,8.32,.096,blue,'stone');
 }
 b(6.91,-.25,-.29,11.31,4.4,18.49,P,'stone');blocks(6.91,-.29,0,11.31,18.49,4.12,P,.22);
 for(let j=0;j<4;j++)for(let s of sides){
 let z=-7.19+j*4.61;
 dome(6.91+2.74*s,z,4.13,2.215,1.65,ash,7,[6,12,20,35][d]);
 let X=s<0?-12.37:12.575;
 b(X,.22,z,.244,3.073,1.76,oak,'wall');
 for(let i=0;i<16;i++){
 let a=i*Math.PI/16;
 defer(2,12,()=>b(X+.107*s,3.23+.88*sin(a),z+.88*cos(a),.189,.204,.314,blue,'stone'))
 }
 }
 
  function exteriorDetails(){
    if(room(36)){
 b(-5.5,9.91,7.27,9.13,.44,2.47,Q,'stone');
 for(let s of sides)b(-5.5+3.72*s,7.45,7.33,1.49,2.62,2.22,P,'stone');
}
if(d)for(let s of sides)for(let i=0;i<2&&room(12);i++)b(-5.5+(3.91-i*.21)*s,.12,8.54,.142,9.84,.17,ash,'stone');
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
