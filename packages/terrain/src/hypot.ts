/**
 * `Math.hypot` of two or three numbers, without allocating. V8's builtin copies its arguments
 * into a new array on every call, even from optimized code, and surface generation calls it in
 * its innermost loops (a segment's distance, a line sample, a triangle's normal): a few percent
 * of everything a surface tile allocated was those arrays.
 *
 * The arithmetic is V8's own (builtins/math.tq `MathHypot`): an infinite argument wins, then a
 * NaN, then all zeros give 0; otherwise each magnitude is divided by the largest, the squares are
 * summed in argument order with Kahan compensation, and the square root is scaled back. In V8 the
 * result is bit-identical to `Math.hypot` (test/hypot.test.ts compares them). Other engines
 * compute `Math.hypot` their own way, so there it can differ from their builtin in the last bit.
 *
 * @internal
 */
export function hypot2(a: number, b: number): number {
  const x = Math.abs(a),
    y = Math.abs(b);
  let max = 0;
  let nan = false;
  if (Number.isNaN(x)) nan = true;
  else if (x > max) max = x;
  if (Number.isNaN(y)) nan = true;
  else if (y > max) max = y;
  if (max === Number.POSITIVE_INFINITY) return Number.POSITIVE_INFINITY;
  if (nan) return Number.NaN;
  if (max === 0) return 0;
  let sum = 0;
  let compensation = 0;
  let n = x / max;
  let summand = n * n - compensation;
  let preliminary = sum + summand;
  compensation = preliminary - sum - summand;
  sum = preliminary;
  n = y / max;
  summand = n * n - compensation;
  preliminary = sum + summand;
  sum = preliminary;
  return Math.sqrt(sum) * max;
}

/** `Math.hypot(a, b, c)` without allocating; see `hypot2`. @internal */
export function hypot3(a: number, b: number, c: number): number {
  const x = Math.abs(a),
    y = Math.abs(b),
    z = Math.abs(c);
  let max = 0;
  let nan = false;
  if (Number.isNaN(x)) nan = true;
  else if (x > max) max = x;
  if (Number.isNaN(y)) nan = true;
  else if (y > max) max = y;
  if (Number.isNaN(z)) nan = true;
  else if (z > max) max = z;
  if (max === Number.POSITIVE_INFINITY) return Number.POSITIVE_INFINITY;
  if (nan) return Number.NaN;
  if (max === 0) return 0;
  let sum = 0;
  let compensation = 0;
  let n = x / max;
  let summand = n * n - compensation;
  let preliminary = sum + summand;
  compensation = preliminary - sum - summand;
  sum = preliminary;
  n = y / max;
  summand = n * n - compensation;
  preliminary = sum + summand;
  compensation = preliminary - sum - summand;
  sum = preliminary;
  n = z / max;
  summand = n * n - compensation;
  preliminary = sum + summand;
  sum = preliminary;
  return Math.sqrt(sum) * max;
}
