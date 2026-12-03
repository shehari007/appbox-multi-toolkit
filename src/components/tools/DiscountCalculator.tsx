'use client';

import { ReceiptText, Tag, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Card, CardHeader, Result, Stat } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Controls';
import { DetailList } from '@/components/ui/DataTable';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { CURRENCIES } from '@/lib/rates';
import { useLocalStorage } from '@/lib/storage';
import { cn, formatCurrency, formatNumber, parseNumber } from '@/lib/utils';

type DiscountKind = 'percent' | 'amount';

const QUICK = [10, 15, 20, 25, 30, 40, 50, 70] as const;

export function DiscountCalculator() {
  const [price, setPrice] = useState('');
  const [kind, setKind] = useState<DiscountKind>('percent');
  const [discount, setDiscount] = useState('20');
  const [extra, setExtra] = useState('');
  const [tax, setTax] = useLocalStorage<string>('discount:tax', '', {
    validate: (value): value is string => typeof value === 'string',
  });
  const [currency, setCurrency] = useLocalStorage<string>('discount:currency', 'USD', {
    validate: (value): value is string => typeof value === 'string',
  });
  const [gross, setGross] = useState('');

  const money = (value: number) => formatCurrency(value, currency);

  const calc = useMemo(() => {
    const original = parseNumber(price);
    if (original === null || original < 0) return null;

    const first = Math.max(0, parseNumber(discount) ?? 0);
    const firstOff = kind === 'percent' ? (original * Math.min(first, 100)) / 100 : Math.min(first, original);
    const afterFirst = original - firstOff;

    // A second discount applies to the already-reduced price, which is why
    // "20% + 10% off" saves 28%, not 30%.
    const second = Math.min(Math.max(0, parseNumber(extra) ?? 0), 100);
    const secondOff = (afterFirst * second) / 100;
    const sale = afterFirst - secondOff;

    const taxRate = Math.max(0, parseNumber(tax) ?? 0);
    const taxAmount = (sale * taxRate) / 100;
    const total = sale + taxAmount;
    const saved = original - sale;

    return {
      original,
      firstOff,
      secondOff,
      sale,
      taxRate,
      taxAmount,
      total,
      saved,
      effective: original > 0 ? (saved / original) * 100 : 0,
      hasSecond: second > 0,
    };
  }, [price, discount, kind, extra, tax]);

  const reverse = useMemo(() => {
    const total = parseNumber(gross);
    const rate = parseNumber(tax) ?? 0;
    if (total === null || total < 0) return null;
    const net = total / (1 + rate / 100);
    return { net, tax: total - net, rate };
  }, [gross, tax]);

  const currencyOptions = CURRENCIES.map((item) => ({ value: item.code, label: `${item.code} — ${item.name}` }));

  return (
    <ToolColumns
      main={
        <>
          <Card>
            <CardHeader title="Price & discount" icon={<Tag />} />
            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_11rem]">
                <Field label="Original price">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={price}
                    onChange={(event) => setPrice(event.currentTarget.value)}
                    placeholder="129.99"
                    inputSize="lg"
                    min={0}
                    autoFocus
                  />
                </Field>
                <Field label="Currency">
                  <Select
                    options={currencyOptions}
                    value={currency}
                    onChange={(event) => setCurrency(event.currentTarget.value)}
                    selectSize="lg"
                  />
                </Field>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-fg">Discount</span>
                  <Segmented
                    value={kind}
                    onChange={setKind}
                    ariaLabel="Discount type"
                    size="sm"
                    options={[
                      { value: 'percent', label: 'Percent off' },
                      { value: 'amount', label: 'Amount off' },
                    ]}
                  />
                </div>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={discount}
                  onChange={(event) => setDiscount(event.currentTarget.value)}
                  suffix={kind === 'percent' ? '%' : currency}
                  min={0}
                  aria-label={kind === 'percent' ? 'Discount percent' : 'Discount amount'}
                />
                {kind === 'percent' && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {QUICK.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setDiscount(String(value))}
                        className={cn(
                          'rounded-md border px-2 py-0.5 font-mono text-[12px] transition-colors',
                          discount === String(value)
                            ? 'border-accent bg-accent-soft text-accent-text'
                            : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
                        )}
                      >
                        {value}%
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Extra discount" hint="Applied after the first, e.g. “an extra 10% off”.">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={extra}
                    onChange={(event) => setExtra(event.currentTarget.value)}
                    suffix="%"
                    placeholder="0"
                    min={0}
                  />
                </Field>
                <Field label="Sales tax / VAT" hint="Added to the discounted price. Remembered.">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={tax}
                    onChange={(event) => setTax(event.currentTarget.value)}
                    suffix="%"
                    placeholder="0"
                    min={0}
                  />
                </Field>
              </div>
            </div>
          </Card>

          {calc && (
            <>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <Result
                  label="You pay"
                  value={money(calc.total)}
                  hint={calc.taxRate > 0 ? `Including ${formatNumber(calc.taxRate, 3)}% tax` : 'No tax added'}
                />
                <Stat label="You save" value={money(calc.saved)} hint={`${formatNumber(calc.effective, 2)}% off`} />
                <Stat label="Tax" value={money(calc.taxAmount)} />
              </div>

              <Card>
                <CardHeader title="Breakdown" icon={<ReceiptText />} />
                <DetailList
                  className="mt-4"
                  items={[
                    { label: 'Original price', value: money(calc.original) },
                    { label: 'Discount', value: `− ${money(calc.firstOff)}` },
                    ...(calc.hasSecond ? [{ label: 'Extra discount', value: `− ${money(calc.secondOff)}` }] : []),
                    { label: 'Sale price', value: money(calc.sale) },
                    ...(calc.taxRate > 0 ? [{ label: `Tax (${formatNumber(calc.taxRate, 3)}%)`, value: `+ ${money(calc.taxAmount)}` }] : []),
                    { label: 'Total', value: money(calc.total) },
                  ]}
                />
                {calc.hasSecond && (
                  <p className="mt-4 text-[13px] leading-relaxed text-fg-muted">
                    Stacked discounts multiply rather than add: together they take{' '}
                    <strong className="font-semibold text-fg">{formatNumber(calc.effective, 2)}%</strong> off the
                    original price.
                  </p>
                )}
              </Card>
            </>
          )}
        </>
      }
      side={
        <Card>
          <CardHeader
            title="Remove tax from a total"
            description="Recover the pre-tax price from a tax-inclusive amount, using the tax rate on the left."
            icon={<Undo2 />}
          />
          <Field label="Total including tax" className="mt-4">
            <Input
              type="number"
              inputMode="decimal"
              value={gross}
              onChange={(event) => setGross(event.currentTarget.value)}
              placeholder="119.99"
              min={0}
            />
          </Field>
          {reverse ? (
            <DetailList
              className="mt-4"
              items={[
                { label: 'Price before tax', value: money(reverse.net) },
                { label: `Tax (${formatNumber(reverse.rate, 3)}%)`, value: money(reverse.tax) },
              ]}
            />
          ) : (
            <p className="mt-4 text-[13px] text-fg-subtle">
              {parseNumber(tax) ? 'Enter a total to split it.' : 'Set a tax rate first, then enter a total.'}
            </p>
          )}
        </Card>
      }
    />
  );
}
