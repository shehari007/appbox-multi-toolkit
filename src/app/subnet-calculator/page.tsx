import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { SubnetCalculator } from '@/components/tools/SubnetCalculator';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('subnet-calculator');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <SubnetCalculator />
    </ToolShell>
  );
}
