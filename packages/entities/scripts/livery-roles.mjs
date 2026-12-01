/**
 * Livery roles: where a host's own artwork (an operator's emblem and title) may go on each model,
 * kept in content/entities/liveries/livery-roles.json and merged into a type's livery component
 * by generate-models.mjs, as the aircraft lights are. Kept apart from the livery catalog
 * (source/liveries.json) because placing a role is no asset input: it rebuilds no model.
 *
 * An entry carries extra marking-only `slots` (several paint materials as one, so a logo is not
 * cut where a two-tone scheme changes colour), the `anchors` its places use (fractions of the
 * slot's rest bounds, as every livery anchor), and `roles`: per role, places best first, each the
 * anchors that take a copy and the variants whose own art already stands there (`avoid`).
 * Review placements with preview-livery-roles.mjs before committing them.
 */

/** A type's livery with its roles' slots, anchors and places added. */
export function applyLiveryRoles(livery, entry) {
  if (livery === undefined || entry === undefined) return livery;
  for (const id of Object.keys(entry.slots ?? {}))
    if (Object.hasOwn(livery.slots, id)) throw new Error(`livery roles: slot ${id} already exists`);
  for (const id of Object.keys(entry.anchors ?? {}))
    if (Object.hasOwn(livery.anchors ?? {}, id))
      throw new Error(`livery roles: anchor ${id} already exists`);
  return {
    ...livery,
    slots: { ...livery.slots, ...(entry.slots ?? {}) },
    anchors: { ...(livery.anchors ?? {}), ...(entry.anchors ?? {}) },
    roles: entry.roles,
  };
}
