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
  "id": "tomb_of_daniel",
  "title": "Tomb of Daniel",
  "description": "Daniel’s shrine at Susa, with a white stepped conical spire rising above a courtyard facade.",
  "anchor": [
    48.24394376,
    32.19044846
  ],
  "heading": -4,
  "estimates": [
    "Offset from the story by -21 m east and -19 m south using the mapped reference. Local X heads -4 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-daniel-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tomb of Daniel article coordinate 48.244166666667,32.190277777778. Tomb of Daniel"
    },
    {
      "url": "https://en.wikipedia.org/?curid=9810623",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tomb of Daniel."
    },
    {
      "url": "https://www.openstreetmap.org/way/378357183",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184750446015, آرامگاه دانیال نبی bounds -21, -19, -21, -19 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/378357183",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184750446015, building bounds -34, -33, -6, -3 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    28,
    29
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
b(0,-.72,0,26,7.7,23,P);b(0,6.95,0,26.6,.45,23.63,W);b(0,0,11,7.63,9.7,4,C('438295'));b(0,0,13,4.86,7.46,.44,K);let n=d?17:8;for(let i=0;i<n;i++){let t=i/n,r=6.3*(1-t)+.35,y=7.17+t*18;l(0,-2,[[y,r],[y+18/n+.06,r*.795]],W,'stone',d?16:9,i*.193)}for(let s of sides)for(let i=0;i<3;i++){let x=s*(5.5+2.96*i);b(x,.46,11.46,2.19,4.76,.22,G);if(d>1)for(let j=0;j<9;j++)b(x,.79+j*.44,11.61,2.29,.085,.15,A)}
  function exteriorDetails(){
    b(0,24.876,-2,.11,2.338,.11,A,'steel')
    for(let s of sides)l(s*10.73,8.5,[[6.9,.985],[12.45,.846],[12.84,1.03],[13.57,.751],[14.8,.16]],W,'stone',[5,9,13,21][d])
    if(d>1)for(let i=1;i<17;i++)for(let j=0;j<16;j++){
      let a=(j+.5*(i%2))*tau/16,r=6.3*(1-i/17)+.35,y=7.17+i*18/17,w=.19*r
      l((r-.327)*cos(a),-2+(r-.327)*sin(a),[[y,w],[y+.122,w*1.04],[y+1.18,.066]],j%2?W:C('ddd8c7'),'stone',4,a)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
