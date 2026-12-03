/** Roman numerals in standard subtractive form, 1–3999. */

const TABLE: ReadonlyArray<readonly [string, number]> = [
  ['M', 1000],
  ['CM', 900],
  ['D', 500],
  ['CD', 400],
  ['C', 100],
  ['XC', 90],
  ['L', 50],
  ['XL', 40],
  ['X', 10],
  ['IX', 9],
  ['V', 5],
  ['IV', 4],
  ['I', 1],
];

const SYMBOL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export const ROMAN_MIN = 1;
export const ROMAN_MAX = 3999;

/** The greedy decomposition — also used to render the step-by-step breakdown. */
export function romanParts(value: number): Array<{ symbol: string; value: number }> {
  const parts: Array<{ symbol: string; value: number }> = [];
  let remaining = value;
  for (const [symbol, amount] of TABLE) {
    while (remaining >= amount) {
      parts.push({ symbol, value: amount });
      remaining -= amount;
    }
  }
  return parts;
}

export function toRoman(value: number): string | null {
  if (!Number.isInteger(value) || value < ROMAN_MIN || value > ROMAN_MAX) return null;
  return romanParts(value)
    .map((part) => part.symbol)
    .join('');
}

export type RomanParse =
  | { ok: true; value: number }
  | { ok: false; error: string; /** What the value would be read leniently, and its canonical spelling. */ lenient?: { value: number; canonical: string } };

/**
 * Parse a numeral strictly. Anything that doesn't round-trip to itself (IIII,
 * VX, IC, MCMC) is rejected, but the lenient additive/subtractive reading is
 * still returned so the UI can say "did you mean…".
 */
export function fromRoman(input: string): RomanParse {
  const text = input.trim().toUpperCase();
  if (!text) return { ok: false, error: 'Enter a Roman numeral.' };
  if (!/^[IVXLCDM]+$/.test(text)) {
    return { ok: false, error: 'Only the letters I, V, X, L, C, D and M are used in Roman numerals.' };
  }

  let total = 0;
  for (let index = 0; index < text.length; index += 1) {
    const current = SYMBOL[text[index]!]!;
    const next = SYMBOL[text[index + 1] ?? ''] ?? 0;
    total += current < next ? -current : current;
  }

  const canonical = toRoman(total);
  if (canonical === text) return { ok: true, value: total };

  if (canonical === null) {
    return { ok: false, error: `That reads as ${total}, which is outside the standard range of 1 to 3,999.` };
  }
  return {
    ok: false,
    error: `“${text}” isn’t written in standard form.`,
    lenient: { value: total, canonical },
  };
}
