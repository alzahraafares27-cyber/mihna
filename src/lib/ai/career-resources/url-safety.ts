
import { isIP } from "node:net";

function ipv4ToNumber(ip: string): number | null {
  if (isIP(ip) !== 4) {
    return null;
  }

  const parts = ip.split(".").map(Number);

  if (
    parts.length !== 4 ||
    parts.some(
      (part) =>
        !Number.isInteger(part) ||
        part < 0 ||
        part > 255
    )
  ) {
    return null;
  }

  return (
    ((parts[0] << 24) >>> 0) +
    (parts[1] << 16) +
    (parts[2] << 8) +
    parts[3]
  ) >>> 0;
}

function isIpv4InRange(
  ip: number,
  network: string,
  prefixLength: number
): boolean {
  const networkNumber = ipv4ToNumber(network);

  if (networkNumber === null) {
    return false;
  }

  const mask =
    prefixLength === 0
      ? 0
      : (0xffffffff << (32 - prefixLength)) >>> 0;

  return ((ip & mask) >>> 0) ===
    ((networkNumber & mask) >>> 0);
}

const BLOCKED_IPV4_RANGES: Array<[string, number]> = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

function isBlockedIpv4(ip: string): boolean {
  const value = ipv4ToNumber(ip);

  if (value === null) {
    return true;
  }

  return BLOCKED_IPV4_RANGES.some(([network, prefix]) =>
    isIpv4InRange(value, network, prefix)
  );
}

export function isPublicIpAddress(ip: string): boolean {
  const version = isIP(ip);

  // MVP: IPv4 public addresses only.
  // IPv6 is rejected until a complete range parser is implemented.
  if (version !== 4) {
    return false;
  }

  return !isBlockedIpv4(ip);
}
