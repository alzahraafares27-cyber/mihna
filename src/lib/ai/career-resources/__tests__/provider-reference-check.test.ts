
import { describe, expect, it } from "bun:test";

import { checkProviderReference } from "../provider-reference-check";

describe("provider-reference-check", () => {
  it("returns MATCH when provider name and resource host match", () => {
    const result = checkProviderReference({
      providerName: "React",
      providerWebsite: "https://react.dev",
      resourceUrl: "https://react.dev/learn",
    });

    expect(result.status).toBe("MATCH");
    expect(result.providerId).toBe("react");
  });

  it("returns MISMATCH when resource host belongs to another provider", () => {
    const result = checkProviderReference({
      providerName: "React",
      providerWebsite: "https://react.dev",
      resourceUrl: "https://developer.mozilla.org/en-US/",
    });

    expect(result.status).toBe("MISMATCH");
  });

  it("returns MATCH when provider name differs but registered domains match", () => {
    const result = checkProviderReference({
      providerName: "Vue",
      providerWebsite: "https://react.dev",
      resourceUrl: "https://react.dev/learn",
    });

    expect(result.status).toBe("MATCH");
    expect(result.providerId).toBe("react");
  });

  it("returns UNKNOWN when provider website is missing", () => {
    const result = checkProviderReference({
      providerName: "React",
      resourceUrl: "https://react.dev/learn",
    });

    expect(result.status).toBe("UNKNOWN");
  });

  it("returns UNKNOWN when resource URL is missing", () => {
    const result = checkProviderReference({
      providerName: "React",
      providerWebsite: "https://react.dev",
    });

    expect(result.status).toBe("UNKNOWN");
  });

  it("returns UNKNOWN when provider website is not registered", () => {
    const result = checkProviderReference({
      providerName: "Unknown Provider",
      providerWebsite: "https://unknown.example",
      resourceUrl: "https://unknown.example/course",
    });

    expect(result.status).toBe("UNKNOWN");
  });
});
