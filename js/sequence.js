/**
 * IceCreamy — Full-Page Scroll-Driven Image Sequence
 *
 * The canvas is FIXED behind the entire page.
 * 80 frames play as the user scrolls from the top of the page
 * all the way down to the bottom of #faq.
 * Sections with solid backgrounds naturally cover it;
 * transparent sections let the animation show through.
 *
 * After #faq, the canvas gently fades out.
 */

(function () {
  'use strict';

  /* ─── Config ──────────────────────────────────────────────── */
  const FRAME_COUNT    = 80;         // frame_000.jpg → frame_079.jpg
  const BASE_PATH      = 'IcePic/frame_';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Build frame URL ─────────────────────────────────────── */
  function frameSrc(i) {
    return BASE_PATH + String(i).padStart(3, '0') + '.jpg';
  }

  /* ─── State ───────────────────────────────────────────────── */
  let images      = [];
  let loadedCount = 0;
  let currentFrame = 0;
  let rafPending  = false;
  let canvas, ctx, progressBar;

  /* ─── Init ────────────────────────────────────────────────── */
  function init() {
    canvas      = document.getElementById('seq-canvas');
    progressBar = document.getElementById('seq-progress');

    if (!canvas) return;
    ctx = canvas.getContext('2d', { alpha: false });
    setCanvasSize();

    if (prefersReduced) {
      // Static first frame; show hero content immediately
      loadSingleFrame(0, () => drawFrame(0));
      return;
    }

    preloadImages(() => {
      drawFrame(0);
      bindScroll();
    });

    window.addEventListener('resize', onResize, { passive: true });
  }

  /* ─── Canvas size ─────────────────────────────────────────── */
  function setCanvasSize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function onResize() {
    setCanvasSize();
    drawFrame(currentFrame);
  }

  /* ─── Preload all 80 frames ───────────────────────────────── */
  function preloadImages(onComplete) {
    images      = new Array(FRAME_COUNT);
    loadedCount = 0;

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src   = frameSrc(i);

      img.onload = () => {
        loadedCount++;

        // Draw first frame the moment it lands
        if (i === 0) drawFrame(0);

        // Gold loading bar
        if (progressBar) {
          const pct = (loadedCount / FRAME_COUNT) * 100;
          progressBar.style.width = `${pct}%`;
          if (loadedCount === FRAME_COUNT) {
            setTimeout(() => {
              const loader = progressBar.parentElement;
              if (loader) loader.style.opacity = '0';
            }, 500);
          }
        }

        if (loadedCount === FRAME_COUNT) onComplete();
      };

      img.onerror = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT) onComplete();
      };

      images[i] = img;
    }
  }

  /* Reduced-motion: load just the first frame */
  function loadSingleFrame(index, cb) {
    const img = new Image();
    img.src   = frameSrc(index);
    img.onload = () => { images[index] = img; cb(); };
  }

  /* ─── Draw one frame (cover-fit + dark gradient overlay) ──── */
  function drawFrame(index) {
    const img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width,  ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;

    // Object-fit: cover
    const scale = Math.max(cw / iw, ch / ih);
    const dw    = iw * scale,  dh = ih * scale;
    const dx    = (cw - dw) / 2, dy = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);

    // Subtle dark vignette so any text above it stays readable
    const grad = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    grad.addColorStop(0,   'rgba(10,10,15,0.1)');
    grad.addColorStop(1,   'rgba(10,10,15,0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  }

  /* ─── Bind scroll ─────────────────────────────────────────── */
  function bindScroll() {
    window.addEventListener('scroll', () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          onScroll();
          rafPending = false;
        });
      }
    }, { passive: true });

    // Run once to set initial state (handles page-load mid-scroll)
    onScroll();
  }

  /* ─── Main scroll handler ─────────────────────────────────── */
  function onScroll() {
    const vh        = window.innerHeight;
    const scrollY   = window.scrollY;

    /* ── Scroll range: top of page → very bottom of page ── */
    const scrollEnd = Math.max(document.documentElement.scrollHeight - vh, 1);
    const progress  = Math.max(0, Math.min(1, scrollY / scrollEnd));

    /* ── Frame index ── */
    const frameIndex = Math.min(FRAME_COUNT - 1, Math.floor(progress * FRAME_COUNT));
    if (frameIndex !== currentFrame) {
      currentFrame = frameIndex;
      drawFrame(currentFrame);
    }

    /* ── Side progress bar ── */
    const frameFill = document.getElementById('seq-frame-fill');
    if (frameFill) {
      frameFill.style.height = `${progress * 100}%`;
    }

    /* ── Canvas stays fully visible on all sections ── */
    canvas.style.opacity = '1';

    /* ── Scroll hint fades on first scroll ── */
    const hint = document.getElementById('seq-scroll-hint');
    if (hint) {
      hint.style.opacity = Math.max(0, 1 - scrollY / (vh * 0.4)).toString();
    }
  }

  /* ─── Boot ────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
