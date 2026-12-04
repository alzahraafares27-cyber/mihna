import { describe, expect, it } from "bun:test";

import {
  PROVIDER_REGISTRY,
  findTrustedProviderByHost,
  getTrustedProviderReference,
  isProviderHostAllowed,
} from "../provider-registry";

describe("provider-registry", () => {
  it("keeps provider IDs unique and each website host registered", () => {
    const ids = PROVIDER_REGISTRY.map((provider) => provider.id);

    expect(new Set(ids).size).toBe(ids.length);

    for (const provider of PROVIDER_REGISTRY) {
      const website = new URL(provider.website);

      expect(provider.allowedHosts).toContain(website.hostname);
      expect(provider.allowedHosts.length).toBeGreaterThan(0);
    }
  });

  it("finds a registered provider by exact ID", () => {
    expect(getTrustedProviderReference("react")?.name).toBe("React");
    expect(getTrustedProviderReference("unknown-provider")).toBeUndefined();
  });

  it("identifies a registered provider by its exact host", () => {
    expect(findTrustedProviderByHost("https://react.dev/learn")?.id).toBe(
      "react"
    );

    expect(
      findTrustedProviderByHost("https://react.dev.example.com/learn")
    ).toBeUndefined();
  });

  it("accepts a URL on the provider's registered host", () => {
    expect(isProviderHostAllowed("react", "https://react.dev/learn")).toBe(true);
  });

  it("rejects an unregistered subdomain or lookalike host", () => {
    expect(
      isProviderHostAllowed("react", "https://learn.react.dev/learn")
    ).toBe(false);

    expect(
      isProviderHostAllowed("react", "https://react.dev.example.com/learn")
    ).toBe(false);
  });

  it("rejects unsupported protocols and URLs containing credentials", () => {
    expect(isProviderHostAllowed("react", "javascript:alert(1)")).toBe(false);

    expect(
      isProviderHostAllowed(
        "react",
        "https://user:password@react.dev/learn"
      )
    ).toBe(false);
  });

  it("rejects a valid host associated with a different provider", () => {
    expect(
      isProviderHostAllowed("react", "https://developer.mozilla.org/en-US/")
    ).toBe(false);
  });

});