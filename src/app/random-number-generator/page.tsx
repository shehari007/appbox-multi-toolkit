import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { RandomPicker } from '@/components/tools/RandomPicker';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('random-number-generator');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <RandomPicker />
    </ToolShell>
  );
}
