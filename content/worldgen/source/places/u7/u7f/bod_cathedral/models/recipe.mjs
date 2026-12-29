import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "bod_cathedral",
  "title": "Bodø Cathedral",
  "anchor": [
    14.3815185,
    67.282418
  ],
  "heading": 65,
  "footprint": [
    21,
    48
  ],
  "description": "Bodø Cathedral — modernist nave and a detached 36 m bell tower with clock faces.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/bod-cathedral-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Rising from the ashes of a World War II bombing that leveled Bodø's city center, this modernist concrete cathedral carries a memorial inscription: 'No one named, no one forgotten.'"
    },
    {
      "url": "https://www.openstreetmap.org/way/918203624",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -50, -21, 0, 17 m from story point. Mapped height 9 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/918203632",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building_part control at east/south bounds -47, -20, 7, 12 m, height 17 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/152828682",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -63, -2, -56, 5 m, height 20 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/918203622",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "building control at east/south bounds -61, 0, -59, 3 m, height 34 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q890127"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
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
  const pointed=false,small=true;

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
  const shade=rgb('363434'),light=rgb('ece6db'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('32434b'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const w=10.5, b=24, H=9.3,pitch=4.1,style="square",bays=11, T=0, tw=0, domes=0, masonry=rgb("d9ceb6"),topColor=rgb("717e74");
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
        windowBay(F,u,e*.607,bw*.47,e*.328,!has('square'));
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

  // Freestanding open bell frame with three bays to each side.
  {
    const x=-12,z=33,t=2.61,h=20.65
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(!i||i===3||!j||j===3)
       box('wall',x+t*(2*i/3-1),z+t*(2*j/3-1),.214,.214,0,h,light)
    for(let i=1;i<=4;i++)box('trim',x,z,t+.28,t+.28,h*i/4-.43,h*i/4,light)
    hip(out,'roof',x,z,h,15.35,t+.46,t+.46,.085,.085,topColor)
    if(d)for(let i=1;i<=3;i++)for(let j=-1;j<=1;j++)
      cyl('trim',x+j*1.38,z,i*h/4+2.07,i*h/4+4.82,.56,shade,n,.32)
    for(const s of [-1,1])for(const y of [.285,.506]){
      const X=s*(a+1.06)
      box('wall',X,0,1.11,b,y>.3?.285*e-.34:0,y*e-.34,masonry)
      hip(out,'roof',X,0,y*e-.34,.61,1.25,b+.12,.42,b-.01,rgb('64826e'))
      if(d){
        const F=walls(X,0,1.11,b)[s===1?2:3][0]
        for(let j=-4;j<=4;j++)for(const k of [-1,1])band('window',F,j*4.48+k*.34,.218,y*e-1.61,y*e-.73,glass,.083)
      }
    }
  }

  const useTimber=false,useStave=false,useGothic=false,useClassical=false;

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
