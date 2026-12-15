/* ==========================================================================
   Jack Strange — Spatial Analytics & Urbanism
   Shared Static Client Architecture (Vanilla ES6+)
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     1. Progressive Asset Slot Detection (SVG Fallback -> Real Media Upgrade)
     ------------------------------------------------------------------------ */
  function initAssetSlots() {
    document.querySelectorAll(".media-frame").forEach((frame) => {
      const img = frame.querySelector("img.asset-img");
      if (!img) return;

      const markLoaded = () => {
        if (img.naturalWidth > 0) {
          frame.classList.add("has-real-asset");
        }
      };

      const markMissing = () => {
        img.hidden = true;
        frame.classList.remove("has-real-asset");
      };

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          markMissing();
        }
      } else {
        img.addEventListener("load", markLoaded, { once: true });
        img.addEventListener("error", markMissing, { once: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".site-nav");
    if (!toggle || !nav) return;

    const closeNav = () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    };

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeNav();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Home Hero: Unified 17-Scene "Live Photo" Showcase & Switcher
     ------------------------------------------------------------------------ */
  const HERO_SCENES = [
    { still: "media/hero/img_2638.webp", video: "media/hero/img_2638.mp4", orientation: "landscape" },
    { still: "media/hero/img_3032.webp", video: "media/hero/img_3032.mp4", orientation: "landscape" },
    { still: "media/hero/img_9559.webp", video: "media/hero/img_9559.mp4", orientation: "landscape" },
    { still: "media/hero/img_1311.webp", video: "media/hero/img_1311.mp4", orientation: "portrait" },
    { still: "media/hero/img_1434.webp", video: "media/hero/img_1434.mp4", orientation: "portrait" },
    { still: "media/hero/img_2157.webp", video: "media/hero/img_2157.mp4", orientation: "portrait" },
    { still: "media/hero/img_3469.webp", video: "media/hero/img_3469.mp4", orientation: "portrait" },
    { still: "media/hero/img_3915.webp", video: "media/hero/img_3915.mp4", orientation: "portrait" },
    { still: "media/hero/img_4426.webp", video: "media/hero/img_4426.mp4", orientation: "portrait" },
    { still: "media/hero/img_5085.webp", video: "media/hero/img_5085.mp4", orientation: "portrait" },
    { still: "media/hero/img_6001.webp", video: "media/hero/img_6001.mp4", orientation: "portrait" },
    { still: "media/hero/img_6250.webp", video: "media/hero/img_6250.mp4", orientation: "portrait" },
    { still: "media/hero/img_6899.webp", video: "media/hero/img_6899.mp4", orientation: "portrait" },
    { still: "media/hero/img_7112.webp", video: "media/hero/img_7112.mp4", orientation: "portrait" },
    { still: "media/hero/img_8378.webp", video: "media/hero/img_8378.mp4", orientation: "portrait" },
    { still: "media/hero/img_9289.webp", video: "media/hero/img_9289.mp4", orientation: "portrait" },
    { still: "media/hero/img_9706.webp", video: "media/hero/img_9706.mp4", orientation: "portrait" }
  ];

  function initLivePhotoHero() {
    const stage = document.querySelector(".live-photo-stage");
    if (!stage) return;

    const slides = Array.from(stage.querySelectorAll(".hero-slide"));
    if (slides.length < 2) return;

    const livePill = stage.querySelector(".live-pill");
    const liveLabel = stage.querySelector(".live-pill-label");
    const prevBtn = stage.querySelector("[data-scene-prev]");
    const nextBtn = stage.querySelector("[data-scene-next]");
    const stepBtn = stage.querySelector("[data-scene-step]");
    const counterEl = stage.querySelector("[data-scene-counter]");
    const progressTrack = stage.querySelector("[data-hero-progress-track]");
    const progressFill = stage.querySelector("[data-hero-progress-fill]");

    let holdTimer = null;
    let manualPinned = false;
    let pointerInHero = false;
    let pointerOnControls = false;
    let touchHolding = false;
    let activeDeckIndex = 0;
    let currentSceneIndex = 0;
    let transitionToken = 0;
    let cleanupTimer = null;

    const pad2 = (n) => String(n).padStart(2, "0");

    const getActiveSlide = () => slides[activeDeckIndex];

    const syncPauseAndLiveState = () => {
      const activeSlide = getActiveSlide();
      const activeVideo = activeSlide ? activeSlide.querySelector("video.asset-video") : null;

      const shouldPlayLive =
        manualPinned ||
        touchHolding ||
        (pointerInHero && !pointerOnControls && !prefersReducedMotion.matches);

      const shouldPauseTimer = shouldPlayLive || (pointerInHero && pointerOnControls);

      stage.classList.toggle("is-paused", shouldPauseTimer);
      stage.classList.toggle("is-live", shouldPlayLive);

      if (livePill) livePill.setAttribute("aria-pressed", String(shouldPlayLive));
      if (liveLabel) {
        liveLabel.textContent = shouldPlayLive ? "Live · Playing (Paused)" : "Live · Hover or Hold";
      }

      if (activeVideo) {
        if (shouldPlayLive && activeSlide.classList.contains("has-real-video")) {
          activeVideo.play().catch(() => {});
        } else {
          activeVideo.pause();
        }
      }
    };

    const updateHud = (index) => {
      const scene = HERO_SCENES[index];
      const totalStr = pad2(HERO_SCENES.length);
      const currStr = pad2(index + 1);

      stage.dataset.orientation = scene.orientation;
      stage.dataset.assetSlot = `${scene.still} | ${scene.video}`;

      if (counterEl) {
        counterEl.textContent = `${currStr} / ${totalStr}`;
      }
      if (stepBtn) {
        stepBtn.setAttribute(
          "aria-label",
          `Scene ${currStr} of ${totalStr} — click to advance to next scene`
        );
      }
      if (progressTrack) {
        progressTrack.setAttribute("aria-valuemax", String(HERO_SCENES.length));
        progressTrack.setAttribute("aria-valuenow", String(index + 1));
      }
      if (progressFill) {
        const fraction = ((index + 1) / HERO_SCENES.length).toFixed(4);
        progressFill.style.setProperty("--static-progress", fraction);
      }
    };

    const restartProgressBar = () => {
      if (!progressFill) return;
      progressFill.classList.remove("is-running");
      // Force reflow so the 8-second keyframe resets cleanly to scaleX(0)
      void progressFill.offsetWidth;
      if (!prefersReducedMotion.matches) {
        progressFill.classList.add("is-running");
      }
    };

    const populateSlideMedia = (slideEl, scene, sceneNumber) => {
      slideEl.dataset.orientation = scene.orientation;
      slideEl.classList.remove("has-real-video");

      const backdropImg = slideEl.querySelector("img.backdrop-img");
      const img = slideEl.querySelector("img.asset-img");
      const video = slideEl.querySelector("video.asset-video");

      if (backdropImg && backdropImg.getAttribute("src") !== scene.still) {
        backdropImg.src = scene.still;
      }

      if (video) {
        video.pause();
        video.onloadeddata = () => {
          if (video.videoWidth > 0) {
            slideEl.classList.add("has-real-video");
            if (slideEl === getActiveSlide() && stage.classList.contains("is-live")) {
              video.play().catch(() => {});
            }
          }
        };
        if (video.getAttribute("src") !== scene.video) {
          video.src = scene.video;
          video.load();
        } else if (video.readyState >= 2 && video.videoWidth > 0) {
          slideEl.classList.add("has-real-video");
        }
      }

      return new Promise((resolve) => {
        if (!img) {
          resolve();
          return;
        }

        const finishOk = () => {
          if (img.naturalWidth > 0) {
            slideEl.classList.add("has-real-still");
            stage.classList.add("has-real-still");
          }
          resolve();
        };

        const finishErr = () => {
          slideEl.classList.remove("has-real-still");
          resolve();
        };

        img.alt = `Urban field observation Live Photograph (${pad2(sceneNumber)} of ${pad2(HERO_SCENES.length)}) by Jack Strange`;

        if (img.getAttribute("src") === scene.still && img.complete) {
          if (img.naturalWidth > 0) finishOk();
          else finishErr();
          return;
        }

        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().then(finishOk).catch(finishOk);
          } else {
            finishOk();
          }
        };
        img.onerror = finishErr;
        img.src = scene.still;
      });
    };

    const preloadNextStill = (fromIndex) => {
      const nextScene = HERO_SCENES[(fromIndex + 1) % HERO_SCENES.length];
      const preloader = new Image();
      preloader.src = nextScene.still;
    };

    // Mount initial scene (01 / 17) immediately on Deck A across all devices
    const mountInitialScene = async (index) => {
      currentSceneIndex = (index + HERO_SCENES.length) % HERO_SCENES.length;
      const scene = HERO_SCENES[currentSceneIndex];
      const firstSlide = slides[0];
      const secondSlide = slides[1];

      activeDeckIndex = 0;
      secondSlide.classList.remove("is-active", "is-under", "is-zooming");
      secondSlide.setAttribute("aria-hidden", "true");

      firstSlide.classList.add("is-no-transition", "is-active");
      firstSlide.removeAttribute("aria-hidden");
      firstSlide.classList.remove("is-under", "is-zooming");

      updateHud(currentSceneIndex);
      await populateSlideMedia(firstSlide, scene, currentSceneIndex + 1);

      void firstSlide.offsetWidth;
      firstSlide.classList.remove("is-no-transition");
      if (!prefersReducedMotion.matches) {
        firstSlide.classList.add("is-zooming");
      }

      restartProgressBar();
      syncPauseAndLiveState();
      preloadNextStill(currentSceneIndex);
    };

    // Smooth 900ms crossfade between overlapping Deck A / Deck B
    const transitionToScene = async (nextIndex) => {
      const targetIndex = (nextIndex + HERO_SCENES.length) % HERO_SCENES.length;
      if (targetIndex === currentSceneIndex) {
        restartProgressBar();
        return;
      }

      transitionToken += 1;
      const token = transitionToken;
      clearTimeout(cleanupTimer);

      const scene = HERO_SCENES[targetIndex];
      const outgoingSlide = slides[activeDeckIndex];
      const incomingDeckIndex = 1 - activeDeckIndex;
      const incomingSlide = slides[incomingDeckIndex];

      // Decode incoming still & backdrop before starting the 900ms opacity crossfade
      await populateSlideMedia(incomingSlide, scene, targetIndex + 1);
      if (token !== transitionToken) return;

      const outgoingVideo = outgoingSlide.querySelector("video.asset-video");
      if (outgoingVideo) outgoingVideo.pause();

      // Place outgoing slide directly underneath at opacity 1 so luminance never dips
      outgoingSlide.classList.add("is-under");
      outgoingSlide.classList.remove("is-active");
      outgoingSlide.setAttribute("aria-hidden", "true");

      // Reset incoming slide to opacity 0 & scale(1), then trigger 900ms crossfade + 8s zoom
      incomingSlide.classList.add("is-no-transition");
      incomingSlide.classList.remove("is-active", "is-under", "is-zooming");
      incomingSlide.removeAttribute("aria-hidden");
      void incomingSlide.offsetWidth;
      incomingSlide.classList.remove("is-no-transition");

      incomingSlide.classList.add("is-active");
      if (!prefersReducedMotion.matches) {
        incomingSlide.classList.add("is-zooming");
      }

      activeDeckIndex = incomingDeckIndex;
      currentSceneIndex = targetIndex;

      updateHud(currentSceneIndex);
      restartProgressBar();
      syncPauseAndLiveState();
      preloadNextStill(currentSceneIndex);

      cleanupTimer = window.setTimeout(() => {
        if (token !== transitionToken) return;
        outgoingSlide.classList.remove("is-under", "is-zooming");
      }, 940);
    };

    mountInitialScene(currentSceneIndex);

    // Auto-advance at the exact completion of the 8-second terracotta progress bar
    if (progressFill) {
      progressFill.addEventListener("animationend", (event) => {
        if (event.animationName !== "heroProgressFill") return;
        if (prefersReducedMotion.matches) return;
        transitionToScene(currentSceneIndex + 1);
      });
    }

    // Respond dynamically if user toggles OS reduced-motion setting
    prefersReducedMotion.addEventListener("change", () => {
      const activeSlide = getActiveSlide();
      if (prefersReducedMotion.matches) {
        if (activeSlide) activeSlide.classList.remove("is-zooming");
        if (progressFill) progressFill.classList.remove("is-running");
      } else {
        if (activeSlide) {
          activeSlide.classList.remove("is-zooming");
          void activeSlide.offsetWidth;
          activeSlide.classList.add("is-zooming");
        }
        restartProgressBar();
      }
      syncPauseAndLiveState();
    });

    // Manual Controls: Previous, Clickable 01 / 29 Counter, Next, and Progress Track Seek
    if (prevBtn) {
      prevBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        transitionToScene(currentSceneIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        transitionToScene(currentSceneIndex + 1);
      });
    }

    if (stepBtn) {
      stepBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        transitionToScene(currentSceneIndex + 1);
      });
    }

    if (progressTrack) {
      progressTrack.addEventListener("click", (event) => {
        event.stopPropagation();
        const rect = progressTrack.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = Math.min(0.9999, Math.max(0, (event.clientX - rect.left) / rect.width));
        const targetIdx = Math.floor(ratio * HERO_SCENES.length);
        transitionToScene(targetIdx);
      });
    }

    // Keyboard ArrowLeft / ArrowRight cycling on Home Hero
    document.addEventListener("keydown", (event) => {
      if (document.querySelector("dialog[open]")) return;
      if (event.target.matches("input, textarea, select")) return;
      if (event.key === "ArrowLeft") {
        transitionToScene(currentSceneIndex - 1);
      } else if (event.key === "ArrowRight") {
        transitionToScene(currentSceneIndex + 1);
      }
    });

    // Desktop Hover: Play Live Photo .mp4 & pause 8s countdown + progress bar
    stage.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") {
        pointerInHero = true;
        pointerOnControls = Boolean(
          event.target.closest(".scene-switcher, .hero-cta, .hero-progress-track")
        );
        syncPauseAndLiveState();
      }
    });

    stage.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") {
        pointerInHero = true;
        const onCtrl = Boolean(
          event.target.closest(".scene-switcher, .hero-cta, .hero-progress-track")
        );
        if (onCtrl !== pointerOnControls) {
          pointerOnControls = onCtrl;
          syncPauseAndLiveState();
        }
      }
    });

    stage.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") {
        pointerInHero = false;
        pointerOnControls = false;
        syncPauseAndLiveState();
      }
    });

    // Touch-Hold on Mobile / Tablet: Play Live Photo .mp4 & pause 8s timer + progress bar
    stage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      if (event.target.closest("a, button, .hero-progress-track")) return;
      clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        touchHolding = true;
        syncPauseAndLiveState();
      }, 140);
    });

    const endTouchHold = () => {
      clearTimeout(holdTimer);
      if (touchHolding) {
        touchHolding = false;
        syncPauseAndLiveState();
      }
    };

    stage.addEventListener("pointerup", endTouchHold);
    stage.addEventListener("pointercancel", endTouchHold);

    // Accessible keyboard / click toggle via the LIVE pill
    if (livePill) {
      livePill.addEventListener("click", (event) => {
        event.stopPropagation();
        manualPinned = !manualPinned;
        syncPauseAndLiveState();
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Urban Critique: Category Filter Pills & Interactive Contrast Card
     ------------------------------------------------------------------------ */
  function initCritiqueFilters() {
    const pills = document.querySelectorAll(".filter-pill[data-filter]");
    const items = document.querySelectorAll(".critique-item[data-category]");
    const countEl = document.querySelector("[data-filter-count]");
    if (!pills.length || !items.length) return;

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const target = pill.dataset.filter;
        pills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));

        let visibleCount = 0;
        items.forEach((item) => {
          const categories = (item.dataset.category || "").split("|");
          const match = target === "all" || categories.includes(target);
          item.hidden = !match;
          if (match) visibleCount += 1;
        });

        // Hide filterable sub-section wrappers when none of their items match
        document.querySelectorAll(".critique-subsection[data-filterable-section]").forEach((sec) => {
          const anyVisible = Array.from(sec.querySelectorAll(".critique-item[data-category]")).some(
            (el) => !el.hidden
          );
          sec.hidden = !anyVisible;
        });

        if (countEl) {
          countEl.textContent = `${visibleCount} ${visibleCount === 1 ? "entry" : "entries"} shown`;
        }
      });
    });
  }

  function initContrastCard() {
    const viewport = document.querySelector(".contrast-viewport");
    if (!viewport) return;

    const range = viewport.querySelector(".contrast-range");
    const modeBtns = document.querySelectorAll(".mode-btn[data-contrast-mode]");
    const swapBtn = viewport.querySelector(".swap-layer-btn");
    const activeLayerLabel = viewport.querySelector("[data-active-layer-label]");

    if (range) {
      const updateSplit = () => {
        viewport.style.setProperty("--split", `${range.value}%`);
      };
      range.addEventListener("input", updateSplit);
      updateSplit();
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.contrastMode;
        viewport.dataset.mode = mode;
        modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      });
    });

    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const next = viewport.dataset.activeLayer === "b" ? "a" : "b";
        viewport.dataset.activeLayer = next;
        if (activeLayerLabel) {
          activeLayerLabel.textContent =
            next === "a"
              ? "Showing Layer A: Macro GIS Arterial Flow Modelling"
              : "Showing Layer B: Cheonggyecheon Street-Level Ecological & Sketch Observation";
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Accessible Native <dialog> Lightbox Gallery (lab.html & critique.html)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const dialog = document.getElementById("plate-lightbox");
    const triggers = Array.from(document.querySelectorAll(".lightbox-trigger")).filter(
      (el) => !el.closest("[hidden]")
    );
    if (!dialog || !triggers.length) return;

    const stage = dialog.querySelector(".lightbox-stage");
    const badgeEl = dialog.querySelector("[data-lightbox-badge]");
    const counterEl = dialog.querySelector("[data-lightbox-counter]");
    const titleEl = dialog.querySelector("[data-lightbox-title]");
    const toolsEl = dialog.querySelector("[data-lightbox-tools]");
    const captionEl = dialog.querySelector("[data-lightbox-caption]");
    const slotEl = dialog.querySelector("[data-lightbox-slot]");
    const prevBtn = dialog.querySelector("[data-lightbox-prev]");
    const nextBtn = dialog.querySelector("[data-lightbox-next]");
    const closeBtn = dialog.querySelector("[data-lightbox-close]");

    let currentIndex = 0;

    const renderPlate = (index) => {
      currentIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[currentIndex];
      const card = trigger.closest("[data-plate-card]") || trigger;
      const frame = trigger.querySelector(".media-frame");

      if (badgeEl) badgeEl.textContent = card.dataset.plateId || `PLATE 0${currentIndex + 1}`;
      if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${triggers.length}`;
      if (titleEl) titleEl.textContent = card.dataset.plateTitle || "";
      if (toolsEl) toolsEl.textContent = card.dataset.plateTools || "";
      if (captionEl) captionEl.textContent = card.dataset.plateCaption || "";
      if (slotEl && frame) {
        slotEl.textContent = `Asset slot: ${frame.dataset.assetSlot || ""}`;
      }

      if (stage && frame) {
        stage.replaceChildren();
        const realImg = frame.querySelector("img.asset-img");
        if (frame.classList.contains("has-real-asset") && realImg) {
          const cloneImg = realImg.cloneNode(true);
          cloneImg.hidden = false;
          cloneImg.style.opacity = "1";
          cloneImg.style.position = "static";
          stage.appendChild(cloneImg);
        } else {
          const svgWrap = frame.querySelector(".svg-fallback svg");
          if (svgWrap) {
            stage.appendChild(svgWrap.cloneNode(true));
          }
        }
      }
    };

    triggers.forEach((trigger, idx) => {
      trigger.addEventListener("click", () => {
        renderPlate(idx);
        if (!dialog.open) {
          dialog.showModal();
        }
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => renderPlate(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderPlate(currentIndex + 1));
    if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());

    // Backdrop light-dismiss when clicking outside .lightbox-inner
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // ArrowLeft / ArrowRight navigation while modal is open
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderPlate(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderPlate(currentIndex + 1);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initAssetSlots();
    initNavigation();
    initLivePhotoHero();
    initCritiqueFilters();
    initContrastCard();
    initLightbox();
  });
})();
