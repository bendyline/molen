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

function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
}
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}


export const site={
  "id": "laguna_diversion_dam",
  "title": "Laguna Diversion Dam",
  "description": "Low Laguna diversion weir, an extended pale ridge with a small gate group at the upstream end.",
  "anchor": [
    -114.49432164,
    32.82334578
  ],
  "heading": 45.15,
  "estimates": [
    "Offset from the story by -2274 m east and 5316 m south using the mapped reference. Local X heads 45.15 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/laguna-diversion-dam-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Laguna Diversion Dam article coordinate -114.47,32.8711. Use the mapped dam spanning local offsets (-2814,4757) to (-1749,5819) near the published Laguna coordinates, well south of the article point near Imperial Dam."
    },
    {
      "url": "https://en.wikipedia.org/?curid=39853790",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Laguna Diversion Dam."
    },
    {
      "url": "https://www.openstreetmap.org/way/940787843",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185312876675, dam bounds -2823, 4757, -2791, 4795 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/940787842",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185312876674, dam bounds -2775, 4815, -2329, 5234 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/940787842",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185312876674, dam bounds -2425, 5202, -1749, 5838 m in local east and south offsets from story."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Laguna_Diversion_Dam",
      "license": "Wikimedia contributors CC BY-SA. Facts only.",
      "facts": "Location 32.82278 N, 114.49417 W. Approximate dimensions 1,460 by 13 m."
    }
  ],
  "camera": [
    0.47,
    0.42
  ]
};
const form={"L":1460,"H":13,"w":12,"q":0,"toe":1.63,"paint":"b3956b","m":4,"bay":9,"start":-719,"kind":"earth"};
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

 const {L,H,w,q,toe,paint,m,bay,start,kind}=form;
 const earth=kind==='earth',rock=kind==='rock',crest=C(paint),curve=x=>q*(x*2/L)**2;
 const pt=(x,y=0,z=0)=>{let a=Math.atan(8*q*x/L/L);return [x-sin(a)*z,y,curve(x)+cos(a)*z]};
 const stride=q?[9,21,46,83][d]:2;
 const path=Array.from({length:stride+1},(_,i)=>pt((i/stride-.5)*L));
 const upstream=earth?w*.49+H*1.17:w*.55+H*.073;
 let section=[[w*.5+H*toe,-H],[-upstream,-H],[-w/2,-.26],[w/2,-.26]];
 sweep(out,path,section,'base',[I,earth?P:S,A,crest]);
 ribbon(out,path,'base',w,0,-.35,.08,rock?P:S);
 for(let s of sides){
 ribbon(out,path,'stone',.42,w*.477*s,-.19,.71,Q);
 if(d)ribbon(out,path,'steel',.12,w*.477*s,1.07,1.18,I)
 if(d>1)ribbon(out,path,'steel',.092,w*.477*s,.88,.973,I)
 }
 const gates=(u,v)=>{
 const a=pt(u,0,w/2),h=Math.min(H*.27,12),angle=Math.atan(8*q*u/L/L);
 const high=-h,offset=h*toe;
 if(v){let p=pt(u,-h,w*.42+offset*.62);
 b(...p,1.55,h+2.65,3.11+offset*1.39,P,'stone')
 defer(0,12,()=>beam(out,'base',pt(u,-.18,w*.5),pt(u,-H,w*.5+H*toe),1.53,1.38,A))
 }else{
 beam(out,'steel',pt(u-bay*.433,high*.51,w*.5+offset*.44),pt(u+bay*.433,high*.51,w*.5+offset*.44),1.16+offset*.4,h+.49,blue);
 defer(0,12,()=>beam(out,'steel',pt(u-bay*.48,1.38,w*.5),pt(u+bay*.48,1.38,w*.5),1.6,.88,Y))
 for(let i=1;i<=7;i++){
 let y=-h*i/8;
 defer(1,12,()=>beam(out,'steel',pt(u-bay*.433,y,w*.5+offset*.64+.63),pt(u+bay*.433,y,w*.5+offset*.64+.63),.23,.177,S))
 }
 for(let s of sides)for(let j=1;j<5;j++)defer(3,12,()=>beam(out,'steel',pt(u+s*j*bay*.079,-h,w*.5+offset*.64+.73),pt(u+s*j*bay*.079,0,w*.5+offset*.64+.73),.143,.173,I))
 }
 };
 if(m)for(let i=0;i<=m;i++){let u=start+bay*i;gates(u,true);if(i<m)gates(u+bay/2,false)}
 let M=Math.min(Math.ceil(L/2.65),[7,33,107,301][d]);
 for(let i=0;i<M;i++){
 const x=L*((i+.5)/M-.5);
 for(let s of sides){
 defer(1,12,()=>b(...pt(x,.59,s*w*.477),.148,.6,.156,I,'steel'));
 if(i%8===0)defer(2,24,()=>{b(...pt(x,.51,s*w*.477),.139,3.11,.143,K,'steel');b(...pt(x,3.52,s*w*.477),.44,.41,.46,cream,'glass')})
 }
 }
 if(earth){
 for(let j=1;j<7;j++){
 let y=-H*j/7;
 defer(0,8*stride+4,()=>ribbon(out,[pt(-L/2+.57),...path.slice(1,-1),pt(L/2-.57)],'base',Math.min(H*.171,6),w/2-y*toe,y-.7,y+.49,j%2?T:U))
 }
 }
 
 if(d>=1){
 let M=Math.min(330,Math.ceil(L/1.82));
 for(let j=0;j<M;j++){
 let x=L*((j+.5)/M-.5);
 for(let s of sides){
 defer(3,12,()=>beam(out,'stone',pt(x-L*.486/M,.74,w*.477*s),pt(x+L*.486/M,.74,w*.477*s),.537,.182,shade(Q,.95+.061*sin(j*71))))
 if(d>=2){
 defer(4,12,()=>b(...pt(x,.687,s*w*.477),.069,.476,.071,I,'steel'))
 for(let k of sides)defer(5,12,()=>b(...pt(x+.54*k,.697,s*w*.477),.053,.41,.057,S,'steel'))
 }
 }
 }
 }
 if(d>1&&m){
 let h=Math.min(12,H*.27),z=w*.5+h*toe*.64+.821;
 for(let j=0;j<m;j++){
 let x=start+(j+.5)*bay;
 for(let i=0;i<=8;i++){
 let u=x+bay*(i-4)*.079;
 for(let k=1;k<8;k++)defer(4,12,()=>b(...pt(u,-h*k/8,z),.091,.094,.115,A,'steel'))
 for(let k=0;k<8;k++)defer(5,12,()=>beam(out,'steel',pt(u-.061,-h*(k+.5)/8,z),pt(u+.064,-h*(k+.5)/8,z),.068,.14,S))
 }
 for(let i=0;i<24;i++)defer(5,12,()=>b(...pt(x+(i-11.5)*bay/26,1.84,w*.5),bay/28,.11,1.21,shade(Y,.88+.087*sin(i*43)),'steel'))
 }
 }

 if(rock||H>7){
 let m0=Math.min(280,Math.max(12,Math.round(L/(rock?2.18:9.51))));
 for(let i=0;i<m0;i++){
 let x=(i/m0-.5)*L;
 if(m&&x>start-1.2&&x<start+m*bay+1.2)continue;
 let width=Math.max(.22,L/m0*.047);
 defer(earth?3:1,12,()=>beam(out,'base',pt(x,-.19,w*.5+.015),pt(x,-H,w*.5+H*toe+.033),width,.244,shade(crest,.8)))
 if(!earth)defer(2,12,()=>beam(out,'base',pt(x,-.22,-w*.5-.032),pt(x,-H,-upstream-.034),.211,.188,I))
 }
 }
 if(d>=2){
 let count=Math.min(301,Math.max(24,Math.ceil(L/(earth?5.46:2.82)))),rows=Math.min(61,Math.ceil(H/(rock?.52:1.97)));
 for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
 let x0=L*(i/count-.5),x1=x0+L/count*.994;
 if(m&&x0>start-bay*.16&&x0<start+m*bay+bay*.22)continue;
 let y=-.26-(H-.26)*(j+.5)/rows,z=w*.5+(-y-.26)*H/(H-.26)*toe;
 let lift=earth?.21+.27*sin(j*16+i*61):.09;
 defer(6,12,()=>beam(out,'base',pt(x0,y,z+lift),pt(x1,y,z+lift),.27,(H-.26)/rows*.978,shade(crest,.919+(earth?.173:.083)*sin(j*26+i*61))))
 }
 }
 const office=(x,z,wid,dep,hgt,c=P,top=I)=>{
 let y=-H+.12;
 b(x,y,z,wid,hgt,dep,c);roof(out,x,y+hgt-.12,z,wid,dep,hgt*.12,top);
 let count=Math.min(36,Math.max(5,Math.round(wid/5)));
 for(let i=0;i<count;i++){
 let u=x+wid*((i+.5)/count-.5);
 for(let s of sides){
 defer(0,12,()=>b(u,y+hgt*.24,z+s*dep*.5,wid/count*.647,hgt*.54,.39,G,'glass'))
 defer(2,24,()=>{b(u,y+hgt*.24,z+s*(dep*.5+.19),.156,hgt*.54,.12,Q);b(u,y+hgt*.49,z+s*(dep*.5+.19),wid/count*.675,.18,.17,Q)})
 }
 }
 };

b(-701,-10,9,48,11.72,19.72,A,'base');for(let j=0;j<4;j++)b(-714+j*8.9,1,10,2.1,3.71,2.6,Q)

 // Crest edging, gate operating frames and the rhythm of the concrete lifts.
 const railTone=C('655d48'),qPoint=pt;
 const lower=-.26,pitch=toe;
 const lay=(cost,phase,build)=>defer(phase,cost,build);
 const numPosts=Math.min([11,22,64,151][d],Math.ceil(L/3.1));
 if(d){
  for(let side of sides)lay(8*path.length,0,()=>ribbon(out,path,'steel',.163,side*w*.482,.863,.942,railTone));
  const gateLeft=start;
  for(let k=0;k<m;k++){
   const center=gateLeft+(k+.5)*bay;
   for(const s of sides)lay(36,1,()=>{
    const z=w*.47,top=2.43;
    beam(out,'steel',qPoint(center+s*.433*bay,.791,z),qPoint(center+s*.433*bay,top,z),.205,.181,railTone);
    beam(out,'steel',qPoint(center+s*.433*bay,top,z),qPoint(center,top,z),.317,.251,railTone);
    beam(out,'steel',qPoint(center+s*.401*bay,top,z),qPoint(center+s*.061*bay,.991,z),.128,.164,railTone);
   })
  }
  for(let i=0;i<numPosts;i++){
   const x=L*((i+.5)/numPosts-.5);
   for(let s of sides)lay(12,2,()=>b(...qPoint(x,.079,s*w*.482),.17,.947,.17,railTone,'steel'))
  }
  if(d>1)for(let i=1;i<numPosts;i++)lay(12,2,()=>{
    const x=L*(i/numPosts-.5)
    beam(out,'steel',qPoint(x,.114,-.455*w),qPoint(x,.114,.455*w),.098,.086,railTone)
  })
 }
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
