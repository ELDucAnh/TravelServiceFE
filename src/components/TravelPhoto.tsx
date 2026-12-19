"use client";

import { getImageProps, type ImageLoader } from "next/image";
import { useMemo, useState, type ImgHTMLAttributes } from "react";

type PhotoProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  alt: string;
  onSettled?: () => void;
};

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/$/, "");

// These CDNs already resize images. Keep their original crop and never request
// more pixels than the editor's URL specifies.
const cdnLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  const original = Number(url.searchParams.get("w"));
  url.searchParams.set(
    "w",
    String(original > 0 ? Math.min(original, width) : width),
  );
  url.searchParams.set("q", String(quality ?? 75));
  return url.href;
};

function responsive(src: string, sizes: string) {
  const cdn = /^https:\/\/images\.(higgs\.ai|unsplash\.com)\//.test(src);
  const upload =
    storage?.startsWith("https://") &&
    src.startsWith(storage + "/storage/v1/object/public/krung-media/") &&
    src.endsWith(".webp");
  if (!cdn && !upload) return { src };
  const { props } = getImageProps({
    src,
    sizes,
    alt: "",
    fill: true,
    loader: cdn ? cdnLoader : undefined,
  });
  return { sizes: props.sizes, srcSet: props.srcSet, src: props.src };
}

export function TravelPhoto(props: PhotoProps) {
  return <Photo key={props.src} {...props} />;
}

function Photo({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, 480px",
  loading,
  fetchPriority,
  onSettled,
  ...props
}: PhotoProps) {
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");
  const [retry, setRetry] = useState(false);
  const failed = !src || state === "failed";
  const sources = useMemo(() => {
    if (failed) return { src: "/photo-unavailable.svg" };
    return retry ? { src } : responsive(src, sizes);
  }, [failed, retry, src, sizes]);

  function check(image: HTMLImageElement) {
    if (failed) {
      if (image.complete && image.naturalWidth) onSettled?.();
      return;
    }
    if (state === "ready" || !image.complete) return;
    if (!image.naturalWidth && "srcSet" in sources && sources.srcSet) {
      setRetry(true);
      return;
    }
    setState(image.naturalWidth ? "ready" : "failed");
    if (image.naturalWidth) onSettled?.();
  }
  return (
    <img
      {...props}
      decoding="async"
      loading={loading ?? (fetchPriority === "high" ? "eager" : "lazy")}
      fetchPriority={fetchPriority}
      data-photo={state}
      {...sources}
      alt={failed && alt ? "Ảnh chưa có sẵn · " + alt : alt}
      onLoad={(e) => check(e.currentTarget)}
      onError={(e) => check(e.currentTarget)}
      ref={(image) => {
        if (image) check(image);
      }}
    />
  );
}
