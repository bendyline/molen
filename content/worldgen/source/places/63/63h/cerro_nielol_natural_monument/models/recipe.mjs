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
  "id": "cerro_nielol_natural_monument",
  "title": "Cerro Ñielol Natural Monument",
  "description": "La Patagua heritage tree and small fragment of Valdivian canopy",
  "anchor": [
    -72.59150916,
    -38.72629487
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -4232 m east and -196 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cerro-nielol-natural-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Cerro Ñielol Natural Monument article coordinate -72.54277778,-38.72805556. La Patagua is on the protected hill’s southwestern slope. Use the named Huillipatagua Fundadora tree in the park, about 4.2 km west of the article pin, to represent the sacred grove. Tree sizes and surrounding canopy estimated."
    },
    {
      "url": "https://en.wikipedia.org/?curid=22359808",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Cerro Ñielol Natural Monument."
    },
    {
      "url": "https://www.openstreetmap.org/node/9857045624",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17602043090040, Huillipatagua Fundadora bounds -4232, -196, -4232, -196 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/relation/13254863",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 52776571388111, Monumento Natural Cerro Ñielol bounds -3952, -494, -3952, -494 m in local east and south offsets from story."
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

 // Local circular profiles between arbitrary points. basis has Y aligned with A to B.
 const tube=(a,b,profile,c,slot='stone',n=[7,12,20,34][d])=>{
 const delta=b.map((v,i)=>v-a[i]),L=Math.hypot(...delta),Y=delta.map(v=>v/L),t=Math.atan2(Y[2],Y[0]);
 const X=[sin(t),0,-cos(t)],Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
 const coords=([x,y,z])=>X.map((v,i)=>v*x+Y[i]*y+Z[i]*z);
 const transform=method=>(s,r,pts,N,...rest)=>method(s,r,pts.map(p=>coords(p).map((v,i)=>v+a[i])),coords(N),...rest);
 const local={addQuad:transform(out.addQuad),addTriangle:transform(out.addTriangle),addConvexPolygon:transform(out.addConvexPolygon)};
 lathe(local,slot,[0,0],profile.map(([v,r,w=r])=>[v*L,r,w]),n,c,{capBottom:true})
 };
 const ball=(x,y,z,w,h,t,color,slot='stone',n=[7,11,18,31][d],m=[4,6,9,16][d])=>{
 l(x,z,Array.from({length:m+1},(_,i)=>{let a=(i/m-.5)*3.092;return [y+h*sin(a),w*cos(a),t*cos(a)]}),color,slot,n)
 };
const tree=(x,z,h,r,B,i,n)=>{
 let c=shade(U,.68+.235*sin(13*i));
 tube([x,-.94,z],[x+.13*h,h*.57,z-.08*h],[[0,1.3*r],[.25,r],[1,.53*r]],B,'stone',n);
 for(let k=0;k<5;k++){
 let a=tau*k/5+i,y=h*(.66+.19*cos(a*9)),u=x+.3*h*cos(a),v=z+.26*h*sin(a);
 let w=h*.224,t=h*.183;
 if(!d)l(u,v,[[y-t,.56*w],[y,1.19*w],[y+t,.59*w]],c,'wall',4,.69)
      else ball(u,y,v,w,t,w,c,'wall',n,[2,4,6,10][d]);
 defer(0,12,()=>f(x+.055*h,.31*h,z-.02*h,u,y,v,r*.58,r*.58,B,'stone'));
 for(let j=0;j<8;j++){
 let q=tau*j/8,H=y+t*.32*cos(j*27),V=v+w*.588*sin(q),X=u+w*.588*cos(q);
 defer(3,92,()=>ball(X,H,V,w*.51,t*.78,w*.51,shade(c,1+.29*sin(q*8+i+j)),'wall',8,5))
 }
 }
 };
 tree(0,0,16,1.11,oak,1,[6,12,24,44][d]);
 for(let i=0;i<4;i++){
 let a=i*1.17-1.29;
 tree(12.9*cos(a),12.76*sin(a),9+2.67*cos(i*79),.51,T,7+i,[4,7,13,22][d]);
 }
 for(let i=0;i<14;i++){
 let a=tau*i/14;
 defer(1,12,()=>f(.22,1.52,-.19,2.97*cos(a),-.15,2.97*sin(a),.381,.581,oak,'stone'))
 }
 
  function exteriorDetails(){
    for(let i=0;i<11;i++){
      let a=i*2.389,r=3.52+8.534*(.5+.5*sin(i*1.32))
      if(room(d?56:20))l(r*cos(a),r*sin(a),[[-.18,.79],[.91,1.406],[1.587+.58*sin(4*i),.46]],shade(U,.59+.179*cos(i*26)),'wall',d?9:4)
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
