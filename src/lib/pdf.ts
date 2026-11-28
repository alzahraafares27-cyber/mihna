
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

const ALLOWED_MIME = ["application/pdf"];
const ALLOWED_EXT = [".pdf"];
const MAX_SIZE = 8 * 1024 * 1024;
const MIN_SIZE = 100;

export function validateCvFile(file: {
  name: string;
  type: string;
  size: number;
}) {
  const ext = path.extname(file.name).toLowerCase();

  if (!ALLOWED_EXT.includes(ext)) {
    return {
      ok: false as const,
      error: "يجب رفع ملف بصيغة PDF فقط.",
    };
  }

  if (file.type && !ALLOWED_MIME.includes(file.type.toLowerCase())) {
    return {
      ok: false as const,
      error: "نوع الملف غير مسموح. الرجاء رفع ملف PDF.",
    };
  }

  if (!Number.isFinite(file.size) || file.size < MIN_SIZE) {
    return {
      ok: false as const,
      error: "الملف فارغ أو حجمه صغير جداً.",
    };
  }

  if (file.size > MAX_SIZE) {
    return {
      ok: false as const,
      error: "حجم الملف يتجاوز الحد الأقصى (8 ميغابايت).",
    };
  }

  return { ok: true as const };
}

/**
 * يتحقق من وجود ترويسة PDF في بداية الملف.
 * لا يغني ذلك عن فحص الملف بواسطة محلل PDF.
 */
export function isPdfBuffer(buffer: Buffer): boolean {
  if (!Buffer.isBuffer(buffer) || buffer.length < MIN_SIZE) {
    return false;
  }

  const header = buffer.subarray(0, Math.min(buffer.length, 1024));
  return header.includes(Buffer.from("%PDF-"));
}

/**
 * يستخرج النص من ملف PDF موجود في الذاكرة.
 */
export async function extractPdfTextFromBuffer(
  buffer: Buffer
): Promise<string> {
  if (!isPdfBuffer(buffer)) {
    throw new Error("Invalid PDF file");
  }

  const PDFParser: any = require("pdf2json");

  return new Promise<string>((resolve, reject) => {
    const parser = new PDFParser(null, 1);
    let settled = false;

    const cleanup = () => {
      try {
        parser.destroy?.();
      } catch {
        // تجاهل أخطاء التنظيف
      }
    };

    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      cleanup();

      reject(
        error instanceof Error
          ? error
          : new Error("PDF parsing failed")
      );
    };

    parser.on("pdfParser_dataReady", (data: any) => {
      if (settled) return;

      try {
        const text = (data.Pages ?? [])
          .map((page: any) =>
            (page.Texts ?? [])
              .map((item: any) =>
                (item.R ?? [])
                  .map((run: any) => {
                    try {
                      return decodeURIComponent(run.T ?? "");
                    } catch {
                      return run.T ?? "";
                    }
                  })
                  .join("")
              )
              .join(" ")
          )
          .join("\n")
          .trim();

        settled = true;
        cleanup();
        resolve(text);
      } catch (error) {
        fail(error);
      }
    });

    parser.on("pdfParser_dataError", (error: any) => {
      fail(new Error(error?.message || "PDF parse error"));
    });

    try {
      parser.parseBuffer(buffer);
    } catch (error) {
      fail(error);
    }
  });
}
