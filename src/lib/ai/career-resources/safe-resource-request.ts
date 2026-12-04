
import "server-only";
import { isIP } from "node:net";
import { request as httpsRequest } from "node:https";
import { isProviderHostAllowed } from "./provider-registry";
import { checkHostnameDnsSafety } from "./dns-safety";

export type SafeResourceRequestStatus =
  | "SUCCESS"
  | "BLOCKED"
  | "RETRY_PENDING"
  | "REDIRECT";

export type SafeResourceRequestResult = {
  status: SafeResourceRequestStatus;
  finalUrl?: string;
  redirectLocation?: string;
  httpStatus?: number;
  contentType?: string;
  body?: Buffer;
  summary: string;
};

export type SafeResourceRequestOptions = {
  timeoutMs?: number;
  maxResponseBytes?: number;
  maxRedirects?: number;
};

type NormalizedOptions = {
  timeoutMs: number;
  maxResponseBytes: number;
  maxRedirects: number;
};
export type SafeResourceUrlResult =
  | { allowed: true; url: URL }
  | { allowed: false; reason: string };

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_MAX_RESPONSE_BYTES = 1_000_000;
const DEFAULT_MAX_REDIRECTS = 3;

const ALLOWED_CONTENT_TYPES = [
  "text/html",
  "text/plain",
  "application/pdf",
  "application/json",
];

export function normalizeSafeRequestOptions(
  options: SafeResourceRequestOptions = {}
): NormalizedOptions {
  return {
    timeoutMs: Math.min(
      Math.max(options.timeoutMs ?? DEFAULT_TIMEOUT_MS, 1_000),
      20_000
    ),
    maxResponseBytes: Math.min(
      Math.max(
        options.maxResponseBytes ?? DEFAULT_MAX_RESPONSE_BYTES,
        1_024
      ),
      2_000_000
    ),
    maxRedirects: Math.min(
      Math.max(options.maxRedirects ?? DEFAULT_MAX_REDIRECTS, 0),
      3
    ),
  };
}

export function isAllowedResourceContentType(
  contentType: string | undefined
): boolean {
  if (!contentType) return false;

  const normalizedType = contentType
    .split(";")[0]
    .trim()
    .toLowerCase();

  return ALLOWED_CONTENT_TYPES.includes(normalizedType);
}

export function validateSafeResourceUrl(
  providerId: string,
  rawUrl: string
): SafeResourceUrlResult {
  let url: URL;

  try {
    url = new URL(rawUrl);
  } catch {
    return {
      allowed: false,
      reason: "رابط المورد غير صالح.",
    };
  }

  if (url.protocol !== "https:") {
    return {
      allowed: false,
      reason: "يُسمح باتصالات HTTPS فقط.",
    };
  }

  if (url.username || url.password) {
    return {
      allowed: false,
      reason: "الروابط التي تحتوي بيانات دخول مرفوضة.",
    };
  }

  if (url.port && url.port !== "443") {
    return {
      allowed: false,
      reason: "منفذ الاتصال غير مسموح.",
    };
  }

  if (isIP(url.hostname) !== 0) {
    return {
      allowed: false,
      reason: "الاتصال بعناوين IP مباشرة غير مسموح.",
    };
  }

  if (!isProviderHostAllowed(providerId, url.toString())) {
    return {
      allowed: false,
      reason: "النطاق غير مسجل لهذه الجهة.",
    };
  }

  return { allowed: true, url };
}

export type SafeRedirectResult =
  | { allowed: true; url: URL }
  | { allowed: false; reason: string };

export function validateSafeRedirect(
  providerId: string,
  currentUrl: URL,
  redirectLocation: string | undefined,
  visitedUrls: ReadonlySet<string>,
  redirectCount: number,
  maxRedirects: number
): SafeRedirectResult {
  if (redirectCount >= maxRedirects) {
    return {
      allowed: false,
      reason: "تجاوز الرابط الحد الأقصى للتحويلات المسموح بها.",
    };
  }

  if (!redirectLocation) {
    return {
      allowed: false,
      reason: "استجابة التحويل لا تحتوي على وجهة صالحة.",
    };
  }

  let nextUrl: URL;

  try {
    nextUrl = new URL(redirectLocation, currentUrl);
  } catch {
    return {
      allowed: false,
      reason: "وجهة التحويل غير صالحة.",
    };
  }

  const validation = validateSafeResourceUrl(
    providerId,
    nextUrl.toString()
  );

  if (!validation.allowed) {
    return {
      allowed: false,
      reason: `رُفضت وجهة التحويل: ${validation.reason}`,
    };
  }

  if (visitedUrls.has(validation.url.toString())) {
    return {
      allowed: false,
      reason: "تم اكتشاف حلقة تحويل بين الروابط.",
    };
  }

  return {
    allowed: true,
    url: validation.url,
  };
}

function requestSingleUrl(
  url: URL,
  pinnedAddress: string,
  options: NormalizedOptions
): Promise<SafeResourceRequestResult> {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (result: SafeResourceRequestResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const request = httpsRequest(
      {
        protocol: "https:",
        hostname: url.hostname,
        port: 443,
        path: `${url.pathname}${url.search}`,
        method: "GET",
        agent: false,
        servername: url.hostname,
        rejectUnauthorized: true,
        maxHeaderSize: 16 * 1024,
        headers: {
          Accept: ALLOWED_CONTENT_TYPES.join(", "),
        },
       lookup: (_hostname, lookupOptions, callback) => {
  if (!pinnedAddress) {
    callback(
      Object.assign(
        new Error("Missing pinned DNS address"),
        { code: "ERR_INVALID_IP_ADDRESS" }
      ),
      "",
      4
    );
    return;
  }

  if (
    typeof lookupOptions === "object" &&
    lookupOptions !== null &&
    "all" in lookupOptions &&
    lookupOptions.all
  ) {
    callback(null, [{ address: pinnedAddress, family: 4 }]);
    return;
  }

  callback(null, pinnedAddress, 4);
},
      },
      (response) => {
        const statusCode = response.statusCode ?? 0;
        const rawContentType = response.headers["content-type"];

        const contentType = Array.isArray(rawContentType)
          ? rawContentType[0]
          : rawContentType;

        const location = response.headers.location;

        if ([301, 302, 303, 307, 308].includes(statusCode)) {
          response.destroy();

          finish({
            status: "REDIRECT",
            finalUrl: url.toString(),
            redirectLocation: location,
            httpStatus: statusCode,
            summary: "تم رصد تحويل؛ يجب فحص وجهته قبل متابعته.",
          });
          return;
        }

        if (statusCode === 429 || statusCode >= 500) {
          response.destroy();

          finish({
            status: "RETRY_PENDING",
            finalUrl: url.toString(),
            httpStatus: statusCode,
            summary: "الخادم غير متاح مؤقتًا أو طلب تأجيل المحاولة.",
          });
          return;
        }

        if (statusCode < 200 || statusCode >= 300) {
          response.destroy();

          finish({
            status: "BLOCKED",
            finalUrl: url.toString(),
            httpStatus: statusCode,
            summary: "استجابة HTTP غير مقبولة.",
          });
          return;
        }

        if (!isAllowedResourceContentType(contentType)) {
          response.destroy();

          finish({
            status: "BLOCKED",
            finalUrl: url.toString(),
            httpStatus: statusCode,
            contentType,
            summary: "نوع محتوى الاستجابة غير مسموح.",
          });
          return;
        }

        const contentLength = Number(
          response.headers["content-length"]
        );

        if (
          Number.isFinite(contentLength) &&
          contentLength > options.maxResponseBytes
        ) {
          response.destroy();

          finish({
            status: "BLOCKED",
            finalUrl: url.toString(),
            httpStatus: statusCode,
            summary: "حجم الاستجابة يتجاوز الحد المسموح.",
          });
          return;
        }

        const chunks: Buffer[] = [];
        let receivedBytes = 0;

        response.on("data", (chunk: Buffer | string) => {
          const buffer = Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(chunk);

          receivedBytes += buffer.length;

          if (receivedBytes > options.maxResponseBytes) {
            response.destroy();

            finish({
              status: "BLOCKED",
              finalUrl: url.toString(),
              httpStatus: statusCode,
              summary: "تجاوز حجم الاستجابة الحد المسموح.",
            });
            return;
          }

          chunks.push(buffer);
        });

        response.on("end", () => {
          finish({
            status: "SUCCESS",
            finalUrl: url.toString(),
            httpStatus: statusCode,
            contentType,
            body: Buffer.concat(chunks),
            summary: "اكتمل طلب HTTPS ضمن الحدود المحددة.",
          });
        });

        response.on("aborted", () => {
          finish({
            status: "RETRY_PENDING",
            finalUrl: url.toString(),
            summary: "انقطع الاتصال قبل اكتمال الاستجابة.",
          });
        });

        response.on("error", () => {
          finish({
            status: "RETRY_PENDING",
            finalUrl: url.toString(),
            summary: "حدث خطأ أثناء استقبال الاستجابة.",
          });
        });
      }
    );

    request.setTimeout(options.timeoutMs, () => {
      request.destroy(new Error("Request timeout"));
    });

   request.on("error", (error: NodeJS.ErrnoException) => {
  console.error("[CareerResourceRequest] HTTPS request failed:", {
    host: url.hostname,
    code: error.code,
    message: error.message,
  });

  finish({
    status: "RETRY_PENDING",
    finalUrl: url.toString(),
    summary: "تعذر إكمال اتصال HTTPS؛ يلزم إعادة المحاولة.",
  });
});
    request.end();
  });
}


export async function requestVerifiedResource(
  providerId: string,
  rawUrl: string,
  requestOptions: SafeResourceRequestOptions = {}
): Promise<SafeResourceRequestResult> {
  const initialValidation = validateSafeResourceUrl(
    providerId,
    rawUrl
  );

  if (!initialValidation.allowed) {
    return {
      status: "BLOCKED",
      summary: initialValidation.reason,
    };
  }

  const options = normalizeSafeRequestOptions(requestOptions);
  let currentUrl = initialValidation.url;

  const visitedUrls = new Set<string>();
  let redirectCount = 0;

  while (true) {
    const normalizedUrl = currentUrl.toString();

    if (visitedUrls.has(normalizedUrl)) {
      return {
        status: "BLOCKED",
        finalUrl: normalizedUrl,
        summary: "تم اكتشاف حلقة تحويل بين الروابط.",
      };
    }

    visitedUrls.add(normalizedUrl);

    const dnsResult = await checkHostnameDnsSafety(
      currentUrl.hostname
    );

    if (dnsResult.status === "BLOCKED") {
      return {
        status: "BLOCKED",
        finalUrl: normalizedUrl,
        summary: dnsResult.summary,
      };
    }

    if (
      dnsResult.status !== "SAFE" ||
      dnsResult.addresses.length === 0
    ) {
      return {
        status: "RETRY_PENDING",
        finalUrl: normalizedUrl,
        summary: dnsResult.summary,
      };
    }

    const result = await requestSingleUrl(
      currentUrl,
      dnsResult.addresses[0],
      options
    );

    if (result.status !== "REDIRECT") {
      return result;
    }

    const redirectValidation = validateSafeRedirect(
      providerId,
      currentUrl,
      result.redirectLocation,
      visitedUrls,
      redirectCount,
      options.maxRedirects
    );

    if (!redirectValidation.allowed) {
      return {
        status: "BLOCKED",
        finalUrl: normalizedUrl,
        httpStatus: result.httpStatus,
        summary: redirectValidation.reason,
      };
    }

    currentUrl = redirectValidation.url;
    redirectCount += 1;
  }
}
