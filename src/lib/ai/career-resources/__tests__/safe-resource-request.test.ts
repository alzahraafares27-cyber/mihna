import { describe, expect, test } from "bun:test";
import {
  normalizeSafeRequestOptions,
  isAllowedResourceContentType,
  validateSafeResourceUrl,
  validateSafeRedirect,
} from "../safe-resource-request";

describe("Safe resource request configuration", () => {
  test("uses secure default limits", () => {
    const options = normalizeSafeRequestOptions();

    expect(options.timeoutMs).toBe(10_000);
    expect(options.maxResponseBytes).toBe(1_000_000);
    expect(options.maxRedirects).toBe(3);
  });

  test("accepts valid custom limits", () => {
    const options = normalizeSafeRequestOptions({
      timeoutMs: 5_000,
      maxResponseBytes: 500_000,
      maxRedirects: 2,
    });

    expect(options.timeoutMs).toBe(5_000);
    expect(options.maxResponseBytes).toBe(500_000);
    expect(options.maxRedirects).toBe(2);
  });

  test("enforces minimum and maximum limits", () => {
    const options = normalizeSafeRequestOptions({
      timeoutMs: 100,
      maxResponseBytes: 100,
      maxRedirects: 20,
    });

    expect(options.timeoutMs).toBe(1_000);
    expect(options.maxResponseBytes).toBe(1_024);
    expect(options.maxRedirects).toBe(3);
  });

  test("rejects excessive timeout and response size", () => {
    const options = normalizeSafeRequestOptions({
      timeoutMs: 60_000,
      maxResponseBytes: 10_000_000,
    });

    expect(options.timeoutMs).toBe(20_000);
    expect(options.maxResponseBytes).toBe(2_000_000);
  });

  test("accepts supported content types", () => {
    const contentTypes = [
      "text/html",
      "text/plain",
      "application/pdf",
      "application/json",
      "text/html; charset=utf-8",
    ];

    for (const contentType of contentTypes) {
      expect(isAllowedResourceContentType(contentType)).toBe(true);
    }
  });

  test("rejects unsupported content types", () => {
    const contentTypes = [
      "image/png",
      "application/zip",
      "application/octet-stream",
      "application/javascript",
      "",
    ];

    for (const contentType of contentTypes) {
      expect(isAllowedResourceContentType(contentType)).toBe(false);
    }
  });

  test("rejects missing content type", () => {
    expect(isAllowedResourceContentType(undefined)).toBe(false);
  });
});

describe("Safe resource URL validation", () => {
  test("accepts a registered HTTPS provider URL", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://react.dev/learn"
    );

    expect(result.allowed).toBe(true);
  });

  test("rejects HTTP URLs", () => {
    const result = validateSafeResourceUrl(
      "react",
      "http://react.dev/learn"
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects unregistered domains", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://example.com"
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects IP address URLs", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://8.8.8.8"
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects URLs containing credentials", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://user:pass@react.dev"
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects non-standard ports", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://react.dev:8443"
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects another provider's registered domain", () => {
    const result = validateSafeResourceUrl(
      "react",
      "https://www.typescriptlang.org"
    );

    expect(result.allowed).toBe(false);
  });
});
describe("Safe resource redirect validation", () => {
  const providerId = "react";
  const currentUrl = new URL("https://react.dev/learn");
  const visitedUrls = new Set([currentUrl.toString()]);

  test("accepts a valid relative redirect", () => {
    const result = validateSafeRedirect(
      providerId,
      currentUrl,
      "/reference",
      visitedUrls,
      0,
      3
    );

    expect(result.allowed).toBe(true);

    if (result.allowed) {
      expect(result.url.toString()).toBe(
        "https://react.dev/reference"
      );
    }
  });

  test("rejects redirects beyond the maximum limit", () => {
    const result = validateSafeRedirect(
      providerId,
      currentUrl,
      "/reference",
      visitedUrls,
      3,
      3
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects redirect loops", () => {
    const result = validateSafeRedirect(
      providerId,
      currentUrl,
      "/learn",
      visitedUrls,
      0,
      3
    );

    expect(result.allowed).toBe(false);

    if (!result.allowed) {
      expect(result.reason).toContain("حلقة تحويل");
    }
  });

  test("rejects redirects to unregistered domains", () => {
    const result = validateSafeRedirect(
      providerId,
      currentUrl,
      "https://example.com/resource",
      visitedUrls,
      0,
      3
    );

    expect(result.allowed).toBe(false);
  });

  test("rejects redirects without a location", () => {
    const result = validateSafeRedirect(
      providerId,
      currentUrl,
      undefined,
      visitedUrls,
      0,
      3
    );

    expect(result.allowed).toBe(false);
  });
});
