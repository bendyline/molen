# Emitters: smoke, fire and water on the live map

`view.emitters` puts smoke, fire and water in the Earth view: a column of smoke over a fire, the
smoke trail of a display aircraft, water let go over a forest, a splash. The view draws them. When
one starts and stops, and what it means, is yours.

```ts
// Orange smoke that marks where somebody waits, until they are found.
view.emitters.set({
  id: 'signal',
  kind: 'smoke',
  from: { latitude: 47.5123, longitude: -121.7427 },
  color: '#f26a1b',
  size: 1.5,
});
view.emitters.remove('signal');

// White smoke behind whatever the viewer flies.
view.emitters.set({ id: 'trail', kind: 'smoke', from: 'viewer', color: '#ffffff' });

// A splash: it lets out for 0.4 seconds and is then gone from the list.
view.emitters.set({ id: 'splash', kind: 'water', from: place, size: 8, seconds: 0.4 });
```

`set` with an id in use changes that emitter and keeps what it has let out. It throws when the
emitter is invalid. `remove(id)` stops one, and its smoke fades in the air as it would. `clear()`
stops them all and takes everything away at once. `list()` gives those that are set.

## An emitter

| Field | What | Default |
| --- | --- | --- |
| `kind` | `smoke`, `fire` or `water` | |
| `from` | a place (`latitude`, `longitude`, `height` above the ground there), or `viewer` | |
| `size` | about how wide the source is, 0.2 to 60 m | 6 at a place; from the viewer 1.2 for smoke, 2.5 for water |
| `strength` | how much comes out, 0 to 1; at 0 what is in the air fades | 1 |
| `color` | `#rrggbb`, for smoke and water; fire has its own colors | gray smoke at a place, white from the viewer; pale blue water |
| `seconds` | how long it lets out before it is removed | until removed |

`viewer` is the car, boat or aircraft the viewer is in: smoke trails from its tail and water falls
from under it. Nothing comes out while the viewer is in none.

## What it costs

All emitters share one pool of particles, 240 at the lowest quality level and 3,600 at the highest
(`earthEmitterBudget`), drawn in two draw calls. When they would need more together than the pool
holds, all are thinned by the same share. `view.emitters.particles` is how many are in the air.
At most 64 emitters can be set at once.

## Limits

- They are drawn only. Nothing collides with them, and no shadow falls from them.
- A recorded clip or a replay does not hold them.
- When the view re-anchors, a standing column is full again at once, and a trail is lost.
