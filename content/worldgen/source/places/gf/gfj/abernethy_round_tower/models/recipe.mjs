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
  "id": "abernethy_round_tower",
  "title": "Abernethy Round Tower",
  "description": "Abernethy's 22.5 m sandstone shaft with a small upper gallery and narrow openings.",
  "anchor": [
    -3.3117638,
    56.33293263
  ],
  "heading": 63,
  "estimates": [
    "Offset from the story by 1 m east and 7.5 m south using the mapped reference. Local X heads 63 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/abernethy-round-tower-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Abernethy Round Tower article coordinate -3.31178,56.333. Abernethy's 22.5 m sandstone shaft with a small upper gallery and narrow openings. The article gives 22.5 m height."
    },
    {
      "url": "https://en.wikipedia.org/?curid=55446172",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Abernethy Round Tower."
    },
    {
      "url": "https://www.openstreetmap.org/way/837822843",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185209911675, building bounds -1, 5, 3, 10 m in local east and south offsets from story."
    }
  ]
};
const form={"r":2.285,"h":22.5,"q":1.98,"c":"a68763","floors":1,"kind":"round"};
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

 const battlements=(x,z,w,t,y,c)=>{
 for(let s of sides){
 b(x,y-.26,z+s*(t*.5-.15),w,.81,.57,c,'stone');b(x+s*(w*.5-.16),y-.25,z,.57,.815,t,c,'stone')
 for(let i=0;i<=w/1.71;i++)defer(0,12,()=>b(x-w*.5+.35+i*1.64,y+.51,z+s*(t*.5-.15),.89,.72,.63,c,'stone'))
 for(let i=1;i<t/1.61-.3;i++)defer(0,12,()=>b(x+s*(w*.5-.15),y+.51,z-t*.5+i*1.61,.63,.72,.87,c,'stone'))
 }
 };
 const turret=(x,z,r,foot,y,c,cap=0,slate=I)=>{
 let n=[8,14,24,36][d];
 l(x,z,[[foot-.21,r*.78],[foot+.93,r],[y-.48,r],[y-.32,r*1.11],[y,r*1.12]],c,'stone',n)
 if(cap)l(x,z,[[y-.054,r*1.19],[y+.18,r*1.22],[y+cap,.098]],slate,'roof',n)
 else for(let i=0;i<8;i++){let a=i*tau/8;defer(0,12,()=>b(x+r*.976*cos(a),y-.08,z+r*.976*sin(a),r*.46,r*.39,r*.45,c,'stone'))}
 for(let s of sides)for(let j=1;j<(y-foot-.5)/3;j++){
 defer(1,24,()=>{b(x,y-j*3,z+s*r,.42,1.19,.38,K,'glass');b(x+s*r,y-j*3,z,.32,1.21,.44,K,'glass')})
 }
 if(d)for(let j=0;j<=3;j++)defer(2,4*n,()=>l(x,z,[[y-.49-j*.177,r*1.055],[y-.41-j*.177,r*1.058]],shade(c,.78),'stone',n))
 if(d>=2){
 let M=Math.max(12,Math.round(r*tau/.48)),J=Math.ceil((y-foot)/.31);
 for(let j=1;j<J;j++)defer(6,M*12,()=>{for(let i=0;i<M;i++){
 let a=(i+(j%2)*.5)*tau/M,b0=a+.967*tau/M,Y=foot+(y-foot)*(j+.5)/J;
 f(x+r*cos(a),Y,z+r*sin(a),x+r*cos(b0),Y,z+r*sin(b0),.115,(y-foot)/J-.018,shade(c,.86+.139*cos(i*58+j*11)),'stone')
 }})
 }
 };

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
{
 const {r,h,q,c,floors,kind}=form,n=[12,20,32,52][d],color=C(c),broch=kind==='broch',R=y=>r+(q-r)*(y/h)-(broch?.63*sin(Math.PI*y/h):0);
 const steps=broch?[3,6,12,22][d]:1;
 const at=(y,a,v=0)=>[cos(a)*(R(y)+v),y,sin(a)*(R(y)+v)];
 const wall=(a,v,y,Y,u1,u2)=>{
 let p=at(y,a,u1),q=at(y,v,u1),r=at(Y,v,u1),s=at(Y,a,u1),P=at(y,a,u2),Q=at(y,v,u2),R=at(Y,v,u2),S=at(Y,a,u2);
 for(let points of [[p,s,r,q],[P,Q,R,S],[p,q,Q,P],[s,S,R,r]])quad4(out,'stone',...points,color)
 };
 for(let i=0;i<n;i++){
 let a=tau*i/n,v=tau*(i+1)/n,thick=broch?2.85:kind==='cow'?1.77:1.03;
 let low=-.19;
 for(let j=0;j<steps;j++)wall(a,v,low+(h-low)*j/steps,low+(h-low)*(j+1)/steps,0,-thick);
 if(!broch){
 for(let j=0;j<floors;j++){
 let y=(j+.6)*h/floors;
 if(i%Math.ceil(n/4))continue;
 let u=tau*i/n;
 let pos=at(y,u,.017),w=kind==='round'?.85:.4;
 defer(0,12,()=>b(pos[0],y-.74,pos[2],w,1.43,w,K,'glass'))
 defer(2,24,()=>{for(let k of sides)b(pos[0],y+.72*k,pos[2],w+.23,.139,w+.19,P,'stone')})
 }
 }
 }
  const clock=(x,y,z,r)=>{
 let m=d?[0,18,36,60][d]:10;
 for(let i=0;i<m;i++){
 const P=(u,v)=>[x+v*cos(u*tau/m),y+v*sin(u*tau/m),z];
 beam(out,'steel',P(i,r),P(i+1,r),.22,.18,I);
 if(d)defer(1,12,()=>beam(out,'steel',P(i,r*.08),P(i,r*.934),.086,6.3*r/m,cream))
 }
 for(let a of [.97,3.7])f(x,y,z+.124,x+cos(a)*r*.72,y+sin(a)*r*.72,z+.124,.119,.104,K)
 if(d)for(let i=0;i<12;i++){
 let a=i*tau/12;defer(2,12,()=>f(x+cos(a)*.73*r,y+sin(a)*.73*r,z+.121,x+cos(a)*.91*r,y+sin(a)*.91*r,z+.121,.091,.092,K))
 }
 };

 clock(0,14.49,2.22,.85);
 if(kind==='round'){
 l(0,0,[[h-.28,q+.15],[h+.073,q+.18]],A,'stone',n);
 for(let i=0;i<10;i++)b(q*.91*cos(i*tau/10),h-.08,q*.91*sin(i*tau/10),.46,.49,.47,A,'stone')
 b(0,.26,r,1.14,2.21,.37,K)
 }
 if(kind==='cow'){
 turret(4.47,-2.68,1.57,0,h-.42,B);
 b(0,.01,r-.038,1.72,2.6,.45,K)
 for(let i=0;i<8;i++){let a=tau*i/8;defer(0,12,()=>b(q*.906*cos(a),h-.19,q*.906*sin(a),1.11,.41+.24*cos(a*4),1.24,color,'stone'))}
 }
 if(broch){
 b(0,.005,r-.31,1.49,1.94,.967,K);b(0,1.92,r-.21,2.18,.47,.86,P,'stone');
 for(let j=0;j<58;j++)defer(2,12,()=>{let a=tau*j/58;f(3*cos(a),.2*j,3*sin(a),4.3*cos(a),.2*j,4.3*sin(a),.44,.24,S,'stone')})
 }

 for(let i=0;i<n;i++){
 const a=tau*i/n,v=a+tau/n;
 defer(0,12,()=>f(q*cos(a),h-.121,q*sin(a),q*cos(v),h-.121,q*sin(v),.294,.207+.087*cos(a*5),color,'stone'))
 if(d>1)for(let j=0;j<3;j++){
 const y=(j+.21)*h/3;
 defer(2,12,()=>f(R(y)*cos(a),y,R(y)*sin(a),R(y)*cos(v),y,R(y)*sin(v),.161,.085,C('786553'),'stone'))
 }
 }
 fill();
 clad(.07,h,R,0,'stone',()=>color,124,127);if(d===1)for(let i=0;i<40&&room(68);i++){let y=.3+i*.528;l(0,0,[[y,R(y)+.034],[y+.046,R(y)+.038]],shade(color,.78),'stone',17)}
}
 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
