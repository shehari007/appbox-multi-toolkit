/**
 * IPv4 subnet maths.
 *
 * Addresses are held as unsigned 32-bit integers. JavaScript's bitwise
 * operators work on *signed* 32-bit values, so every result that can set the
 * top bit goes through `>>> 0` to come back unsigned — forgetting that is the
 * classic bug that turns 255.255.255.0 into a negative number.
 */

export function parseIpv4(input: string): number | null {
  const parts = input.trim().split('.');
  if (parts.length !== 4) return null;

  let value = 0;
  for (const part of parts) {
    // Reject empty parts, signs, and leading zeros ("010" is ambiguous: some
    // tools read it as octal).
    if (!/^\d{1,3}$/.test(part) || (part.length > 1 && part.startsWith('0'))) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value >>> 0;
}

export function formatIpv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');
}

export function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** The prefix length of a contiguous netmask, or null for one like 255.0.255.0. */
export function maskToPrefix(mask: number): number | null {
  const inverted = ~mask >>> 0;
  // A valid mask's inverse is 2^n - 1, so adding one leaves a single set bit.
  if (((inverted + 1) & inverted) !== 0) return null;
  let prefix = 0;
  for (let bit = 31; bit >= 0; bit -= 1) {
    if ((mask >>> bit) & 1) prefix += 1;
  }
  return prefix;
}

export function toBinaryOctets(value: number): string {
  return [24, 16, 8, 0].map((shift) => ((value >>> shift) & 255).toString(2).padStart(8, '0')).join('.');
}

export type AddressScope =
  | 'Private (RFC 1918)'
  | 'Loopback'
  | 'Link-local'
  | 'Carrier-grade NAT'
  | 'Multicast'
  | 'Reserved'
  | 'Unspecified'
  | 'Broadcast'
  | 'Documentation'
  | 'Public';

const inRange = (ip: number, base: string, prefix: number) => {
  const mask = prefixToMask(prefix);
  return ((ip & mask) >>> 0) === ((parseIpv4(base)! & mask) >>> 0);
};

export function addressScope(ip: number): AddressScope {
  if (ip === 0) return 'Unspecified';
  if (ip === 0xffffffff) return 'Broadcast';
  if (inRange(ip, '10.0.0.0', 8) || inRange(ip, '172.16.0.0', 12) || inRange(ip, '192.168.0.0', 16)) {
    return 'Private (RFC 1918)';
  }
  if (inRange(ip, '127.0.0.0', 8)) return 'Loopback';
  if (inRange(ip, '169.254.0.0', 16)) return 'Link-local';
  if (inRange(ip, '100.64.0.0', 10)) return 'Carrier-grade NAT';
  if (inRange(ip, '192.0.2.0', 24) || inRange(ip, '198.51.100.0', 24) || inRange(ip, '203.0.113.0', 24)) {
    return 'Documentation';
  }
  if (inRange(ip, '224.0.0.0', 4)) return 'Multicast';
  if (inRange(ip, '240.0.0.0', 4) || inRange(ip, '0.0.0.0', 8)) return 'Reserved';
  return 'Public';
}

export function addressClass(ip: number): 'A' | 'B' | 'C' | 'D' | 'E' {
  const first = ip >>> 24;
  if (first < 128) return 'A';
  if (first < 192) return 'B';
  if (first < 224) return 'C';
  if (first < 240) return 'D';
  return 'E';
}

export interface SubnetInfo {
  address: number;
  prefix: number;
  mask: number;
  wildcard: number;
  network: number;
  broadcast: number;
  firstHost: number;
  lastHost: number;
  /** Total addresses in the block, including network and broadcast. */
  totalAddresses: number;
  /** Assignable host addresses. /31 (RFC 3021) and /32 are special-cased. */
  usableHosts: number;
}

export function subnet(address: number, prefix: number): SubnetInfo {
  const mask = prefixToMask(prefix);
  const wildcard = ~mask >>> 0;
  const network = (address & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);

  // A /31 is a point-to-point link with both addresses usable; a /32 is a single
  // host. Everywhere else the network and broadcast addresses are reserved.
  const pointToPoint = prefix >= 31;
  return {
    address,
    prefix,
    mask,
    wildcard,
    network,
    broadcast,
    firstHost: pointToPoint ? network : network + 1,
    lastHost: pointToPoint ? broadcast : broadcast - 1,
    totalAddresses,
    usableHosts: prefix === 32 ? 1 : prefix === 31 ? 2 : totalAddresses - 2,
  };
}

/**
 * Accepts "192.168.1.10/24", "192.168.1.10 255.255.255.0", or a bare address
 * (with the prefix supplied separately).
 */
export function parseCidr(
  input: string,
  fallbackPrefix: number,
): { address: number; prefix: number } | { error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { error: 'Enter an IPv4 address, for example 192.168.1.10/24.' };

  const [addressPart = '', rest] = trimmed.split(/\s*\/\s*|\s+/, 2);
  const address = parseIpv4(addressPart);
  if (address === null) return { error: `“${addressPart}” is not a valid IPv4 address.` };

  if (rest === undefined || rest === '') return { address, prefix: fallbackPrefix };

  if (/^\d{1,2}$/.test(rest)) {
    const prefix = Number(rest);
    if (prefix > 32) return { error: 'A CIDR prefix runs from /0 to /32.' };
    return { address, prefix };
  }

  const mask = parseIpv4(rest);
  if (mask === null) return { error: `“${rest}” is neither a prefix length nor a netmask.` };
  const prefix = maskToPrefix(mask);
  if (prefix === null) return { error: `${rest} is not a valid netmask — its 1-bits must be contiguous.` };
  return { address, prefix };
}
