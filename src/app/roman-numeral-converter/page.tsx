import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { RomanNumeralConverter } from '@/components/tools/RomanNumeralConverter';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('roman-numeral-converter');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RomanNumeralConverter />
    </ToolShell>
  );
}
