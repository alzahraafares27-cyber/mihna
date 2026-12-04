
import { resolve4 } from "node:dns/promises";
import { isIP } from "node:net";
import { isPublicIpAddress } from "./url-safety";

export type DnsSafetyStatus =
  | "SAFE"
  | "BLOCKED"
  | "INCONCLUSIVE";

export type DnsSafetyResult = {
  status: DnsSafetyStatus;
  addresses: string[];
  summary: string;
};

type DnsResolver = (hostname: string) => Promise<string[]>;

export async function checkHostnameDnsSafety(
  hostname: string,
  resolver: DnsResolver = resolve4
): Promise<DnsSafetyResult> {
  const normalizedHostname = hostname.trim().toLowerCase().replace(/\.$/, "");

  if (
    !normalizedHostname ||
    isIP(normalizedHostname) !== 0 ||
    !normalizedHostname.includes(".") ||
    normalizedHostname.length > 253
  ) {
    return {
      status: "BLOCKED",
      addresses: [],
      summary: "اسم النطاق غير صالح أو ليس اسم نطاق عامًا.",
    };
  }

  if (
    normalizedHostname === "localhost" ||
    normalizedHostname.endsWith(".localhost") ||
    normalizedHostname.endsWith(".local") ||
    normalizedHostname.endsWith(".internal")
  ) {
    return {
      status: "BLOCKED",
      addresses: [],
      summary: "أسماء النطاقات المحلية أو الداخلية غير مسموح بها.",
    };
  }

  try {
    const addresses = await resolver(normalizedHostname);

    if (addresses.length === 0) {
      return {
        status: "INCONCLUSIVE",
        addresses: [],
        summary: "لم يُرجع DNS أي عنوان IPv4 للتحقق منه.",
      };
    }

    const hasUnsafeAddress = addresses.some(
      (address) => !isPublicIpAddress(address)
    );

    if (hasUnsafeAddress) {
      return {
        status: "BLOCKED",
        addresses,
        summary: "يشير النطاق إلى عنوان IP غير عام أو غير مسموح.",
      };
    }

    return {
      status: "SAFE",
      addresses,
      summary: "جميع عناوين IPv4 التي أعادها DNS عامة.",
    };
  } catch {
    return {
      status: "INCONCLUSIVE",
      addresses: [],
      summary: "تعذر إكمال فحص DNS؛ يلزم إعادة المحاولة.",
    };
  }
}
