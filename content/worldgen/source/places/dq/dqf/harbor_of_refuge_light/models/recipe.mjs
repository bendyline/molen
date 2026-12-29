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
  "id": "harbor_of_refuge_light",
  "title": "Harbor of Refuge Light",
  "anchor": [
    -75.0923785,
    38.814524
  ],
  "heading": -63.435,
  "description": "Black caisson supporting a white iron watch house.",
  "sources": [
    {
      "url": "https://qualla.com/a/harbor-of-refuge-light-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -75.09238888888889, 38.814611111111105."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1382088289",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "Harbor of Refuge Light identification and published description. Reference for tower form. Interpret total height at approximately 23.16 m, including the lantern. Published focal heights and tower dimensions may differ."
    },
    {
      "url": "https://www.openstreetmap.org/way/1002025451",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Plan centre and envelope. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Harbor_of_Refuge_lighthouse_USACE_2011-12-14.jpg",
      "license": "Public domain",
      "creator": "U.S. Army Corps of Engineers, photographer not specified",
      "facts": "Black caisson supporting a white iron watch house. Approximate exterior interpretation, including inferred details."
    }
  ],
  "estimates": [
    "Centre on the 15.7 × 14.8 m map envelope, allowing for tile rounding. Local X runs -63.435° clockwise from east. Unrecorded orientation is approximate.",
    "Use a 23.16 m overall study with base radius 6.72 m. Estimate dimensions not reported for the selected tower, interpolate the taper and space fittings evenly. Service rooms, doors, colours and course spacing are indicative."
  ],
  "orientationPolicy": "approximate-visualization",
  "footprint": [
    13.44,
    13.44
  ]
};
const form={"height":23.16,"radius":6.72,"neck":3.33,"paint":"kww","lantern":"k","facets":0,"k":"","iron":true,"deck":true};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('af9c88'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // Tapered cladding blocks. Separate faces leave recessed mortar joints between adjacent courses.
 const clad=(y0,y1,R,F,material,palette,maxRows=99,maxCols=72,cap=limit)=>{
 const target=Math.min(cap,limit)-used;if(target<12*12)return;
 const height=y1-y0,rf=F||12,run=tau*R((y0+y1)*.5)
 const rows=Math.min(maxRows,Math.floor(Math.sqrt(target*height/(6*run))));
 if(rows<2)return;
 let cols=Math.min(Math.floor(target/12/rows),maxCols);
 if(F)cols=F*Math.floor(cols/F)
 if(cols<rf)return;
 const point=(i,y,dep)=>{let a=tau*i/cols+(F?Math.PI/F:0),w=F?tau/F:1;
 const j=(i*F/cols)%1;
 const r=(F?R(y)*cos(w/2)/cos((j-.5)*w):R(y))+dep;
 return [r*cos(a),y,r*sin(a)]};
 const emit=(a,b,c,d,C)=>quad4(out,material,a,b,c,d,C);
 const rise=height/rows,thick=Math.min(.057,.12*rise),gap=Math.min(.018,.027*rise);
 for(let k=0;k<rows;k++){
 let low=y0+k*rise+gap,high=low+rise-gap*2;
 let tone=palette((low+high)/2);
 for(let j=0;j<cols;j++){
 let u=j+(F?0:k%2*.5)+.012,v=u+.976;
 let outY=thick*(.95+.12*cos(j*1.83+k*17)),inner=-thick-.042;
 let A=point(u,low,outY),B=point(v,low,outY),C=point(v,high,outY),D=point(u,high,outY);
 let E=point(u,low,inner),F0=point(v,low,inner),G=point(v,high,inner),I=point(u,high,inner);
 const c=tone.map(t=>t*(.956+.038*sin(k*68+j*5.85)));
 emit(A,D,C,B,c);emit(E,F0,G,I,c);emit(E,A,B,F0,c);emit(I,G,C,D,c);emit(E,I,D,A,c);emit(B,C,G,F0,c)
 }
 }
 }

 const {height:H,radius:r,neck:q,paint,lantern,facets:F,k,house,annex,platform,iron}=form;
 const colors={w:W,k:K,g:S,s:A,r:R,b:B,t:T,y:Y,m:C('557e73'),o:C('eddbb1')};
 const cap=colors[lantern],n=F||[12,24,44,72][d],start=house?house[2]-.35:0;
 const h=H-(k==='open'?1.12:k==='post'?1.78:Math.min(H*.273,5.65)), y0=start-.38, R0=Math.min(2.17,q*.78),R1=q*(F===4?.88:1)+.76;
 const a=(h-y0)/paint.length, radius=y=>r+(q-r)*(y-y0)/(h-y0);
 const rot=n===3?Math.PI/6:Math.PI/n,mm=[8,16,32,48][d];
 const ring=(y,r1,t,c,slot='steel',j=mm)=>l(0,0,[[y,r1],[y+t,r1]],c,slot,j,Math.PI/j);
 const hall=(x,z,w,t,e,c,top=k==='hut'?R:I)=>{
 b(x,-.46,z,w,e+.46,t,c);
 const rise=Math.min(2,t*.26),inset=Math.min(t*.36,w*.31);
 roof(out,x,e-.05,z,w,t,rise,top,inset);
 if(!d)return;
 b(x,-.025,z,w+.27,.32,t+.25,S,'base');b(x+w*.31,e-.05,z,.69,2.52,.69,B);
 b(x+w*.31,e+2.28,z,.85,.21,.86,A);
 for(const s of sides){
 let m=Math.max(1,Math.floor(w/2.68)),R=Math.max(1,Math.round(e/3.36));
 for(let i=0;i<m;i++)for(let j=0;j<R;j++){
 const u=x+(i+.5)*w/m-w/2,y=.74+e*j/R,v=z+s*t/2;
 if(!room(84))continue;
 if(i===Math.floor(m/2)&&!j&&s>0){b(u,0,v,1.12,2.39,.17,T);b(u,2.31,v,1.52,.22,.62,P)}else{
 b(u,y,v,1.09,1.46,.12,G,'glass');if(d>1){b(u,y-.09,v,1.24,.12,.25,W);b(u,y,v,.07,1.51,.17,W);
 b(u,y+.69,v,1.1,.071,.17,W);for(let t of sides)b(u+.575*t,y,v,.086,1.46,.2,W)}
 }
 }
 if(d>1&&room(1200)){
 b(x,e-.08,z+s*(t*.5+.25),w+.7,.17,.19,A,'steel')
 for(let i=1;i<=Math.ceil(w/.64);i++){let u=(i/(Math.ceil(w/.64)+1)-.5)*w,frac=Math.min(1,(w*.5+.22-Math.abs(u))/inset);
 f(x+u,e+.108,z+s*(t*.5+.29),x+u,e+.108+(rise-.17)*frac,z+s*((t*.5+.29)*(1-frac)+.078*frac),.047,.067,top,'roof')}
 }
 }
 };
 if(house)hall(0,0,...house,W);
 if(annex)hall(...annex,k==='stone'?B:W);
 if(platform){
 l(0,0,[[-2.6,platform*1.28],[.08,platform],[.31,platform*.85]],I,'base',d?16:9);
 if(d>1)for(let i=0;i<32;i++){let t=tau*i/32,v=platform*(.91+.08*cos(i*41));l(v*cos(t),v*sin(t),[[-1,1.27],[.41+.19*sin(i),.6]],i%3?A:I,'stone',6)}
 }
 const axis=F?cos(Math.PI/F):cos(Math.PI/n),cw=y=>colors[paint[Math.max(0,Math.min(paint.length-1,Math.floor((y-y0)/a)))]];
 const skeletal=k==='skeletal'||k==='cage';
 if(!skeletal){
 for(let i=0;i<paint.length;i++){
 const y=y0+i*a;
 l(0,0,[[y,radius(y)],[y+a,radius(y+a)]],colors[paint[i]],'wall',n,rot);
 }
 if(!house)ring(-.24,r+.17,.52,colors[paint[0]],'base',n);
 }else{
 const top=k==='cage'?h*.54:h,cols=form.cols||4,L=[1,3,5,6][d],color=colors[paint[0]];
 if(k==='cage')ring(top-.1,q,h-top+.26,W,'wall');
 else ring(-.12,.87,top+.3,color,'wall')
 const leg=(j,t)=>{let b=tau*(j+.5)/cols,rad=(r*(1-t)+q*t);return [rad*cos(b),-.23+t*(top+.3),rad*sin(b)]}
 for(let j=0;j<cols;j++){
 f(...leg(j,0),...leg(j,1),.24,.24,color);
 let [x,y,z]=leg(j,0);b(x,-.35,z,.69,.72,.69,A,'base')
 for(let i=0;i<L;i++){
 f(...leg(j,(i+1)/L),...leg(j+1,(i+1)/L),.128,.128,color)
 f(...leg(j,i/L),...leg(j+1,(i+1)/L),.126,.126,color);
 if(d)f(...leg(j,(i+1)/L),...leg(j+1,i/L),.115,.115,color);
 if(d>1)f(...leg(j,.5/L+i/L),...leg(j+1,.5/L+i/L),.061,.061,color)
 }
 }
 if(d>1)for(let k=0;k<Math.floor(top/.31)&&room(1900);k++){let t=k*.29,a=k*.25;f(.77*cos(a),t,.77*sin(a),1.39*cos(a),t,1.39*sin(a),.34,.096,A)}
 }
 const hd=H-h,open=k==='open'||k==='post';
 l(0,0,[[h-.64,q-.12],[h,R1],[h+.19,R1]],form.gallery?colors[form.gallery]:cap,'steel',mm);
 if(!open){
 ring(h+.14,R0,hd*.265,cap);
 ring(h+.259*hd,R0*.96,.424*hd,C('597887'),'glass');
 l(0,0,[[h+hd*.67,R0*1.11],[h+hd*.73,R0*1.13],[h+hd*.89,R0*.51],[H-.04,R0*.11]],cap,'roof',mm);
 b(0,H-.13,0,.115,.38,.115,cap,'steel');
 }else if(k==='post'){ring(h+.19,.23,hd*.74,K);ring(H-.61,.29,.57,W,'glass')}

 for(let j=0;j<mm;j++){
 let a=tau*j/mm,t=a+tau/mm,x=7.4*cos(a),z=7.4*sin(a)
 b(x,7.53,z,.109,1.22,.107,I,'steel')
 f(x,8.71,z,7.4*cos(t),8.71,7.4*sin(t),.067,.066,I)
 if(d>1)b(7.07*cos(a),.03,7.07*sin(a),.21,7.22,.23,I,'steel')
 }
 const O=C("e3d4b2");
if(form.double) {
 const y=h-1.68,V=radius(y)+.81;
 ring(y,V,.21,W,'stone',mm)
 if(d)for(let j=0;j<mm;j++){
 const a=tau*j/mm,t=tau*(j+1)/mm
 f(V*cos(a),y+.16,V*sin(a),V*cos(a),y+1,V*sin(a),.057,.057,K)
 f(V*cos(a),y+1,V*sin(a),V*cos(t),y+1,V*sin(t),.055,.055,K)
 }
}
if(form.ribs)for(let j=0;j<form.ribs;j++){
 let a=tau*j/form.ribs,base=r*1.65
 f(base*cos(a),-.33,base*sin(a),q*cos(a),h-.1,q*sin(a),.52,.85,W,'wall')
 if(d)b(base*cos(a),-.34,base*sin(a),.91,.76,1.06,A,'base')
}
if(form.stripe)b(0,1,r*.703,4.81,h-2,.42,R)
if(k==='black')ring(-.43,r+.1,1.35,K,'base',n)
if(k==='ochre')ring(h-.79,q+.44,.65,Y,'stone',mm)
if(form.deck){
 ring(-2,r*1.05,H*.31+2,K,'base',mm)
 ring(H*.31,r*1.14,.4,K)
 if(H>32)b(-r*.98,H*.31,0,4.56,8,6.4,R)
}
if(form.ruins)for(let s of sides){
 b(s*6.14,-.4,0,.54,6.1,10,B)
 b(0,-.4,s*5,12,4.7,.52,B)
 b(s*6,0,4,1.44,8,1.52,B)
 if(d)for(let j=-5;j<=5;j++)b(j,4.21,s*5,.76,.17+.51*cos(j)**2,.56,T)
}
if(form.pier){
 b(-12,2.3,0,21,.39,1.87,I,'steel')
 for(let s of sides){
 b(-12,3.57,.83*s,21,.083,.087,K,'steel')
 for(let i=0;i<4;i++)b(-4-i*5,-1,.76*s,.23,3.3,.24,K,'steel')
 if(d)for(let i=0;i<21;i++)b(-2-i,2.6,.83*s,.059,1,.061,K,'steel')
 }
}
if(form.flat||form.court||form.arc){
 const [width,depth,y,x=0]=form.flat||form.court||form.arc,tint=form.court?O:W;
 b(x,-.38,0,width,y+.38,depth,tint)
 b(x,y-.05,0,width+.49,.31,depth+.49,A,'roof')
 for(let s of sides){
 b(x,y+.24,s*depth/2,width+.14,.57,.31,tint)
 b(x+s*width/2,y+.23,0,.33,.61,depth,tint)
 if(form.court)for(let t of sides)b(x+s*(width*.5-.87),y,t*(depth*.5-.87),1.87,1.89,1.87,tint)
 if(!d)continue
 let rows=Math.round(y/3.45),cols=Math.floor(width/2.7)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 const u=x+width*((i+.5)/cols-.5),z=s*depth/2,v=j*y/rows
 if(!room(94))continue
 b(u,v+.7,z,1.14,1.64,.18,G,'glass')
 if(d>1){
 b(u,v+.66,z,1.32,.13,.32,A);b(u,v+.69,z,.065,1.65,.24,tint)
 b(u,v+1.47,z,1.18,.072,.24,tint);b(u,v+2.34,z,1.4,.21,.35,A)
 }
 if(form.arc&&room(158)){
 b(u-1.26,0,z+s*1,.41,y,.48,W)
 b(u,y-.21,z+s*.65,3,.24,2.02,W)
 if(d>1)for(let j=0;j<8;j++){
 const p=j*Math.PI/8,t=p+Math.PI/8,V=y-1.54
 f(u+1.23*cos(p),V+1.23*sin(p),z+s,u+1.23*cos(t),V+1.23*sin(t),z+s,.45,.35,W,'wall')
 }
 }
 }
 }
}


 // Individual lens-frame feet, cap courses and access hardware.
 if(d>=2&&!open&&room(1900)){
 for(let i=0;i<12;i++){
 let t=tau*i/12,x=R0*.98*cos(t),z=R0*.98*sin(t);
 l(x,z,[[h+hd*.23,.102],[h+hd*.285,.092]],cap,'steel',d===2?5:10)
 }
 }
 const trim=k==='ochre'?Y:k==='hut'?R:cw(h-1);
 if(!skeletal&&!house){
 let z=radius(1.4)*axis;
 b(0,.08,z,1.09,2.14,.45,k==='black'?R:T);
 if(d&&room(72)){
 for(let s of sides)b(s*.669,.05,z,.205,2.28,.65,trim)
 b(0,2.28,z,1.72,.254,.73,trim);
 for(let i=0;i<3;i++)b(0,i*.095-.064,z+.46-i*.24,1.76-i*.11,.135,1.05,A,'stone')
 }
 if(d>1&&room(260)){
 for(let j=0;j<8;j++)b((j-3.5)*.123,.233,z+.236,.113,1.91,.037,T);
 for(let j of [.51,1.72])b(0,j,z+.263,.99,.072,.072,K,'steel')
 b(.37,1,z+.312,.076,.099,.134,Y,'steel')
 }
 }
 if(d&&room(336)&&!skeletal){
 let levels=Math.floor((h-start-.9)/3.42);
 for(let j=0;j<levels;j++){
 let y=start+1.24+j*3.42,z=radius(y+.56)*axis;
 for(let s of sides){
 if(j===0&&(s>0||annex))continue;
 if(!room(d>1?165:30))continue;
 let panel=(x,t,v,w,dy,q,c,m='steel')=>{let depth=s*(z+v);if(j%2)b(depth,y+t,x,q,dy,w,c,m);else b(x,y+t,depth,w,dy,q,c,m)}
 panel(0,0,.09,.72,1.16,.31,G,'glass');panel(0,-.14,.07,1.04,.16,.53,k==='ochre'?Y:A);
 if(d>1){
 for(let x of sides)panel(x*.428,0,.034,.13,1.19,.54,trim);
 panel(0,1.15,.03,1.02,.139,.59,trim)
 panel(0,0,.249,.048,1.17,.068,trim)
 for(let i of [.37,.77])panel(0,i,.249,.74,.053,.066,trim)
 if(d===3)for(let i of sides)panel(i*.191,0,.249,.017,1.144,.061,trim)
 }
 }
 }
 }
 // Guard rail, stanchions, brackets and lantern glazing.
 let N=[8,13,22,30][d],posts=0;
 while(N>=6&&(!room(N*[24,48,96,132][d])))N-=2;
 if(N>=6)for(let i=0;i<N;i++){
 let t=tau*i/N,v=t+tau/N,x=cos(t),z=sin(t),g=R1*.965;
 const arc=(r,y,w,c=cap,y2=y,r2=r)=>f(x*r,y,z*r,cos(v)*r2,y2,sin(v)*r2,w,w,c);
 arc(g,h+1.069,.067);b(x*g,h+.132,z*g,.063,.97,.064,cap,'steel');
 if(d){
 arc(g,h+.622,.047);
 if(!open)b(x*R0*.94,h+.248*hd,z*R0*.94,.09,hd*.44,.09,cap,'steel')
 }
 if(d>1){
 arc(g,h+.414,.045)
 if(!open){arc(R0*.967,h+.48*hd,.044);arc(R0*.947,h+.251*hd,.043,cap,h+.674*hd)}
 if(i%2===0)f(x*(q*.87),h-1.23,z*(q*.87),x*g,h+.083,z*g,.123,.124,cap)
 }
 if(d===3&&!open){
 arc(R0*1.117,h+.706*hd,.065);
 f(x*R0*1.097,h+hd*.73,z*R0*1.097,x*R0*.08,H-.014,z*R0*.08,.047,.05,cap)
 b(x*g,h+.21,z*g,.119,.186,.118,cap,'steel')
 }
 posts++;
 }
 if(!open&&room(mm*16)){
 ring(h+.257*hd-.068,R0*1.055,.117,cap)
 ring(h+.668*hd-.07,R0*1.12,.115,cap)
 l(0,0,[[H-.153,.135],[H+.146,.17],[H+.23,.09],[H+.561,.045]],cap,'steel',Math.max(6,mm/2))
 }
 if(d===3&&!open&&room(13600)){
  // Stepped cornice on the lantern curb and exposed plate bolts.
  for(let j of [.19,.219,.709])ring(h+j*hd,R0*(j>.5?1.126:1.035),.048,cap,'steel',72);
  for(let i=0;i<30;i++){
   let t=i*tau/30,x=R1*.965*cos(t),z=R1*.965*sin(t)
   l(x,z,[[h+.178,.12],[h+.231,.12],[h+.261,.081],[h+.311,.068]],cap,'steel',10)
   l(x,z,[[h+.958,.048],[h+1.082,.059],[h+1.111,.039]],cap,'steel',8)
   for(let j of [.283,.643])for(let s of sides){
    let u=t+s*.034,y=h+j*hd,a=R0*.938
    f(a*cos(u),y,a*sin(u),(a+.113)*cos(u),y,(a+.113)*sin(u),.033,.039,cap)
   }
  }
  for(let i=0;i<30;i++){
   let t=i*tau/30;f(.18*cos(t),H-.07,.18*sin(t),R0*.51*cos(t),h+hd*.89,R0*.51*sin(t),.049,.042,cap,'roof')
  }
 }

 // Woven gallery infill, collars and bolted foot plates, visible above the water.
 if(d>=2){
   const panels=d===3?30:22
   const g=R1*.965
   if(room(panels*36))for(let j=0;j<panels;j++){
     const u=j*tau/panels, v=(j+1)*tau/panels
     const X=g*cos(u),Z=g*sin(u)
     for(let m=0;m<3;m++){
       const y=h+.218+m*.196
       f(X,y,Z,g*cos(v),y+.194,g*sin(v),.016,.016,cap)
     }
   }
   if(room(panels*244))for(let j=0;j<panels;j++){
     const u=j*tau/panels
     const x=g*cos(u),z=g*sin(u)
     l(x,z,[[h+.173,.102],[h+.223,.102],[h+.274,.06],[h+.292,.055]],cap,'steel',14)
     for(const y of [h+.622,h+1.068])l(x,z,[[y-.049,.048],[y,.063],[y+.043,.046]],cap,'steel',13)
     for(const p of [-1,1])l(x+p*.074*sin(u),z-p*.074*cos(u),[[h+.214,.017],[h+.245,.017]],A,'steel',6)
   }
   if(!open && d===3 && room(5400)){
    // Copper ribs follow the two pitches of the lantern roof.
    for(let j=0;j<96;j++){
      const a=tau*j/96
      const rib=(y,r,Y,R)=>f(R0*r*cos(a),y,R0*r*sin(a),R0*R*cos(a),Y,R0*R*sin(a),.026,.024,cap,'roof')
      rib(h+hd*.73,1.132,h+hd*.89,.512)
      rib(h+hd*.89,.512,H-.04,.112)
      l(R0*1.097*cos(a),R0*1.097*sin(a),[[h+hd*.728,.021],[h+hd*.728+.068,.022]],A,'steel',7)
    }
   }
   if(d===3 && room(4100)){
     for(let j=0;j<96;j++){
       const t=j*tau/96
       const radii=[R1-.064,R1-.159]
       for(const rad of radii)l(rad*cos(t),rad*sin(t),[[h+.17,.022],[h+.218,.027]],A,'steel',6)
     }
   }
 }
 if(!skeletal&&d>0){
 // Number of courses follows the scale of brick, granite, cast plate or wooden sheathing.
 
 const rowCount=Math.ceil((h-y0)/(iron?.42:k==='brick'?.114:.14)),columnCount=Math.ceil(r*tau/(iron?.32:k==='brick'?.23:.25));
 if(iron&&room(8000)){
 let nr=Math.ceil(h/1.15);
 for(let j=1;j<nr;j++){
 let y=h*j/nr,v=radius(y);
 if(room(mm*4+260)){ring(y,v+.098,.105,cw(y),'steel',F||mm)
 if(d===3&&!F&&room(960))for(let i=0;i<18;i++){let a=i*tau/18;f(v*cos(a),y+.05,v*sin(a),(v+.173)*cos(a),y+.05,(v+.173)*sin(a),.054,.052,cw(y))}
 }
 }
 }
 if(d>1&&room(1840)){
 for(let j of [start+.43,h-.836])ring(j,radius(j)+.113,.164,cw(j),'steel',n)
 }
 if(room(480))clad(y0+.04,h-.37,radius,F,iron?'steel':'wall',cw,rowCount,columnCount)
 }else if(skeletal&&d>=2){
 const cols=form.cols||4,top=k==='cage'?h*.54:h;
 for(let i=0;i<cols;i++){
 let a=tau*(i+.5)/cols;
 for(let j=1;j<12;j++){
 let u=j/12,y=top*u,v=r*(1-u)+q*u,x=v*cos(a),z=v*sin(a)
 b(x,y,z,.34,.26,.34,colors[paint[0]],'steel')
 if(d===3)for(let p of sides)for(let q of sides)l(x+p*.082,z+q*.082,[[y+.242,.037],[y+.29,.037]],A,'steel',6)
 }
 }
 if(k!=='cage')clad(.04,h-.45,()=>.87,0,'steel',()=>colors[paint[0]],Math.ceil(h/.55),18)
 }


 if(d===3){
  // Gallery apron seams and narrow safety strips.
  for(let j=0;j<10 && room(1920);j++){
   let v=R1*(.91-j*.032)
   if(!open&&v<R0*1.18)break
   for(let i=0;i<160;i++){
    const a=i*tau/160,b=(i+1)*tau/160
    f(v*cos(a),h+.195,v*sin(a),v*cos(b),h+.195,v*sin(b),.014,.015,cap)
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
