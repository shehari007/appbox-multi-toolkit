'use client';

import { ArrowDownUp, CalendarClock, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Controls';
import { CopyButton } from '@/components/ui/CopyButton';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { useMounted, useNow } from '@/lib/hooks';
import { relativeTime } from '@/lib/utils';

type Unit = 'seconds' | 'milliseconds' | 'microseconds' | 'nanoseconds';
type Zone = 'local' | 'utc';

/** ±8.64e15 ms is the range a JS Date can represent (±100,000,000 days). */
const MAX_MS = 8.64e15;

/**
 * Guess the unit from the number of integer digits. Ten digits covers
 * 2001–2286 in seconds; thirteen is milliseconds over the same span. The
 * thresholds sit between those so a value from any plausible year lands right.
 */
function detectUnit(integerDigits: number): Unit {
  if (integerDigits <= 11) return 'seconds';
  if (integerDigits <= 14) return 'milliseconds';
  if (integerDigits <= 17) return 'microseconds';
  return 'nanoseconds';
}

const UNIT_DIVISOR: Record<Unit, number> = {
  seconds: 1 / 1000,
  milliseconds: 1,
  microseconds: 1000,
  nanoseconds: 1_000_000,
};

function parseTimestamp(input: string): { ms: number; unit: Unit } | { error: string } | null {
  const text = input.trim().replace(/[_,\s]/g, '');
  if (!text) return null;
  if (!/^-?\d+(\.\d+)?$/.test(text)) return { error: 'A Unix timestamp is a whole number, like 1767225600.' };

  const integerDigits = text.replace(/^-/, '').split('.')[0]!.length;
  const unit = detectUnit(integerDigits);
  const ms = Number(text) / UNIT_DIVISOR[unit];
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) return { error: 'That is outside the range a date can represent.' };
  return { ms, unit };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A Date as the `YYYY-MM-DDTHH:mm:ss` string a datetime-local input expects. */
function toLocalInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function formatIn(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'full',
    timeStyle: 'long',
    timeZone,
  }).format(date);
}

export function UnixTimestampConverter() {
  const mounted = useMounted();
  const now = useNow(1000);

  const [input, setInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [zone, setZone] = useState<Zone>('local');

  const parsed = useMemo(() => parseTimestamp(input), [input]);
  const decoded = parsed && 'ms' in parsed ? parsed : null;
  const decodedDate = decoded ? new Date(decoded.ms) : null;

  const encoded = useMemo(() => {
    if (!dateInput) return null;
    // A datetime-local string with no offset is parsed as local time; appending
    // Z reads the same wall-clock digits as UTC instead.
    const date = new Date(zone === 'utc' ? `${dateInput}Z` : dateInput);
    return Number.isNaN(date.getTime()) ? null : date;
  }, [dateInput, zone]);

  const nowSeconds = Math.floor(now / 1000);
  const ready = mounted && now > 0;

  const rows: Array<{ label: string; value: string }> = decodedDate
    ? [
        { label: 'Local time', value: formatIn(decodedDate) },
        { label: 'UTC', value: formatIn(decodedDate, 'UTC') },
        { label: 'ISO 8601', value: decodedDate.toISOString() },
        { label: 'RFC 2822', value: decodedDate.toUTCString().replace('GMT', '+0000') },
        { label: 'Relative', value: relativeTime(decodedDate.getTime()) },
        { label: 'Seconds', value: String(Math.floor(decodedDate.getTime() / 1000)) },
        { label: 'Milliseconds', value: String(Math.floor(decodedDate.getTime())) },
      ]
    : [];

  return (
    <>
      <Card className="accent-rule">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-fg-subtle">Current Unix time</p>
            <p className="tabular mt-2 font-mono text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
              {ready ? nowSeconds : '—'}
            </p>
            <p className="tabular mt-1.5 font-mono text-[13px] text-fg-muted">
              {ready ? `${now} ms · ${new Date(now).toISOString()}` : 'Starting clock…'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton value={() => String(Math.floor(Date.now() / 1000))} label="Copy seconds" variant="secondary" />
            <CopyButton value={() => String(Date.now())} label="Copy ms" variant="secondary" />
          </div>
        </div>
      </Card>

      <ToolColumns
        main={
          <Card>
            <CardHeader
              title="Timestamp → date"
              description="Seconds, milliseconds, microseconds or nanoseconds — detected from the length."
              icon={<Clock />}
              actions={
                <Button size="sm" variant="ghost" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>
                  Now
                </Button>
              }
            />

            <Field
              className="mt-4"
              label="Unix timestamp"
              error={parsed && 'error' in parsed ? parsed.error : undefined}
              hint={decoded ? `Read as ${decoded.unit}.` : undefined}
            >
              <Input
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
                placeholder="1767225600"
                inputMode="numeric"
                mono
                inputSize="lg"
                autoFocus
              />
            </Field>

            {decodedDate ? (
              <dl className="mt-5 divide-y divide-border border-y border-border">
                {rows.map((row) => (
                  <div key={row.label} className="flex items-center gap-3 py-2">
                    <dt className="w-28 shrink-0 text-[13px] text-fg-muted">{row.label}</dt>
                    <dd className="min-w-0 flex-1 break-words font-mono text-[13px] text-fg">{row.value}</dd>
                    <CopyButton value={row.value} ariaLabel={`Copy ${row.label}`} size="sm" className="w-8 px-0" />
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-[13px] text-fg-subtle">
                Paste a timestamp from a log, an API response or a JWT <code className="font-mono">exp</code> claim.
              </p>
            )}
          </Card>
        }
        side={
          <Card>
            <CardHeader title="Date → timestamp" icon={<CalendarClock />} />

            <div className="mt-4 space-y-4">
              <Segmented
                value={zone}
                onChange={setZone}
                ariaLabel="Time zone of the date"
                fullWidth
                options={[
                  { value: 'local', label: 'Local time' },
                  { value: 'utc', label: 'UTC' },
                ]}
              />
              <Field
                label="Date and time"
                labelAction={
                  <button
                    type="button"
                    className="font-medium text-accent-text hover:underline"
                    onClick={() => {
                      const date = new Date();
                      setDateInput(
                        zone === 'utc' ? date.toISOString().slice(0, 19) : toLocalInputValue(date),
                      );
                    }}
                  >
                    Now
                  </button>
                }
              >
                <Input
                  type="datetime-local"
                  step={1}
                  value={dateInput}
                  onChange={(event) => setDateInput(event.currentTarget.value)}
                />
              </Field>

              {encoded ? (
                <dl className="divide-y divide-border border-y border-border">
                  {[
                    { label: 'Seconds', value: String(Math.floor(encoded.getTime() / 1000)) },
                    { label: 'Milliseconds', value: String(encoded.getTime()) },
                    { label: 'ISO 8601', value: encoded.toISOString() },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center gap-2 py-2">
                      <dt className="w-24 shrink-0 text-[13px] text-fg-muted">{row.label}</dt>
                      <dd className="min-w-0 flex-1 truncate font-mono text-[13px] text-fg">{row.value}</dd>
                      <CopyButton value={row.value} ariaLabel={`Copy ${row.label}`} size="sm" className="w-8 px-0" />
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="flex items-center gap-2 text-[13px] text-fg-subtle">
                  <ArrowDownUp className="size-3.5" aria-hidden="true" />
                  Pick a date to get its epoch value.
                </p>
              )}
            </div>
          </Card>
        }
      />
    </>
  );
}
