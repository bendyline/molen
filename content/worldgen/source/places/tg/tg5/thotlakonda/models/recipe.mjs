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
  "id": "thotlakonda",
  "title": "Thotlakonda",
  "description": "Coastal Buddhist ruins with a broad central stupa, subsidiary drums and a ruined monastic court.",
  "anchor": [
    83.40920184,
    17.82864578
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -21 m east and -250 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/thotlakonda-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Thotlakonda article coordinate 83.4094,17.8264. Stupas and viharas represented at the mapped Buddhist complex, north of the road-side pin. Ground plan schematic."
    },
    {
      "url": "https://en.wikipedia.org/?curid=17290982",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Thotlakonda."
    },
    {
      "url": "https://www.openstreetmap.org/way/1088318134",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185460406966, Thotlakonda Buddhist Complex bounds -21, -250, -21, -250 m in local east and south offsets from story."
    }
  ]
};
const form={};
export function build(out,d){
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('9b553f'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
l(0,0,[[-.52,15],[1.8,15],[2,13],[3.76,12.94],[4.12,11.73],[7,9.8],[9,6.31],[9.3,2.7]],B,'stone',[9,16,28,36][d]);for(let i=0;i<5;i++)l(-20+i*10,24,[[-.32,3.81],[1.23,3.75],[2,2.71],[2.72,1.2]],i%2?T:B,'stone',[5,8,14,20][d]);for(let s of sides){b(28,-.17,12*s,18,1.71,1.61,B);b(28+s*8,-.24,0,1.5,2.18,25,T)}if(d)for(let j=-2;j<=2;j++)b(32,0,4.7*j,9,1.67,1.01,B);if(d>1)for(let i=0;i<42;i++)l(14.55*cos(i*tau/42),14.55*sin(i*tau/42),[[1,.77],[2.1,.63]],T,'stone',5)
  function exteriorDetails(){
    l(0,0,[[9.18,.79],[9.52,.83],[9.76,.36],[10.05,.21]],I,'stone',9);
 if(d)for(let i=0;i<22&&room(100);i++){
 let h=4.14+.22*i,r=h<7?11.73-(h-4.12)*.67:9.8-(h-7)*1.73;
 l(0,0,[[h,r+.063],[h+.077,r+.051]],i%3?B:T,'stone',24);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
