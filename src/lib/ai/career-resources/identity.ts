
import type {
  CareerLearningResource,
  StoredCareerLearningResource,
} from "./types";

export type ResourceIdentityInput = {
  canonicalUrl?: string | null;
  providerId?: string | null;
  externalId?: string | null;
};

export type ResourceIdentity = {
  identityKey: string;
  method: "url" | "provider_external_id";
};

function normalizeUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());

    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return null;
    }

    url.hostname = url.hostname.toLowerCase();
    url.hash = "";

    if (
      (url.protocol === "https:" && url.port === "443") ||
      (url.protocol === "http:" && url.port === "80")
    ) {
      url.port = "";
    }

    url.pathname = url.pathname.replace(/\/+$/, "") || "/";

   const ignoredParameters = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

    for (const parameter of ignoredParameters) {
      url.searchParams.delete(parameter);
    }

    url.searchParams.sort();

    return url.toString();
  } catch {
    return null;
  }
}

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

export function createResourceIdentity(
  input: ResourceIdentityInput
): ResourceIdentity | null {
  if (input.canonicalUrl?.trim()) {
    const normalizedUrl = normalizeUrl(input.canonicalUrl);

    if (normalizedUrl) {
      return {
        identityKey: `url:${normalizedUrl}`,
        method: "url",
      };
    }
  }

  if (
    input.providerId?.trim() &&
    input.externalId?.trim()
  ) {
    const providerId = normalizeIdentifier(input.providerId);
    const externalId = normalizeIdentifier(input.externalId);

    return {
      identityKey: `provider:${providerId}:external:${externalId}`,
      method: "provider_external_id",
    };
  }

  return null;
}

export function getStaticResourceIdentity(
  resource: CareerLearningResource
): ResourceIdentity | null {
  return createResourceIdentity({
    canonicalUrl: resource.canonicalUrl,
    providerId: resource.provider.id,
    externalId: resource.sourceMetadata?.externalId,
  });
}

export function getStoredResourceIdentity(
  resource: Pick<
    StoredCareerLearningResource,
    "canonicalUrl" | "provider" | "sourceMetadata"
  >
): ResourceIdentity | null {
  return createResourceIdentity({
    canonicalUrl: resource.canonicalUrl,
    providerId: resource.provider.id,
    externalId: resource.sourceMetadata?.externalId,
  });
}
