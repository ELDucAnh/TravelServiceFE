"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, Share2 } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { INTERIOR_THUMBS } from "@/data/krungData";
import { visits } from "@/data/visits";
import type { Destination, GalleryPhoto } from "@/types/krung";
import { TravelPhoto } from "./TravelPhoto";

export function PhotoViewer({
  images,
  start = 0,
  thumbnail = false,
}: {
  images: GalleryPhoto[];
  start?: number;
  thumbnail?: boolean;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const touch = useRef<[number, number] | null>(null);
  const image = images[index] ?? images[0];
  const shift = (n: number) => setIndex((i) => (i + n + images.length) % images.length);
  return (
    <>
      <button
        className={thumbnail ? "review-photo" : "expand-photo"}
        aria-label="Xem ảnh toàn màn hình"
        onClick={() => {
          setIndex(start);
          setOpened(true);
          modal.current?.showModal();
        }}
      >
        {thumbnail ? (
          <TravelPhoto src={images[0].url} alt={images[0].alt} />
        ) : (
          <>
            <Expand size={16} /> Xem ảnh · {images.length}
          </>
        )}
      </button>
      <dialog
        className="photo-viewer"
        ref={modal}
        aria-label="Thư viện ảnh"
        onClose={() => setOpened(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") shift(1);
          if (e.key === "ArrowLeft") shift(-1);
        }}
      >
        <button
          aria-label="Đóng ảnh"
          className="photo-close"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        {opened && (
          <figure
            onTouchStart={(e) => {
              const t = e.touches[0];
              touch.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
            }}
            onTouchEnd={(e) => {
              if (!touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current[0],
                dy = e.changedTouches[0].clientY - touch.current[1];
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) shift(dx < 0 ? 1 : -1);
              touch.current = null;
            }}
          >
            <TravelPhoto src={image.url} alt={image.alt} />
            <figcaption>
              {index + 1} / {images.length} · {image.alt}
            </figcaption>
          </figure>
        )}
        {images.length > 1 && (
          <>
            <button className="photo-prev" aria-label="Ảnh trước" onClick={() => shift(-1)}>
              <ChevronLeft />
            </button>
            <button className="photo-next" aria-label="Ảnh tiếp theo" onClick={() => shift(1)}>
              <ChevronRight />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}

export function DestinationGallery({
  place,
  selected,
}: {
  place: Destination;
  selected: string | null;
}) {
  const { articles, experiences, showToast } = useKrung();
  const [fallback, setFallback] = useState("");
  const exp = experiences.find((e) => e.slug === visits[place.slug]?.experience);
  const article = articles.find(
    (a) =>
      a.relatedDestinationId === place.id ||
      (place.slug === "oc-dao-xanh-bang-kachao-bang-na" &&
        a.slug === "mot-ngay-song-cham-tai-thonglor-bang-kachao"),
  );
  const images = [{ url: place.photo1400, alt: place.name }, ...place.gallery];
  if (place.slug === "duong-chan-troi-sathorn")
    images.push({ ...INTERIOR_THUMBS[2], alt: "Minh họa · Đường chân trời Bangkok" });
  if (exp) images.push({ url: exp.imageUrl, alt: "Minh họa · " + exp.title });
  if (article) images.push({ url: article.coverUrl, alt: "Cẩm nang · " + article.title });
  const unique = images.filter((p, i) => images.findIndex((a) => a.url === p.url) === i);
  async function share() {
    const url = new URL("/diem-den/" + place.slug, window.location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("Đã sao chép liên kết điểm đến.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setFallback(url);
    }
  }
  return (
    <>
      <PhotoViewer
        images={unique}
        start={Math.max(
          0,
          unique.findIndex((i) => i.url === selected),
        )}
      />
      <button className="share-place" onClick={share} aria-label="Chia sẻ địa điểm">
        <Share2 size={17} />
      </button>
      {fallback && (
        <input
          className="share-fallback"
          aria-label="Sao chép liên kết"
          readOnly
          value={fallback}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  );
}
