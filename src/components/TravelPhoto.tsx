"use client";
import { useState, type ImgHTMLAttributes } from "react";

type PhotoProps = ImgHTMLAttributes<HTMLImageElement> & { src: string; alt: string };

export function TravelPhoto(props: PhotoProps) {
  return <Photo key={props.src} {...props} />;
}

function Photo({ src, alt, ...props }: PhotoProps) {
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");
  const failed = !src || state === "failed";
  return (
    <img
      {...props}
      decoding="async"
      data-photo={state}
      src={failed ? "/photo-unavailable.svg" : src}
      alt={failed && alt ? "Ảnh chưa có sẵn · " + alt : alt}
      onLoad={() => {
        if (!failed) setState("ready");
      }}
      onError={() => setState("failed")}
      ref={(img) => {
        if (img?.complete && !failed && state === "pending")
          setState(img.naturalWidth ? "ready" : "failed");
      }}
    />
  );
}
