import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { AspectRatioCalculator } from '@/components/tools/AspectRatioCalculator';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('aspect-ratio-calculator');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <AspectRatioCalculator />
    </ToolShell>
  );
}
