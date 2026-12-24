export const maxImageBytes = 5 * 1024 * 1024;
export const imageTypes = "image/jpeg,image/png,image/webp,image/avif";

export function imageUrl(url: string) {
  if (url.length > 4096) return false;
  if (/^\/(?!\/)[\w./-]+$/.test(url)) return true;
  if (!/^https:\/\//i.test(url) || /["\\\s]/.test(url) || !URL.canParse(url))
    return false;
  const target = new URL(url);
  return !target.username && !target.password;
}

export type MediaItem = {
  path: string | null;
  url: string;
  name: string;
  createdAt: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
  sources: string[];
};
