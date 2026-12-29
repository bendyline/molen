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
  "id": "tomb_of_princess_linhe",
  "title": "Tomb of Princess Linhe",
  "description": "Exposed Princess Linhe burial chamber and descending mural passage, excavation section",
  "anchor": [
    114.38333333,
    36.36666667
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tomb-of-princess-linhe-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tomb of Princess Linhe article coordinate 114.38333333333334,36.36666666666667. Approximate 5 by 5.5 metre brick chamber with collapsed roof and long approach with painted guards. Open section at local floor datum. Exact location and archaeological exposure approximate."
    },
    {
      "url": "https://en.wikipedia.org/?curid=67749842",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tomb of Princess Linhe."
    }
  ],
  "historical": true,
  "appearance": {
    "kind": "historical",
    "currentWorldEligible": false,
    "representedDate": "1979-07-01",
    "validFrom": "1979-01-01",
    "validUntil": "1980-01-01"
  }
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
b(0,-.17,-8,5.9,.24,6.5,ash,'base');b(0,-.13,-10.95,5.9,3.1,.44,P,'stone');
 for(let s of sides){
 b(2.74*s,-.12,-8,.46,3.02,5.95,P,'stone');b(s*1.96,-.12,-5,1.91,2.79,.48,P,'stone');
 for(let j=0;j<24;j++){
 let z=-4.6+.77*j,h=3.01-.08*j;
 b(1.22*s,-.11,z,.38,h,.78,ash,'stone');if(s===1)b(0,-.16,z,2.31,.21+j*.048,.78,T,'base');
 if(j%3===0&&j<17){
 let y=.07+j*.048;defer(0,48,()=>{b(1.021*s,y+.13,z,.036,1.04,.36,B,'stone');b(s*1.021,y+1.15,z,.036,.25,.27,T,'stone');b(1.021*s,y+1.4,z,.039,.09,.36,K,'stone');b(1.02*s,y+.08,z+.32,.037,1.51,.041,I,'stone')})
 }
 for(let k=0;k<15;k++)if(.165*k<h-.24)for(let side of sides)defer(5,12,()=>b((1.22+side*.193)*s,.165*k,z,.042,.158,.749,shade(ash,.92+.086*sin(k+j*9)),'stone'))
 }
 for(let i=0;i<16;i++)for(let j=0;j<28;j++)for(let u of sides)defer(3,12,()=>b((2.74+.233*u)*s,.175*j/2,-10.77+i*.37,.04,.079,.355,shade(P,1+.09*cos(i*j)),'stone'))
 }
 for(let i=0;i<22;i++)for(let j=0;j<28;j++)defer(4,12,()=>b(-2.71+i*.258,j*.1,-10.72,.249,.091,.036,shade(P,1+.068*sin(j+i*6)),'stone'))
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
