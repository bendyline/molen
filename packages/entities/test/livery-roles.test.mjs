import { readFile } from 'node:fs/promises';
import { liverySchema, withLiveryMarkings } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { applyLiveryRoles } from '../scripts/livery-roles.mjs';

// Livery roles (content/entities/liveries/livery-roles.json): where a host's own artwork goes on
// each model. These checks keep the file and the shipped types in step and every role placeable;
// where the art lands is reviewed by eye (scripts/preview-livery-roles.mjs).
const base = new URL('../../../content/entities/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const { types: roles } = await json('liveries/livery-roles.json');
const shipped = {
  ...(await json('types/aircraft.types.json')).types,
  ...(await json('types/vehicle.types.json')).types,
};
const art = (aspect) => ({
  aspect,
  shapes: [
    {
      color: '#1f7a7a',
      points: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
  ],
});

describe('livery roles', () => {
  it('are merged into the shipped types as the roles file says', () => {
    for (const [id, entry] of Object.entries(roles)) {
      const livery = shipped[id]?.components.livery;
      expect(livery, id).toBeDefined();
      expect(livery.roles, id).toEqual(entry.roles);
      for (const anchor of Object.keys(entry.anchors ?? {}))
        expect(livery.anchors[anchor], `${id} ${anchor}`).toEqual(entry.anchors[anchor]);
      expect(liverySchema.safeParse(livery).success, id).toBe(true);
    }
  });

  it("place every role on each variant it does not avoid, a copy per anchor, fitted to the art's aspect", () => {
    for (const id of Object.keys(roles)) {
      const livery = shipped[id].components.livery;
      for (const variant of livery.variants) {
        const markings = Object.keys(livery.roles).map((role) => ({
          role,
          graphic: art(role === 'title' ? 3 : 1),
        }));
        const drawn = withLiveryMarkings({ ...livery, selected: variant.id, markings });
        const placed = drawn.variants
          .find((v) => v.id === variant.id)
          .markings.filter((m) => m.anchor.startsWith('role:'));
        let expected = 0;
        for (const places of Object.values(livery.roles)) {
          const place = places.find((p) => !(p.avoid ?? []).includes(variant.id));
          expected += place?.anchors.length ?? 0;
        }
        expect(placed.length, `${id} ${variant.id}`).toBe(expected);
        for (const marking of placed) {
          const [w, h] = drawn.anchors[marking.anchor].size;
          const aspect = marking.anchor.startsWith('role:title:') ? 3 : 1;
          expect(w / h, `${id} ${variant.id} ${marking.anchor}`).toBeCloseTo(aspect, 6);
        }
      }
    }
  });

  it('refuses an entry that redefines an anchor or a slot of the livery', () => {
    const livery = shipped['molen.entities.aircraft.baron_g58'].components.livery;
    expect(() =>
      applyLiveryRoles(livery, { anchors: { 'fin-1': livery.anchors['fin-1'] } }),
    ).toThrow('anchor fin-1 already exists');
    expect(() => applyLiveryRoles(livery, { slots: { skin: { materials: ['x'] } } })).toThrow(
      'slot skin already exists',
    );
  });
});
