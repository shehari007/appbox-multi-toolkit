/**
 * Unbiased random integers from the Web Crypto source.
 *
 * `Math.random() * n` is fine for a game but not for a raffle, and the naive
 * `crypto value % n` is biased whenever 2^32 isn't a multiple of n. Rejection
 * sampling throws away the few draws from the uneven tail, so every outcome is
 * exactly equally likely.
 */

const RANGE = 0x1_0000_0000; // 2^32

export function randomBelow(n: number): number {
  if (!Number.isInteger(n) || n <= 0 || n > RANGE) throw new RangeError('n must be an integer in 1..2^32');
  const limit = RANGE - (RANGE % n);
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    const value = buffer[0]!;
    if (value < limit) return value % n;
  }
}

/** Inclusive on both ends. */
export function randomInt(min: number, max: number): number {
  return min + randomBelow(max - min + 1);
}

/** Fisher–Yates, driven by `randomBelow`. Returns a new array. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const swap = randomBelow(index + 1);
    [out[index], out[swap]] = [out[swap]!, out[index]!];
  }
  return out;
}

/**
 * `count` distinct integers in [min, max]. Uses a partial shuffle over the range
 * when it's small, and a set of draws when the range is huge and count is small,
 * so neither "10 numbers from a billion" nor "all 100 from 100" is slow.
 */
export function uniqueInts(min: number, max: number, count: number): number[] {
  const span = max - min + 1;
  if (count > span) throw new RangeError('Not enough distinct values in the range');

  if (span <= 100_000) {
    const pool = Array.from({ length: span }, (_, index) => min + index);
    for (let index = 0; index < count; index += 1) {
      const swap = index + randomBelow(span - index);
      [pool[index], pool[swap]] = [pool[swap]!, pool[index]!];
    }
    return pool.slice(0, count);
  }

  const seen = new Set<number>();
  while (seen.size < count) seen.add(randomInt(min, max));
  return [...seen];
}
