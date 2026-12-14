import { expect, it } from 'vitest';
import { checkCabinShell, measureCockpit } from '../scripts/cockpit-sweep.mjs';

it('counts distinct vertices, including trim just inside a three-sided corner', () => {
  // The liner sits 1 cm inside the top, right and front surfaces. An eye-ray
  // offset of 3 cm would miss all three. The last tip is genuinely outside.
  const shell = [
    [1, -1, -1, 1, 2, -1, 1, 1, 2],
    [-1, 1, -1, 2, 1, -1, 1, 1, 2],
    [-1, -1, 1, 2, -1, 1, 1, 2, 1],
  ].map((v) => ({ v, cockpit: false }));
  const trim = {
    part: 'liner',
    cockpit: true,
    v: [0.99, 0.99, 0.99, 0.98, 0.99, 0.99, 0.99, 0.98, 0.99],
  };
  const tip = { part: 'bracket', cockpit: true, v: [...trim.v.slice(0, 6), 1.02, 1.02, 1.02] };
  const check = (parts) => checkCabinShell([...shell, ...parts], [0, 0, 0]);
  expect(check([trim])).toMatchObject({ samples: 3, share: 0 });
  expect(check([tip, trim])).toEqual({
    samples: 4,
    share: 25,
    at: [1.02, 1.02, 1.02],
    parts: { bracket: 1 },
  });
  expect(check([...Array(1100).fill(trim), tip])).toEqual(check([tip, trim]));
});

it('reports both the forward ray and the shared instrument panel on the R44', async () => {
  const row = await measureCockpit('robinson-r44');
  expect(row.forwardPanel).toBeGreaterThan(1.25);
  expect(row.display.node).toMatch(/^R44-ATT/);
  expect(row.panel).toBeCloseTo(0.9, 1);
  expect(row.flags).not.toContain('panel');
}, 30000);

it('places the OH-6 eye over the cushion and clear of the backrest and door', async () => {
  const row = await measureCockpit('oh-6');
  expect(row.cushion).toBeGreaterThan(0.7);
  expect(row.seatback).toBeGreaterThan(0.2);
  expect(row.wall).toBeGreaterThan(0.2);
  expect(row.headroom).toBeGreaterThan(0.17);
}, 30000);

it('keeps the parked H145 wipers below or beside the forward sightline', async () => {
  const row = await measureCockpit('airbus-h145');
  expect(row.overNose).toBeLessThanOrEqual(-15);
}, 30000);
