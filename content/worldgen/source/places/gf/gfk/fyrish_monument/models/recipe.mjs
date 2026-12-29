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
  "id": "fyrish_monument",
  "title": "Fyrish Monument",
  "description": "Hilltop gatehouse with five arches of two scales and pointed stone obelisks",
  "anchor": [
    -4.33765362,
    57.6956
  ],
  "heading": -9,
  "estimates": [
    "Offset from the story by -2 m east and 0 m south using the mapped reference. Local X heads -9 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fyrish-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Fyrish Monument article coordinate -4.33762,57.6956. Three central tall arches, lower flanking arches and obelisks on the summit of Cnoc Fyrish. Positions estimated about mapped monument point."
    },
    {
      "url": "https://en.wikipedia.org/?curid=4480281",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Fyrish Monument."
    },
    {
      "url": "https://www.openstreetmap.org/node/538406916",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592724451332, Fyrish Monument bounds -2, 0, -2, 0 m in local east and south offsets from story."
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
for(let j=-2;j<=2;j++){
 let outer=Math.abs(j)===2,x=outer?Math.sign(j)*8.49:j*4.6;
 portal(x,0,outer?1.01:1.745,outer?1.6:3.87,outer?1.04:1.82,outer?3.49:6.14,1.82,ash,S,.058,[6,13,27,56][d])
 }
 for(let s of sides)for(let j=0;j<3;j++){
 let x=s*[2.3,6.906,10.02][j],y=j===2?3.42:6.15;
 b(x,-.2,0,1.21,y+.23,1.98,ash,'stone');blocks(x,0,0,1.21,1.98,y,ash,.24);
 l(x,0,[[y-.1,.99],[y+.29,1.06],[y+.36,.81],[y+(j===2?1.83:2.32),.51]],ash,'stone',4,Math.PI/4);
 for(let k=0;k<7;k++)defer(3,12,()=>b(x,y+.4+.23*k,0,1.14-.048*k,.056,1.14-.048*k,I,'stone'))
 }
 
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
