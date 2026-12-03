'use client';

import { FileLock, Terminal } from 'lucide-react';
import { useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import {
  describe,
  hasPerm,
  hasSpecial,
  parseOctal,
  parseSymbolic,
  PERMS,
  SPECIALS,
  toggleSpecial,
  togglePerm,
  toOctal,
  toSymbolic,
  WHO,
  type Who,
} from '@/lib/permissions';
import { cn } from '@/lib/utils';

const PRESETS: ReadonlyArray<{ mode: number; use: string }> = [
  { mode: 0o644, use: 'Regular files' },
  { mode: 0o755, use: 'Scripts & directories' },
  { mode: 0o600, use: 'Private files, SSH keys' },
  { mode: 0o700, use: 'Private directories' },
  { mode: 0o664, use: 'Group-editable files' },
  { mode: 0o775, use: 'Shared directories' },
  { mode: 0o400, use: 'Read-only secrets' },
  { mode: 0o1777, use: 'Shared temp (/tmp)' },
];

const WHO_LABEL: Record<Who, string> = { owner: 'Owner', group: 'Group', other: 'Others' };
const WHO_LETTER: Record<Who, string> = { owner: 'u', group: 'g', other: 'o' };

/** `u=rwx,g=rx,o=rx` — the symbolic form of the same command. */
function symbolicCommand(mode: number): string {
  const symbolic = toSymbolic(mode & 0o777);
  return WHO.map((who, index) => {
    const chunk = symbolic.slice(index * 3, index * 3 + 3).replace(/-/g, '');
    return `${WHO_LETTER[who]}=${chunk}`;
  }).join(',');
}

export function ChmodCalculator() {
  const [mode, setMode] = useState(0o755);
  const [file, setFile] = useState('file.sh');
  // While a field is being edited it shows the raw text; otherwise (null) it
  // shows the value derived from `mode`. That keeps three editable views of one
  // number in sync without effects, and without fighting the user mid-typing.
  const [octalDraft, setOctalDraft] = useState<string | null>(null);
  const [symbolicDraft, setSymbolicDraft] = useState<string | null>(null);

  const octal = toOctal(mode);
  const symbolic = toSymbolic(mode);
  const target = file.trim() || 'file';
  const command = `chmod ${octal} ${target}`;

  const octalInvalid = octalDraft !== null && parseOctal(octalDraft) === null;
  const symbolicInvalid = symbolicDraft !== null && parseSymbolic(symbolicDraft) === null;

  return (
    <ToolColumns
      main={
        <>
          <Card>
            <CardHeader title="Permissions" description="Tick what each class of user may do." icon={<FileLock />} />

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[22rem] border-collapse text-[13px]">
                <thead>
                  <tr>
                    <th scope="col" className="w-24" />
                    {PERMS.map((perm) => (
                      <th
                        key={perm}
                        scope="col"
                        className="pb-2 text-center font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-fg-subtle"
                      >
                        {perm}
                      </th>
                    ))}
                    <th scope="col" className="pb-2 text-right font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-fg-subtle">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {WHO.map((who) => {
                    const digit = (mode >> (who === 'owner' ? 6 : who === 'group' ? 3 : 0)) & 7;
                    return (
                      <tr key={who} className="border-t border-border">
                        <th scope="row" className="py-3 text-left font-medium text-fg">
                          {WHO_LABEL[who]}
                        </th>
                        {PERMS.map((perm) => {
                          const checked = hasPerm(mode, who, perm);
                          return (
                            <td key={perm} className="py-3 text-center">
                              <label className="inline-flex cursor-pointer items-center justify-center p-1">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => setMode((current) => togglePerm(current, who, perm))}
                                  aria-label={`${WHO_LABEL[who]} can ${perm}`}
                                  className="size-[18px] cursor-pointer accent-[var(--accent)]"
                                />
                              </label>
                            </td>
                          );
                        })}
                        <td className="py-3 text-right font-mono text-base font-semibold text-accent-text">{digit}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <fieldset className="mt-4 border-t border-border pt-4">
              <legend className="sr-only">Special bits</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {SPECIALS.map((special) => (
                  <label key={special} className="flex cursor-pointer items-center gap-2 text-[13px] text-fg">
                    <input
                      type="checkbox"
                      checked={hasSpecial(mode, special)}
                      onChange={() => setMode((current) => toggleSpecial(current, special))}
                      className="size-4 cursor-pointer accent-[var(--accent)]"
                    />
                    <span className="capitalize">{special === 'sticky' ? 'Sticky bit' : special}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>

          <Card>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Octal" error={octalInvalid ? 'Three or four digits, 0–7.' : undefined}>
                <Input
                  value={octalDraft ?? octal}
                  onChange={(event) => {
                    const text = event.currentTarget.value;
                    setOctalDraft(text);
                    const parsed = parseOctal(text);
                    if (parsed !== null) setMode(parsed);
                  }}
                  onBlur={() => setOctalDraft(null)}
                  mono
                  inputSize="lg"
                  inputMode="numeric"
                  maxLength={4}
                  aria-label="Octal permissions"
                />
              </Field>
              <Field label="Symbolic" error={symbolicInvalid ? 'Nine characters, like rwxr-xr-x.' : undefined}>
                <Input
                  value={symbolicDraft ?? symbolic}
                  onChange={(event) => {
                    const text = event.currentTarget.value;
                    setSymbolicDraft(text);
                    const parsed = parseSymbolic(text);
                    if (parsed !== null) setMode(parsed);
                  }}
                  onBlur={() => setSymbolicDraft(null)}
                  mono
                  inputSize="lg"
                  spellCheck={false}
                  maxLength={10}
                  aria-label="Symbolic permissions"
                />
              </Field>
            </div>

            <ul className="mt-4 space-y-1 border-t border-border pt-4 text-[13px] text-fg-muted">
              {describe(mode).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Card>
        </>
      }
      side={
        <>
          <Card>
            <CardHeader title="Command" icon={<Terminal />} />
            <Field label="File or directory" className="mt-4">
              <Input value={file} onChange={(event) => setFile(event.currentTarget.value)} mono spellCheck={false} />
            </Field>
            <div className="mt-4 space-y-2">
              {[command, `chmod ${symbolicCommand(mode)} ${target}`].map((line) => (
                <div key={line} className="flex items-center gap-2 rounded-lg bg-fg px-3 py-2.5 text-bg">
                  <code className="min-w-0 flex-1 truncate font-mono text-[13px]">
                    <span className="opacity-50">$ </span>
                    {line}
                  </code>
                  <CopyButton value={line} ariaLabel="Copy command" size="sm" className="w-8 px-0 text-bg hover:bg-bg/10 hover:text-bg" />
                </div>
              ))}
            </div>
          </Card>

          <Card flush>
            <h2 className="px-5 pb-2 pt-4 text-[15px] font-semibold text-fg">Common permissions</h2>
            <ul className="divide-y divide-border border-t border-border">
              {PRESETS.map((preset) => (
                <li key={preset.mode}>
                  <button
                    type="button"
                    onClick={() => setMode(preset.mode)}
                    aria-pressed={mode === preset.mode}
                    className={cn(
                      'flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-bg-subtle',
                      mode === preset.mode && 'bg-accent-soft',
                    )}
                  >
                    <span className="w-11 font-mono text-[14px] font-semibold text-accent-text">{toOctal(preset.mode)}</span>
                    <span className="min-w-0 flex-1 text-[13px] text-fg-muted">{preset.use}</span>
                    <span className="font-mono text-[11.5px] text-fg-subtle">{toSymbolic(preset.mode)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      }
    />
  );
}
