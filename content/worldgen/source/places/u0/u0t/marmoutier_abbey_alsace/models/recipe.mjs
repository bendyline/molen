import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "marmoutier_abbey_alsace",
  "title": "Marmoutier Abbey",
  "anchor": [
    7.3824745,
    48.6906853
  ],
  "heading": 114,
  "footprint": [
    38,
    76
  ],
  "description": "Marmoutier Abbey — Romanesque westwork with three distinct towers over stepped aisles.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/marmoutier-abbey-alsace-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Irish monks founded it in 590 under a Celtic rule, Benedictines reformed it, peasant mobs and mercenaries ransacked it, and the French Revolution dissolved it -- but the Romanesque facade with its three massive towers still dominates the Alsatian village that grew up around it."
    },
    {
      "url": "https://www.openstreetmap.org/way/73076945",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -33, -23, 43, 22 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/73076945",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "place_of_worship control at east/south bounds 0, -1, 0, -1 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/718440280",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -27, -17, -14, -4 m, height 36 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/718440281",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -32, -9, -26, -3 m, height 30 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  }
};

// Short vertical fascia beneath a four-sided sloping roof. Half spans in metres.
function hip(out, slot, x, z, y, h, w, b, a, c, color, lip = .13) {
  const ring = (Y, X, Z) => [[x-X,Y,z-Z],[x+X,Y,z-Z],[x+X,Y,z+Z],[x-X,Y,z+Z]];
  const low=ring(y-lip,w,b), mid=ring(y,w,b), high=ring(y+h,a,c);
  quad4(out,slot,...low,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad4(out,slot,low[i],mid[i],mid[j],low[j],color);
    quad4(out,slot,mid[i],high[i],high[j],mid[j],color);
  }
  quad4(out,slot,...high.reverse(),color);
}

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

export function build(out,d){
  // Retain major openings before secondary moldings when reducing detail.
  const source=out,limit=[1000,4000,16000,64000][d]; let tris=0;
  const fits=n=>tris+n<=limit;
  out={addTriangle(...p){tris++;source.addTriangle(...p)},addQuad(...p){tris+=2;source.addQuad(...p)},
    addConvexPolygon(...p){tris+=p[2].length-2;source.addConvexPolygon(...p)}};
  const reveals=[],belfries=[];
  const pointed=false,small=false;

  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[3,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*Math.sin(a)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.12);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }
  function roundel(F,u,y,r,depth,c,slot='trim'){
    const n=[8,12,20,28][d],ring=v=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return F.P(u+r*Math.cos(a),y+r*Math.sin(a),v);
    });
    const front=ring(depth),back=ring(-.04);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }
  const shade=rgb('363434'),light=rgb('c0a083'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('32434b'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
  const n=[6,10,16,24][d];
  function column(x,z,y,h,r,c=stone){
    cyl('wall',x,z,y,h,r,c,n,r*.86);
    if(d){
      cyl('trim',x,z,y,y+r*.56,r*1.22,c,n);
      cyl('trim',x,z,h-r*.76,h+.15*r,r*1.31,c,n);
    }
  }
  function cap(x,z,y,r,h,c){
    lathe(out,'roof',[x,z],[[y,r,r],[y+.5*h,r*.88,r*.88],[y+.82*h,r*.59,r*.59],[y+h,.07,.07]],n,c,{capBottom:true});
  }
  function windowBay(F,u,y,w,h,arched=true,c=light){
    if(small){y+=h*.135;h*=.73;w*=.61}
    reveals.push([F,u,y,w,h,arched,c]);
    if(arched)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.11,y-.15,y+.03,c,.23);
      band('trim',F,u,.055,y,y+h-.11,c,.19);
      if(d===3)band('trim',F,u,w+.02,y+h*.45,y+h*.45+.086,c,.21);
    }
  }
  const radial=(x,z,r,a)=>facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);

  const w=19, b=38, H=16.3,pitch=6.41,style="cross broad aisle twin peak",bays=8, T=30, tw=3, domes=0, masonry=rgb("9b7966"),topColor=rgb("985d47");
  const has=s=>style.includes(s), crossed=has('cross'), aisle=has('aisle');
  const a=crossed?w*(has('broad')?.73:.53):w, c=aisle?a*.52:a, e=aisle?H*.6:H, xz=-b*.34;
  const edge=has('timber')?wood:masonry;
  box('wall',0,0,a,b,0,e,masonry);
  hip(out,'roof',0,0,e+.04,aisle?pitch*.69:pitch,a+.36,b+.36,.12,b+.26,topColor);
  if(aisle){
    box('wall',0,0,c,b-.39,0,H,masonry);
    hip(out,'roof',0,0,H+.03,pitch,c+.48,b+.03,.12,b-.1,topColor);
  }
  if(crossed){
    const depth=Math.min(.31*b,w*.4);
    box('wall',0,xz,w,depth,0,H-.47,masonry);
    hip(out,'roof',0,xz,H-.39,pitch*.92,w+.32,depth+.36,w+.2,.12,topColor);
    if(d)for(const [F] of walls(0,xz,w,depth).slice(2))for(const s of [-1,1])windowBay(F,s*depth*.36,H*.23,depth*.22,H*.54);
  }
  const front=walls(0,0,a,b)[0][0],door=Math.min(a*.34,H*.18);
  if(d){
    box('foundation',0,0,a+.17,b+.22,0,.51,stone);
    for(const [side,[F]] of walls(0,0,a,b).slice(2).entries()){
      for(let i=0;i<bays;i++){
        let u=b*((2*i+1)/bays-1),bw=Math.min(.27*e,b*.42/bays);
        windowBay(F,u,e*.28,bw,e*.52,!has('square'));
        if(d>1){
          if(i)band('trim',F,u-b/bays,Math.min(.35,bw*.47),.22,e*.91,edge,.54);
          if(aisle)windowBay(walls(0,0,c,b-.39)[side+2][0],u,H*.74,bw*.8,.18*H);
        }
      }
    }
    if(!has('west')){
      arch(front,0,.22,door,Math.min(H*.45,e*.57),wood,'door',.32);
      if(has('rose')){
        const y=e*.79,r=Math.min(a*.29,e*.155);
        roundel(front,0,y,r,.21,light);
        roundel(front,0,y,r*.83,.26,glass,'window');
        if(d>1)for(let i=0;i<8;i++)roundel(front,r*.6*Math.cos(i*.7854),y+r*.6*Math.sin(i*.7854),r*.12,.31,light);
      }
    }
    if(has('stripe'))for(let j=1;j<=6;j++)box('trim',0,0,a+.06,b+.06,e*j/7,e*j/7+.3,light);
  }
  function bell(x,z,h,t){
    const tower=has('spire')?h*.65:has('peak')?h*.75:h*.94,oct=has('oct');
    belfries.push([x,z,h,t,tower]);
    if(oct)cyl('wall',x,z,0,tower,t*1.02,masonry,8);
    else box('wall',x,z,t,t,0,tower,masonry);
    if(d){
      for(let [F] of walls(x,z,t,t)){
        arch(F,0,tower*.73,t*.38,tower*.21,shade,'door',.24);
        if(d>1){
          band('trim',F,0,.083,tower*.73,tower*.9,edge,.31);
          for(let j=0;j<6;j++)band('trim',F,0,t*.31,tower*(.74+j*.021),tower*(.746+j*.021),stone,.28);
        }
      }
      if(has('west'))arch(walls(x,z,t,t)[0][0],0,.4,t*.47,Math.min(tower*.32,2.4*t),wood,'door',.36);
      for(let p of [.68,.98])box('trim',x,z,t+.17,t+.17,p*tower,p*tower+.23,light);
    }
    if(has('flat')){
      box('trim',x,z,t+.22,t+.22,tower-.08,h,edge);
      for(let s of [-1,1])for(let v of [-1,1])box('wall',x+t*s,z+t*v,.13*t,.13*t,h-.12,h+t*.8,masonry);
    }else if(has('cupola'))cap(x,z,tower-.07,t*1.14,t*1.22,topColor);
    else hip(out,'roof',x,z,tower+.03,h-tower,t+.33,t+.33,.09,.09,topColor);
  }
  if(has('west'))bell(0,b-tw*.65,T,tw);
  if(has('side'))bell(a-tw*.15,b-tw*.8,T,tw);
  if(has('middle'))bell(0,xz,T,tw);
  if(has('twin')||has('four'))for(const s of [-1,1]){
    bell(s*(a-.64*tw),b-.81*tw,T,tw);
    if(has('four'))bell(s*(a-.67*tw),-b+tw*.96,T*.98,tw);
  }
  function lantern(x,z,y,r,s){
    const high=y+r*(has('drum')?1.61:.92);
    cyl('wall',x,z,Math.max(.11,y-pitch-1),high,r,masonry,n);
    if(d>1){
      cyl('trim',x,z,high-.26,high+.05,r+.26,light,n);
      for(let j=0;j<8;j++)arch(radial(x,z,r,Math.PI*j/4),0,y+.04,r*.17,r*.64,shade,'door',.16);
    }
    const domeColor=has('gilt')?gold:topColor;
    if(has('onion')){
      lathe(out,'roof',[x,z],[[high,r*.93,r*.93],[high+s*.38,r*1.18,r*1.18],[high+s*.65,r*.86,r*.86],[high+s,.08,.08 ]],n,domeColor,{capBottom:true});
    }else cap(x,z,high,r*1.09,s,domeColor);
    if(d){
      box('trim',x,z,.09,.09,high+s-.2,high+s+1.66,gold);
      box('trim',x,z,.53,.1,high+s+.95,high+s+1.15,gold);
    }
  }
  if(domes){
    const r=Math.min(c*(has('great')?1.12:.85),b*.34),h=H+pitch*.81;
    if(has('row'))for(let i=0;i<domes;i++)lantern(0,b*((2*i+1)/domes-1),h,Math.min(r,.8*b/domes),r*.86);
    else{
      lantern(0,-b*.34,h,r,r*(has('onion')?1.68:1));
      if(domes>=3)for(let x of [-1,1])lantern(x*.57*a,.64*b,e+pitch*.65,r*.48,r*.74);
      if(domes>=5)for(let x of [-1,1])lantern(x*.67*a,-b*.62,e+pitch*.55,r*.41,r*.75);
      if(domes>=7)for(let x of [-1,1])lantern(x*.81*a,0,e+pitch*.45,r*.39,r*.68);
    }
  }
bell(0,b-6,36,5.16)
  // Exterior treatment. Dimensions refer to wall planes of the existing local plan.
  const seam=rgb('51453a'),trimColor=light;
  const jamb=(F,u,y,W,h,z=.24,C=light)=>{
    const t=Math.min(.175,W*.24)
    for(const s of [-1,1])band('trim',F,u+s*W,t*.57,y-.09,y+h,C,z+.02,-.038)
    band('trim',F,u,W+t,y-.146,y-.038,C,z+.084,-.095)
  }
  function lancet(F,u,y,W,h,depth=.29,col=glass){
    arch(F,u,y,W,h,col,'window',depth)
    if(d>=2){
      arch(F,u,y-.036,W*1.14,h+.22,light,'trim',depth-.077)
      band('trim',F,u,Math.min(.06,W*.115),y,y+h-.22,light,depth+.074)
    }
  }
  function group(F,N,W,y,h,z){
    for(let j=0;j<N;j++)lancet(F,(j-(N-1)*.5)*W*2.45,y,W,h,z)
  }
  function gate(F,u,Y,W,height,depth,base){
    for(let i=0;i<(d===3?5:d===2?3:1);i++){
      const v=i*(d===3?.105:.16)
      arch(F,u,Y,W+v+.17,height+v+.18,i%2?masonry:light,'trim',depth-.045*i)
    }
    arch(F,u,Y,W,height,base,'door',depth+.041)
    if(d>=2){
      band('trim',F,u,.042,Y,Y+height*.77,seam,depth+.09)
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const x=u+s*(W+.11+.15*j)
        band('trim',F,x,.064,Y,Y+height*.68,light,depth+.09-.041*j)
        band('trim',F,x,.104,Y+height*.66,Y+height*.695,light,depth+.13-.041*j)
      }
      if(d===3)for(let j=-7;j<=7;j++)band('trim',F,u+j*.124*W,.012,Y+.04,Y+height*.718,seam,depth+.06)
    }
  }
  const frontActual=has('west')?walls(0,b-tw*.65,tw,tw)[0][0]:front;

  {
    const N=3,R=Math.min(1.86,a*.71/N),step=R*2.35,D=R*.91,y=e*.86
    box('wall',0,b+D,N*step*.5,D,0,y,masonry)
    hip(out,'roof',0,b+D,y+.03,Math.min(pitch,2.64),N*step*.5+.38,D+.27,.13,D+.25,topColor)
    if(d){
      const F=walls(0,b+D,N*step*.5,D)[0][0]
      for(let i=0;i<N;i++)arch(F,(i-(N-1)*.5)*step,.18,R,y-.59,shade,'door',.14)
      if(d>=2)for(let i=0;i<=N;i++)column((i-N*.5)*step,b+2*D+.055,0,y-R,R*.137,light)
      
    }
  }

  const useTimber=false,useStave=false,useGothic=false,useClassical=true;

  // Projecting cornices and ridge flashing remain legible at district range.
  if(d && fits(44)){
    box('trim',0,0,a+.184,b+.184,e-.245,e-.109,light)
    if(aisle)box('trim',0,0,c+.122,b-.267,H-.242,H-.113,light)
    box('roof',0,0,.157,b-.125,H+pitch-.125,H+pitch+.115,topColor)
  }
  if(d>=2){
    for(const [x,z,h,t,Y] of belfries){
      if(!fits(1012))break
      if(has('oct')){
        for(const j of [.675,.932])cyl('trim',x,z,Y*j,Y*j+.135,t*1.163,light,8)
        continue
      }
      for(const [F] of walls(x,z,t,t)){
        for(const s of [-1,1]){
          band('trim',F,s*t*.886,t*.081,.21,Y*.68,useTimber?light:masonry,.163)
          if(!small)band('trim',F,s*t*.41,t*.049,.725*Y,.87*Y,light,.295)
        }
        if(!small)arch(F,0,.721*Y,t*.456,.23*Y,light,'trim',.163)
      }
      for(const p of [.65,.945])box('trim',x,z,t+.096,t+.096,Y*p,Y*p+.151,light)
      if(useGothic && has('spire'))for(const i of [-1,1])for(const j of [-1,1]){
        box('wall',x+i*.88*t,z+j*.88*t,.13*t,.13*t,Y-.18,Y+t*.31,masonry)
        hip(out,'roof',x+i*.88*t,z+j*.88*t,Y+t*.31,t*.82,.15*t,.15*t,.028,.028,light)
      }
    }
    // A shallow backing follows the window arch, with deeper jambs and a sill at its foot.
    for(const [F,u,y,W,h,arched,C] of reveals){
      if(!fits(124))break
      const m=Math.min(.17,W*.24)
      const rise=arched?(pointed?Math.min(1.45*W,h*.58):Math.min(W,h*.45)):0
      if(arched)arch(F,u,y-.028,W+m,h+m+.028,C,'trim',.087)
      else band('trim',F,u,W+m,y+h,y+h+m,C,.161)
      for(const s of [-1,1])band('trim',F,u+s*(W+m*.41),m*.52,y,y+h-rise,C,.179)
      if(useClassical&&arched)band('trim',F,u,m*.79,y+h-.09,y+h+m+.16,C,.222)
    }
    if(useGothic)for(const [F] of walls(0,0,a,b).slice(2)){
      for(let i=0;i<=bays;i++){
        if(!fits(72))break
        const u=(i*2/bays-1)*(b-.39),m=Math.min(.425,b/bays*.15)
        for(let j=0;j<3;j++){
          const y=.15+j*.286*e,h=y+.286*e,depth=.58+(2-j)*.26
          band('wall',F,u,m,y,h,masonry,depth)
          band('trim',F,u,m+.036,h-.115,h+.02,light,depth+.081)
        }
      }
    }
  }
  if(d===3){
    for(const [F,u,y,W,h,arched,C] of reveals){
      if(!fits(454))break
      const m=Math.min(W*.077,.043),rise=arched?Math.min(W*1.45,h*.56):0
      const top=y+h-rise*.68
      if(useGothic && arched && W>.58){
        for(const s of [-1,1]){
          arch(F,u+s*W*.48,y+.074,W*.446,h*.797,C,'trim',.148)
          arch(F,u+s*W*.48,y+.078,W*.384,h*.758,glass,'window',.165)
        }
        const R=Math.min(W*.243,h*.071)
        roundel(F,u,y+h*.877,R,.213,C)
        roundel(F,u,y+h*.877,.7*R,.232,glass,'window')
      }else if(!small&&W>.312){
        if(W>.46)for(const s of [-1,1])band('trim',F,u+s*W*.496,m*.67,y,top,C,.211)
        for(let t of [.207,.691])if(y+h*t<top-.042)band('trim',F,u,W,y+h*t,y+h*t+m*1.56,C,.224)
      }
      band('trim',F,u,W+.141,y-.195,y-.144,C,.274)
    }
    if(useTimber)for(const [F,B] of walls(0,0,a,b)){
      for(let s of [-1,1])band('trim',F,s*(B-.101),.098,.18,e,light,.185)
      if(useStave){
        for(let u=-B+.25;u<B-.18;u+=.235)if(fits(12))band('trim',F,u,.023,.219,e-.28,seam,.047)
      }else{
        for(let y=.314;y<e-.27;y+=.178)if(fits(12))band('wall',F,0,B,y,y+.031,masonry,.052)
      }
    }
    if(useClassical)for(const [F,B] of walls(0,0,a,b)){
      const count=Math.ceil(B*3)
      for(let i=0;i<count;i++)if(fits(12))band('trim',F,B*((2*i+1)/count-1),.114,e-.387,e-.223,light,.149)
    }
  }


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
