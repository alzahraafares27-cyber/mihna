
import { describe, expect, test } from "bun:test";
import { checkHostnameDnsSafety } from "../dns-safety";

describe("DNS safety validation", () => {
  test("accepts a hostname resolving to public IPv4 addresses", async () => {
    const result = await checkHostnameDnsSafety(
      "example.com",
      async () => ["93.184.216.34", "8.8.8.8"]
    );

    expect(result.status).toBe("SAFE");
    expect(result.addresses).toHaveLength(2);
  });

  test("blocks a hostname resolving to a private address", async () => {
    const result = await checkHostnameDnsSafety(
      "example.com",
      async () => ["192.168.1.10"]
    );

    expect(result.status).toBe("BLOCKED");
  });

  test("blocks mixed public and private DNS results", async () => {
    const result = await checkHostnameDnsSafety(
      "example.com",
      async () => ["8.8.8.8", "10.0.0.5"]
    );

    expect(result.status).toBe("BLOCKED");
  });

  test("blocks local and internal hostnames without DNS lookup", async () => {
    let resolverCalled = false;

    const resolver = async () => {
      resolverCalled = true;
      return ["8.8.8.8"];
    };

    const hostnames = [
      "localhost",
      "app.localhost",
      "server.local",
      "database.internal",
    ];

    for (const hostname of hostnames) {
      const result = await checkHostnameDnsSafety(hostname, resolver);
      expect(result.status).toBe("BLOCKED");
    }

    expect(resolverCalled).toBe(false);
  });

  test("returns INCONCLUSIVE when DNS lookup fails", async () => {
    const result = await checkHostnameDnsSafety(
      "example.com",
      async () => {
        throw new Error("Temporary DNS failure");
      }
    );

    expect(result.status).toBe("INCONCLUSIVE");
    expect(result.addresses).toHaveLength(0);
  });

  test("returns INCONCLUSIVE when DNS returns no addresses", async () => {
    const result = await checkHostnameDnsSafety(
      "example.com",
      async () => []
    );

    expect(result.status).toBe("INCONCLUSIVE");
  });

  test("rejects invalid hostnames without DNS lookup", async () => {
    let resolverCalled = false;

    const result = await checkHostnameDnsSafety(
      "127.0.0.1",
      async () => {
        resolverCalled = true;
        return ["8.8.8.8"];
      }
    );

    expect(result.status).toBe("BLOCKED");
    expect(resolverCalled).toBe(false);
  });
});
