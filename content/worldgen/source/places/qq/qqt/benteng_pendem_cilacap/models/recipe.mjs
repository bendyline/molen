import { abox, rgb, facade, fbox, quad4, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "benteng_pendem_cilacap",
  "title": "Benteng Pendem, Cilacap",
  "anchor": [
    109.0167643,
    -7.7490663
  ],
  "heading": 0,
  "footprint": [
    193,
    180
  ],
  "description": "Exposed coastal batteries at Benteng Pendem. A low arc of earth-covered casemates encloses the open court, with a long fourteen-cell barracks range, double-height magazine and smaller service blocks.",
  "estimates": [
    "Interpretation of the surviving exposed core. The northern range and site paths provide the horizontal constraints. Earthwork width, height, allocation of functions and other chamber locations are inferred. Subterranean tunnel, lost defenses, tourist installations and moat terrain excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/benteng-pendem-cilacap/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Grass-covered earth over plastered brick. Fourteen barrack chambers, eleven cannon positions, two-storey magazine and an eastern entrance."
    },
    {
      "url": "https://www.openstreetmap.org/way/93126837",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named fort site near the eastern approach. Cardinal axes retained for the angled runs of the defenses. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/429979067",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Northern range approximately 85 m long with a central section angled about 11 degrees north of east. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/429979069",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Interior path bends south at the west end of that range and sweeps around the inner court. Used for alignment of the west and south batteries. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "brick",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d){
  const grass=rgb('74804a'),moss=rgb('656e41'),stone=rgb('bdab8d'),brick=rgb('9c553e'),dark=rgb('382d25'),base=rgb('8c806d');
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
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
// Closed positive-order plan, optional inset crown.
  function plan(s,p,y,h,c,upper=p){
    const lo=p.map(([x,z])=>[x,y,z]),hi=upper.map(([x,z])=>[x,h,z]);
    fan(out,s,lo,c);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      quad4(out,s,lo[i],hi[i],hi[j],lo[j],c);
    }
    fan(out,s,hi.reverse(),c);
  }

  // Each pair of endpoints gives the inward-facing line of the chambers.
  function battery(a,b,r,h,n,magazine=false){
    const x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z);
    const F=facade([(a[0]+b[0])/2+20,(a[1]+b[1])/2+2],[x/L,z/L]);
    const at=(u,v)=>{const [x,,z]=F.P(u,0,v);return [x,z]};
    const bed=(w,f,k)=>[at(-w,-k),at(w,-k),at(w,f),at(-w,f)];
    band('wall',F,0,L/2,0,h,stone,0,-r);
    plan('roof',bed(L/2+.56,.46,r+1.18),h-.32,h+2.3,grass,bed(L/2-1.41,-2.3,r-1.41));
    plan('roof',bed(L/2+.11,-r+1.25,r+6),0,h-.14,moss,bed(L/2-.96,-r+1.55,r+.79));
    if(!d)return;
    band('foundation',F,0,L/2+.11,.01,.7,base,.24,-.38);
    band('trim',F,0,L/2+.22,h-.84,h-.32,brick,.4,-.73);

    for(let j=0;j<n;j++){
      const u=L*((j+.5)/n-.5),w=Math.min(1.87,.32*L/n);
      const y=magazine?4.63:.06;
      arch(F,u,.06,w,3.56,dark,'door',.41);
      if(magazine)arch(F,u,y,w,3.19,dark,'window',.49);
      if(d>=2){
        arch(F,u,.04,w+.31,3.89,brick,'trim',.29);
        for(const sign of [-1,1])band('foundation',F,u+sign*w*.85,.11,.19,2.34,base,.53);
        band('trim',F,u,.22,3.39,3.94,stone,.56);
        if(d===3)for(let k=0;k<7;k++)for(let side of [-1,1])band('trim',F,u+side*w*.93,.18,k*.37+.07,k*.37+.36,k%2?brick:rgb('854734'),.63);
      }
    }
  }
  battery([-59,-59],[24,-78],7.62,5.29,14);
  battery([-84,-20],[-79,-55],20.38,5.78,3);
  battery([-75,27],[-86,-15],21.33,5.91,4);
  battery([-47,73],[-73,31],17.16,6.13,4);
  battery([24,85],[-37,86],8.51,5.22,9);
  battery([58,74],[30,83],12.45,9.44,4,true);
  battery([52,-58],[53,-27],9.23,4.95,5);
  battery([-12,12],[14,12],10.72,4.78,4);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
