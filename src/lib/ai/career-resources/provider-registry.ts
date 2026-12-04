
import type { ResourceTrustLevel } from "./types";

export type TrustedProviderReference = {
  id: string;
  name: string;
  website: string;
  allowedHosts: readonly string[];
  trustLevel: ResourceTrustLevel;
};

/**
 * مراجع أولية للجهات المعروفة في الكتالوج الثابت.
 * وجود جهة هنا لا يعني اعتماد أي مورد جديد منها تلقائيًا؛
 * يجب أن يمر المورد بتحقق مستقل من الهوية والمحتوى والملاءمة.
 */
export const PROVIDER_REGISTRY: readonly TrustedProviderReference[] = [
  {
    id: "mozilla-mdn",
    name: "MDN Web Docs (Mozilla)",
    website: "https://developer.mozilla.org",
    allowedHosts: ["developer.mozilla.org"],
    trustLevel: "established_provider",
  },
  {
    id: "react",
    name: "React",
    website: "https://react.dev",
    allowedHosts: ["react.dev"],
    trustLevel: "official",
  },
  {
    id: "typescript",
    name: "TypeScript",
    website: "https://www.typescriptlang.org",
    allowedHosts: ["www.typescriptlang.org", "typescriptlang.org"],
    trustLevel: "official",
  },
  {
    id: "nextjs",
    name: "Next.js",
    website: "https://nextjs.org",
    allowedHosts: ["nextjs.org", "www.nextjs.org"],
    trustLevel: "official",
  },
  {
    id: "nodejs",
    name: "Node.js",
    website: "https://nodejs.org",
    allowedHosts: ["nodejs.org", "www.nodejs.org"],
    trustLevel: "official",
  },
  {
    id: "python",
    name: "Python Software Foundation",
    website: "https://www.python.org",
    allowedHosts: ["python.org", "www.python.org"],
    trustLevel: "official",
  },
  {
    id: "postgresql",
    name: "PostgreSQL Global Development Group",
    website: "https://www.postgresql.org",
    allowedHosts: ["postgresql.org", "www.postgresql.org"],
    trustLevel: "official",
  },
  {
    id: "docker",
    name: "Docker",
    website: "https://www.docker.com",
    allowedHosts: ["docker.com", "www.docker.com"],
    trustLevel: "official",
  },
  {
    id: "flutter",
    name: "Flutter",
    website: "https://flutter.dev",
    allowedHosts: ["flutter.dev", "www.flutter.dev"],
    trustLevel: "official",
  },
  {
    id: "android-developers",
    name: "Android Developers",
    website: "https://developer.android.com",
    allowedHosts: ["developer.android.com"],
    trustLevel: "official",
  },
  {
    id: "google-developers",
    name: "Google for Developers",
    website: "https://developers.google.com",
    allowedHosts: ["developers.google.com"],
    trustLevel: "official",
  },
  {
    id: "portswigger",
    name: "PortSwigger",
    website: "https://portswigger.net",
    allowedHosts: ["portswigger.net", "www.portswigger.net"],
    trustLevel: "established_provider",
  },
  {
    id: "playwright",
    name: "Playwright",
    website: "https://playwright.dev",
    allowedHosts: ["playwright.dev", "www.playwright.dev"],
    trustLevel: "official",
  },
  {
    id: "kubernetes",
    name: "Kubernetes",
    website: "https://kubernetes.io",
    allowedHosts: ["kubernetes.io", "www.kubernetes.io"],
    trustLevel: "official",
  },
  {
    id: "figma",
    name: "Figma",
    website: "https://www.figma.com",
    allowedHosts: ["figma.com", "www.figma.com"],
    trustLevel: "official",
  },
];

export function getTrustedProviderReference(
  providerId: string
): TrustedProviderReference | undefined {
  return PROVIDER_REGISTRY.find((provider) => provider.id === providerId);
}

export function isProviderHostAllowed(
  providerId: string,
  resourceUrl: string
): boolean {
  const provider = getTrustedProviderReference(providerId);

  if (!provider) {
    return false;
  }

  try {
    const url = new URL(resourceUrl);

    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      url.username !== "" ||
      url.password !== ""
    ) {
      return false;
    }

    return provider.allowedHosts.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function findTrustedProviderByHost(
  resourceUrl: string
): TrustedProviderReference | undefined {
  let hostname: string;

  try {
    const url = new URL(resourceUrl);

    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      url.username !== "" ||
      url.password !== ""
    ) {
      return undefined;
    }

    hostname = url.hostname.toLowerCase();
  } catch {
    return undefined;
  }

  return PROVIDER_REGISTRY.find((provider) =>
    provider.allowedHosts.includes(hostname)
  );
}
