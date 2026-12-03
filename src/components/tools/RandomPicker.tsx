'use client';

import { Coins, Dices, Hash, ListOrdered, Shuffle } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Stat } from '@/components/ui/Card';
import { Segmented, Stepper, Switch } from '@/components/ui/Controls';
import { CopyButton } from '@/components/ui/CopyButton';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { randomBelow, randomInt, shuffle, uniqueInts } from '@/lib/random';
import { useLocalStorage } from '@/lib/storage';
import { formatNumber, parseNumber } from '@/lib/utils';

type Mode = 'numbers' | 'dice' | 'coin' | 'list';

export function RandomPicker() {
  const [mode, setMode] = useState<Mode>('numbers');

  return (
    <>
      <Segmented
        value={mode}
        onChange={setMode}
        ariaLabel="What to randomise"
        options={[
          { value: 'numbers', label: 'Numbers', icon: <Hash /> },
          { value: 'dice', label: 'Dice', icon: <Dices /> },
          { value: 'coin', label: 'Coin', icon: <Coins /> },
          { value: 'list', label: 'From a list', icon: <ListOrdered /> },
        ]}
      />
      {mode === 'numbers' && <NumbersPanel />}
      {mode === 'dice' && <DicePanel />}
      {mode === 'coin' && <CoinPanel />}
      {mode === 'list' && <ListPanel />}
      <p className="text-[12px] text-fg-subtle">
        Every draw uses your browser&apos;s cryptographic random source with rejection sampling, so no outcome is
        more likely than another.
      </p>
    </>
  );
}

/** The big readout shared by every mode. */
function Outcome({ values, empty, copy }: { values: string[]; empty: string; copy?: string }) {
  if (values.length === 0) {
    return (
      <div className="mt-5 grid min-h-32 place-items-center rounded-lg border border-dashed border-border-strong text-[13px] text-fg-subtle">
        {empty}
      </div>
    );
  }

  return (
    <div className="mt-5 rounded-lg bg-accent-soft px-5 py-5 shadow-[inset_3px_0_0_var(--accent)]" aria-live="polite">
      {values.length === 1 ? (
        <p className="tabular break-words font-mono text-5xl font-semibold tracking-tight text-fg">{values[0]}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {values.map((value, index) => (
            <li
              key={index}
              className="tabular rounded-md border border-border bg-card px-2.5 py-1 font-mono text-[15px] font-medium text-fg"
            >
              {value}
            </li>
          ))}
        </ul>
      )}
      {copy !== undefined && (
        <div className="mt-3 flex justify-end">
          <CopyButton value={copy} label="Copy" size="sm" />
        </div>
      )}
    </div>
  );
}

function NumbersPanel() {
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [count, setCount] = useState(1);
  const [unique, setUnique] = useState(true);
  const [sorted, setSorted] = useState(false);
  const [result, setResult] = useState<number[]>([]);

  const low = parseNumber(min);
  const high = parseNumber(max);
  let error: string | null = null;
  if (low === null || high === null) error = 'Enter both bounds.';
  else if (!Number.isInteger(low) || !Number.isInteger(high)) error = 'Bounds must be whole numbers.';
  else if (low > high) error = 'The minimum is larger than the maximum.';
  else if (high - low + 1 > 2 ** 32) error = 'The range can span at most 4,294,967,296 values.';
  else if (unique && count > high - low + 1) error = `Only ${formatNumber(high - low + 1, 0)} distinct values fit in that range.`;

  const generate = () => {
    if (error || low === null || high === null) return;
    const values = unique ? uniqueInts(low, high, count) : Array.from({ length: count }, () => randomInt(low, high));
    setResult(sorted ? [...values].sort((a, b) => a - b) : values);
  };

  return (
    <Card>
      <CardHeader title="Random numbers" icon={<Hash />} />
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Field label="Minimum">
          <Input type="number" value={min} onChange={(event) => setMin(event.currentTarget.value)} inputMode="numeric" />
        </Field>
        <Field label="Maximum">
          <Input type="number" value={max} onChange={(event) => setMax(event.currentTarget.value)} inputMode="numeric" />
        </Field>
        <Field label="How many">
          <Stepper value={count} onChange={setCount} min={1} max={500} ariaLabel="count" className="w-full" />
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Switch checked={unique} onChange={setUnique} label="No repeats" />
        <Switch checked={sorted} onChange={setSorted} label="Sort results" />
        <div className="flex-1" />
        <Button variant="primary" onClick={generate} disabled={Boolean(error)} leadingIcon={<Shuffle />}>
          Generate
        </Button>
      </div>
      {error && <p className="mt-3 text-[13px] text-danger">{error}</p>}
      <Outcome
        values={result.map((value) => String(value))}
        empty="Press Generate"
        copy={result.length ? result.join(', ') : undefined}
      />
    </Card>
  );
}

const DIE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

function DicePanel() {
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [rolls, setRolls] = useState<number[]>([]);

  const total = rolls.reduce((sum, value) => sum + value, 0);

  return (
    <Card>
      <CardHeader title="Dice roller" description={`${count}d${sides}`} icon={<Dices />} />
      <div className="mt-4 grid gap-4 sm:grid-cols-[auto_12rem_1fr] sm:items-end">
        <Field label="Dice">
          <Stepper value={count} onChange={setCount} min={1} max={30} ariaLabel="number of dice" />
        </Field>
        <Field label="Sides">
          <Select
            options={DIE_SIDES.map((value) => ({ value: String(value), label: `d${value}` }))}
            value={String(sides)}
            onChange={(event) => setSides(Number(event.currentTarget.value))}
          />
        </Field>
        <div className="flex sm:justify-end">
          <Button
            variant="primary"
            leadingIcon={<Dices />}
            onClick={() => setRolls(Array.from({ length: count }, () => randomInt(1, sides)))}
          >
            Roll
          </Button>
        </div>
      </div>
      <Outcome values={rolls.map(String)} empty="Press Roll" />
      {rolls.length > 1 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Stat label="Total" value={formatNumber(total, 0)} />
          <Stat label="Highest" value={Math.max(...rolls)} />
          <Stat label="Lowest" value={Math.min(...rolls)} />
        </div>
      )}
    </Card>
  );
}

function CoinPanel() {
  const [count, setCount] = useState(1);
  const [flips, setFlips] = useState<Array<'Heads' | 'Tails'>>([]);

  const heads = flips.filter((flip) => flip === 'Heads').length;
  const tails = flips.length - heads;
  const pct = (n: number) => (flips.length ? `${formatNumber((n / flips.length) * 100, 1)}%` : '—');

  return (
    <Card>
      <CardHeader title="Coin flip" icon={<Coins />} />
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <Field label="Flips">
          <Stepper value={count} onChange={setCount} min={1} max={1000} ariaLabel="number of flips" />
        </Field>
        <div className="flex-1" />
        <Button
          variant="primary"
          leadingIcon={<Coins />}
          onClick={() => setFlips(Array.from({ length: count }, () => (randomBelow(2) === 0 ? 'Heads' : 'Tails')))}
        >
          Flip
        </Button>
      </div>
      <Outcome values={flips.length === 1 ? [flips[0]!] : []} empty={flips.length > 1 ? 'See the tally below' : 'Press Flip'} />
      {flips.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Stat label="Heads" value={formatNumber(heads, 0)} hint={pct(heads)} />
          <Stat label="Tails" value={formatNumber(tails, 0)} hint={pct(tails)} />
          <Stat label="Flips" value={formatNumber(flips.length, 0)} />
        </div>
      )}
    </Card>
  );
}

function ListPanel() {
  const [text, setText] = useLocalStorage<string>('random:list', '', {
    validate: (value): value is string => typeof value === 'string',
  });
  const [count, setCount] = useState(1);
  const [result, setResult] = useState<string[]>([]);

  const items = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const tooMany = count > items.length;

  return (
    <Card>
      <CardHeader
        title="Pick from a list"
        description="One entry per line. Saved on this device."
        icon={<ListOrdered />}
        actions={<span className="font-mono text-[12px] text-fg-subtle">{items.length} entries</span>}
      />
      <Textarea
        className="mt-4"
        rows={7}
        value={text}
        onChange={(event) => setText(event.currentTarget.value)}
        placeholder={'Ada\nGrace\nLinus\nMargaret'}
        aria-label="List of entries"
      />
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <Field label="Winners">
          <Stepper value={count} onChange={setCount} min={1} max={Math.max(1, items.length)} ariaLabel="winners" />
        </Field>
        <div className="flex-1" />
        <Button
          variant="secondary"
          leadingIcon={<Shuffle />}
          disabled={items.length < 2}
          onClick={() => setResult(shuffle(items))}
        >
          Shuffle all
        </Button>
        <Button
          variant="primary"
          disabled={items.length === 0 || tooMany}
          onClick={() => setResult(shuffle(items).slice(0, count))}
        >
          Pick {count === 1 ? 'one' : count}
        </Button>
      </div>
      {result.length > 1 ? (
        <ol className="mt-5 divide-y divide-border rounded-lg border border-border" aria-live="polite">
          {result.map((item, index) => (
            <li key={`${item}-${index}`} className="flex items-center gap-3 px-4 py-2 text-[14px]">
              <span className="w-6 font-mono text-[12px] text-fg-subtle">{index + 1}</span>
              <span className="text-fg">{item}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Outcome values={result} empty={items.length ? 'Press Pick' : 'Add some entries first'} />
      )}
      {result.length > 1 && (
        <div className="mt-3 flex justify-end">
          <CopyButton value={result.join('\n')} label="Copy list" size="sm" />
        </div>
      )}
    </Card>
  );
}
