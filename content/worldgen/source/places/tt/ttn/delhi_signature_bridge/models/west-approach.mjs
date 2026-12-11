import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const { geometry } = JSON.parse(readFileSync(new URL('../west-approach.json', import.meta.url), 'utf8'));
const asphalt = rgb('616a6d');
const concrete = rgb('b6bab3');
const paint = rgb('d8d8cc');

function panel(out, material, p, color) {
  quad(out, material, p, normalFor(...p.slice(0, 3)), color);
}

function slab(out, stations) {
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const aL = [a.x, a.y, a.left];
    const aR = [a.x, a.y, a.right];
    const bL = [b.x, b.y, b.left];
    const bR = [b.x, b.y, b.right];
    const aLow = a.y - a.depth;
    const bLow = b.y - b.depth;
    const aLL = [a.x, aLow, a.left];
    const aLR = [a.x, aLow, a.right];
    const bLL = [b.x, bLow, b.left];
    const bLR = [b.x, bLow, b.right];
    panel(out, 'deck', [aL, aR, bR, bL], asphalt);
    panel(out, 'concrete', [aL, bL, bLL, aLL], concrete);
    panel(out, 'concrete', [aR, aLR, bLR, bR], concrete);
    panel(out, 'concrete', [aLL, bLL, bLR, aLR], concrete);
  }
}

function parapet(out, stations, side) {
  const inward = side === 'left' ? 0.36 : -0.36;
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const aZ = a[side];
    const bZ = b[side];
    const outside = [[a.x, a.y, aZ], [b.x, b.y, bZ], [b.x, b.y + 1.02, bZ], [a.x, a.y + 1.02, aZ]];
    const inside = outside.map(([x, y, z]) => [x, y, z + inward]);
    if (side === 'left') {
      panel(out, 'concrete', outside, concrete);
      panel(out, 'concrete', [...inside].reverse(), concrete);
      panel(out, 'concrete', [outside[3], outside[2], inside[2], inside[3]], concrete);
    } else {
      panel(out, 'concrete', [...outside].reverse(), concrete);
      panel(out, 'concrete', inside, concrete);
      panel(out, 'concrete', [inside[3], inside[2], outside[2], outside[3]], concrete);
    }
  }
}

function markings(out, stations) {
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const width = Math.min(a.right - a.left, b.right - b.left);
    if (width < 6.6) continue;
    const fractions = width > 13.2 ? [0.25, 0.5, 0.75] : [0.5];
    for (const fraction of fractions) {
      for (let x = a.x + 1; x + 2.4 < b.x; x += 5.2) {
        const stripe = (station, lateral) => {
          const t = (station - a.x) / (b.x - a.x);
          const start = a.left + fraction * (a.right - a.left);
          const end = b.left + fraction * (b.right - b.left);
          return [station, a.y + t * (b.y - a.y) + 0.015, start + t * (end - start) + lateral];
        };
        panel(out,'marking',[stripe(x,-0.065),stripe(x,0.065),stripe(x+2.4,0.065),stripe(x+2.4,-0.065)],paint);
      }
    }
  }
}

export function westernTransition(out, detail) {
  for (const [key, stations] of Object.entries(geometry)) {
    slab(out, stations);
    if (detail === 0) continue;
    if (key !== 'northBranch') parapet(out, stations, 'left');
    if (key !== 'northMain') parapet(out, stations, 'right');
    if (key === 'south' || key === 'combinedNorth') markings(out, stations);
  }
  box(out, 'concrete', [-535.5,-2,-12.4], [-532.9,6.84,-3.8], concrete);
  box(out, 'concrete', [-531.1,-2,4.5], [-528.5,6.9,11.6], concrete);
}

