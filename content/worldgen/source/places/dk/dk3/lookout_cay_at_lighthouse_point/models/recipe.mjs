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
  "id": "lookout_cay_at_lighthouse_point",
  "title": "Lookout Cay at Lighthouse Point",
  "description": "Open-air seaside pavilion at the mapped beach venue with two ribbed shell canopies, seating and a raised boardwalk.",
  "anchor": [
    -76.14614057,
    24.62614423
  ],
  "heading": 4,
  "estimates": [
    "Offset from the story by 259 m east and 73 m south using the mapped reference. Local X heads 4 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/lookout-cay-at-lighthouse-point-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Lookout Cay at Lighthouse Point article coordinate -76.1487,24.6268. The article describes dining facilities on Eleuthera. Use mapped Serenity Bay BBQ on land, east of the offshore destination marker. Pavilion scale and shell design are an original interpretation."
    },
    {
      "url": "https://en.wikipedia.org/?curid=72161577",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Lookout Cay at Lighthouse Point."
    },
    {
      "url": "https://www.openstreetmap.org/node/12270224041",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17604456268457, Serenity Bay BBQ bounds 259, 73, 259, 73 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1326921243",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185699010075, pedestrian bounds 258, 52, 266, 91 m in local east and south offsets from story."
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
 
const blue=C('338da0'),white=W;
b(0,-.34,0,34,.76,18.5,P,'base');b(-19,-.16,0,5,.58,3.83,T)
for(const s of sides){
 const x=s*7.65,n=[18,24,44,62][d],m=[2,4,9,12][d]
 const shell=(a,f,h=0)=>[x+(7.44*f+.09)*cos(a),7.34-2.54*f+.53*sin(5*a)*f*f+h,(8.76*f+.09)*sin(a)]
 for(let i=0;i<n;i++){
 let a=i*tau/n,v=(i+1)*tau/n;
 for(let j=0;j<m;j++){
 let l=j/m,u=(j+1)/m;
 const A=shell(a,l),B=shell(v,l),D=shell(a,u),E=shell(v,u)
 const F=shell(a,l,-.165),G=shell(v,l,-.165),H=shell(a,u,-.165),L=shell(v,u,-.165);
 tri(out,'roof',A,B,E,blue);tri(out,'roof',A,E,D,blue)
 tri(out,'roof',F,L,G,W);tri(out,'roof',F,H,L,W)
 if(j+1===m)quad4(out,'roof',D,E,L,H,W)
 if(!j)quad4(out,'roof',A,F,G,B,blue)
 if(d&&(d===2||i%2===0))f(...A,...D,.087,.13,W)
 }
 }
 b(x,.33,0,.47,7.02,.47,W);
 for(let j=0;j<6;j++){
 let a=tau*j/6,[u,y,z]=shell(a,.84)
 b(u,.29,z,.38,y-.29,.38,blue)
 if(d){
  b(u,.38,z,.482,.29,.482,W,'base')
  b(u,y-.34,z,.48,.26,.48,C('345469'))
 }
 if(d===3)for(let yy of [y-.795,y-.59,y-.45])b(u,yy,z,.428,.048,.428,Y,'steel')
 if(d)f(u,y-1.41,z,...shell(a,.51),.18,.193,W);
 }
 if(d){
 for(let i=-1;i<=1;i++)for(let j of sides){
 let q=x+i*3.73,z=j*3.29;
 b(q,1.11,z,2.33,.161,1.06,Y)
 for(let k of sides){
 b(q,.76,z+k*.81,2.2,.12,.33,blue);b(q+k*.79,.42,z,.14,.72,1.68,T)
 if(d>1)for(let t of sides)b(q+k*.91,.42,z+t*.76,.119,.35,.151,T)
 }
 }
 }
 if(d===3){
 for(let i=0;i<125;i++)for(let j=0;j<11;j++){let a=tau*i/125;f(...shell(a,j/11,.026),...shell(a,(j+1)/11,.026),.037,.056,i%7?blue:W)}
 }
}
if(d>1)for(let i=0;i<(d===2?66:176);i++){
 let w=34/(d===2?66:176);b((i+.5)*w-17,.412,0,w-.028,.047,18.47,i%7?Q:P)
}

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
