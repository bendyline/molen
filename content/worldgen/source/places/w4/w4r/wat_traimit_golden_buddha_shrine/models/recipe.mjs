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
  "id": "wat_traimit_golden_buddha_shrine",
  "title": "Golden Buddha (statue)",
  "description": "Wat Traimit’s exterior shrine pavilion marks the location of the Golden Buddha. Stacked white galleries support a gilded spire.",
  "anchor": [
    100.51397549,
    13.73807898
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 6 m east and -1 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/golden-buddha-statue-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Golden Buddha (statue) article coordinate 100.51392,13.73807. 5.5 tonnes golden Buddha statue in Bangkok, Thailand"
    },
    {
      "url": "https://en.wikipedia.org/?curid=24742907",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Golden Buddha (statue)."
    },
    {
      "url": "https://www.openstreetmap.org/way/1365347016",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35185737435848, building bounds -3, -19, 16, 16 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/241879483",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184613968315, วัดไตรมิตรวิทยารามวรวิหาร bounds -29, 8, -29, 8 m in local east and south offsets from story."
    }
  ],
  "footprint": [
    20,
    32
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
for(let i=0;i<3;i++){let w=19-2.5*i,t=30-5*i,y=5.4*i;b(0,y-.37,0,w,5.45,t,W);b(0,y+4.86,0,w+1.39,.62,t+1.63,P);for(let s of sides){b(0,y+1,s*t*.5,w*.82,3.25,.25,G);if(d)for(let j=-3;j<=3;j++){let x=w*j/7;b(x,y+.41,s*t*.51,.54,4.57,.62,W);if(d>1)b(x,y+4.13,s*t*.51,.86,.62,.96,Y)}}}for(let i=0;i<4;i++){let w=16-i*3.5,y=16.5+i*2.75;l(0,0,[[y,w*.73],[y+.39,w*.74],[y+4,w*.29]],Y,'roof',4,.7854);for(let s of sides)for(let z of sides)f(w*.46*s,y,w*.46*z,w*.59*s,y+2.67,w*.59*z,.22,.22,Y)}l(0,0,[[27,1.47],[31,.63],[37,.12]],Y,'roof');if(d>1)for(let i=0;i<12;i++)b(0,.13,15+i*.27,6.4,3.2-.26*i,.32,P)
  function exteriorDetails(){
    if(d)for(let i=0;i<9;i++){
      let y=27.41+.91*i,r=y<=31?1.47-(y-27)*.21:.63-.085*(y-31)
      l(0,0,[[y,r*1.13],[y+.103,r*1.19],[y+.29,r*1.03]],i%2?Y:C('b78130'),'roof')
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
