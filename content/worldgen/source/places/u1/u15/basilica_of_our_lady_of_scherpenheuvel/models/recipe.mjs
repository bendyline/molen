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
  "id": "basilica_of_our_lady_of_scherpenheuvel",
  "title": "Basilica of Our Lady of Scherpenheuvel",
  "description": "Heptagonal pilgrimage church with gilded stars and lantern over a slate dome",
  "anchor": [
    4.97827626,
    50.98033168
  ],
  "heading": -9,
  "estimates": [
    "Offset from the story by -4 m east and -6 m south using the mapped reference. Local X heads -9 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/basilica-of-our-lady-of-scherpenheuvel-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Basilica of Our Lady of Scherpenheuvel article coordinate 4.97833333,50.98027778. Basilica organized on a heptagonal plan, with seven chapel masses and seven-pointed gilded roof stars. Offset from mapped church point toward wider western end. Eastern ambulatory not included."
    },
    {
      "url": "https://en.wikipedia.org/?curid=31535421",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Basilica of Our Lady of Scherpenheuvel."
    },
    {
      "url": "https://www.openstreetmap.org/way/141141056",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184513229888, building bounds -26, -24, 89, 12 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/141141056",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184513229888, Basiliek van Onze-Lieve-Vrouw van Scherpenheuvel bounds 4, -7, 4, -7 m in local east and south offsets from story."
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
const slate=C('586b7e'),sand=C('cca988');
 l(0,0,[[-.3,17],[14,17],[15.61,14.23],[19.16,13.2]],sand,'stone',7);
 l(0,0,[[18.87,13.26],[19.84,13.58],[20.11,13.54]],Q,'stone',14);
 dome(0,0,20,13.37,13.56,slate,14);
 l(0,0,[[33.13,2.29],[33.92,2.46],[36.88,2.19],[37.07,2.46],[39.1,.29]],Q,'stone');
 b(0,38.99,0,.2,2.1,.25,Y,'steel');b(0,40.24,0,1.27,.19,.23,Y,'steel');
 b(19.62,-.31,0,13.61,22.08,9.71,P,'stone');b(21.69,20.9,0,8.89,6.45,8.88,ash,'stone');
 l(21.69,0,[[27.17,6.7],[31.55,3.23],[34.87,.37]],slate,'roof',4,Math.PI/4);
 for(let i=0;i<7;i++){
 let a=(i+.5)*tau/7,u=cos(a),v=sin(a);
 l(15*u,15*v,[[-.13,5.61],[9.92,5.56],[10.51,5.83]],P,'stone',7);
 l(15*u,15*v,[[10.42,5.94],[13.34,1.14]],slate,'roof',7);
 for(let s of sides)defer(0,32,()=>l(19*u+2.2*v*s,19*v-2.2*u*s,[[-.1,.51],[9.62,.54],[9.93,.71]],Q,'stone',6));
 defer(1,24,()=>{b(20.14*u,1,20.14*v,1.94,6.51,1.94,dusk,'glass');b(15.33*u,12.8,15.33*v,1.6,4,1.6,I,'glass')})
 }
 for(let i=0;i<8;i++)for(let j=0;j<49-3*i;j++){
 let a=.09+.157*i,q=(j+.5*(i%2))*tau/(49-3*i),V=13.43*cos(a),x=V*cos(q),z=V*sin(q),y=20+13.62*sin(a);
 defer(3,12,()=>b(x,y-.097,z,.26,.25,.26,Y,'steel'));
 for(let k=0;k<7;k++){
 let p=k*tau/7,U=.26*sin(p),J=.26*cos(p);
 defer(5,12,()=>f(x,y,z,x+U*sin(q)-J*sin(a)*cos(q),y+J*cos(a),z-U*cos(q)-J*sin(a)*sin(q),.047,.07,Y,'steel'))
 }
 }
 blocks(19.62,0,0,13.61,9.71,21.5,P,.45);
 
 
  function exteriorDetails(){
    if(d)for(let j=0;j<14;j++)if(room(12)){
 let a=tau*j/14;
 f(2.31*cos(a),33.72,2.31*sin(a),2.18*cos(a),36.99,2.18*sin(a),.136,.168,W,'stone');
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
