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
  "id": "east_dereham_windmill",
  "title": "East Dereham Windmill",
  "anchor": [
    0.9620769,
    52.677419
  ],
  "heading": 0,
  "description": "Five-storey brick tower mill with a pale cap and four lattice sails.",
  "sources": [
    {
      "url": "https://qualla.com/a/east-dereham-windmill-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location 0.961988, 52.677401."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1365772593",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "East Dereham Windmill identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://www.openstreetmap.org/way/368121298",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Plan centre and envelope. Protomaps snapshot 2026-10-21 sequence 123645, element revision unavailable in vector tile."
    },
    {
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=320&height=320&bbox=0.956506,52.6740772,0.96747,52.6807248",
      "license": "CC BY 4.0",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "facts": "North-up Sentinel-2 regional context only. Small features below resolution."
    }
  ],
  "estimates": [
    "Centre on the 8 × 8 m map envelope, allowing for tile rounding. Local X runs 0° clockwise from east. Unrecorded orientation is approximate.",
    "Interpret the principal silhouette and colour breaks from the open references. Infer obscured sides by symmetry and distribute smaller fittings evenly. Unmeasured dimensions and colour matches are estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "footprint": [
    8.49,
    8.49
  ]
};
const form={"h":14,"r":3.93,"k":"tower","reach":10.29,"g":0,"phase":0.76,"c":"8e4d36","count":4,"N":16};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const countTriangles=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:countTriangles('addQuad'),addTriangle:countTriangles('addTriangle'),addConvexPolygon:countTriangles('addConvexPolygon')};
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

const {r,h,k,count,N,reach,g,phase}=form,shade0=C(form.c);
const center=h+.38,q=r*.67,rot=Math.PI/N,n=N===8?8:[10,18,32,56][d],e=r+.72;
const drum=(rows,t,slot='stone')=>l(0,0,rows,t,slot,n,rot);
const post=k==='post',mini=k==='spider',smock=k==='smock',wood=mini||post;
if(wood){
 if(post){
 b(0,.41,0,.76,4.03,.76,T)
 for(let s of sides)for(let t of sides){
 b(2.21*s,-.2,t*2.21,.67,.84,.67,B,'stone');
 f(2.21*s,.6,t*2.21,0,3.89,0,.34,.37,T);
 f(2.21*s,.83,t*2.21,0,.83,0,.32,.31,oak)
 }
 f(0,3.9,-1.94,0,.51,-8.78,.19,.22,oak)
 for(let s of sides)f(.66*s,3.78,-1.98,.66*s,.34,-5.13,.13,.16,T)
 for(let i=0;i<14;i++)defer(1,12,()=>b(0,.27+i*.25,-5.2+i*.232,1.43,.09,.23,oak))
 }else{
 hall(0,0,10.7,5.83,3.49,1,B,I,1.37,'arch')
 l(0,0,[[3.75,1.86],[5.99,1.21]],oak,'wall',4,Math.PI/4)
 }
 let low=post?3.7:5.62,w=post?3.05:2.74,t=post?4.27:2.77;
 b(0,low,0,w,h+.72-low,t,shade0);
 roof(out,0,h+.67,0,w,t,post?1.06:.89,post?I:U,0,false);
 for(let s of sides){
 for(let i=0;i<(h+.59-low)/.159;i++){
 defer(2,24,()=>{b(0,low+i*.159,s*(t/2+.035),w+.14,.148,.086,shade(shade0,.96+.08*sin(i*19)));b(s*(w/2+.042),low+i*.159,0,.092,.147,t+.062,shade(shade0,.89+.07*sin(i*21)))})
 }
 b(s*w/2,low+1.04,0,.24,1,.76,G,'glass')
 defer(1,36,()=>{b(s*(w/2+.11),low+1.06,0,.11,1,.087,W);b(s*(w/2+.11),low+1.57,0,.094,.079,.79,W);b(s*(w/2+.11),low+.94,0,.11,.126,.84,W)})
 }
}else{
 drum([[-.53,r*1.07],[.78,r*1.06],[h,r*.68]],shade0);
 drum([[-.57,r*1.1],[smock?1.52:.91,r*1.07]],smock?B:A,'base');
 drum([[h-.22,q*1.09],[h+.51,q*1.13],[h+1.54,q*.91],[h+2.05,q*.43],[h+2.72,.21]],smock?T:k==='lytham'?I:W,'roof');
 if(k==='lytham')drum([[-.45,r*1.61],[1.05,r*1.59],[1.36,r*1.34]],W);
 b(0,.01,r*.962,1.15,2.27,.46,K);
 for(let s of sides)for(let i=0;i<h-2;i+=3.06){if(s===1&&!i)continue;let u=(1.04-(i+1.22)*.36/h)*r*(n===8?.927:1);defer(0,12,()=>b(0,i+.79,s*u,.83,1.3,.44,G,'glass'));defer(1,48,()=>{b(0,i+.75,s*u,1.03,.1,.54,W);b(0,i+.74,s*u,.073,1.26,.51,W);b(0,i+1.42,s*u,.89,.079,.49,W);b(0,i+2,s*u,1.01,.127,.47,W)})}
}
b(0,center-.29,e/2,.62,.61,e+.72,smock?U:K);
const sw=reach*.124;
for(let i=0;i<count;i++){
 const a=tau*i/count+phase,axis=(v,u=0,z=e)=>[v*cos(a)-u*sin(a),center+v*sin(a)+u*cos(a),z];
 const spar=(r,t,j,w,c)=>beam(out,'steel',axis(r,j),axis(t,j),w,w,c);
 const lit=smock||mini||post&&i%2===0,c=lit?oak:W,start=reach*(count===8?.214:.187);
 spar(.042,reach,0,sw*.149,c);spar(start,reach,sw,sw*.079,c);
 const m=d?5:2;
 for(let j=0;j<m;j++)spar(start,reach,(j+.57)*sw/m,d?sw*.053:sw*.175,lit?oak:Q);
 const M=[count===8?3:6,14,27,36][d];
 for(let j=0;j<M;j++){
 let y=start+j*(reach-start)/(M-1);
 beam(out,'steel',axis(y,-.19*sw,e+.068),axis(y,sw*1.09,e+.068),.082,.077,lit?oak:K)
 if(d>1&&j>0){
 const u=(reach-start)/(M-1),v=y-u*.5;
 defer(2,12,()=>beam(out,'steel',axis(v,-.037*sw,e+.047),axis(v,sw*.978,e+.047),.05,u*.816,lit?P:W))
 if(d===3)for(let k=0;k<6;k++)defer(4,12,()=>beam(out,'steel',axis(y,sw*k/5,e+.097),axis(y,sw*k/5,e+.142),.04,.053,S))
 }
 }
}
if(!post&&!smock){
 b(0,h+.29,-e*.56,.21,.21,e*1.21,T);
 if(d)for(let i=0;i<8;i++){let a=tau*i/8,m=mini?.84:1.66;f(0,h+.37,-e*1.12,m*cos(a),h+.37+m*sin(a),-e*1.12,.22,.21,R)}
}
if(g){
 const radius=r+1.13;
 drum([[g-.24,radius],[g+.05,radius]],T);
 let M=[8,16,28,40][d];
 for(let i=0;i<M;i++){const a=tau*i/M,u=tau*(i+1)/M,v=radius*.94,x=v*cos(a),z=v*sin(a);defer(1,36,()=>{b(x,g,z,.08,1.09,.08,W);f(x,g+1,z,v*cos(u),g+1,v*sin(u),.1,.1,W);f(x,g,z,x*.61,g-2,z*.61,.19,.21,I)})}
}
fill()
if(!wood)clad(smock?1.5:.92,h-.22,y=>r*(1.06-.38*(y-.78)/(h-.78)),smock?8:0,'stone',()=>shade0)

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
