import { refreshCatalog } from "@/lib/supabase/catalog";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function parseJsonBody<T = Record<string, unknown>>(
  req: Request
): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Convert Vietnamese text into a clean URL-safe slug.
 */
export function slugifyVi(input: string): string {
  return input
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function revalidatePublicSite(extraPaths: string[] = []) {
  try {
    refreshCatalog();
    revalidatePath("/");
    revalidatePath("/hanh-trinh");
    revalidatePath("/admin");
    for (const p of extraPaths) {
      revalidatePath(p);
    }
  } catch {
    // Ignore when running outside Next request lifecycle (e.g. standalone script)
  }
}
