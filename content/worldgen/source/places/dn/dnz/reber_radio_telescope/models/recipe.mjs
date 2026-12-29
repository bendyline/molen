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
  "id": "reber_radio_telescope",
  "title": "Reber Radio Telescope",
  "description": "Reber's homemade parabolic bowl, coppery radial rafters and paired arched timber support cradles.",
  "anchor": [
    -79.8179,
    38.4302
  ],
  "heading": 0,
  "estimates": [
    "Use the public story point as the approximate center. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/reber-radio-telescope-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Reber Radio Telescope article coordinate -79.8179,38.4302. The story describes the 72 rafters and arched tilt rails."
    },
    {
      "url": "https://en.wikipedia.org/?curid=13741306",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Reber Radio Telescope."
    },
    {
      "url": "https://en.wikipedia.org/wiki/Reber_Radio_Telescope",
      "license": "Wikimedia contributors CC BY-SA. Facts only.",
      "facts": "Present at Green Bank, diameter 9.58 m, focal length 6.1 m."
    }
  ]
};
const form={"r":4.79,"h":4.05,"tilt":0.097,"type":"reber"};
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

 const {r,h,tilt:angle,type}=form,gbt=type==='gbt',solar=type==='solar',antique=type==='reber';
 const n=solar?[10,16,26,42][d]:[16,28,48,72][d],rows=solar?[2,4,7,10][d]:[4,8,12,19][d];
 const radial=(x,z,t)=>{
 const R=gbt?1.1:1,ct=cos(t),st=sin(t),lens=antique?.196:gbt?.232:.278;
 const rotate=(u,y,v)=>[x+r*u,h+r*(ct*y-st*v),z+r*(st*y+ct*v)];
 const pole=(u,y,v,U,Y,V,w,c)=>beam(out,'steel',rotate(u,y,v),rotate(U,Y,V),w*r,w*r,c)
 const point=(j,i,off=0)=>{let w=j/rows,u=i*tau/n;return rotate(w*cos(u),w*w*lens+off,R*w*sin(u))};
 const call=(A,B,w,c)=>beam(out,'steel',A,B,w*r,w*r,c)
 const thick=gbt?.012:.023;
 const skin=(u,pts,c)=>u?quad4(out,'steel',...pts,c):tri(out,'steel',...pts.slice(1),c);
 for(let i=0;i<n;i++){
 for(let j=0;j<rows;j++){
 let layer=off=>[point(j,i,off),point(j,i+1,off),point(j+1,i+1,off),point(j+1,i,off)];
 skin(j,layer(0),C("acaea5"));
 let p=layer(-thick);skin(j,[p[1],p[0],p[3],p[2]],S)
 if(d>1){
 defer(2,12,()=>call(p[0],p[3],antique?.018:.011,antique?T:W))
 defer(3,12,()=>call(point(j+1,i,.002),point(j+1,i+1,.002),.004,S))
 }
 if(d===3&&!solar){
 const brace=(u,v)=>point(u,v,-thick-.13*(1-.91*u/rows));
 defer(4,24,()=>{call(brace(j,i),brace(j+1,i),.009,W);call(brace(j,i),p[3],.009,S)})
 if(j>1)defer(5,24,()=>{call(brace(j,i),brace(j,i+1),.008,S);call(brace(j,i),p[0],.008,W)})
 }
 }
 quad4(out,'steel',point(rows,i),point(rows,i+1),point(rows,i+1,-thick),point(rows,i,-thick),A);
 if(d>0||i%2===0)defer(0,12,()=>call(point(rows,i,-thick),rotate(0,-.22,0),solar?.026:.019,S))
 if(d>0)defer(1,12,()=>call(point(rows,i),point(rows,i+1),.023,W))
 }
 if(gbt){
 for(let s of sides){
 pole(.3*s,.17,-.94,.081*s,1.28,-.79,.061,W);
 pole(.26*s,.19,-.98,.066*s,1.26,-.56,.052,W);
 for(let i=0;i<12;i++){
 let p=i/12,q=(i+1)/12;
 let truss=(p,k)=>rotate(s*(.28-.21*p),.182+p*1.08,-.96+.172*p+k*(.03+.205*p));
 defer(1,36,()=>{call(truss(p,0),truss(q,1),.015,W);call(truss(p,1),truss(q,0),.015,W);call(truss(p,0),truss(p,1),.014,W)})
 }
 }
 pole(-.124,1.266,-.675,.124,1.266,-.675,.228,K)
 pole(-.058,1.335,-.59,.058,1.335,-.59,.108,W)
 }else{
 let v=antique?1.273:solar?.935:1.064;
 for(let a of [0,2.0944,4.18879])pole(cos(a)*.887,lens*.78,.887*sin(a),0,v,0,.022,antique?C("2d6182"):S)
 pole(0,v-.084,0,0,v+.084,0,.127,C("204a6a"))
 }
 if(antique){l(x,z,[[-.21,3.54],[.485,3.416]],C("74a39b"),"base",d?32:12);
 for(let s of sides){
 b(x+s*1.1,-.17,z,.45,.65,6.1,I,'steel')
 for(let i of sides)f(x+s*1.1,.22,z+i*2.63,x+s*1.1,h-.63,z,.21,.21,R)
 let m=[5,10,18,38][d],arc=i=>[x+s*1.1,h+.46-(h-.23)*cos(i*2.2/m-1.1),z+3.87*sin(i*2.2/m-1.1)];
 for(let i=0;i<m;i++){beam(out,'steel',arc(i),arc(i+1),.219,.201,R);if(d&&i%2===0)beam(out,'steel',arc(i),[x+s*1.1,h-.26,z],.089,.092,T)}
 }
 }else if(solar){
 l(x,z,[[-.29,1.83],[.58,1.5],[.59,.5],[h,.43]],W,'steel',[5,9,16,28][d]);
 b(x,h-.67,z,1.46,1.03,1.22,I,'steel');
 if(d>=2)for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
 let u=i*.163,v=j*.163;if(u*u+v*v>.943)continue;
 defer(2,24,()=>{pole(u-.081,(u*u+v*v)*lens+.01,v,u+.081,(u*u+v*v)*lens+.01,v,.009,W);pole(u,(u*u+v*v)*lens+.01,v-.081,u,(u*u+v*v)*lens+.01,v+.081,.009,W)})
 }
 }else{
 const w=r*.344,high=h-.124*r;
 l(x,z,[[-.39,r*.67],[.044*r,r*.66]],A,'base',d?26:9)
 for(let s of sides){
 for(let k of sides){
 const root=[x+s*w,.016*r,z+k*w],top=[x+s*w*.48,high,z];
 beam(out,'steel',root,top,.067*r,.068*r,W);
 beam(out,'steel',root,[x+s*w*.46,.41*high,z-k*w*.62],.047*r,.048*r,W)
 if(d)for(let i=1;i<9;i++){
 let u=i/9,y=(.016*r)*(1-u)+high*u,v=w*(1-.52*u);
 defer(1,24,()=>{if(s>0)f(x+s*v,y,z+k*w*(1-u),x-s*v,y,z+k*w*(1-u),.018*r,.018*r,W);if(k>0)f(x+s*v,y,z+k*w*(1-u),x+s*v,y,z-k*w*(1-u),.019*r,.019*r,W)})}
 }
 }
 b(x,high-r*.127,z,.48*r,r*.17,r*.32,S,'steel')
 }
 };
 if(solar){for(let i=-2;i<=2;i++)radial(i*20,0,angle+.028*i)}
 else radial(0,0,angle);

 
  function exteriorDetails(){
    
 for(let j=0;j<12;j++){
   const a=j*tau/12,q=(j+1)*tau/12
   defer(0,36,()=>{
      f(2.861*cos(a),.423,2.861*sin(a),2.861*cos(q),.423,2.861*sin(q),.322,.371,R)
      for(let t of [a,q])f(2.861*cos(t),.48,2.861*sin(t),3.389*cos(a),3.278,3.389*sin(a),.105,.098,S)
   })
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
