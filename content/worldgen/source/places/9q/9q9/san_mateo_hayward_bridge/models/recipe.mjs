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
  "id": "san_mateo_hayward_bridge",
  "title": "San Mateo-Hayward Bridge",
  "anchor": [
    -122.21279419492387,
    37.59964096612308
  ],
  "heading": -28.98,
  "description": "Low pilings and a long raised haunch over the navigation channel.",
  "sources": [
    {
      "url": "https://qualla.com/a/san-mateo-hayward-bridge-wp",
      "license": "Qualla. Geographic and descriptive facts only.",
      "facts": "Subject and story location -122.24277778, 37.59111111."
    },
    {
      "url": "https://en.wikipedia.org/w/index.php?oldid=1366551693",
      "license": "Wikipedia contributors, CC BY-SA 4.0. Factual reference only.",
      "facts": "San Mateo–Hayward Bridge identification and published description. All undocumented dimensions are estimates."
    },
    {
      "url": "https://commons.wikimedia.org/wiki/File:San_Mateo_Bridge.jpg",
      "license": "CC BY 2.0",
      "creator": "Jochen Frey from San Francisco, USA",
      "facts": "Low pilings and a long raised haunch over the navigation channel. Approximate exterior interpretation, including inferred details."
    },
    {
      "url": "https://www.openstreetmap.org/way/42248740",
      "date": "2026-12-29",
      "license": "© OpenStreetMap contributors, ODbL 1.0",
      "facts": "Mapped crossing and approach controls in the live Qualla world 2026-10 transport layer. The vector archive does not include an element revision."
    }
  ],
  "estimates": [
    "Follow the paired highway decks between mapped terminals, resolving the curve west of the low trestle and keeping the original high navigation span.",
    "The modeled deck follows 10888 m of the crossing, with an estimated width of 26 m. The vertical profile is interpolated from the original authored controls. Structural depths, repeated bays, pier embedment and hidden details remain estimates."
  ],
  "orientationPolicy": "approximate-visualization",
  "width": 26,
  "deck": [
    [
      -5324.985,
      3.452,
      445.999
    ],
    [
      -4423.987,
      27.75,
      116
    ],
    [
      -4272.988,
      31.822,
      60
    ],
    [
      -3248.991,
      28.762,
      -309.999
    ],
    [
      -3098.991,
      28.314,
      -364.999
    ],
    [
      -3038.991,
      28.135,
      -386.999
    ],
    [
      -2998.991,
      28.015,
      -397.999
    ],
    [
      -2958.992,
      27.896,
      -407.999
    ],
    [
      -2898.992,
      27.717,
      -416.999
    ],
    [
      -2852.992,
      27.399,
      -421.499
    ],
    [
      -2810.992,
      26.642,
      -422.499
    ],
    [
      -2771.992,
      25.94,
      -421.399
    ],
    [
      -2718.992,
      24.985,
      -414.999
    ],
    [
      -2667.992,
      24.067,
      -408.999
    ],
    [
      -2158.994,
      14.899,
      -333.999
    ],
    [
      -1958.994,
      11.297,
      -307.999
    ],
    [
      -1456.996,
      2.256,
      -233.999
    ],
    [
      -914.997,
      1.394,
      -155.5
    ],
    [
      -49,
      0.017,
      -27
    ],
    [
      96,
      0.015,
      -5.7
    ],
    [
      1120.997,
      0.003,
      145.3
    ],
    [
      1861.995,
      0,
      254.499
    ],
    [
      2150.994,
      0,
      297.899
    ],
    [
      3174.991,
      0,
      449.099
    ],
    [
      4207.988,
      0,
      601.798
    ],
    [
      4580.987,
      0,
      656.098
    ],
    [
      5220.985,
      0,
      752.698
    ],
    [
      5324.985,
      0,
      768.398
    ]
  ],
  "fitEndpoints": false,
  "camera": [
    0.33,
    0.44
  ],
  "bridgeFeatureIds": [
    35184414337570,
    42248738,
    35184414337572,
    42248740
  ],
  "elevation": 8
};
const form={"h":50,"g":3.5,"mode":"road","paint":"a6ada8"};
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


supports(214,4,"slab");
fittings();fill();
}
export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
