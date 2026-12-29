import {abox,lathe,rgb,quad4,tri,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={
 stone:{slot:'wall',graph:'stone_ashlar',roughness:.92,metallic:0},
 base:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0},
 steel:{slot:'trim',graph:'metal_painted',roughness:.57,metallic:.25},
 glass:{slot:'window',graph:'window_grid',roughness:.28,metallic:.21},
 roof:{slot:'roof',graph:'metal_painted',roughness:.66,metallic:.21},
 wall:{slot:'wall',graph:'concrete_plain',roughness:.91,metallic:0}
}
export const site={
  "id": "hermit_s_cave_on_belfry_hill",
  "title": "Hermit's Cave on Belfry Hill",
  "description": "Exposed stone ledges sheltering the entrance and an adjacent run of steps.",
  "anchor": [
    -96.49416667,
    38.66222222
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/hermit-s-cave-on-belfry-hill-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Hermit's Cave on Belfry Hill article coordinate -96.49416666666667,38.66222222222222. The park story describes a stone memorial to hold the bell, a small cave and a stone stairway. Their grouping here is interpretive."
    },
    {
      "url": "https://en.wikipedia.org/?curid=73422493",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Hermit's Cave on Belfry Hill."
    }
  ]
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // Resolve larger ledges before smaller fragments.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');
for(let s of sides)for(let i=0;i<8;i++){
 const y=i*.346+.063*s,x=s*(3.62+.19*sin(i*14)),dx=2.11+.19*cos(i*3);
 l(x,0,[[i?y-.32:-1.02,dx,3.721],[y+.207,dx+.11,3.721],[y+.331,dx-.11,3.57]],C(i%3?'907049':'725735'),'stone',[6,10,15,28][d])
}
l(0,-1.7,[[-.37,3.9,2.22],[2.44,4.31,2.78]],C('42372b'),'stone');
// Each stratum has its own broken edge. The dark underside stays visible above the entry.
const countR=[8,15,31,61][d]
for(let j=0;j<5;j++){
 const y=2.205+.277*j,rx=5.25-.18*j,rz=4.06-.21*j
 const ring=(lift,R)=>Array.from({length:countR},(_,i)=>{
  const a=tau*i/countR,rad=R*(.982+.041*sin(5*a)+.039*cos(9*a+2*j)+.034*sin(13*a+11*j))
  return [-.31+rx*rad*cos(a),y+lift+.096*sin(3*a+.4*j)+.074*cos(7*a)+.028*sin(a*23+j),rz*rad*sin(a)]
 })
 const bottom=ring(-.145,.977),edge=ring(.083,1.028),top=ring(.243,.968)
 for(let i=0;i<countR;i++){
  const k=(i+1)%countR
  const rock=shade(C(j%2?'957855':'ac916c'),.91+.149*cos(i*5+j))
  quad4(out,'stone',bottom[i],edge[i],edge[k],bottom[k],rock)
  quad4(out,'stone',edge[i],top[i],top[k],edge[k],shade(rock,1.13))
  tri(out,'stone',[-.35,y+.32,0],top[k],top[i],j===4?C('796c46'):rock)
  tri(out,'stone',[0,y-.206,0],bottom[i],bottom[k],shade(rock,.55))
 }
}
for(let i=0;i<15;i++)b(5.42,-.87,-2.1+i*.541,1.94,4.496-.243*i,.584,A,'stone')
if(d)for(let j=0;j<11;j++)for(let i=0;i<64;i++){
 let a=tau*i/64,x=(i%2?1:-1)*(3.62+.19*sin(Math.min(j,7)*14))+(1.94+.11*sin(i+j))*cos(a),z=(3.62+.08*cos(17*i+j))*sin(a),y=.174+j*.261;
 if(x>4.85&&z<2.5)continue;
 defer(3,52,()=>l(x,z,[[y,.49,.34],[y+.165,.57+.091*sin(17*i+j),.42],[y+.245,.39,.29]],i%5?shade(ash,.72+.24*cos(23*i+11*j)):C('76724b'),'stone',7))
}
 // Thin flakes and patches of moss pick out the upper rock face.
 if(d)for(let i=0;i<114;i++){
   const a=2.39996*i,r=Math.sqrt((i+.5)/114),x=-.32+4.31*r*cos(a),z=3.18*r*sin(a)
   const y=3.561-.112*r+.071*sin(6*a),dx=.6-.19*sin(23*i),dz=.38+.11*sin(11*i)
   defer(1,50,()=>l(x,z,[[y-.29,dx,dz],[y+.046,dx*.95,dz*.92],[y+.085,dx*.71,dz*.74]],C(['787440','635c39','8a774c','a89668','748144'][i%5]),'stone',8,a))
 }
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
