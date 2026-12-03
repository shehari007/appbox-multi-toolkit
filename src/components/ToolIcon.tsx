import {
  Binary,
  BookOpen,
  Braces,
  Brain,
  Cake,
  Calculator,
  CalendarClock,
  CalendarDays,
  Clock,
  CloudSun,
  Coins,
  Dices,
  Droplets,
  FileCode,
  FileLock,
  Fingerprint,
  Flame,
  GitCompare,
  Globe,
  Hash,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Link as LinkIcon,
  ListChecks,
  Network,
  NotebookPen,
  Palette,
  Percent,
  Pilcrow,
  QrCode,
  Ratio,
  Receipt,
  Regex,
  Ruler,
  Scale,
  Scroll,
  ShieldCheck,
  Table,
  Tag,
  Timer,
  TrendingUp,
  Type,
  type LucideIcon,
} from 'lucide-react';

import type { IconName } from '@/lib/tools';
import { cn } from '@/lib/utils';

/**
 * Resolves the registry's icon *names* to components.
 *
 * The registry stays free of JSX so server code (sitemap, metadata) can import
 * it. This map is the one place that pays the cost of naming every tool icon —
 * which is cheap, since `optimizePackageImports` in next.config rewrites these
 * to per-icon modules and each is well under a kilobyte.
 */
const ICONS: Record<IconName, LucideIcon> = {
  calculator: Calculator,
  percent: Percent,
  receipt: Receipt,
  ruler: Ruler,
  coins: Coins,
  binary: Binary,
  timer: Timer,
  globe: Globe,
  brain: Brain,
  'calendar-days': CalendarDays,
  cake: Cake,
  braces: Braces,
  'file-code': FileCode,
  'key-round': KeyRound,
  link: LinkIcon,
  fingerprint: Fingerprint,
  hash: Hash,
  regex: Regex,
  'git-compare': GitCompare,
  table: Table,
  'calendar-clock': CalendarClock,
  type: Type,
  'book-open': BookOpen,
  pilcrow: Pilcrow,
  'list-checks': ListChecks,
  'notebook-pen': NotebookPen,
  'shield-check': ShieldCheck,
  'qr-code': QrCode,
  palette: Palette,
  image: ImageIcon,
  landmark: Landmark,
  'trending-up': TrendingUp,
  scale: Scale,
  flame: Flame,
  droplets: Droplets,
  'cloud-sun': CloudSun,
  clock: Clock,
  network: Network,
  'file-lock': FileLock,
  dices: Dices,
  scroll: Scroll,
  ratio: Ratio,
  tag: Tag,
};

export interface ToolIconProps {
  name: IconName;
  className?: string;
}

export function ToolIcon({ name, className }: ToolIconProps) {
  const Icon = ICONS[name];
  return <Icon className={cn('size-[18px]', className)} aria-hidden="true" strokeWidth={1.9} />;
}
