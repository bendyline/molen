import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, fbox, outwardRing, quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { footballFrame, markedFootballPitch, mix } from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: .96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: .91 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: .79 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: .74 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: .89 },
  glass: { slot: 'window', localRef: 'palette:#dbe5e9', roughness: .45 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: .99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: .93 },
};

const concrete = rgb('a9aaa1'), dark = rgb('6f736e'), panel = rgb('b8bdb9');
const roof = rgb('c2c6be'), underside = rgb('8c9791'), steel = rgb('d2d2c6');
const glass = rgb('506871'), yellow = rgb('caa84a'), red = rgb('a74945'), banner = rgb('aa4947');
const reds = ['a34c49', 'b24f48', 'a24543', 'a65347'].map(rgb);
const gold = ['c6a552', 'bba153', 'cead58'].map(rgb);
const frame = footballFrame(site);
const { p } = frame;
const h = y => y + site.fieldY;

function facade(out, stand, basis, level) {
  const { face, p, span } = basis;
  const [lo, hi] = span(stand.span);
  const depth = q => (q[0] - site.center[0]) * face.normal[0] + (q[1] - site.center[1]) * face.normal[1];
  const outline=outwardRing(stand.outline);
  for (const [i,a] of outline.entries()) {
    const b=outline[(i+1)%outline.length];
    if (Math.max(depth(a),depth(b))<stand.depth[0]+1.7) continue;
    const wall=wallFace(a,b), w=wall.length;
    if (w<.38) continue;
    const inward=wall.normal[0]*face.normal[0]+wall.normal[1]*face.normal[1]<-.55;
    if(inward && (depth(a)+depth(b))/2<stand.depth[0]+10)continue;
    const top=stand.backWall;
    quad4(out,'wall',wall.P(0,h(-1.5)),wall.P(w,h(-1.5)),wall.P(w,h(top)),wall.P(0,h(top)),i%3===0?panel:concrete);
    if (level===0) continue;
    const long=w>10;
    const count=Math.max(1,Math.round(w/(level===1?14:7.8)));
    const band=(slot,y0,y1,tint,d) =>
      quad4(out,slot,wall.P(0,h(y0),d),wall.P(w,h(y0),d),wall.P(w,h(y1),d),wall.P(0,h(y1),d),tint);
    band('concrete',2.5,3.33,panel,.015);
    band('frame',top-1.35,top-.65,dark,.045);
    if(level>=2 && long && Math.min(depth(a),depth(b))>stand.depth[1]-8)
      band('wall',top,stand.height-.48,panel,0);
    if (!long) continue;
    for (let j=0;j<count;j++) {
      const a=w*j/count, b=w*(j+1)/count;
      fbox(out,'concrete',wall,a+.12,a+.53,h(-.46),h(top+.16),-.2,.37,panel);
      if (level===1) continue;
      fbox(out,'glass',wall,a+1.1,b-.38,h(6.9),h(10.95),.012,.094,glass);
      fbox(out,'glass',wall,a+1.53,b-1.03,h(.12),h(2.28),.025,.15,dark);
      if (stand.name==='Lepagnot')fbox(out,'glass',wall,a+.84,b-.31,h(11.25),h(14.65),.025,.121,glass);
    }
  }
  const lip=stand.depth[0]-.85;
  quad4(out,'frame',p(hi,.12,lip),p(lo,.12,lip),p(lo,.96,lip),p(hi,.96,lip),banner);
  if (level < 1) return;
  const d=stand.depth[1]-.6;
  quad4(out,'wall',p(hi,stand.backWall,d),p(lo,stand.backWall,d),p(lo,stand.height-.6,d),p(hi,stand.height-.6,d),panel);
}

function stands(out, level) {
  for (const stand of site.stands) {
    const basis=standFrame(site,stand.side), { p,span,face }=basis;
    const [a,b]=span(stand.span);
    const [near,far]=stand.depth;
    const lep=stand.name==='Lepagnot', side=stand.side[0]==='v';
    const mid=mix(near,far,lep?.46:.54), split=lep?7.45:8.0;
    straightTier(out,basis,{span:[a+.8,b-.74],depth:[near,mid],height:[.65,split],rows:stand.rows[0]},reds,level);
    straightTier(out,basis,{span:[a+.9,b-.9],depth:[mid+1.85,far],height:[split+(lep?4.35:2),stand.backWall],rows:stand.rows[1]},
      side?reds:gold,level);
    fbox(out,'concrete',face,a+.7,b-.7,h(split-.31),h(split+.18),mid-.48,mid+2.41,panel);
    fbox(out,'frame',face,a+.7,b-.7,h(split+(lep?3.63:1.27)),h(split+(lep?4.18:1.64)),mid+.92,mid+1.25,yellow);
    if (level>=1) {
      fbox(out,lep?'glass':'concrete',face,a+.8,b-.8,h(split+.17),h(split+(lep?3.58:1.24)),mid+1.14,mid+1.61,lep?glass:concrete);
      if (lep && level>=2) for (let x=a+3;x<b-1;x+=3.1)
        fbox(out,'frame',face,x-.075,x+.075,h(split+.18),h(split+3.57),mid+1.09,mid+1.3,steel);
    }
    facade(out,stand,basis,level);
    const [lip,back]=stand.roof;
    const top=stand.height, front=top+1.34;
    const count=[1,6,12,16][level];
    for (let i=0;i<count;i++) {
      const u=mix(a-.6,b+.6,i/count), v=mix(a-.6,b+.6,(i+1)/count);
      const d=(u+v)/2, tint=i%4===2?panel:roof;
      quad4(out,'roof',p(u,top,back),p(v,top,back),p(v,front,lip),p(u,front,lip),tint);
      quad4(out,'roof',p(v,top-.21,back),p(u,top-.21,back),p(u,front-.21,lip),p(v,front-.21,lip),underside);
      quad4(out,'frame',p(u,front,lip),p(v,front,lip),p(v,front-.64,lip),p(u,front-.64,lip),steel);
      if (level===0) continue;
      beam(out,'frame',p(d,front-.55,lip+.3),p(d,top-.62,back-1.5),.19,.24,steel);
      if (level>=2) {
        beam(out,'frame',p(d,front-.55,lip+.3),p(d,top-1.36,mix(lip,back,.54)),.13,.14,steel);
        beam(out,'frame',p(d,top-1.36,mix(lip,back,.54)),p(d,top-.62,back-1.5),.13,.14,steel);
      }
    }
    if (level>1) for (const u of [a,b]) {
      const corners=[p(u,split,mid+2),p(u,stand.backWall,back),p(u,top,back),p(u,front-1,lip+6)];
      if (u===b) corners.reverse();
      quad4(out,'wall',...corners,concrete);
    }
  }
}

function roofSupport(out, level) {
  const { corners, y, peak }=site.truss;
  for (const [i,[u,v]] of corners.entries()) {
    const [U,V]=corners[(i+1)%corners.length], [B,C]=corners[(i+corners.length-1)%corners.length];
    const at=(t,height)=>p(mix(u,U,t),height,mix(v,V,t));
    const apex=p(u,peak,v), bottom=p(u,1.3,v);
    beam(out,'frame',bottom,apex,.64,.61,steel);
    beam(out,'frame',at(0,y),at(1,y),.39,.42,steel);
    beam(out,'frame',at(.001,y-3.05),at(.999,y-3.05),.32,.38,steel);
    beam(out,'frame',apex,at(.21,y),.137,.135,steel);
    beam(out,'frame',apex,p(mix(u,B,.22),y,mix(v,C,.22)),.137,.135,steel);
    const braces=[3,9,15,21][level];
    for (let j=0;j<braces;j++) {
      const a=j/braces, b=(j+1)/braces;
      beam(out,'frame',at(a,y-(j%2?0:3.05)),at(b,y-(j%2?3.05:0)),.15,.17,steel);
      if (level>=2 && j%2===1)beam(out,'frame',at(a,y),at(a,y-3.05),.12,.13,steel);
    }
    if (level>=2)beam(out,'frame',apex,at(.13,y),.086,.088,steel);
  }
}

function build(out, level) {
  const mesh=withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  stands(out, level);
  roofSupport(out, level);
  const {outline,grade}=site.serviceBuilding;
  extrude(mesh,'wall',outline,grade-1,grade+3.1,concrete,{topSlot:'roof',topColor:underside});
}

export const buildSkyline = out => build(out, 0);
export const buildDistrict = out => build(out, 1);
export const buildStreet = out => build(out, 2);
export const buildCloseup = out => build(out, 3);
export const buildMaster = buildCloseup;
