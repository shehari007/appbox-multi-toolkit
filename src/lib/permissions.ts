/**
 * Unix permission bits, as the 12-bit mode chmod takes:
 *
 *   special  owner  group  other
 *   s s t    r w x  r w x  r w x
 *   4 2 1    4 2 1  4 2 1  4 2 1
 */

export type Who = 'owner' | 'group' | 'other';
export type Perm = 'read' | 'write' | 'execute';
export type Special = 'setuid' | 'setgid' | 'sticky';

export const WHO: readonly Who[] = ['owner', 'group', 'other'];
export const PERMS: readonly Perm[] = ['read', 'write', 'execute'];
export const SPECIALS: readonly Special[] = ['setuid', 'setgid', 'sticky'];

const PERM_BIT: Record<Perm, number> = { read: 4, write: 2, execute: 1 };
const WHO_SHIFT: Record<Who, number> = { owner: 6, group: 3, other: 0 };
const SPECIAL_BIT: Record<Special, number> = { setuid: 0o4000, setgid: 0o2000, sticky: 0o1000 };

export function hasPerm(mode: number, who: Who, perm: Perm): boolean {
  return (mode & (PERM_BIT[perm] << WHO_SHIFT[who])) !== 0;
}

export function togglePerm(mode: number, who: Who, perm: Perm): number {
  return mode ^ (PERM_BIT[perm] << WHO_SHIFT[who]);
}

export function hasSpecial(mode: number, special: Special): boolean {
  return (mode & SPECIAL_BIT[special]) !== 0;
}

export function toggleSpecial(mode: number, special: Special): number {
  return mode ^ SPECIAL_BIT[special];
}

/** "755", or "4755" when any special bit is set. */
export function toOctal(mode: number): string {
  const special = (mode >> 9) & 7;
  const base = (mode & 0o777).toString(8).padStart(3, '0');
  return special ? `${special}${base}` : base;
}

/**
 * `ls -l` style: rwxr-xr-x. Special bits replace the execute slot — lowercase
 * when execute is also set (s, t), uppercase when it is not (S, T), which is
 * how `ls` tells you a setuid bit is set on a file nobody can execute.
 */
export function toSymbolic(mode: number): string {
  let out = '';
  for (const who of WHO) {
    out += hasPerm(mode, who, 'read') ? 'r' : '-';
    out += hasPerm(mode, who, 'write') ? 'w' : '-';
    const exec = hasPerm(mode, who, 'execute');
    const special =
      who === 'owner' ? hasSpecial(mode, 'setuid') : who === 'group' ? hasSpecial(mode, 'setgid') : hasSpecial(mode, 'sticky');
    const letter = who === 'other' ? 't' : 's';
    out += special ? (exec ? letter : letter.toUpperCase()) : exec ? 'x' : '-';
  }
  return out;
}

export function parseOctal(input: string): number | null {
  const trimmed = input.trim();
  if (!/^[0-7]{3,4}$/.test(trimmed)) return null;
  return parseInt(trimmed, 8);
}

/** Accepts 9 characters (rwxr-xr-x) or 10 with a leading file-type char. */
export function parseSymbolic(input: string): number | null {
  let text = input.trim();
  if (text.length === 10) text = text.slice(1);
  if (text.length !== 9) return null;

  let mode = 0;
  for (const [index, who] of WHO.entries()) {
    const chunk = text.slice(index * 3, index * 3 + 3);
    const [r, w, x] = chunk;
    if (r !== 'r' && r !== '-') return null;
    if (w !== 'w' && w !== '-') return null;
    if (r === 'r') mode |= PERM_BIT.read << WHO_SHIFT[who];
    if (w === 'w') mode |= PERM_BIT.write << WHO_SHIFT[who];

    const specialLetter = who === 'other' ? 't' : 's';
    if (x === 'x') mode |= PERM_BIT.execute << WHO_SHIFT[who];
    else if (x === specialLetter || x === specialLetter.toUpperCase()) {
      if (x === specialLetter) mode |= PERM_BIT.execute << WHO_SHIFT[who];
      mode |= who === 'owner' ? SPECIAL_BIT.setuid : who === 'group' ? SPECIAL_BIT.setgid : SPECIAL_BIT.sticky;
    } else if (x !== '-') return null;
  }
  return mode;
}

/** One sentence per class, e.g. "Owner can read, write and execute." */
export function describe(mode: number): string[] {
  const label: Record<Who, string> = { owner: 'Owner', group: 'Group', other: 'Everyone else' };
  const lines = WHO.map((who) => {
    const verbs = PERMS.filter((perm) => hasPerm(mode, who, perm));
    if (verbs.length === 0) return `${label[who]} has no access.`;
    const list = verbs.length === 1 ? verbs[0] : `${verbs.slice(0, -1).join(', ')} and ${verbs.at(-1)}`;
    return `${label[who]} can ${list}.`;
  });
  if (hasSpecial(mode, 'setuid')) lines.push('Setuid: runs with the file owner’s privileges.');
  if (hasSpecial(mode, 'setgid')) lines.push('Setgid: runs with the group’s privileges, or new files inherit the directory’s group.');
  if (hasSpecial(mode, 'sticky')) lines.push('Sticky: in a shared directory, only a file’s owner can delete or rename it.');
  return lines;
}
