import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "independence_temple",
  "title": "Independence Temple",
  "anchor": [
    -94.4262963,
    39.0908962
  ],
  "heading": 3,
  "footprint": [
    126,
    106
  ],
  "description": "Independence Temple — nautilus sanctuary with a twisting stainless steel spire rising to 300 feet.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/independence-temple-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A stainless steel spiral modeled on the nautilus shell, the Community of Christ's temple in Independence stands on land set apart for a temple in 1831 and opens its doors to the public for a weekly prayer for peace."
    },
    {
      "url": "https://www.openstreetmap.org/way/341907718",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -59, -60, 72, 48 m from story point. Mapped height 8 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q6016212"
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
    "graph": "metal_stainless",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_stainless",
    "roughness": 0.49,
    "metallic": 0.36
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
  const shade=rgb('363434'),light=rgb('859199'),gold=rgb('e3ad45'),stone=rgb('74808a'),glass=rgb('3c5362'),slate=rgb('45515a'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('94a2aa');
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
    if(arched)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.11,y-.15,y+.03,c,.23);
      band('trim',F,u,.055,y,y+h-.11,c,.19);
      if(d===3)band('trim',F,u,w+.02,y+h*.45,y+h*.45+.086,c,.21);
    }
  }
  const radial=(x,z,r,a)=>facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);

  const w=63, b=53;
  cyl('wall',6,-4,0,12,45,light,n*2);
  box('wall',-27,12,29,25,0,8,stone);
  const m=[10,19,31,53][d];
  lathe(out,'roof',[12,-6],Array.from({length:m+1},(_,j)=>{let t=j/m,r=.21+35*(1-t)**2.18;return [11.84+t*79.6,r,r]}),n*2,ivory,{capBottom:true});
  for(let i=0;i<m*2;i++){
    const t=i/(m*2),a=t*Math.PI*6.35,r=.15+35*(1-t)**2.18,x=12+r*Math.sin(a),z=-6+r*Math.cos(a);
    const ray=u=>{const a=u*Math.PI*6.35,r=.343+35*(1-u)**2.18;return [12+r*Math.sin(a),11.33+u*79.36,-6+r*Math.cos(a)]};
     const A=ray(t),B=ray((i+1)/(2*m)),above=(a,y)=>[a[0],a[1]+y,a[2]],Y=.247+2.912*(1-t)**1.5;
     quad4(out,'trim',A,B,above(B,Y),above(A,Y),slate);
     quad4(out,'trim',above(A,Y),above(B,Y),B,A,slate);
     if(d)quad4(out,'trim',above(A,Y),above(B,Y),above(B,Y+.31),above(A,Y+.31),rgb('d8dede'));
  }
  if(d)for(let j=0;j<24;j++){
    const F=radial(6,-4,44.92,j*Math.PI/12);
    band('window',F,0,4.1,1.1,9.4,glass,.42);
    if(d>=2)for(let v=-3;v<=3;v++)band('trim',F,v, .12,.3,10.38,light,.64);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
