export async function api<T = unknown>(
  url: string,
  init?: RequestInit
): Promise<{ data?: T; error?: string; status: number }> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
    const isJson = res.headers.get("content-type")?.includes("application/json");
    const body = isJson ? await res.json().catch(() => null) : null;
    if (!res.ok) {
      return {
        error: body?.error || `حدث خطأ (${res.status})`,
        status: res.status,
      };
    }
    return { data: body as T, status: res.status };
  } catch {
    return { error: "تعذّر الاتصال بالخادم. حاول مرة أخرى.", status: 0 };
  }
}

export function cls(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
