
import {
  findTrustedProviderByHost,
  isProviderHostAllowed,
} from "./provider-registry";

export type ProviderReferenceCheckStatus =
  | "MATCH"
  | "MISMATCH"
  | "UNKNOWN";

export type ProviderReferenceCheckInput = {
  providerName: string;
  providerWebsite?: string;
  resourceUrl?: string;
};

export type ProviderReferenceCheckResult = {
  status: ProviderReferenceCheckStatus;
  providerId?: string;
  summary: string;
};

export function checkProviderReference(
  input: ProviderReferenceCheckInput
): ProviderReferenceCheckResult {
  const providerWebsite = input.providerWebsite?.trim();
  const resourceUrl = input.resourceUrl?.trim();

  if (!providerWebsite || !resourceUrl) {
    return {
      status: "UNKNOWN",
      summary: "معلومات موقع الجهة أو رابط المورد غير مكتملة.",
    };
  }

  // تحديد هوية الجهة اعتمادًا على نطاق موقعها المسجل،
  // وليس على الاسم النصي الذي قد يختلف في اقتراح AI.
  const registeredProvider =
    findTrustedProviderByHost(providerWebsite);

  if (!registeredProvider) {
    return {
      status: "UNKNOWN",
      summary: "لم يتم العثور على موقع الجهة ضمن سجل المراجع.",
    };
  }

  // التأكد من أن رابط المورد تابع للنطاق المعتمد للجهة نفسها.
  if (
    !isProviderHostAllowed(
      registeredProvider.id,
      resourceUrl
    )
  ) {
    return {
      status: "MISMATCH",
      providerId: registeredProvider.id,
      summary: "رابط المورد لا يطابق نطاق الجهة المسجل.",
    };
  }

  return {
    status: "MATCH",
    providerId: registeredProvider.id,
    summary: "يتطابق نطاق رابط المورد مع نطاق الجهة المسجل.",
  };
}
