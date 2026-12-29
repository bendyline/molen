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

// A sealed strip with bisected deck joints to prevent gaps at bends.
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
  "id": "pulaski_skyway",
  "title": "Pulaski Skyway",
  "anchor": [
    -74.09740590792065,
    40.734940238416954
  ],
  "heading": -7.432,
  "description": "Black through trusses over two river channels with an elevated steel causeway.",
  "sources": [
    {
      "url": "https://qualla.com/a/pulaski-skyway-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -74.0886, 40.7358."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:Pulaski_Skyway_Jersey_City_October_2020_panorama_2.jpg",
      "license": "CC BY-SA 4.0",
      "creator": "King of Hearts",
      "facts": "Black through trusses over two river channels with an elevated steel causeway. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://www.openstreetmap.org/way/961960818",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/51510150",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/26924002",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/966399513",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/416819422",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/26923582",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/26967076",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/1282092957",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    },
    {
      "url": "https://www.openstreetmap.org/way/60436717",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    }
  ],
  "estimates": [
    "Follow the divided highway through its western bend and across both river sections. Keep interchange ramps separate.",
    "The modeled deck follows 5539 m of the crossing, with an estimated width of 16 m. The vertical profile is interpolated from the original authored controls. Structural depths, repeated bays, pier embedment and hidden details remain estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "width": 16,
  "deck": [
    [
      -2728.003,
      0,
      -65
    ],
    [
      -2606.003,
      1.049,
      -122
    ],
    [
      -2488.003,
      2.019,
      -186
    ],
    [
      -2408.003,
      2.65,
      -227
    ],
    [
      -2338.003,
      3.186,
      -256
    ],
    [
      -2278.003,
      3.632,
      -271
    ],
    [
      -2210.003,
      4.125,
      -283
    ],
    [
      -2138.003,
      4.629,
      -289
    ],
    [
      -2073.003,
      5.071,
      -290
    ],
    [
      -2023.003,
      5.401,
      -286
    ],
    [
      -1958.002,
      5.818,
      -276
    ],
    [
      -1356.002,
      9.035,
      -165.7
    ],
    [
      -723.001,
      11.157,
      -51
    ],
    [
      -558.001,
      11.498,
      -22.3
    ],
    [
      -442.001,
      11.685,
      -12.1
    ],
    [
      -379,
      11.768,
      -2
    ],
    [
      -294,
      11.861,
      0
    ],
    [
      -185,
      11.945,
      4.5
    ],
    [
      477.001,
      11.633,
      14.5
    ],
    [
      590.001,
      11.439,
      14.1
    ],
    [
      666.001,
      11.285,
      10.9
    ],
    [
      737.001,
      11.124,
      4.1
    ],
    [
      986.001,
      10.432,
      -23.4
    ],
    [
      1237.002,
      9.533,
      -50.5
    ],
    [
      1432.002,
      8.693,
      -73
    ],
    [
      2122.003,
      4.739,
      -150
    ],
    [
      2202.003,
      4.181,
      -155.2
    ],
    [
      2292.003,
      3.529,
      -154.7
    ],
    [
      2382.003,
      2.851,
      -149.8
    ],
    [
      2492.003,
      1.986,
      -144
    ],
    [
      2622.003,
      0.914,
      -137
    ],
    [
      2728.003,
      0,
      -129.7
    ]
  ],
  "fitEndpoints": false,
  "camera": [
    0.33,
    0.44
  ],
  "bridgeFeatureIds": [
    35184788908250,
    416819418,
    35184399012830,
    26923998,
    35184399012410,
    26923578,
    35184399012834,
    26924002,
    35184788908254,
    416819422,
    35184399012414,
    26923582,
    35185334049650,
    961960818,
    35184423598982,
    51510150,
    35185338488345,
    966399513
  ],
  "elevation": 28
};
const form={"h":48,"g":3.7,"mode":"road","paint":"44474b"};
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

 const {deck:p,width:w}=site,{h,g,mode,paint}=form,ink=C(paint),half=p.at(-1)[0],L=2*half,v=w*.468;
 const at=(x,y=0,z=0)=>{
 let i=p.findIndex(pt=>pt[0]>=x-1e-7);
 if(i<0)i=p.length-1;
 let a=p[Math.max(0,i-1)],e=p[Math.max(1,i)],q=(x-a[0])/(e[0]-a[0]),t=Math.atan2(e[2]-a[2],e[0]-a[0]);
 return [x-z*sin(t),a[1]+q*(e[1]-a[1])+y,a[2]+q*(e[2]-a[2])+z*cos(t)]
 };
 const bar=(A,B,w,c=ink,s='steel',h=w)=>beam(out,s,A,B,w,h,c);
 const line=(w,z,y,height,c,s='steel')=>ribbon(out,p,s,w,z,y,y+height,c);
 const wood=mode==='wood',rail=mode==='rail',canal=mode==='water',stone=mode==='stone';
 line(w,0,-g,g,canal?G:wood?oak:stone?Q:S,'base')
 const pier=(x,dx,depth=w*.83,height=h,drop=g,stone=false)=>{
 let [u,y,z]=at(x),top=y-drop,slot=stone?'stone':'base';
 b(u,-height,z,dx,height+top+.09,depth,stone?ink:A,slot)
 let step=Math.min(1.36,dx*.31);
 defer(0,24,()=>{b(u,top-step,z,dx*1.26,step+.12,depth*1.16,stone?P:Q,slot);b(u,-height-.13,z,dx*1.34,step,depth*1.19,I,slot)})
 for(let s of sides){
 defer(2,12,()=>b(u,-height,z+s*depth*.496,dx*.66,height+top,.23,stone?P:S,slot))
 let M=Math.min(66,Math.ceil((height+top)/(stone?.51:1.38)));
 for(let j=0;j<M;j++)defer(5,12,()=>b(u,-height+(height+top)*(j+.37)/M,z+s*depth*.501,dx,.067,.21,stone?Q:shade(A,.87),slot))
 }
 };
 const fittings=()=>{
 let count=Math.max(5,Math.min([12,44,128,344][d],Math.round(L/1.55)));
 for(let s of sides){
 let z=s*(w*.5-(stone?.22:.12));
 let cost=8*(p.length-1)+4;
 if(stone)defer(0,cost,()=>line(.49,z,-.11,1.06,ink,'stone'));
 else defer(0,cost,()=>line(.164,z,.91,.135,ink));
 defer(1,cost,()=>line(.31,z,-.23,.43,ink));
 defer(2,cost,()=>line(.102,z,.49,.088,stone?P:ink));
 for(let j=0;j<count;j++){
 let x=L*((j+.5)/count-.5);
 if(stone){
 defer(2,12,()=>bar(at(x-L*.491/count,1.019,z),at(x+L*.491/count,1.019,z),.591,P,'stone',.169))
 for(let row=0;row<4;row++)defer(4,12,()=>bar(at(x-L*.493/count,.129+row*.226,z),at(x+L*.493/count,.129+row*.226,z),.524,shade(ink,.96+.093*sin(j*63+row*55)),'stone',.213))
 }else{
 defer(1,12,()=>b(...at(x,-.044,z),.123,1.05,.135,ink,'steel'))
 if(d>=2){
 defer(4,12,()=>b(...at(x,.008,z),.26,.22,.252,K,'steel'))
 for(let j=1;j<=6;j++)defer(6,12,()=>b(...at(x+(j-3.5)*L/count/7,.11,z),.055,.85,.057,ink,'steel'))
 }
 }
 if(d>0&&mode==='road'&&w>6&&j%12===5){
 let H=Math.max(4,Math.min(9,w*.46));
 defer(3,36,()=>{bar(at(x,0,z),at(x,H,z),.127,I);bar(at(x,H,z),at(x,H+.36,z-s*1.21),.113,I);b(...at(x,H+.21,z-s*1.19),.264,.23,.58,W,'steel')})
 }
 }
 }
 if(rail){
 let q=w>7?[-1.92,1.92]:[0];
 for(let z of q)for(let s of sides)defer(0,8*p.length-4,()=>line(.139,z+s*.721,.118,.183,K));
 let num=Math.min(501,Math.round(L/.686));
 for(let z of q)for(let i=0;i<num;i++)defer(3,12,()=>{let x=L*((i+.5)/num-.5);bar(at(x,.054,z-1.28),at(x,.054,z+1.28),.241,oak,'wall',.151)})
 }
 if(mode==='road'&&w>5){
 let n=Math.ceil(L/7);
 for(let i=0;i<n;i++){
 let x=L*((i+.5)/n-.5);
 defer(2,12,()=>bar(at(x-L*.238/n,.022),at(x+L*.238/n,.022),.126,W,'steel',.038))
 }
 }
 if(wood){
 let n=Math.min(712,Math.ceil(L/.22));
 for(let i=0;i<n;i++){let x=L*((i+.5)/n-.5);defer(3,12,()=>bar(at(x,.006,-v),at(x,.006,v),L*.965/n,shade(T,.87+.117*sin(i*11)),'wall',.083))}
 }
 };

const supports=(N,t,style='beam')=>{
 let n=Math.min(N,[18,65,166,340][d])
 for(let i=0;i<=n;i++){
 let x=L*(i/n-.5)
 if(style==='timber'){
 for(let s of sides){
 let [u,y,z]=at(x,-g,s*w*.35)
 b(u,-h,z,t,h+y,t,T)
 if(d>1&&i<n)defer(2,12,()=>bar([u,-h*.61,z],at(x+L/n,-g,.35*w*s),.21,T))
 }
 }else{
 let [u,y,z]=at(x,-g)
 b(u,-h,z,t,h+y+.1,w*.67,A,'base')
 defer(0,12,()=>b(u,y-1.36,z,t*1.66,1.41,w*.97,S,'base'))
 for(let s of sides){
 defer(1,12,()=>bar(at(x,-g,s*w*.44),at(x,-g-3,s*w*.18),t*.77,S,'base'))
 if(d>1)for(let k=0;k<12;k++)defer(5,12,()=>b(u,-h+(h+y)*k/12,z+s*w*.335,t,.14,.14,S,'base'))
 }
 }
 }
 if(style!=='timber')for(let s of sides)defer(0,8*p.length-4,()=>line(w*.114,s*w*.28,-g-1.11,1.27,ink))
}
const bascule=(X,Y,moving=false)=>{
 for(let s of sides){
 let x=s*X
 pier(x,3.5,w*1.1)
 for(let t of sides){
 let [u,y,z]=at(x,0,t*(v+1.37))
 b(u,y-2,z,3.64,6.37,3.7,B)
 b(u,y+3.89,z,4,2.17,4,G,'glass')
 roof(out,u,y+5.97,z,4.41,4.35,1.66,I,2)
 defer(1,36,()=>{for(let j of [-1,0,1])b(u+j*1.58,y+4,z+2,.133,2.22,.14,P)})
 if(!moving)bar(at(x,-g,t*v),at(0,-g,t*v),.54,ink,'steel',1.22)
 }
 }
}
const opened=(x,height,width,legs=2)=>{
 for(let s of sides){
 let z=s*width
 for(let j of sides)bar(at(x+j*legs*.5,-.56,z),at(x+j*legs*.41,height,z),.92,ink)
 for(let j=0;j<8;j++)for(let k of sides)defer(1,12,()=>bar(at(x+k*legs*.48,j*height/8,z),at(x-k*legs*.48,(j+1)*height/8,z),.31,ink))
 }
 bar(at(x,height,-width),at(x,height,width),1.6,ink,'steel',2.35)
}
const lifted=(span,H,carrier=false)=>{
 for(let s of sides){
 let x=s*span/2
 pier(x,4.1,w*1.22)
 opened(x,H,v,carrier?9:5)
 for(let t of sides){
 if(carrier)bar(at(x,H,t*v),at(s*half,0,t*v),.29,I)
 for(let i=0;i<8;i++)defer(1,12,()=>{let cable=j=>at(x*(1-j/4),H-.11*H*(1-(1-j/4)**2),t*v);bar(cable(i),cable(i+1),.143,K)})
 }
 }
}


 const truss=(x0,x1,lower,depth,bow,panels,t,z=v,open=false,c=ink)=>{
 let n=typeof panels==='number'?panels:panels[d],dl=(x1-x0)/n;
 const y=j=>lower+depth+bow*(1-(2*j/n-1)**2),P=(i,s,top=1)=>at(x0+dl*i,top?y(i):lower,z*s);
 const width=(d===0?1.41:d===1?1.08:1)*t;
 for(let s of sides){
 if(Math.abs(depth)>.05){bar(P(0,s,0),P(n,s,0),width,c)}
 if(!bow)bar(P(0,s),P(n,s),width,c);
 for(let i=0;i<n;i++){
 let a=P(i,s),u=P(i,s,0),b0=P(i+1,s),v0=P(i+1,s,0);
 if(bow)bar(a,b0,width,c)
 if(Math.abs(depth)>.05||i>0&&i<n-1)bar(i%2?u:a,i%2?b0:v0,width*.788,c)
 if(Math.abs(depth)<=.05&&i===0)defer(0,12,()=>bar(b0,v0,width*.69,c))
 if(Math.abs(y(i)-lower)>.014){
 defer(0,12,()=>bar(a,u,width*.65,c))
 if(i===n-1&&Math.abs(depth)>.014)defer(0,12,()=>bar(b0,v0,width*.69,c))
 }
 if(s===1){
 if(!open)defer(1,12,()=>bar(a,P(i,-1),width*.671,c))
 if(!open&&d>1)defer(2,12,()=>bar(a,P(i+1,-1),width*.482,c))
 defer(1,12,()=>bar(u,P(i,-1,0),width*.783,c))
 }
 if(d>1){
 defer(2,12,()=>bar(i%2?a:u,i%2?v0:b0,width*.32,c))
 for(let pt of [a,u]){
 defer(3,12,()=>b(pt[0],pt[1]-t*.74,pt[2],t*1.47,t*1.49,t*1.33,c,'steel'))
 if(d===3)for(let q=0;q<8;q++)defer(5,12,()=>b(pt[0]+t*.58*cos(tau*q/8),pt[1]+t*.57*sin(tau*q/8),pt[2]+s*t*.67,t*.143,t*.149,t*.126,S,'steel'))
 }
 if(d===3)for(let k of sides){
 let shift=v=>[v[0],v[1]+k*.46*t,v[2]];
 defer(4,24,()=>{bar(shift(a),shift(b0),t*1.134,c,'steel',t*.165);bar(shift(u),shift(v0),t*1.15,c,'steel',t*.162)})
 }
 }
 }
 }
 };
supports(72,3.78);for(let x of [-1178,1332])truss(x-168*.5,x+168*.5,-3,15,16,[4,15,30,48],1.6);
fittings();fill();
}
export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
