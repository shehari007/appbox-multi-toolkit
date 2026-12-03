import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { DiscountCalculator } from '@/components/tools/DiscountCalculator';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('discount-calculator');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <DiscountCalculator />
    </ToolShell>
  );
}
