import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { ChmodCalculator } from '@/components/tools/ChmodCalculator';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('chmod-calculator');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <ChmodCalculator />
    </ToolShell>
  );
}
