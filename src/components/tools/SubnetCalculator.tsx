'use client';

import { Binary, Network } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Card, CardHeader, Result, Stat } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable } from '@/components/ui/DataTable';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  addressClass,
  addressScope,
  formatIpv4,
  parseCidr,
  prefixToMask,
  subnet,
  toBinaryOctets,
} from '@/lib/network';
import { cn, formatNumber } from '@/lib/utils';

const PREFIX_OPTIONS = Array.from({ length: 33 }, (_, prefix) => ({
  value: String(prefix),
  label: `/${prefix} — ${formatIpv4(prefixToMask(prefix))}`,
}));

const REFERENCE = Array.from({ length: 17 }, (_, index) => 16 + index).map((prefix) => ({
  prefix,
  mask: formatIpv4(prefixToMask(prefix)),
  hosts: prefix === 32 ? 1 : prefix === 31 ? 2 : 2 ** (32 - prefix) - 2,
}));

/** Binary octets with the network bits in the accent colour, so the boundary
 *  between network and host portions is visible at a glance. */
function BinaryRow({ label, value, prefix }: { label: string; value: number; prefix: number }) {
  const bits = toBinaryOctets(value);
  let seen = 0;
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span className="w-20 shrink-0 text-[12px] text-fg-muted">{label}</span>
      <code className="font-mono text-[13px] tracking-wide">
        {[...bits].map((char, index) => {
          if (char === '.') return <span key={index} className="text-fg-subtle">.</span>;
          const network = seen < prefix;
          seen += 1;
          return (
            <span key={index} className={network ? 'text-accent-text' : 'text-fg-subtle'}>
              {char}
            </span>
          );
        })}
      </code>
    </div>
  );
}

export function SubnetCalculator() {
  const [input, setInput] = useState('192.168.1.10/24');

  const parsed = useMemo(() => parseCidr(input, 24), [input]);
  const info = 'error' in parsed ? null : subnet(parsed.address, parsed.prefix);
  const addressPart = input.trim().split(/\s*\/\s*|\s+/)[0] ?? '';

  const rows = info
    ? [
        { label: 'Network address', value: `${formatIpv4(info.network)}/${info.prefix}` },
        { label: 'Broadcast address', value: formatIpv4(info.broadcast) },
        { label: 'First usable host', value: formatIpv4(info.firstHost) },
        { label: 'Last usable host', value: formatIpv4(info.lastHost) },
        { label: 'Subnet mask', value: formatIpv4(info.mask) },
        { label: 'Wildcard mask', value: formatIpv4(info.wildcard) },
      ]
    : [];

  return (
    <ToolColumns
      main={
        <>
          <Card>
            <CardHeader
              title="Address"
              description="An IPv4 address with a CIDR prefix or a netmask."
              icon={<Network />}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_15rem]">
              <Field label="IP address / CIDR" error={'error' in parsed ? parsed.error : undefined}>
                <Input
                  value={input}
                  onChange={(event) => setInput(event.currentTarget.value)}
                  placeholder="10.0.0.1/16"
                  mono
                  inputSize="lg"
                  spellCheck={false}
                  autoComplete="off"
                  autoFocus
                />
              </Field>
              <Field label="Prefix">
                <Select
                  options={PREFIX_OPTIONS}
                  value={info ? String(info.prefix) : '24'}
                  onChange={(event) => setInput(`${addressPart}/${event.currentTarget.value}`)}
                  selectSize="lg"
                />
              </Field>
            </div>
          </Card>

          {info && (
            <>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <Result
                  label="Usable hosts"
                  value={formatNumber(info.usableHosts, 0)}
                  hint={`${formatNumber(info.totalAddresses, 0)} addresses in the block`}
                />
                <Stat label="Class" value={addressClass(info.address)} />
                <Stat label="Scope" value={addressScope(info.address)} />
              </div>

              <Card flush>
                <dl className="divide-y divide-border">
                  {rows.map((row) => (
                    <div key={row.label} className="flex items-center gap-3 px-5 py-2.5">
                      <dt className="w-40 shrink-0 text-[13px] text-fg-muted">{row.label}</dt>
                      <dd className="min-w-0 flex-1 font-mono text-[14px] text-fg">{row.value}</dd>
                      <CopyButton value={row.value} ariaLabel={`Copy ${row.label}`} size="sm" className="w-8 px-0" />
                    </div>
                  ))}
                  <div className="flex items-center gap-3 px-5 py-2.5">
                    <dt className="w-40 shrink-0 text-[13px] text-fg-muted">Host range</dt>
                    <dd className="min-w-0 flex-1 font-mono text-[14px] text-fg">
                      {formatIpv4(info.firstHost)} – {formatIpv4(info.lastHost)}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card>
                <CardHeader
                  title="Binary"
                  description="Network bits are highlighted; the rest identify hosts."
                  icon={<Binary />}
                />
                <div className="mt-4 space-y-2 overflow-x-auto">
                  <BinaryRow label="Address" value={info.address} prefix={info.prefix} />
                  <BinaryRow label="Mask" value={info.mask} prefix={info.prefix} />
                  <BinaryRow label="Network" value={info.network} prefix={info.prefix} />
                  <BinaryRow label="Broadcast" value={info.broadcast} prefix={info.prefix} />
                </div>
              </Card>
            </>
          )}
        </>
      }
      side={
        <Card flush>
          <div className="px-5 pb-3 pt-5">
            <CardHeader title="Prefix reference" description="/16 to /32, with usable hosts." />
          </div>
          <DataTable
            className="rounded-none border-x-0 border-b-0"
            caption="Subnet prefix reference"
            rows={REFERENCE}
            rowKey={(row) => String(row.prefix)}
            columns={[
              {
                key: 'prefix',
                header: 'CIDR',
                render: (row) => (
                  <span className={cn('font-mono', info?.prefix === row.prefix && 'font-semibold text-accent-text')}>
                    /{row.prefix}
                  </span>
                ),
              },
              { key: 'mask', header: 'Mask', render: (row) => <span className="font-mono">{row.mask}</span> },
              { key: 'hosts', header: 'Hosts', numeric: true, render: (row) => formatNumber(row.hosts, 0) },
            ]}
          />
        </Card>
      }
    />
  );
}
