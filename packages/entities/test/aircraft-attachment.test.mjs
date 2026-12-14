import { describe, expect, it } from 'vitest';
import {
  auditAircraftContact,
  CONTACT_FORMAT,
  CONTACT_LIMITS,
  readContactList,
} from '../scripts/check-aircraft-contact.mjs';
import {
  auditAircraftDaylight,
  DAYLIGHT_FORMAT,
  DAYLIGHT_LIMITS,
  readDaylightList,
} from '../scripts/check-aircraft-daylight.mjs';

// The most entries either list may still carry as "open": known, not yet seated or closed, and
// not accepted as intended. Lower a number when the list gets shorter. Never raise one: a new
// floating part or slit is fixed in its builder, or reviewed and filed as intended with a note.
const OPEN_FLOATING_PARTS = 0;
const OPEN_SLITS = 41;

const where = (slug, at) => `${slug} at [${at.join(', ')}]`;
function reviewed(list, format, limits) {
  expect(list.format).toBe(format);
  for (const [name, value] of Object.entries(limits)) expect(list[name]).toBe(value);
  const entries = Object.values(list.models).flat();
  for (const entry of entries) {
    expect(['open', 'intended']).toContain(entry.kind);
    // An accepted entry says why it is accepted.
    if (entry.kind === 'intended') expect(entry.note?.length ?? 0).toBeGreaterThan(10);
  }
  return entries.filter((entry) => entry.kind === 'open').length;
}

describe('aircraft attachment', () => {
  // Quantizing the GLB can move parts across the 20 mm cut-off. A mount
  // should survive import without a second tolerance or a second list.
  it.each(['source', 'runtime'])('%s has only reviewed floating parts', async (stage) => {
    const rows = await auditAircraftContact({ source: stage === 'source' });
    expect(rows.length).toBeGreaterThan(50);
    // A part of the model that touches nothing joined to the airframe: seat it in its builder
    // (packages/entities/scripts/check-aircraft-contact.mjs --ids=<slug> --report shows it).
    expect(rows.flatMap((r) => r.added.map((f) => `${f.part}, ${where(r.slug, f.at)}`))).toEqual(
      [],
    );
    // A listed part that no longer floats comes off the list (--update), so it only shrinks.
    expect(rows.flatMap((r) => r.removed.map((f) => `${f.part}, ${where(r.slug, f.at)}`))).toEqual(
      [],
    );
    expect(reviewed(await readContactList(), CONTACT_FORMAT, CONTACT_LIMITS)).toBeLessThanOrEqual(
      OPEN_FLOATING_PARTS,
    );
  }, 300000);
  it('shows no daylight between parts that is not on the reviewed list', async () => {
    const rows = await auditAircraftDaylight();
    expect(rows.length).toBeGreaterThan(50);
    // A see-through slit between two surfaces, with the aircraft posed gear up: close it where
    // the parts should meet (check-aircraft-daylight.mjs --ids=<slug> --report shows it).
    expect(
      rows.flatMap((r) => r.added.map((s) => `${s.length} m, ${where(r.slug, s.at)}`)),
    ).toEqual([]);
    expect(
      rows.flatMap((r) => r.removed.map((s) => `${s.length} m, ${where(r.slug, s.at)}`)),
    ).toEqual([]);
    expect(
      reviewed(await readDaylightList(), DAYLIGHT_FORMAT, DAYLIGHT_LIMITS),
    ).toBeLessThanOrEqual(OPEN_SLITS);
  }, 300000);
});
