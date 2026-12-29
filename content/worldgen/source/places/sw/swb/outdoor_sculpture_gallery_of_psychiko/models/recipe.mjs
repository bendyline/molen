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
  "id": "outdoor_sculpture_gallery_of_psychiko",
  "title": "Outdoor Sculpture Gallery of Psychiko",
  "description": "Outdoor gallery with six sculptural studies including suspended umbrellas and linked rings",
  "anchor": [
    23.7705342,
    38.01047186
  ],
  "heading": 15,
  "estimates": [
    "Offset from the story by 3 m east and -8 m south using the mapped reference. Local X heads 15 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/outdoor-sculpture-gallery-of-psychiko-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Outdoor Sculpture Gallery of Psychiko article coordinate 23.7705,38.0104. The six outdoor works include umbrella and Olympic ring motifs. Original abstract interpretations arranged about the mapped open-space pin. Individual works and positions approximate."
    },
    {
      "url": "https://en.wikipedia.org/?curid=43946745",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Outdoor Sculpture Gallery of Psychiko."
    },
    {
      "url": "https://www.openstreetmap.org/way/232666775",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184604755607, Υπαίθρια Γλυπτοθήκη Ψυχικού bounds 3, -8, 3, -8 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/232666775",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184604755607, recreation_ground bounds -41, -47, 47, 32 m in local east and south offsets from story."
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
b(0,-.22,0,31,.34,24,P,'base');
 for(let s of sides)for(let j=-1;j<=1;j++){
 let x=j*10,z=s*6.7;
 b(x,.12,z,4.5,.38,4.51,C("bebcb5"),'stone');
 if(j===0&&s===1){
      for(let p of sides)for(let q of sides)b(x+p*.52,.438,z+q*.413,.08,6,.079,S,'steel')
      for(let i=0;i<9;i++){
        let h=.56+i*.647
        for(let p of sides){
          b(x,h,z+p*.407,1.042,.086,.074,A,'steel')
          if(d)f(x+.51*p,h,z-.414,x+.51*p,h+.653,z+.414,.069,.068,A)
        }
        if(i>=5)b(x+.131*sin(i*17),h+.012,z,.647,.475,.787,W,'steel')
      }
    }else if(j===0){
 let M=[7,16,38,89][d];
 for(let k of [-1,1])b(x+k*1.14,.39,z,.134,.272,.16,S);for(let k=0;k<5;k++)for(let i=0;i<M;i++){
 let a=tau*i/M,q=a+tau/M,h=k%2?1.54:2.773,X=x+(k-2)*1.14;
 f(X+1.06*cos(a),h+1.06*sin(a),z,X+1.06*cos(q),h+1.06*sin(q),z,.17,.18,S)
 }
 }else{
 let n=[2,6,14,29][d];
 for(let i=0;i<n;i++){
 let u=i/(n-1)-.5,tf=sin(5*u*j+s);
 f(x+u*1.51,.411,z+.23*cos(u*10),x+j*tf,4.36+j+s*.74+cos(u*4),z+s*u*2,.19,1.15/n,j>0?S:I)
 }
 }
 }
 for(let i=0;i<68;i++)for(let j=0;j<51;j++)defer(6,12,()=>b((i-33.5)*.45,.067,(j-25)*.469,.441,.092,.453,shade(P,.94+.106*sin(i*81+j)),'stone'))
 
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
