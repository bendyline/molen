// Where a walker lands when there is no room where they were asked to stand: the order of the
// searches, without a view. earth-view.test.ts stands one outside a hall too wide for the first.

import { describe, expect, it } from 'vitest';
import { createWalkLanding, type WalkLandingSearch } from '../src/client/walk-landing';

/** Search every frame, 16 ms apart, until `found` takes one; every search made, with its time. */
function run(found: (search: WalkLandingSearch) => boolean | 'unseen', yaw = 0, frames = 2_000) {
  const landing = createWalkLanding();
  const made: (WalkLandingSearch & { at: number })[] = [];
  for (let at = 0; at < frames * 16; at += 16) {
    const search = landing.next(100, 50, yaw, at);
    if (search === undefined) continue;
    made.push({ ...search, at });
    const result = found(search);
    if (result === true) return { made, landing, at };
    if (result === 'unseen') landing.unseen();
    else landing.failed();
  }
  return { made, landing, at: undefined };
}

const away = ({ x, z }: WalkLandingSearch) => Math.hypot(x - 100, z - 50);

describe('walk landing', () => {
  it('tries the spot itself at once, and lands there when there is room', () => {
    const { made, at } = run(() => true);
    expect(at).toBe(0);
    expect(made).toMatchObject([{ x: 100, z: 50, asked: true, options: {} }]);
  });

  it('gives what stands at the spot a moment to change before looking elsewhere', () => {
    const { made } = run((search) => search.asked && false, 0, 60);
    const here = made.filter((search) => search.asked);
    expect(here.length).toBeGreaterThan(3);
    expect(here.length).toBeLessThan(10);
    const first = made.find((search) => !search.asked);
    expect(first?.at).toBeGreaterThanOrEqual(600);
    expect(first?.at).toBeLessThan(1_000);
  });

  it('looks outward, behind the spot first so it stands ahead, and never into water', () => {
    // Facing +Z: behind is -Z.
    const { made } = run((search) => !search.asked, Math.PI / 2);
    const first = made.at(-1) as WalkLandingSearch;
    expect(first.x).toBeCloseTo(100, 6);
    expect(first.z).toBeCloseTo(50 - 24, 6);
    expect(first.options).toMatchObject({ water: false });
    const around = run(() => false).made.filter((search) => !search.asked);
    expect(away(around[0] as WalkLandingSearch)).toBeCloseTo(24, 6);
    expect(Math.max(...around.map(away))).toBeCloseTo(250, 6);
  });

  it('prefers somewhere with room, unless a tight spot is much nearer', () => {
    const roomy = (search: WalkLandingSearch) => (search.options.room ?? 0) > 0;
    // Open ground everywhere farther than 60 m, and a gap between walls at 24 m.
    const near = run((search) => !search.asked && (away(search) > 60 || !roomy(search)));
    expect(away(near.made.at(-1) as WalkLandingSearch)).toBeCloseTo(72, 6);
    // Room only from 100 m on: the gap.
    const far = run((search) => !search.asked && (away(search) > 100 || !roomy(search)));
    expect(away(far.made.at(-1) as WalkLandingSearch)).toBeCloseTo(24, 6);
  });

  it('stands on top where nothing around is open', () => {
    const { made, at } = run((search) => search.options.roofs === true);
    expect(made.at(-1)).toMatchObject({ x: 100, z: 50, asked: true, options: { roofs: true } });
    expect(at).toBeLessThan(3_000);
  });

  it('comes back for ground that was not drawn yet, for a while', () => {
    let seen = 0;
    const { at } = run((search) => {
      if (search.asked) return search.options.roofs === true;
      return away(search) < 30 && ++seen > 40 ? true : 'unseen';
    });
    // Open ground 24 m off that took three passes to arrive: not the roof.
    expect(seen).toBe(41);
    expect(at).toBeLessThan(8_000);
    const never = run((search) => (search.asked ? search.options.roofs === true : 'unseen'));
    expect(never.at).toBeGreaterThanOrEqual(8_000);
    // The pass it is in when the time is up is finished: 144 searches, here one a frame.
    expect(never.at).toBeLessThan(8_000 + 150 * 16);
  });

  it('starts over for another spot, and for the same one asked for again', () => {
    const { landing, at = 0 } = run((search) => !search.asked);
    landing.landed();
    expect(landing.next(100, 50, 0, at + 16)).toMatchObject({ asked: true, options: {} });
    expect(landing.next(300, 50, 0, at + 32)).toMatchObject({ x: 300, asked: true });
  });
});
