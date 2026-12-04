import { expect, it } from 'vitest';
import { componentIssues } from '../src/components';
import { type LiveryData, liveryRoles, liverySchema, withLiveryMarkings } from '../src/livery';

const valid: LiveryData = {
  selected: 'red',
  slots: { body: { materials: ['paint'] } },
  variants: [
    {
      id: 'red',
      label: 'Red',
      paints: { body: { color: '#b34433' } },
      provenance: { kind: 'original', note: 'Study', references: [] },
    },
  ],
};
it('validates selections, paint slots, anchors, provenance and bounded artwork', () => {
  expect(componentIssues('livery', valid, '/livery')).toEqual([]);
  for (const value of [
    { ...valid, selected: 'missing' },
    { ...valid, variants: [...valid.variants, ...valid.variants] },
    { ...valid, variants: [{ ...valid.variants[0], paints: { typo: { color: '#aabbcc' } } }] },
    {
      ...valid,
      anchors: {
        tail: { slot: 'typo', position: [0, 0, 0], rotation: [0, 0, 0], size: [1, 1, 1] },
      },
    },
    {
      ...valid,
      variants: [
        { ...valid.variants[0], markings: [{ anchor: 'missing', graphic: { shapes: [] } }] },
      ],
    },
    {
      ...valid,
      variants: [
        {
          ...valid.variants[0],
          provenance: { kind: 'photo', note: 'No evidence', references: [] },
        },
      ],
    },
    {
      ...valid,
      variants: [
        {
          ...valid.variants[0],
          paints: {
            body: {
              color: '#ffffff',
              camouflage: { colors: ['#111111', '#eeeeee'], scale: 0, seed: 1 },
            },
          },
        },
      ],
    },
  ])
    expect(liverySchema.safeParse(value).success).toBe(false);
});

it('accepts zones, holes, flips and shared graphics, and rejects unknown graphic references', () => {
  const square: [number, number][] = [
    [0.1, 0.1],
    [0.9, 0.1],
    [0.9, 0.9],
    [0.1, 0.9],
  ];
  const rich: LiveryData = {
    ...valid,
    anchors: {
      tail: { slot: 'body', position: [0.5, 0.5, 1], size: [0.2, 0.2, 0.1], rotation: [0, 0, 0] },
    },
    graphics: {
      roundel: {
        shapes: [
          {
            color: '#ffffff',
            points: square,
            holes: [square.map(([x, y]) => [x * 0.5 + 0.25, y * 0.5 + 0.25] as [number, number])],
          },
        ],
      },
    },
    variants: [
      {
        ...(valid.variants[0] as LiveryData['variants'][number]),
        paints: {
          body: {
            color: '#dddddd',
            camouflage: { colors: ['#556644', '#aa9977'], scale: 2, seed: 1, style: 'splinter' },
            zones: [{ color: '#333333', planes: [{ normal: [0, -1, 0], offset: -0.3 }] }],
          },
        },
        markings: [
          { anchor: 'tail', graphic: 'roundel' },
          { anchor: 'tail', graphic: 'roundel', flip: true },
        ],
      },
    ],
  };
  expect(componentIssues('livery', rich, '/livery')).toEqual([]);
  const broken = structuredClone(rich);
  (broken.variants[0] as LiveryData['variants'][number]).markings = [
    { anchor: 'tail', graphic: 'missing' },
  ];
  expect(liverySchema.safeParse(broken).success).toBe(false);
});

it("places a host's role markings over the selected variant, fitted, and skips what has no room", () => {
  const square: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const anchor = (x: number, w: number, h: number) => ({
    slot: 'body',
    position: [x, 0.5, 0.5] as [number, number, number],
    size: [w, h, 0.05] as [number, number, number],
    rotation: [0, x > 0.5 ? 1.5708 : -1.5708, 0] as [number, number, number],
  });
  const logo = { aspect: 2, shapes: [{ color: '#1f7a7a', points: square }] };
  const data: LiveryData = {
    ...valid,
    anchors: {
      'door-l': anchor(1, 0.2, 0.05),
      'door-r': anchor(0, 0.2, 0.05),
      tail: anchor(1, 0.1, 0.1),
    },
    variants: [
      ...valid.variants,
      {
        id: 'busy',
        label: 'Busy',
        paints: {},
        provenance: { kind: 'original', note: 'Study', references: [] },
        markings: [
          { anchor: 'door-l', graphic: { shapes: [{ color: '#000000', points: square }] } },
        ],
      },
    ],
    roles: {
      title: [{ anchors: ['door-l', 'door-r'], avoid: ['busy'] }],
      emblem: [{ anchors: ['tail'] }],
    },
    markings: [
      { role: 'title', graphic: logo },
      { role: 'emblem', graphic: { aspect: 1, shapes: logo.shapes } },
      { role: 'wings', graphic: logo },
    ],
  };
  expect(componentIssues('livery', data, '/livery')).toEqual([]);
  expect(liveryRoles(data)).toEqual([
    { role: 'title', aspect: 4, copies: 2 },
    { role: 'emblem', aspect: 1, copies: 1 },
  ]);
  const drawn = withLiveryMarkings(data);
  const red = drawn.variants.find((v) => v.id === 'red');
  // Both doors and the tail; the role the model lacks is skipped.
  expect(red?.markings?.map((m) => m.anchor)).toEqual([
    'role:title:door-l',
    'role:title:door-r',
    'role:emblem:tail',
  ]);
  // Fitted, not stretched: the 4:1 door box takes the 2:1 logo at its height.
  expect(drawn.anchors?.['role:title:door-l']?.size).toEqual([0.1, 0.05, 0.05]);
  expect(drawn.anchors?.['role:emblem:tail']?.size).toEqual([0.1, 0.1, 0.05]);
  // The type's own anchors and the other variants are untouched.
  expect(drawn.anchors?.['door-l']?.size).toEqual([0.2, 0.05, 0.05]);
  expect(drawn.variants.find((v) => v.id === 'busy')?.markings).toHaveLength(1);
  // Where the selected variant's own art fills the only place, the role is skipped.
  const busy = withLiveryMarkings({ ...data, selected: 'busy' });
  expect(busy.variants.find((v) => v.id === 'busy')?.markings?.map((m) => m.anchor)).toEqual([
    'door-l',
    'role:emblem:tail',
  ]);
  // No markings: the data itself.
  const plain = { ...data, markings: [] };
  expect(withLiveryMarkings(plain)).toBe(plain);
  // A role naming a missing anchor is refused.
  expect(
    liverySchema.safeParse({ ...data, roles: { title: [{ anchors: ['nowhere'] }] } }).success,
  ).toBe(false);
});

it('lists only the roles the selected variant leaves room for', () => {
  const anchor = {
    slot: 'body',
    position: [1, 0.5, 0.5] as [number, number, number],
    size: [0.2, 0.05, 0.05] as [number, number, number],
    rotation: [0, 1.5708, 0] as [number, number, number],
  };
  const data: LiveryData = {
    ...valid,
    anchors: { side: anchor },
    roles: { title: [{ anchors: ['side'], avoid: ['red'] }] },
  };
  expect(liveryRoles(data)).toEqual([]);
  expect(liveryRoles({ ...data, roles: { title: [{ anchors: ['side'] }] } })).toEqual([
    { role: 'title', aspect: 4, copies: 1 },
  ]);
});
