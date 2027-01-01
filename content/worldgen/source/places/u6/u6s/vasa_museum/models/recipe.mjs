import { lathe, rgb, facade, fbox, quad4, tri, fan, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "vasa_museum",
  "title": "Vasa Museum",
  "anchor": [
    18.09139,
    59.32821
  ],
  "heading": 0,
  "footprint": [
    85,
    159
  ],
  "description": "A faceted copper roof steps up from the long north wing to the ship hall. Three stylized masts and yards project through its ridge.",
  "estimates": [
    "Copper hues, timber courses, roof planes, mast heights, yard geometry and apertures are estimated. The angular volumes simplify the map outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/vasa-museum/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "vasa-museum-wp describes the copper roof and stylized masts above the 69 m vessel."
    },
    {
      "url": "https://www.openstreetmap.org/way/27288534",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Museum aggregate spans about 86 by 161 m including the long northern galleries. Center shifted 30 m north of the story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1557707429",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Central 41 m ship hall axis. Projected heights from adjoining parts 1557707428, 1557707430 and 1557707423. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1557707419",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "West roof cluster near 24 m with lower north galleries on parts 1557707420 and 1557707421. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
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
  "foundation": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d) {
  const copper=[rgb('55635f'),rgb('809b8b'),rgb('536e65')], ochre=rgb('c89a57'), red=rgb('853d2a'), timber=rgb('743d30'), glass=rgb('33474b');
  // Each convex body has clipped corners, a concrete sill and folded copper cap.
  function hall(path,h,rise,c,idx){
    const points=path.map(([x,z])=>[x,z+30]);
    if(points.reduce((a,[x,z],i)=>a+x*points[(i+1)%points.length][1]-z*points[(i+1)%points.length][0],0)<0)points.reverse();
    const mid=points.reduce(([u,v],[x,z])=>[u+x/points.length,v+z/points.length],[0,0]);
    const P=([x,z],y,f=1)=>[mid[0]+f*(x-mid[0]),y,mid[1]+f*(z-mid[1])];
    fan(out,'foundation',points.map(p=>P(p,0)),rgb('88786b'));
    for(let j=0;j<points.length;j++){
      const a=points[j], b=points[(j+1)%points.length], F=wallFace(b,a),L=F.length;
      const e=h-rise;
      quad4(out,'wall',P(a,0),P(a,e),P(b,e),P(b,0),c);
      quad4(out,'roof',P(a,e),P(a,e+.66,1.047),P(b,e+.66,1.047),P(b,e),copper[2]);
      tri(out,'roof',P(a,e+.66,1.047),P(mid,h),P(b,e+.66,1.047),copper[(j+idx)%3]);
      if(!d||L<6)continue;
      fbox(out,'foundation',F,.06,L-.06,0,1.84,-.18,.23,rgb('88786b'),{bottom:true});
      fbox(out,'window',F,.56,L-.56,e-3.5,e-.48,-.11,.15,glass,{bottom:true});
      if(d>=2)for(let i=1.42;i<L-.62;i+=3.5) {
        fbox(out,'trim',F,i,i+.17,e-3.56,e-.34,.08,.28,rgb('433733'),{bottom:true});
        if(d===3)for(let k=0;k<3;k++)
          fbox(out,'wall',F,i+.34*k,i+.34*k+.084,1.84,e-3.51,-.05,.07,timber,{bottom:true});
      }
    }
  }
  hall([[-32,-54],[-6,-112],[9,-72],[6,-45],[-12,-39]],18.5,5.2,red,1);
  hall([[0,-39],[9,-88],[25,-52],[12,-25]],19,3.3,ochre,2);
  hall([[-42,-7],[-27,-40],[-18,-48],[13,-29],[-4,1]],21,4.8,red,0);
  hall([[-43,19],[-27,-8],[-16,-5],[-29,38]],15.5,3.6,ochre,1);
  hall([[-34,27],[-13,-19],[12,-26],[-12,37]],24,5.4,red,0);
  hall([[-28,40],[-24,27],[-8,17],[1,34],[-9,42]],25.2,5.2,timber,2);
  hall([[-17,39],[-11,20],[15,32],[5,46]],33,8.1,red,1);
  hall([[12,28],[28,-29],[43,3],[24,33]],33.5,8.6,ochre,0);
  hall([[9,-21],[24,-52],[31,-32],[32,-10]],31,5.7,red,0);
  hall([[-13,24],[10,-23],[32,-12],[11,35]],41,11.6,red,1);
  hall([[6,45],[11,32],[21,36],[22,49],[7,49]],17,3.4,ochre,2);
  for(const [x,z,h,w] of [[19,-15,47,8],[11,5,53,11],[2,25,49,9]]){
    const F=facade([x,z+30],[.91,.41]);
    lathe(out,'trim',[x,z+30],[[23,.72,.72],[h-7,.45,.45],[h,.24,.24]],6+d*2,timber,{capBottom:true});
    for(const [y,a] of [[h-8,w],[h-3.6,w*.65]]){
      fbox(out,'trim',F,-a,a,y-.18,y+.18,.24,.68,rgb('663e2b'),{bottom:true});
      if(d){
        lathe(out,'trim',[x,z+30],[[y-.96,.55,.55],[y-.46,1.07,1.07],[y-.34,1.07,1.07]],10,timber,{capBottom:true});
        if(d>1)for(let i=1;i<5;i++)lathe(out,'trim',[x,z+30],[[y-i*1.24,.549,.549],[y-i*1.24+.116,.549,.549]],12,red,{capBottom:true});
        for(const s of [-1,1])fbox(out,'trim',F,s*a-.21,s*a+.21,y-.31,y+.28,.17,.75,ochre,{bottom:true});
      }
    }
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
