import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { readFileSync } from 'node:fs';
import { buildSummerPalaceMember } from '../../summer_palace/models/summer-palace-eastern-courts-model.mjs';

export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url), 'utf8'));
export { surfaces } from '../../summer_palace/models/summer-palace-eastern-courts-model.mjs';
export const buildMaster = (out) => buildSummerPalaceMember(out, layout, 'master');
export function buildSkyline(out) {
  buildSummerPalaceMember(out, layout, 'skyline');
  // The forecourt follows the same paired survey strips as the higher levels.
  for (const strip of layout.eastCourts.paving)
    for(let i=1;i<strip.length;i++) {
      const [[a,b],[c,d]]=strip.slice(i-1,i+1);
      for (const t of [[a,b,d],[a,d,c]]) {
        const n=normalFor(...t);
        const points=n[1]>0?t:t.toReversed();
        out.addTriangle('stone','palette:#ffffff',points,normalFor(...points),points.map(([x,,z])=>[x,z]),[0.56,0.535,0.48]);
      }
    }
}
export const buildDistrict = (out) => buildSummerPalaceMember(out, layout, 'district');
export const buildStreet = (out) => buildSummerPalaceMember(out, layout, 'street');
export const buildCloseup = (out) => buildSummerPalaceMember(out, layout, 'closeup');
