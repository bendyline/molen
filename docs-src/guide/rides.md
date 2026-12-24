# Rides

A ride is something moving in a [diorama](dioramas.md) that the Earth view's walker can board and be
carried by: a Ferris wheel's gondola, a carousel's horse. It is an entity of a playing scene with a
`mountable` component. The rider never joins the scene's own world: each frame the view reads where
the seat is drawn and puts the rider's eyes (or, from outside, their figure) there. The chairs and
cabins of [cableways](cableways.md) are rides too, with everything below.

```ts
const view = await mountEarthView({ /* … */ portals: { shade: shadeElement } });
view.dioramas.add({ id: 'fair', latitude, longitude, ref: 'ferris-wheel' });
view.on('interactablechange', (found) => {
  if (found.kind === 'ride') prompt.textContent = found.riding ? 'R · Get off' : `R · Ride the ${found.title}`;
});
view.on('ridechange', ({ riding, change, reason }) => {
  // change: 'boarded' | 'leaving' | 'view' | 'left'; on 'left', riding is undefined and reason is
  // 'exit' (at an exit), 'forced' (at once) or 'ended' (the scene went away)
});
view.rides.list();               // the seats of the rides playing now, nearest first
view.rides.board();              // the free seat in reach (or one by id)
view.riding();                   // { seat, view, elapsed, leaving, latitude, longitude, altitude }
view.rides.setView('outside');   // or 'seat'; V switches
view.rides.leave();              // at the next exit; { force: true } (or asking twice): at once
```

## Boarding and getting off

Rides never stop. On foot, the interact key's target is a `ride` when a free seat's mount has an
entry within its `reach` (and within 2 m of the walker's height): R boards the nearest. The view
keeps the walker where they stood, not stepped, while they ride; the camera blends into the seat
over a third of a second, and look turns freely relative to the mount's facing, so a carousel horse
turns the view with it. V switches between the seat and an outside view behind the rider's figure,
seated by its pelvis (with an avatar). The touch console's Use button reads "Ride", then "Get off".

Aboard, the key's target is the ride itself (`riding: true`): R asks to get off. The rider gets off
at the first of the mount's `exits` that has a floor under it, within 0.6 m of the exit point: what
is drawn there (the loading deck) or the ground. A wheel's gondola lets the rider off at the
platform at the bottom of its turn; a carousel horse onto its deck at once. Asking a second time,
or `leave({ force: true })`, gets the rider off at once: the portal shade falls, and they stand
where they boarded.

A ride ends where it was boarded when its scene goes away (removed, failed, or rebuilt after the
view re-anchors its frame), and when the host puts the walker somewhere else (`walker.place`,
`setMode`). While a rider is aboard, the scene is pinned: it plays whatever the distance, its
schedule or the other scenes.

While riding, `walker.pose()`, `getCamera()` and the `frame` event's `viewer` are the seat's place
(the walker's own feet stay where they boarded), `walker.building()` is undefined, actors look at
and follow the seat, and ambient traffic no longer stops for the walker.

## Companions

Actors ride too: `view.actors.setBehaviour(id, { kind: 'ride' })` sits one on the free seat beside
the viewer (their own mount first), or on a named seat, at once. A follower whose viewer boards a
ride stands and reports `stuck` with `target-mounted`, the host's cue; `{ kind: 'alight' }` stands
it on the ground under its seat, and a ride that ends lets it off by itself (`ride-ended`). The
seats actors hold are not free to anyone else (`EarthRideSeat.free`).

```ts
view.on('actorchange', ({ id, change, reason }) => {
  if (change === 'stuck' && reason === 'target-mounted' && view.riding())
    view.actors.setBehaviour(id, { kind: 'ride' });
});
view.on('ridechange', ({ change }) => {
  if (change === 'left') view.actors.setBehaviour('guide', { kind: 'alight' });
});
```

## Authoring a ride

A mount's seats, entries and exits are in its own frame and move with it:

```json
{
  "id": "gondola-0",
  "components": {
    "transform": { "pos": [0, 0.8, 0], "rot": [0, 0, 0, 1] },
    "renderable": { "kind": "primitive", "ref": "box", "primitive": { "size": [2.5, 1.2, 2.4] } },
    "path": { "points": [[5.25, 2.2, 0], [0, 23.2, 0]], "ticks": 1440, "loop": "loop" },
    "mountable": {
      "title": "Ferris wheel",
      "seats": [
        { "id": "middle", "role": "passenger", "position": [0, 0.6, 0] },
        { "id": "right", "role": "passenger", "position": [0.75, 0.6, 0] }
      ],
      "entries": [[0, -0.6, 1.8]],
      "exits": [[0, -0.6, 1.8]],
      "reach": 3
    }
  }
}
```

- A seat's `position` is where the rider sits (the pelvis); eyes are 0.72 m above it, turned with
  the mount.
- `entries` are where a rider boards from; the seats themselves count too, as the kernel's mounts
  have it. Put one where the walker stands when the seat comes by: on the loading deck.
- `exits` are where a rider stands after getting off, best first. Put a deck or the ground under
  the exit where the ride should let riders off, and nothing within 0.6 m of it elsewhere.
- `title` is what a prompt names. A seat taken by one of the scene's own figures (`mounted` naming
  it) is not free; figures parented to a mount (`parent` + `localTransform`) do not take a seat.
- Moving parts are not walk collision: a diorama entity is let out of the walker's collision the
  first time it moves (its scan is a few times a second, and would meet a gondola where it was).

The shipped `ferris-wheel`, `carousel` and `fairground` scenes are rides: every gondola has two free
seats beside its own rider, boarded from the deck at the bottom of the wheel's turn, and every
riderless horse has a saddle, boarded from the carousel's deck. So is a real landmark's: the Seattle
Great Wheel's placement plays the `great-wheel` scene in its model's place near the viewer
([Landmarks with a scene](earth-view.md#landmarks-with-a-scene)), whose 42 gondolas seat four
each, boarded from the platform under the canopy.

## In a host's own view

`EarthRides` (`@bendyline/molen-earth/client`) is the session-local machine the view runs; a host
that composes its own view binds it to its scenes (`EarthRideScene`: the playing scenes, their
`DioramaInstance.mounts()` and `pose()`, a pin) and calls `update(dt)` each walk frame. The
diorama director exposes the same three: `director.mounts(id)`, `director.pose(id, entity)` and
`director.pin(id)`.

> [!WARNING]
> `EarthInteractable['kind']` gained `'ride'`. A `switch` the compiler checks for exhaustiveness no
> longer compiles until it handles `'ride'`.
