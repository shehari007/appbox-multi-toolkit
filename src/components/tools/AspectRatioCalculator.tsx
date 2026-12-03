'use client';

import { ArrowLeftRight, Ratio, Scaling } from 'lucide-react';
import { useState } from 'react';

import { ToolColumns } from '@/components/ToolShell';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, Result, Stat } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { cn, formatNumber, parseNumber } from '@/lib/utils';

const PRESETS: ReadonlyArray<{ ratio: string; w: number; h: number; use: string; sizes: Array<[number, number]> }> = [
  { ratio: '16:9', w: 1920, h: 1080, use: 'HD video, monitors', sizes: [[1280, 720], [1920, 1080], [2560, 1440], [3840, 2160]] },
  { ratio: '9:16', w: 1080, h: 1920, use: 'Stories, Reels, Shorts', sizes: [[720, 1280], [1080, 1920]] },
  { ratio: '4:3', w: 1024, h: 768, use: 'Older displays, iPad', sizes: [[640, 480], [800, 600], [1024, 768], [1600, 1200]] },
  { ratio: '3:2', w: 3000, h: 2000, use: 'Photography, Surface', sizes: [[1080, 720], [2160, 1440], [3000, 2000], [6000, 4000]] },
  { ratio: '16:10', w: 1920, h: 1200, use: 'Laptops', sizes: [[1280, 800], [1440, 900], [1920, 1200], [2560, 1600]] },
  { ratio: '21:9', w: 3440, h: 1440, use: 'Ultrawide, cinema', sizes: [[2560, 1080], [3440, 1440], [5120, 2160]] },
  { ratio: '1:1', w: 1080, h: 1080, use: 'Square posts, avatars', sizes: [[512, 512], [1080, 1080], [2048, 2048]] },
  { ratio: '4:5', w: 1080, h: 1350, use: 'Portrait feed posts', sizes: [[1080, 1350]] },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** The common ratio closest to w:h, when the exact reduction is unhelpful
 *  (1366×768 reduces to 683:384, which nobody calls it). */
function nearestPreset(w: number, h: number) {
  const target = w / h;
  let best = PRESETS[0]!;
  for (const preset of PRESETS) {
    if (Math.abs(preset.w / preset.h - target) < Math.abs(best.w / best.h - target)) best = preset;
  }
  return Math.abs(best.w / best.h - target) / target < 0.02 ? best : null;
}

export function AspectRatioCalculator() {
  const [width, setWidth] = useState('1920');
  const [height, setHeight] = useState('1080');
  // The scaled pair keeps one typed side and derives the other, so it stays
  // correct when the source dimensions change underneath it.
  const [scaleBy, setScaleBy] = useState<'width' | 'height'>('width');
  const [scaleValue, setScaleValue] = useState('1280');

  const w = parseNumber(width);
  const h = parseNumber(height);
  const valid = w !== null && h !== null && w > 0 && h > 0;

  const iw = valid ? Math.round(w) : 0;
  const ih = valid ? Math.round(h) : 0;
  const divisor = valid ? gcd(iw, ih) || 1 : 1;
  const exact = valid ? `${iw / divisor}:${ih / divisor}` : '—';
  const near = valid ? nearestPreset(w, h) : null;
  const ratio = valid ? w / h : 0;
  const matching = PRESETS.find((preset) => preset.ratio === exact || (near && preset.ratio === near.ratio));

  const typed = parseNumber(scaleValue);
  const scaledW = !valid || typed === null ? null : scaleBy === 'width' ? Math.round(typed) : Math.round(typed * ratio);
  const scaledH = !valid || typed === null ? null : scaleBy === 'height' ? Math.round(typed) : Math.round(typed / ratio);
  const scaleField = (side: 'width' | 'height') => {
    if (scaleBy === side) return scaleValue;
    const derived = side === 'width' ? scaledW : scaledH;
    return derived === null ? '' : String(derived);
  };

  const previewMax = 220;
  const previewW = valid ? (ratio >= 1 ? previewMax : previewMax * ratio) : previewMax;
  const previewH = valid ? (ratio >= 1 ? previewMax / ratio : previewMax) : previewMax * 0.5625;

  return (
    <ToolColumns
      main={
        <>
          <Card>
            <CardHeader title="Dimensions" icon={<Ratio />} />
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
              <Field label="Width">
                <Input type="number" value={width} onChange={(event) => setWidth(event.currentTarget.value)} inputSize="lg" suffix="px" min={1} />
              </Field>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Swap width and height"
                onClick={() => {
                  setWidth(height);
                  setHeight(width);
                }}
                className="mb-1"
              >
                <ArrowLeftRight className="size-4" />
              </Button>
              <Field label="Height">
                <Input type="number" value={height} onChange={(event) => setHeight(event.currentTarget.value)} inputSize="lg" suffix="px" min={1} />
              </Field>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.ratio}
                  type="button"
                  onClick={() => {
                    setWidth(String(preset.w));
                    setHeight(String(preset.h));
                  }}
                  className={cn(
                    'rounded-md border px-2.5 py-1 font-mono text-[12.5px] transition-colors',
                    exact === preset.ratio
                      ? 'border-accent bg-accent-soft text-accent-text'
                      : 'border-border bg-card text-fg-muted hover:border-border-strong hover:text-fg',
                  )}
                >
                  {preset.ratio}
                </button>
              ))}
            </div>
          </Card>

          {valid && (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <Result
                label="Aspect ratio"
                value={<span className="font-mono">{exact}</span>}
                hint={near && near.ratio !== exact ? `Close to ${near.ratio} — ${near.use.toLowerCase()}` : near?.use}
              />
              <Stat label="Decimal" value={formatNumber(ratio, 4)} hint={ratio > 1 ? 'Landscape' : ratio < 1 ? 'Portrait' : 'Square'} />
              <Stat label="Megapixels" value={formatNumber((w * h) / 1_000_000, 2)} hint={`${formatNumber(w * h, 0)} px`} />
            </div>
          )}

          <Card>
            <CardHeader
              title="Scale to the same ratio"
              description="Type a new width or height; the other follows."
              icon={<Scaling />}
            />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="New width">
                <Input
                  type="number"
                  value={scaleField('width')}
                  onChange={(event) => {
                    setScaleBy('width');
                    setScaleValue(event.currentTarget.value);
                  }}
                  suffix="px"
                  disabled={!valid}
                />
              </Field>
              <Field label="New height">
                <Input
                  type="number"
                  value={scaleField('height')}
                  onChange={(event) => {
                    setScaleBy('height');
                    setScaleValue(event.currentTarget.value);
                  }}
                  suffix="px"
                  disabled={!valid}
                />
              </Field>
            </div>
            {scaledW !== null && scaledH !== null && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-bg-subtle px-4 py-2.5">
                <span className="font-mono text-[14px] text-fg">
                  {formatNumber(scaledW, 0)} × {formatNumber(scaledH, 0)}
                </span>
                <CopyButton value={`${scaledW}x${scaledH}`} label="Copy" size="sm" />
              </div>
            )}
          </Card>
        </>
      }
      side={
        <>
          <Card>
            <p className="eyebrow text-fg-subtle">Preview</p>
            <div className="mt-4 grid h-[240px] place-items-center rounded-lg bg-bg-subtle">
              <div
                className="grid place-items-center rounded-[3px] border-2 border-accent bg-accent-soft font-mono text-[13px] font-semibold text-accent-text transition-[width,height] duration-200"
                style={{ width: previewW, height: previewH }}
              >
                {valid ? exact : '?'}
              </div>
            </div>
          </Card>

          {matching && (
            <Card flush>
              <h2 className="px-5 pb-2 pt-4 text-[15px] font-semibold text-fg">Standard {matching.ratio} sizes</h2>
              <ul className="divide-y divide-border border-t border-border">
                {matching.sizes.map(([sw, sh]) => (
                  <li key={`${sw}x${sh}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setWidth(String(sw));
                        setHeight(String(sh));
                      }}
                      className="flex w-full items-center justify-between px-5 py-2.5 text-left font-mono text-[13px] text-fg transition-colors hover:bg-bg-subtle"
                    >
                      {sw} × {sh}
                      <span className="text-[11.5px] text-fg-subtle">{formatNumber((sw * sh) / 1e6, 1)} MP</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      }
    />
  );
}
