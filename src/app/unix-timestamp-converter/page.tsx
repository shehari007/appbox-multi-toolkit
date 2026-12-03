import type { Metadata } from 'next';

import { ToolShell } from '@/components/ToolShell';
import { UnixTimestampConverter } from '@/components/tools/UnixTimestampConverter';
import { toolMetadata } from '@/lib/seo';
import { requireTool } from '@/lib/tools';

const tool = requireTool('unix-timestamp-converter');

export const metadata: Metadata = toolMetadata(tool);

export default function Page() {
  return (
    <ToolShell tool={tool}>
      <UnixTimestampConverter />
    </ToolShell>
  );
}
