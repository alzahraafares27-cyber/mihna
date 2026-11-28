import fs from "fs/promises";
import path from "path";
import { createRequire } from "module";
import { randomUUID } from "crypto";

const require = createRequire(import.meta.url);

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads", "cvs");

export type UploadResult = {
  key: string;
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.SUPABASE_BUCKET
  );
}

function ensureStorageConfigured(): void {
  if (process.env.NODE_ENV === "production" && !isSupabaseConfigured()) {
    throw new Error("Cloud storage is not configured in production.");
  }
}

let _supabase: any = null;

function getSupabase() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase Storage is not configured.");
  }

  if (_supabase) return _supabase;

  const { createClient } = require("@supabase/supabase-js");

  _supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  return _supabase;
}

export async function uploadFile(
  fileName: string,
  buffer: Buffer,
  contentType: string
): Promise<UploadResult> {
  ensureStorageConfigured();

  const safeName = sanitizeFileName(fileName);
  const uniqueName = `${randomUUID()}-${safeName}`;

  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const bucket = process.env.SUPABASE_BUCKET!;
    const objectKey = `cvs/${uniqueName}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(objectKey, buffer, {
        contentType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }

    return { key: objectKey };
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });

  const filePath = path.join(LOCAL_UPLOAD_DIR, uniqueName);
  await fs.writeFile(filePath, buffer);

  return { key: filePath };
}

export async function readFile(key: string): Promise<Buffer> {
  if (key.startsWith("cvs/")) {
    if (!isSupabaseConfigured()) {
      throw new Error("Cannot access cloud CV without cloud storage configuration.");
    }

    const supabase = getSupabase();
    const bucket = process.env.SUPABASE_BUCKET!;

    const { data, error } = await supabase.storage
      .from(bucket)
      .download(key);

    if (error) {
      throw new Error(`Supabase download failed: ${error.message}`);
    }

    return Buffer.from(await data.arrayBuffer());
  }

  return fs.readFile(key);
}


export async function deleteFile(key: string): Promise<void> {
  if (key.startsWith("cvs/")) {
    if (!isSupabaseConfigured()) {
      throw new Error(
        "Cannot delete cloud CV without cloud storage configuration."
      );
    }

    const supabase = getSupabase();
    const bucket = process.env.SUPABASE_BUCKET!;

    const { error } = await supabase.storage
      .from(bucket)
      .remove([key]);

    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }

    return;
  }

  await fs.unlink(key);
}

export function isCloudStorage(): boolean {
  return isSupabaseConfigured();
}

function sanitizeFileName(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .slice(0, 40);

  return `${base || "cv"}${ext}`;
}
