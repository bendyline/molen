/**
 * Fuel on board and height above ground are simulated, so a gauge marked with either has to follow
 * it. Seven aircraft once showed a fixed fuel load, and two a radar altimeter stuck at its stop.
 * Gauges for what the simulation lacks (oil, temperatures) are not checked here: see "Reusable
 * instrument wiring" in docs-src/guide/vehicle-interiors.md.
 */
import { readdir, readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import {
  compileModelSignalExpressions,
  modelSignalDisplacement,
  readModelSignals,
} from '../../client/dist/instruments.mjs';

const base = new URL('../../../content/entities/source/aircraft/', import.meta.url);
const fleet = [];
for (const entry of await readdir(base, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const { types } = JSON.parse(
    await readFile(new URL(`${entry.name}/entity.types.json`, base), 'utf8'),
  );
  fleet.push([entry.name, Object.values(types)[0].components.aircraft.spec]);
}
fleet.sort(([a], [b]) => a.localeCompare(b));

/** Every needle whose name matches, with where it stands for a given aircraft state. */
function needles(spec, pattern) {
  const { bindings = [], sources, derived = {} } = spec.visual.interior ?? {};
  const read = compileModelSignalExpressions(derived);
  return bindings
    .filter((binding) => binding.property === 'rotation' && pattern.test(binding.node))
    .map((binding) => ({
      node: binding.node,
      at: (state) => {
        const components = { aircraft: { spec }, aircraftState: state, aircraftInput: {} };
        const signals = read({
          ...state,
          ...readModelSignals(sources, (name) => components[name]),
        });
        return modelSignalDisplacement(binding, signals[binding.source]);
      },
    }));
}

const engine = { rpm: 0.9 };
const running = { rpm: 0.9, airspeed: 60, engines: { 'engine-1': engine, 'engine-2': engine } };
const FUEL = /fuel(?!-(?:pressure|flow|valve|selector|control))|F15-quantity$/i;

const withFuel = fleet.filter(([, spec]) => needles(spec, FUEL).length > 0);
it('finds the fuel gauges', () => {
  expect(withFuel.map(([slug]) => slug)).toEqual([
    'bell-206b',
    'bell-412ep',
    'dhc-2',
    'f-15c',
    'f-16b',
    'oh-6',
    'ov-10',
    'p-51',
    'pa-28-180',
    'robinson-r44',
    'uh-1h',
  ]);
});

it.each(withFuel)('%s shows the fuel on board, on its scale', (_slug, spec) => {
  const { capacity } = spec.fuel;
  const early = needles(spec, FUEL).map(({ node, at }) => {
    const [empty, most, full, unread] = [0, 0.95, 1, undefined].map((share) =>
      at({ ...running, fuel: share === undefined ? undefined : share * capacity }),
    );
    expect(Math.abs(full - empty), `${node} rises with the fuel`).toBeGreaterThan(0.5);
    expect(unread, `${node} reads full before the first burn`).toBe(full);
    return Math.abs(full - most);
  });
  // Full tanks past the end of the scale would hide the first of the burn. One moving needle is
  // enough: the R44's main tank stays full while the auxiliary tank drains into it.
  expect(Math.max(...early)).toBeGreaterThan(0.02);
});

const RADAR = /radar-altimeter$|radio-height$/;
it.each(
  fleet.filter(([, spec]) => needles(spec, RADAR).length > 0),
)('%s shows its height above the ground', (_slug, spec) => {
  for (const { node, at } of needles(spec, RADAR)) {
    const [low, high] = [60, 900].map((altitudeAGL) => at({ ...running, altitudeAGL }));
    expect(Math.abs(high - low), node).toBeGreaterThan(1);
  }
});
