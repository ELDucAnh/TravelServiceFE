"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TravelPhoto } from "@/components/TravelPhoto";
import { useComboCms } from "@/context/ComboCmsContext";
import { CLOUD_IMAGE_URL } from "@/data/krungData";
import { useContent } from "@/context/ContentContext";
import ComboSearchBar from "@/components/ComboSearchBar";

const WIPE_DURATION_MS = 1250;
const AUTO_ADVANCE_MS = 5200;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function HeroSection() {
  const { banners } = useContent();
  const slides = useMemo(() => banners.filter((b) => b.published), [banners]);
  return <Carousel key={slides.map((s) => s.id + s.photoUrl).join(",")} slides={slides} />;
}

function Carousel({ slides }: { slides: ReturnType<typeof useContent>["banners"] }) {
  const { regModalCombo } = useComboCms();
  const railThumbs = useMemo(
    () =>
      slides
        .map((slide, idx) => ({
          slideTarget: idx,
          order: slides.length - 1 - idx,
          alt: slide.thumbLabel || slide.captionTitle,
          url: slide.thumbUrl || slide.photoUrl,
        }))
        .reverse(),
    [slides],
  );

  // Keep the current photo visible until the requested image is ready.
  const [prepared, setPrepared] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<number | null>(null);
  const waiting = useRef<{ index: number; manual: boolean } | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [captionSlideIdx, setCaptionSlideIdx] = useState(0);
  const [underSlide, setUnderSlide] = useState<number | null>(null);
  const [incomingSlide, setIncomingSlide] = useState<number | null>(null);
  const [introPhase, setIntroPhase] = useState<"pending" | "animate" | "done">("pending");
  const [ringsReady, setRingsReady] = useState(false);
  const [thumbsReady, setThumbsReady] = useState(false);
  const [searchReady, setSearchReady] = useState(false);
  const [captionShown, setCaptionShown] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroSlidesRef = useRef<HTMLDivElement | null>(null);
  const mistBandRef = useRef<HTMLDivElement | null>(null);
  const cloudsBottomRef = useRef<HTMLDivElement | null>(null);
  const cloudTopRef = useRef<HTMLDivElement | null>(null);
  const heroRailRef = useRef<HTMLDivElement | null>(null);

  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);
  const connectorRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const captionBarRef = useRef<HTMLDivElement | null>(null);

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const thumbRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeIdxRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const [visible, setVisible] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const paused = !visible || Boolean(regModalCombo);
  const pausedRef = useRef(paused);
  const wipeRafRef = useRef<number | null>(null);
  const captionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const kenBurnsStartRef = useRef(0);
  const currentActiveScaleRef = useRef(1.04);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(preference.matches);
    syncMotion();
    preference.addEventListener("change", syncMotion);
    let inView = true;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(hero);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const layoutRail = useCallback(
    (targetSlideIdx: number) => {
      if (typeof window === "undefined" || !railThumbs.length) return;
      const vw = window.innerWidth;
      const heroH = heroRef.current?.offsetHeight || window.innerHeight;

      const search = heroRef.current?.querySelector<HTMLElement>(".search-wrap");
      const heading = slideRefs.current[0]?.querySelector<HTMLElement>(".slide-title");
      const colTop = Math.max(74 + 0.085 * heroH,
        vw > 640 && heading ? heading.offsetTop + heading.offsetHeight + 12 : 0);
      const gap = Math.max(8, 0.009 * vw);
      const available = (search?.offsetTop ?? heroH) - colTop - 16;
      const activeSize = Math.min(
        Math.max(96, Math.min(0.113 * vw, 190)),
        Math.max(84, (available - gap * (railThumbs.length - 1)) / (1 + .48 * (railThumbs.length - 1))),
      );
      const colX = Math.min(0.855 * vw, document.documentElement.clientWidth - activeSize / 2 - 6);
      const inactiveSize = Math.max(44, activeSize * .48);

      let cursorY = colTop;
      let activeCenterY = colTop + activeSize / 2;

      railThumbs.forEach((item) => {
        const thumbEl = thumbRefs.current[item.order];
        const isActive = item.slideTarget === targetSlideIdx;
        const size = isActive ? activeSize : inactiveSize;
        const left = colX - size / 2;
        const top = cursorY;

        if (thumbEl) {
          thumbEl.style.top = `${top}px`;
          thumbEl.style.left = `${left}px`;
          thumbEl.style.width = `${size}px`;
          thumbEl.style.height = `${size}px`;
        }

        if (isActive) {
          activeCenterY = top + size / 2;
        }

        cursorY += size + gap;
      });

      const innerSize = activeSize + 0.1 * vw;
      const outerSize = activeSize + 0.216 * vw;

      if (ringInnerRef.current) {
        ringInnerRef.current.style.top = `${activeCenterY - innerSize / 2}px`;
        ringInnerRef.current.style.left = `${colX - innerSize / 2}px`;
        ringInnerRef.current.style.width = `${innerSize}px`;
        ringInnerRef.current.style.height = `${innerSize}px`;
      }

      if (ringOuterRef.current) {
        ringOuterRef.current.style.top = `${activeCenterY - outerSize / 2}px`;
        ringOuterRef.current.style.left = `${colX - outerSize / 2}px`;
        ringOuterRef.current.style.width = `${outerSize}px`;
        ringOuterRef.current.style.height = `${outerSize}px`;
      }

      const connRight = colX - activeSize / 2 - 0.008 * vw;
      const connWidth = Math.max(40, 0.047 * vw);
      const connLeft = connRight - connWidth;

      if (connectorRef.current) {
        connectorRef.current.style.top = `${activeCenterY - 1.5}px`;
        connectorRef.current.style.left = `${connLeft}px`;
        connectorRef.current.style.width = `${connWidth}px`;
      }

      if (captionBarRef.current) {
        captionBarRef.current.style.height = `${Math.max(84, 0.065 * vw)}px`;
      }

      const caption = captionRef.current;
      const title = slideRefs.current[targetSlideIdx]?.querySelector<HTMLElement>(".slide-title");
      if (caption && title) {
        caption.style.right = `${vw - (connLeft - Math.max(16, 0.014 * vw))}px`;
        // Keep multiline titles clear of the caption without moving the thumbnails.
        const half = caption.offsetHeight / 2;
        const top = Math.max(activeCenterY, title.offsetTop + title.offsetHeight + 20 + half);
        caption.style.top = `${top}px`;
        caption.style.visibility = top + half + 10 > (search?.offsetTop ?? heroH) ? "hidden" : "";
        if (connectorRef.current) {
          connectorRef.current.style.visibility = top > activeCenterY || caption.style.visibility ? "hidden" : "";
        }
      }
    },
    [railThumbs],
  );

  const clearTransitionState = useCallback(() => {
    if (wipeRafRef.current !== null) {
      cancelAnimationFrame(wipeRafRef.current);
      wipeRafRef.current = null;
    }
    if (captionTimerRef.current !== null) {
      clearTimeout(captionTimerRef.current);
      captionTimerRef.current = null;
    }
    slideRefs.current.forEach((el) => {
      if (!el) return;
      el.style.maskImage = "";
      el.style.removeProperty("-webkit-mask-image");
    });
    if (mistBandRef.current) {
      mistBandRef.current.style.opacity = "0";
    }
    setUnderSlide(null);
    setIncomingSlide(null);
    isTransitioningRef.current = false;
  }, []);

  const resetAutoAdvance = useCallback((advanceFn: () => void) => {
    if (autoTimerRef.current !== null) {
      clearInterval(autoTimerRef.current);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autoTimerRef.current = setInterval(() => {
      if (!pausedRef.current && !document.hidden && !isTransitioningRef.current) {
        advanceFn();
      }
    }, AUTO_ADVANCE_MS);
  }, []);

  const goToSlide = useCallback(
    (rawIdx: number, fromUser = false) => {
      if (slides.length <= 1) return;
      const nextIdx = ((rawIdx % slides.length) + slides.length) % slides.length;
      if (!fromUser && waiting.current?.manual) return;
      if (nextIdx === activeIdxRef.current) {
        waiting.current = null;
        return;
      }
      const image = photoRefs.current[nextIdx]?.querySelector("img");
      if (!image || !image.complete || !image.naturalWidth) {
        waiting.current = { index: nextIdx, manual: fromUser };
        setPrepared(nextIdx);
        return;
      }
      waiting.current = null;
      setPrepared(null);
      setLoaded(nextIdx);

      if (isTransitioningRef.current) {
        clearTransitionState();
      }

      const prevIdx = activeIdxRef.current;
      const prevEl = slideRefs.current[prevIdx];
      const nextEl = slideRefs.current[nextIdx];
      const outPhotoEl = photoRefs.current[prevIdx];
      const inPhotoEl = photoRefs.current[nextIdx];
      const mistEl = mistBandRef.current;

      if (!prevEl || !nextEl) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        activeIdxRef.current = nextIdx;
        setIntroPhase("done");
        setActiveSlide(nextIdx);
        layoutRail(nextIdx);
        setCaptionSlideIdx(nextIdx);
        setCaptionShown(true);
        return;
      }

      isTransitioningRef.current = true;
      activeIdxRef.current = nextIdx;
      setIntroPhase("done");
      setActiveSlide(nextIdx);
      setUnderSlide(prevIdx);
      setIncomingSlide(nextIdx);

      // t = 0: Re-layout rail immediately & hide connector/caption until 650ms
      setCaptionShown(false);
      layoutRail(nextIdx);

      if (fromUser) {
        resetAutoAdvance(() => {
          goToSlide((activeIdxRef.current + 1) % slides.length, false);
        });
      }

      prevEl.classList.remove("is-active");
      prevEl.classList.add("is-under");

      nextEl.classList.remove("is-under", "slide--intro-pending");
      nextEl.classList.add("is-incoming");

      const outgoingBaseScale = currentActiveScaleRef.current;
      const wipeStart = performance.now();

      captionTimerRef.current = setTimeout(() => {
        setCaptionSlideIdx(nextIdx);
        setCaptionShown(true);
      }, 650);

      const stepWipe = (now: number) => {
        const rawT = Math.min(1, (now - wipeStart) / WIPE_DURATION_MS);
        const p = easeInOutCubic(rawT);

        const edge = p * 135;
        const grad = `linear-gradient(to left, #000 ${edge - 35}%, rgba(0,0,0,.6) ${edge - 17.5}%, transparent ${edge}%)`;
        nextEl.style.maskImage = grad;
        nextEl.style.setProperty("-webkit-mask-image", grad);

        if (mistEl) {
          mistEl.style.transform = `translate3d(${100.5 - p * 135}vw, 0, 0)`;
          mistEl.style.opacity = String(0.95 * Math.sin(Math.PI * rawT));
        }

        if (inPhotoEl) {
          const inScale = 1.12 - 0.08 * p;
          const inX = 2 * (1 - p) + pointerCurrRef.current.x * 0.6 * p;
          const inY = pointerCurrRef.current.y * 0.5 * p;
          inPhotoEl.style.transform = `translate3d(${inX}%, ${inY}%, 0) scale(${inScale})`;
        }

        if (outPhotoEl) {
          const outScale = outgoingBaseScale + 0.05 * p;
          const outX = -2 * p;
          outPhotoEl.style.transform = `translate3d(${outX}%, 0, 0) scale(${outScale})`;
        }

        if (rawT < 1) {
          wipeRafRef.current = requestAnimationFrame(stepWipe);
        } else {
          nextEl.style.maskImage = "";
          nextEl.style.removeProperty("-webkit-mask-image");
          nextEl.classList.remove("is-incoming");
          nextEl.classList.add("is-active");

          prevEl.classList.remove("is-under", "is-active");
          if (outPhotoEl) {
            outPhotoEl.style.transform = "translate3d(0, 0, 0) scale(1.04)";
          }
          if (mistEl) {
            mistEl.style.opacity = "0";
          }

          setUnderSlide(null);
          setIncomingSlide(null);
          kenBurnsStartRef.current = performance.now();
          currentActiveScaleRef.current = 1.04;
          isTransitioningRef.current = false;
          wipeRafRef.current = null;
        }
      };

      wipeRafRef.current = requestAnimationFrame(stepWipe);
    },
    [clearTransitionState, layoutRail, resetAutoAdvance, slides.length],
  );

  // Intro choreography, initial rail layout & resize listener
  useEffect(() => {
    layoutRail(activeIdxRef.current);

    let raf1 = 0;
    let raf2 = 0;
    let wordTimer: ReturnType<typeof setTimeout> | null = null;
    let railTimer: ReturnType<typeof setTimeout> | null = null;
    let captionTimer: ReturnType<typeof setTimeout> | null = null;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        wordTimer = setTimeout(() => {
          setIntroPhase((prev) => (prev === "pending" ? "animate" : prev));
        }, 250);

        railTimer = setTimeout(() => {
          setRingsReady(true);
          setThumbsReady(true);
          setSearchReady(true);
        }, 350);

        captionTimer = setTimeout(() => {
          setCaptionShown(true);
        }, 900);
      });
    });

    const onResize = () => {
      layoutRail(activeIdxRef.current);
    };

    window.addEventListener("resize", onResize, { passive: true });
    const observer = new ResizeObserver(onResize);
    if (captionRef.current) observer.observe(captionRef.current);
    const search = heroRef.current?.querySelector(".search-wrap");
    if (search) observer.observe(search);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (wordTimer) clearTimeout(wordTimer);
      if (railTimer) clearTimeout(railTimer);
      if (captionTimer) clearTimeout(captionTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [layoutRail]);

  // Warm only the next slide, after the first paint and only while autoplay is active.
  useEffect(() => {
    if (paused || reduceMotion || slides.length < 2 || loaded !== activeSlide) return;
    const timer = window.setTimeout(() => {
      if (!waiting.current) setPrepared((activeSlide + 1) % slides.length);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [activeSlide, loaded, paused, reduceMotion, slides.length]);

  // Auto-advance timer (paused while detail open or tab hidden)
  useEffect(() => {
    if (slides.length <= 1) return;
    resetAutoAdvance(() => {
      goToSlide((activeIdxRef.current + 1) % slides.length, false);
    });
    return () => {
      if (autoTimerRef.current !== null) {
        clearInterval(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      clearTransitionState();
    };
  }, [clearTransitionState, goToSlide, resetAutoAdvance, reduceMotion, slides.length]);

  // Continuous Ken Burns (+0.0035/s up to 12s) + smooth pointer parallax (±0.6% X, ±0.5% Y)
  useEffect(() => {
    if (paused || reduceMotion) return;
    if (!kenBurnsStartRef.current) kenBurnsStartRef.current = performance.now();
    const lowPower = navigator.hardwareConcurrency <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    let lastFrame = 0;
    let motionRaf = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      pointerTargetRef.current.x = (e.clientX / vw - 0.5) * 2;
      pointerTargetRef.current.y = (e.clientY / vh - 0.5) * 2;
    };

    const tickMotion = (now: number) => {
      if (!isTransitioningRef.current && (!lowPower || now - lastFrame >= 32)) {
        lastFrame = now;
        const curr = pointerCurrRef.current;
        const target = pointerTargetRef.current;
        curr.x += (target.x - curr.x) * 0.06;
        curr.y += (target.y - curr.y) * 0.06;

        const elapsedSec = Math.min(12, Math.max(0, (now - kenBurnsStartRef.current) / 1000));
        const kbScale = 1.04 + elapsedSec * 0.0035;
        currentActiveScaleRef.current = kbScale;

        const activePhoto = photoRefs.current[activeIdxRef.current];
        if (activePhoto) {
          const tx = curr.x * 0.6;
          const ty = curr.y * 0.5;
          activePhoto.style.transform = `translate3d(${tx}%, ${ty}%, 0) scale(${kbScale})`;
        }
      }
      motionRaf = requestAnimationFrame(tickMotion);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    motionRaf = requestAnimationFrame(tickMotion);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(motionRaf);
    };
  }, [paused, reduceMotion]);

  // Scroll choreography
  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    const applyScrollChoreography = () => {
      frame = 0;
      const sy = Math.max(0, window.scrollY);
      const vh = window.innerHeight || 900;
      if (reduceMotion) {
        [heroSlidesRef, cloudsBottomRef, cloudTopRef, heroRailRef].forEach(ref => {
          ref.current?.style.removeProperty("transform");
          ref.current?.style.removeProperty("opacity");
        });
        return;
      }

      if (heroSlidesRef.current) {
        heroSlidesRef.current.style.transform = `translate3d(0, ${0.42 * sy}px, 0)`;
      }

      if (cloudsBottomRef.current) {
        const cloudScale = 1 + (0.35 * sy) / vh;
        cloudsBottomRef.current.style.transform = `translate3d(0, ${-0.38 * sy}px, 0) scale(${cloudScale})`;
      }

      if (cloudTopRef.current) {
        const topOpacity = Math.min(1, Math.max(0, sy / (0.45 * vh)));
        cloudTopRef.current.style.opacity = String(topOpacity);
        cloudTopRef.current.style.transform = `translate3d(0, ${-0.25 * sy}px, 0)`;
      }

      if (heroRailRef.current) {
        const railOpacity = Math.max(0, Math.min(1, 1 - sy / (0.5 * vh)));
        heroRailRef.current.style.transform = `translate3d(0, ${0.2 * sy}px, 0)`;
        heroRailRef.current.style.opacity = String(railOpacity);
      }
    };

    applyScrollChoreography();
    if (reduceMotion) return;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(applyScrollChoreography);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [visible, reduceMotion]);

  const currentSlideData = slides[captionSlideIdx] || slides[0];
  if (!slides.length) {
    return (
      <section ref={heroRef} className="hero-fallback" id="hero">
        <h1 className="section-title">Combo Châu Á Trọn Gói</h1>
        <ComboSearchBar />
      </section>
    );
  }

  return (
    <section id="hero" className={paused ? "hero is-paused" : "hero"} ref={heroRef}>
      <div className="hero-stage">
        <div className="hero-slides" ref={heroSlidesRef}>
          {slides.map((slide, idx) => {
            const isSlideZero = idx === 0;
            const introClass =
              isSlideZero && introPhase === "pending"
                ? "slide--intro-pending"
                : isSlideZero && introPhase === "animate"
                  ? "slide--intro-animate"
                  : "";

            const statusClass =
              incomingSlide !== null
                ? idx === incomingSlide
                  ? "is-incoming"
                  : idx === underSlide
                    ? "is-under"
                    : ""
                : idx === activeSlide
                  ? "is-active"
                  : "";

            let globalWordIdx = 0;

            return (
              <div
                key={slide.id}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                className={["slide", statusClass, introClass].filter(Boolean).join(" ")}
              >
                <div
                  className="slide-photo"
                  ref={(el) => {
                    photoRefs.current[idx] = el;
                  }}
                >
                  {(idx === activeSlide || idx === underSlide || idx === prepared) && (
                    <TravelPhoto
                      src={slide.photoUrl}
                      alt=""
                      style={{ objectPosition: slide.photoPosition }}
                      sizes="(max-width: 960px) 960px, 100vw"
                      loading="eager"
                      fetchPriority={idx === activeSlide ? "high" : "low"}
                      onSettled={() => {
                        if (idx === activeIdxRef.current) setLoaded(idx);
                        const pending = waiting.current;
                        if (pending?.index === idx) goToSlide(idx, pending.manual);
                      }}
                    />
                  )}
                </div>
                <div className="slide-tint" />

                {idx === 0 ? (
                  <h1 className={`slide-title slide-title--${slide.titleVariant}`}>
                    {slide.titleLines.map((line, lineIdx) => {
                      const words = line.split(" ");
                      return (
                        <span key={lineIdx} className="title-line">
                          {words.map((word, wIdx) => {
                            const delayMs = globalWordIdx * 90;
                            globalWordIdx += 1;
                            return (
                              <span key={`${lineIdx}-${wIdx}`} className="word-mask">
                                <span
                                  className="word"
                                  style={{ "--wd": `${delayMs}ms` } as React.CSSProperties}
                                >
                                  {word}
                                </span>
                              </span>
                            );
                          })}
                        </span>
                      );
                    })}
                  </h1>
                ) : (
                  <h2 className={`slide-title slide-title--${slide.titleVariant}`}>
                    {slide.titleLines.map((line, lineIdx) => {
                      const words = line.split(" ");
                      return (
                        <span key={lineIdx} className="title-line">
                          {words.map((word, wIdx) => {
                            const delayMs = globalWordIdx * 90;
                            globalWordIdx += 1;
                            return (
                              <span key={`${lineIdx}-${wIdx}`} className="word-mask">
                                <span
                                  className="word"
                                  style={{ "--wd": `${delayMs}ms` } as React.CSSProperties}
                                >
                                  {word}
                                </span>
                              </span>
                            );
                          })}
                        </span>
                      );
                    })}
                  </h2>
                )}
              </div>
            );
          })}
        </div>

        <div id="mistBand" className="mist-band" ref={mistBandRef} aria-hidden="true" />

        <div className="clouds-bottom" ref={cloudsBottomRef} aria-hidden="true">
          <div className="cloud-copy cloud-copy--back">
            <TravelPhoto src={CLOUD_IMAGE_URL} sizes="(max-width: 768px) 640px, 960px" loading="eager" alt="" />
          </div>
          <div className="cloud-copy cloud-copy--front">
            <TravelPhoto src={CLOUD_IMAGE_URL} sizes="(max-width: 768px) 640px, 960px" loading="eager" alt="" />
          </div>
        </div>

        <div className="cloud-top" ref={cloudTopRef} aria-hidden="true">
          <div className="cloud-top-img">
            <TravelPhoto src={CLOUD_IMAGE_URL} sizes="(max-width: 768px) 640px, 960px" loading="eager" alt="" />
          </div>
        </div>

        <div className="hero-bottom-fade" aria-hidden="true" />
      </div>

      <div className="hero-rail" ref={heroRailRef}>
        <div
          id="ringOuter"
          className={`rail-ring${ringsReady ? " is-ready" : ""}`}
          ref={ringOuterRef}
          aria-hidden="true"
        />
        <div
          id="ringInner"
          className={`rail-ring${ringsReady ? " is-ready" : ""}`}
          ref={ringInnerRef}
          aria-hidden="true"
        />

        {railThumbs.map((item) => {
          const isActive = activeSlide === item.slideTarget;
          return (
            <div
              key={item.slideTarget}
              ref={(el) => {
                thumbRefs.current[item.order] = el;
              }}
              className={`thumb-item clickable${isActive ? " is-active" : ""}`}
            >
              <div
                className={`thumb-scale${thumbsReady ? " is-ready" : ""}`}
                style={{ "--td": `${item.order * 110}ms` } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="thumb-btn clickable"
                  onClick={() => goToSlide(item.slideTarget, true)}
                  aria-label={item.alt}
                  aria-pressed={isActive}
                >
                  <span className="thumb-img-wrap">
                    <TravelPhoto sizes="(max-width: 640px) 110px, 164px" src={item.url} alt={item.alt} fetchPriority="low" />
                  </span>
                  <span className="thumb-halo" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}

        <div
          id="railConnector"
          className={`rail-connector${captionShown ? " is-shown" : ""}`}
          ref={connectorRef}
          aria-hidden="true"
        />

        {currentSlideData && (
          <div
            id="railCaption"
            className={`rail-caption${captionShown ? " is-shown" : ""}`}
            ref={captionRef}
          >
            <div className="caption-bar" ref={captionBarRef} aria-hidden="true" />
            <div className="caption-copy">
              <h2 className="caption-title">{currentSlideData.captionTitle}</h2>
              <p className="caption-desc">{currentSlideData.captionDesc}</p>
            </div>
          </div>
        )}
      </div>

      <ComboSearchBar isReady={searchReady} />
    </section>
  );
}

export default HeroSection;
