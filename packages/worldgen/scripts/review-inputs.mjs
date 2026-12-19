// Which input hashes a model's review may be bound to.
//
// A review binds to the hash of everything the model was authored from, so any edit to those
// sources reopens it. Often the edit changes nothing that was looked at: a tidied recipe, a
// corrected note, a moved file. On 2026-12-18 about 1,200 of 5,000 reviews were open that way
// while the shipped model was the very one reviewed. The owner's rule of that day: such a review
// stands when the model that ships is byte for byte the one reviewed AND the asset build made
// those bytes from today's sources.
//
// `accept-identical-models.mjs` (packages/worldgen-earth/scripts) checks that and adds a record to
// qa.json's `identicalModel`. The review's own hashes are never rewritten. A record counts only
// for the inputs, source and runtime hashes it names, so the next edit reopens the review.

/** @returns {Set<string>} the current input hash, and the reviewed one where a record still holds. */
export function acceptedInputHashes(qa, inputHash) {
  const accepted = new Set(inputHash ? [inputHash] : []);
  for (const record of qa?.identicalModel ?? [])
    if (
      inputHash &&
      record.inputHash === inputHash &&
      record.reviewedInputHash === qa.inputHash &&
      record.sourceHash === qa.sourceHash &&
      record.runtimeHash === qa.runtimeHash
    )
      accepted.add(record.reviewedInputHash);
  return accepted;
}

/** Whether `value` is the expected hash, or one of the accepted hashes. */
export const acceptsInput = (expected, value) =>
  expected instanceof Set ? expected.has(value) : expected === value;
