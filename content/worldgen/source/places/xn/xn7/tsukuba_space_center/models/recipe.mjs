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
  "id": "tsukuba_space_center",
  "title": "Tsukuba Space Center",
  "description": "Tsukuba's full-size H-II on display horizontally, with orange main cylinder, white nose and parallel flank boosters.",
  "anchor": [
    140.13002782,
    36.06559812
  ],
  "heading": -45,
  "estimates": [
    "Offset from the story by 20 m east and 20 m south using the mapped reference. Local X heads -45 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tsukuba-space-center-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Tsukuba Space Center article coordinate 140.12980555555555,36.065777777777775. The story locates a 50 m H-II on its side in the entrance plaza. Use the approximate local plaza and its alignment, with generic supports."
    },
    {
      "url": "https://en.wikipedia.org/?curid=28398349",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Tsukuba Space Center."
    },
    {
      "url": "https://www.openstreetmap.org/way/381203338",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184753292170, building bounds -46, 16, -3, 54 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/381203339",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184753292171, building bounds -27, -34, 36, 24 m in local east and south offsets from story."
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
 const hall=(x,z,w,t,e,levels=2,c=B,top=I,rise=Math.min(2.9,.25*Math.min(w,t)),opt='')=>{
 const metal=opt.includes('metal'),hip=opt.includes('hip'),plain=opt.includes('plain'),gable=!hip&&rise>0;
 const off=rise?.28:.12,axis=w>=t,W0=axis?w:t,T0=axis?t:w;
 const slot=opt.includes('stone')?'stone':metal?'steel':'wall',edge=c===W?A:c===B?P:c===K?S:W;
 b(x,-.28,z,w,e+.28,t,c,slot)
 if(!rise)b(x,e-.029,z,w+.3,.32,t+.3,top,'roof')
 else roof(out,x,e-.068,z,w,t,rise,top,hip?Math.min(W0*.41,T0*.42):0,axis)
 const wide=axis?x:z;
 const slope=(u,y,v,u1,y1,v1,a,h,c,slot='roof')=>axis?f(x+u,y,z+v,x+u1,y1,z+v1,a,h,c,slot):f(x+v,y,z+u,x+v1,y1,z+u1,a,h,c,slot)
 defer(0,24,()=>{b(x,-.26,z,w+.264,.73,t+.264,S,'base');b(x,e-.24,z,w+.21,.21,t+.21,edge,'steel')})
 const cw=levels>0?Math.min(4.2,e/levels):2.9;
 for(let side=0;side<2;side++){
 let dir=side===0,width=dir?w:t,dep=dir?t:w;
 let bays=plain?0:Math.max(1,Math.min(32,Math.round(width/(metal?6.78:3.34)))), story=e/Math.max(1,levels);
 const dx=width/bays;
 for(let sign of sides){
 const face=(u,y,q,a,h,v,c,slot='steel')=>dir?b(x+u,y,z+sign*(dep/2+q),a,h,v,c,slot):b(x+sign*(dep/2+q),y,z+u,v,h,a,c,slot)
 const brace=(u,y,v,u1,y1,v1,a,h,c,m='steel')=>dir?f(x+u,y,z+sign*(dep/2+v),x+u1,y1,z+sign*(dep/2+v1),a,h,c,m):f(x+sign*(dep/2+v),y,z+u,x+sign*(dep/2+v1),y1,z+u1,a,h,c,m)
 if(!plain)for(let i=0;i<bays;i++){
 let u=-width/2+(i+.5)*dx,win=dx*(metal?.736:opt.includes('glass')?.899:.526),h=Math.min(story*.64,metal?4.7:2.81),door=dir&&i===Math.floor(bays/2)&&sign===1;
 for(let j=0;j<levels;j++){
 let y=j*story+Math.min(2,(story-h)*.51),entrance=door&&j===0;
 if(entrance){
 let D=Math.min(story*.84,5.1),dw=dx*(metal?.86:.67);
 defer(0,24,()=>{face(u,.033,.053,dw,D,.26,metal?S:oak);face(u,D,.141,dw+.41,.22,.61,edge)})
 defer(1,48,()=>{for(let s of sides)face(u+s*(dw*.5+.113),.12,.037,.19,D,.37,edge);face(u,.027,.45,dw+.79,.21,1.13,A);face(u,.076,.19,.087,D-.12,.094,K)})
 if(d>1)defer(5,144,()=>{for(let k=0;k<10;k++)face(u+(k-4.5)*dw*.094,.249,.195,dw*.083,D-.36,.048,metal?S:T);
 for(let s of sides)face(u+.24*s,1.04,.249,.067,.37,.089,Y)})
 continue;
 }
 if(!d){
  if(i===0)defer(1,12,()=>face(0,y,.021,width*.928,h,.157,G,'glass'))
  continue;
 }
 defer(1,12,()=>face(u,y,.039,win,h,.194,G,'glass'))
 if(d>1){
 defer(2,24,()=>{face(u,y-.145,.06,win+.31,.145,.352,edge);face(u,y+h,.053,win+.25,.171,.347,edge)})
 defer(3,48,()=>{for(let k of sides)face(u+(win*.5+.068)*k,y,.048,.129,h,.304,edge);face(u,y,.147,.064,h,.068,edge);face(u,y+h*.54,.146,win,.064,.068,edge)})
 }
 if(d===3){
  defer(5,60,()=>{for(let k of sides){face(u+k*win*.24,y,.147,.032,h,.052,edge);face(u,y+h*(.506+k*.245),.145,win,.031,.053,edge)}face(u,y-.21,.039,win+.14,.081,.29,edge)})
  if(opt.includes('arch'))defer(5,96,()=>{for(let k=0;k<8;k++){
   let theta=tau*k/16,g=tau*(k+1)/16;
   brace(u+win*.53*cos(theta),y+h+.38*sin(theta),.165,u+win*.53*cos(g),y+h+.38*sin(g),.165,.138,.18,edge)
  }})
 }
 }
 if(d&&i>0)defer(3,12,()=>face(u-dx*.5,.25,.042,metal?.24:.196,e-.41,.27,shade(c,.828)))
 }
 if(d)for(let s of sides)defer(2,24,()=>{face(s*(width/2-.23),.27,.078,.38,e-.37,.213,edge);face(s*(width/2-.57),.19,.179,.113,e-.34,.125,I)})
 if(d>=2)for(let i=1;i<levels;i++)defer(3,12,()=>face(0,i*story,.026,width-.18,.141,.23,shade(edge,.92)))
 if(d===3){
 let nx=Math.ceil(width/(metal?.62:1.12)),ny=Math.ceil(e/(metal?1.02:.46));
 for(let j=0;j<ny;j++)defer(7,12*nx,()=>{for(let k=0;k<nx;k++)face((k+.5)*width/nx-width/2,j*e/ny+.02,.02,width/nx-.024,e/ny-.037,.062,shade(c,.92+.071*sin(k*30+j*13)),slot)})
 }
 }
 }
 if(d>=1){
 for(let s of sides){
 defer(2,12,()=>slope(-W0*.5-off,e+.018,s*(T0*.5+off),W0*.5+off,e+.018,s*(T0*.5+off),.12,.13,S,'steel'))
 if(rise){
 let cols=Math.ceil(W0/(d===1?1.64:d===2?.88:.43));
 for(let i=0;i<cols;i++){
 let u=(i+.5)*W0/cols-W0/2,end=hip?Math.min(1,(W0*.5+.24-Math.abs(u))/Math.min(W0*.41,T0*.42)):1;
 defer(4,12,()=>slope(u,e+.115,s*(T0*.5+.275),u,e+.113+(rise-.17)*end,s*((T0*.5+.275)*(1-end)+.074*end),.063,.081,shade(top,.82)))
 }
 if(d===3&&rise>.26){
 let rows=Math.ceil(T0/(metal?1.91:.75));
 for(let i=1;i<rows;i++){let u=i/rows,v=(T0*.5+.29)*(1-u)+.078*u,y=e+.119+(rise-.17)*u,r=W0*.5+.27-(hip?Math.min(W0*.41,T0*.42)*u:0);
 defer(4,12,()=>slope(-r,y,v*s,r,y,v*s,.054,.061,shade(top,1.12)))}
 }
 }else{
 defer(2,12,()=>slope(-W0*.5,e+.31,T0*.49*s,W0*.5,e+.31,T0*.49*s,.28,.266,edge))
 if(d>1)for(let k=0;k<Math.min(W0/2,44);k++)defer(4,12,()=>slope(k*2-W0*.5,e+.306,0,k*2-W0*.5,e+.306,s*T0*.48,.041,.049,shade(top,.86)))
 }
 }
 }
 };
 const stack=(x,z,h,r,c=B,a=.65)=>{
 let n=[8,14,24,40][d]
 l(x,z,[[-.49,r],[h-.4,r*a],[h,r*a*1.08]],c,'wall',n)
 defer(0,4*n,()=>l(x,z,[[h-.155,r*a*1.036],[h+.019,r*a*.97]],K,'steel',n))
 if(d){
 for(let i=0;i<5;i++){let t=(i+1)/5.25,r0=r*(1+(a-1)*t)+.065;defer(2,4*n,()=>l(x,z,[[h*t,r0],[h*t+.11,r0]],I,'steel',n))}
 defer(1,12,()=>b(x,-.36,z,r*2.28,h*.13,r*2.28,S,'base'))
 if(d===3)for(let j=1;j<h/.48;j++){let y=j*.48,r0=r*(1+(a-1)*y/h)+.026;defer(6,68,()=>l(x,z,[[y,r0],[y+.033,r0]],shade(c,.78),'wall',17))}
 }
 };
 const kiln=(x,z,h,w,c=I)=>{
 const r=w*.694;
 l(x,z,[[h-.34,r],[h+w*.35,r*.24],[h+w*.45,r*.25]],c,'roof',4,Math.PI/4);
 l(x,z,[[h+w*.43,r*.33],[h+w*.49,r*.33],[h+w*.62,.063]],c,'roof',4,Math.PI/4);
 if(d)for(let s of sides){defer(1,24,()=>{b(x+.13*w*s,h+w*.32,z,.16,w*.154,w*.31,W);b(x,h+w*.32,z+.13*w*s,w*.31,w*.154,.16,W)})
 if(d>1)for(let i=1;i<=6;i++){let u=i/7,y=h+w*.35*u-.34+.34*u,q=w*(.49-.37*u);defer(4,24,()=>{b(x+q*s,y,z,.17,.12,q*2,A);b(x,y,z+q*s,q*2,.12,.17,A)})}
 }
 };

 // H-II public visitor display in Rocket Square. Rotate complete lathe rings around Z.
 const writer0=out;
 const mapVert=fn=>(slot,ref,p,n,...a)=>{
 let pts=p.map(([x,y,z])=>[y-25,4.05-x,z]);
 fn(slot,ref,pts,[n[1],-n[0],n[2]],...a)};
 const sideways={addTriangle:mapVert(out.addTriangle),addQuad:mapVert(out.addQuad),addConvexPolygon:mapVert(out.addConvexPolygon)};
 const tank=(z,prof,col,n=[10,18,36,68][d])=>lathe(sideways,'steel',[0,z],prof.map(([x,r])=>[x,r,r]),n,col,{capBottom:true});
 let orange=C('dc8137');
 tank(0,[[0,1.47],[1.26,2.01],[27.44,2.02]],orange);
 tank(0,[[27.43,2.06],[39,2.08],[41.25,2.27],[46.05,2.28],[48.86,1.42],[50,.16]],W);
 for(let s of sides){
 tank(s*2.92,[[.2,.87],[1.34,.91],[20.5,.92],[22.9,.13]],W)
 tank(s*2.92,[[.17,.92],[1.58,.97]],K)
 b(s*16,-.27,0,1.38,2.77,4.22,A,'base');
 for(let v of sides){
 b(s*16,2.21,1.79*v,1.436,1.48,.803,C("214b7c"),'steel')
 defer(1,12,()=>f(s*16,.21,1.92*v,s*16,2.08,.41*v,.241,.26,I))
 }
 }
 b(0,-.19,0,54,.27,10.1,Q,'base')
 for(let [x,r,w,col] of [[1.48,2.09,2.76,W],[5.22,2.065,.65,I],[22.84,2.061,1.76,W],[27.89,2.13,.76,K],[41.67,2.31,.33,orange]])tank(0,[[x,r],[x+w,r]],col)
 for(let i=0;i<91;i++)defer(3,140,()=>tank(0,[[5.96+i*.178,2.046],[6.01+i*.178,2.046]],shade(orange,.86),34))
 for(let i=0;i<30;i++){let t=tau*i/30;
 defer(1,12,()=>f(-18.9,4.05+2.01*cos(t),2.01*sin(t),-2.28,4.05+2.01*cos(t),2.01*sin(t),.061,.062,shade(orange,.81)));
 for(let j=0;j<3;j++)defer(2,12,()=>f(5.71+2.55*j,4.05+2.076*cos(t),2.076*sin(t),8.13+2.55*j,4.05+2.076*cos(t),2.076*sin(t),.044,.043,A))
 }
 for(let i=-12;i<=12;i++)for(let s of sides){bGate(i,s)}
 function bGate(i,s){
 defer(1,12,()=>b(i*2,.024,s*4.69,.066,1.12,.065,I,'steel'))
 if(i<12)for(let y of [.4,.8,1.17])defer(2,12,()=>b(1+i*2,y,s*4.69,2,.053,.06,I,'steel'))
 if(d>1)defer(5,12,()=>b(2*i,.086,4.69*s,.118,.13,.121,S,'steel'))
 }
 if(d>1)for(let j=0;j<17;j++)defer(6,12*71,()=>{for(let i=0;i<71;i++)b(i*.75-26.25,.075,(j-8)*.58,.739,.04,.571,shade(Q,.94+.084*sin(i*78+j*23)),'base')})

 
  function exteriorDetails(){
    tank(0,[[18.824,2.035],[24.18,2.054]],C('d7be83'))
for(let j=0;j<14;j++)defer(2,172,()=>tank(0,[[18.9+j*.371,2.093],[18.967+j*.371,2.094]],C('ab8a59'),38))
for(let s of sides)for(let t of sides){
 defer(0,12,()=>f(16.293,4.032+.386*t,2.237*s,21.093,4.032+.386*t,2.237*s,.106,.244,R))
 defer(0,12,()=>f(21.027,4.032+.386*t,2.245*s,23.703,4.032+.286*t,1.507*s,.099,.184,R))
}
for(let x of [-7,5])defer(1,36,()=>{b(x,-.199,0,1.17,2.297,4.019,A,'base');for(let k of sides)f(x,2.045,1.02*k,x,3.71,2.192*k,.475,.663,C('214b7c'))})
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
