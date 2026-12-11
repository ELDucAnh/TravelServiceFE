"use client";

import { useEffect, useRef } from "react";

const HOVER_SELECTOR =
  'a, button, [role="button"], .clickable, .stay-card, .thumb-item, .search-field, .cal-day:not(.is-disabled):not(.is-empty), .detail-thumb, .post-card, .exp-card, select, input, textarea';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    const isRecMode = window.location.search.includes("rec");
    if (isRecMode) {
      document.body.classList.add("is-rec");
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      if (!cursorEl.classList.contains("is-visible")) {
        cursorEl.classList.add("is-visible");
      }

      const target = e.target;
      const isHoverable = target instanceof Element && Boolean(target.closest(HOVER_SELECTOR));
      cursorEl.classList.toggle("is-hover", isHoverable);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cursorEl.classList.add("is-down");
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cursorEl.classList.remove("is-down");
    };

    const onMouseLeave = () => {
      cursorEl.classList.remove("is-visible", "is-hover", "is-down");
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (isRecMode) {
        document.body.classList.remove("is-rec");
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return <div id="cursor" ref={cursorRef} aria-hidden="true" />;
}

export default CustomCursor;
