'use client';

import { Scroll } from 'lucide-react';
import { useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable } from '@/components/ui/DataTable';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { fromRoman, ROMAN_MAX, ROMAN_MIN, romanParts, toRoman } from '@/lib/roman';
import { formatNumber } from '@/lib/utils';

const SYMBOLS = [
  { symbol: 'I', value: 1 },
  { symbol: 'V', value: 5 },
  { symbol: 'X', value: 10 },
  { symbol: 'L', value: 50 },
  { symbol: 'C', value: 100 },
  { symbol: 'D', value: 500 },
  { symbol: 'M', value: 1000 },
  { symbol: 'IV', value: 4 },
  { symbol: 'IX', value: 9 },
  { symbol: 'XL', value: 40 },
  { symbol: 'XC', value: 90 },
  { symbol: 'CD', value: 400 },
  { symbol: 'CM', value: 900 },
] as const;

/**
 * Two inputs, each the source of truth while it's being typed in. Editing one
 * writes the other only when the edit is valid, so a half-typed numeral never
 * blanks the number you were converting from.
 */
export function RomanNumeralConverter() {
  const [number, setNumber] = useState('2026');
  const [roman, setRoman] = useState('MMXXVI');
  const [numberError, setNumberError] = useState<string | null>(null);
  const [romanError, setRomanError] = useState<{ message: string; suggestion?: string } | null>(null);

  const value = Number(number);
  const valid = numberError === null && romanError === null && Number.isInteger(value) && value >= ROMAN_MIN;
  const parts = valid ? romanParts(value) : [];

  const onNumber = (text: string) => {
    setNumber(text);
    setRomanError(null);
    const cleaned = text.replace(/[,\s_]/g, '');
    if (!cleaned) {
      setNumberError(null);
      setRoman('');
      return;
    }
    const parsed = Number(cleaned);
    const converted = /^\d+$/.test(cleaned) ? toRoman(parsed) : null;
    if (converted === null) {
      setNumberError(`Enter a whole number from ${ROMAN_MIN} to ${formatNumber(ROMAN_MAX, 0)}.`);
      return;
    }
    setNumberError(null);
    setRoman(converted);
  };

  const onRoman = (text: string) => {
    setRoman(text);
    setNumberError(null);
    if (!text.trim()) {
      setRomanError(null);
      setNumber('');
      return;
    }
    const parsed = fromRoman(text);
    if (parsed.ok) {
      setRomanError(null);
      setNumber(String(parsed.value));
      return;
    }
    setRomanError({
      message: parsed.lenient
        ? `${parsed.error} The standard spelling of ${formatNumber(parsed.lenient.value, 0)} is ${parsed.lenient.canonical}.`
        : parsed.error,
      suggestion: parsed.lenient?.canonical,
    });
  };

  return (
    <ToolColumns
      main={
        <>
          <Card>
            <CardHeader title="Convert" description="Type in either box." icon={<Scroll />} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Number"
                error={numberError ?? undefined}
                labelAction={
                  <button
                    type="button"
                    className="font-medium text-accent-text hover:underline"
                    onClick={() => onNumber(String(new Date().getFullYear()))}
                  >
                    This year
                  </button>
                }
              >
                <Input
                  value={number}
                  onChange={(event) => onNumber(event.currentTarget.value)}
                  inputMode="numeric"
                  inputSize="lg"
                  mono
                  placeholder="1999"
                  autoFocus
                />
              </Field>
              <Field label="Roman numeral" error={romanError?.message}>
                <Input
                  value={roman}
                  onChange={(event) => onRoman(event.currentTarget.value.toUpperCase())}
                  inputSize="lg"
                  mono
                  spellCheck={false}
                  autoCapitalize="characters"
                  placeholder="MCMXCIX"
                  suffix={roman && !romanError ? <CopyButton value={roman} size="sm" className="-mr-2 w-8 px-0" /> : undefined}
                />
              </Field>
            </div>
            {romanError?.suggestion && (
              <button
                type="button"
                onClick={() => onRoman(romanError.suggestion!)}
                className="mt-3 text-[13px] font-medium text-accent-text hover:underline"
              >
                Use {romanError.suggestion} instead
              </button>
            )}
          </Card>

          {valid && (
            <Card className="accent-rule">
              <p className="eyebrow text-fg-subtle">Breakdown</p>
              <p className="mt-2 font-mono text-4xl font-semibold tracking-[0.08em] text-fg">{toRoman(value)}</p>
              <ol className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[13px]">
                {parts.map((part, index) => (
                  <li key={index} className="flex items-center gap-1.5">
                    {index > 0 && <span className="text-fg-subtle">+</span>}
                    <span className="rounded-md border border-border bg-bg-subtle px-2 py-1">
                      <span className="font-mono font-semibold text-accent-text">{part.symbol}</span>
                      <span className="ml-1.5 text-fg-muted">{formatNumber(part.value, 0)}</span>
                    </span>
                  </li>
                ))}
                <li className="flex items-center gap-1.5">
                  <span className="text-fg-subtle">=</span>
                  <span className="font-mono font-semibold text-fg">{formatNumber(value, 0)}</span>
                </li>
              </ol>
            </Card>
          )}
        </>
      }
      side={
        <Card flush>
          <div className="px-5 pb-3 pt-5">
            <CardHeader title="Symbols" description="Seven letters, six subtractive pairs." />
          </div>
          <DataTable
            className="rounded-none border-x-0 border-b-0"
            caption="Roman numeral symbols"
            rows={SYMBOLS}
            rowKey={(row) => row.symbol}
            columns={[
              { key: 'symbol', header: 'Symbol', render: (row) => <span className="font-mono font-semibold">{row.symbol}</span> },
              { key: 'value', header: 'Value', numeric: true, render: (row) => formatNumber(row.value, 0) },
            ]}
          />
        </Card>
      }
    />
  );
}
