// Which input hashes a model's review may be bound to.
//
// A model is reviewed once, when it is first made (the owner's rule, 2026-12-20). A review whose
// visual pass is recorded stands through later edits, rebuilds and new detail levels; its own hashes
// keep saying what was looked at, and are never rewritten. Until that first pass, a review has to be
// bound to the model's current inputs.
//
// `identicalModel` records in qa.json are the earlier, narrower rule of 2026-12-18
// (`accept-identical-models.mjs` in packages/worldgen-earth/scripts): a review that has not passed
// stands for the inputs, source and runtime hashes such a record names.

/** @returns {Set<string>} the current input hash, and the reviewed one where the review stands. */
export function acceptedInputHashes(qa, inputHash) {
  const accepted = new Set(inputHash ? [inputHash] : []);
  if (inputHash && qa?.inputHash && qa.visualReview?.status === 'passed')
    accepted.add(qa.inputHash);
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
