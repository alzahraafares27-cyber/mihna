
import { describe, expect, test } from "bun:test";
import { isPublicIpAddress } from "../url-safety";

describe("URL safety - IP address validation", () => {
  test("accepts known public IPv4 addresses", () => {
    expect(isPublicIpAddress("8.8.8.8")).toBe(true);
    expect(isPublicIpAddress("1.1.1.1")).toBe(true);
  });

  test("rejects private IPv4 ranges", () => {
    const addresses = [
      "10.0.0.1",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
    ];

    for (const address of addresses) {
      expect(isPublicIpAddress(address)).toBe(false);
    }
  });

  test("rejects loopback, unspecified and link-local addresses", () => {
    const addresses = [
      "0.0.0.0",
      "0.1.2.3",
      "127.0.0.1",
      "169.254.1.1",
    ];

    for (const address of addresses) {
      expect(isPublicIpAddress(address)).toBe(false);
    }
  });

  test("rejects carrier-grade NAT addresses", () => {
    expect(isPublicIpAddress("100.64.0.1")).toBe(false);
    expect(isPublicIpAddress("100.127.255.254")).toBe(false);
  });

  test("rejects special-purpose and documentation ranges", () => {
    const addresses = [
      "192.0.0.1",
      "192.0.2.1",
      "192.88.99.1",
      "198.18.0.1",
      "198.19.255.254",
      "198.51.100.1",
      "203.0.113.1",
    ];

    for (const address of addresses) {
      expect(isPublicIpAddress(address)).toBe(false);
    }
  });

  test("rejects multicast and reserved addresses", () => {
    const addresses = [
      "224.0.0.1",
      "239.255.255.255",
      "240.0.0.1",
      "255.255.255.255",
    ];

    for (const address of addresses) {
      expect(isPublicIpAddress(address)).toBe(false);
    }
  });

  test("rejects IPv6 under the current MVP policy", () => {
    expect(isPublicIpAddress("::1")).toBe(false);
    expect(isPublicIpAddress("2001:4860:4860::8888")).toBe(false);
  });

  test("rejects invalid IP values", () => {
    const addresses = [
      "",
      "localhost",
      "not-an-ip",
      "999.999.999.999",
      "192.168.1",
    ];

    for (const address of addresses) {
      expect(isPublicIpAddress(address)).toBe(false);
    }
  });
});
