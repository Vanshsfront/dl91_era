/* ============================================
   DL91 — Scroll-Driven Animation & Interactivity
   ============================================ */

(function () {
  'use strict';

  // ---------- Configuration ----------
  const TOTAL_FRAMES = 199;
  const FRAME_DIR = 'Ezgif Video';
  const FRAME_PREFIX = 'Ezgif Video_';
  const HERO_ANIM_END = 0.75;    // 0-75% of hero scroll = frame animation
  const HERO_EXIT_START = 0.75;  // 75-100% = model scrolls upward & fades

  // ---------- DOM References ----------
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  const heroSection = document.getElementById('hero');
  const scrollHint = document.getElementById('scroll-hint');
  const nav = document.getElementById('nav');

  // ---------- Frame Preloading ----------
  const frames = [];
  let imagesLoaded = 0;
  let currentFrame = 0;
  let animationReady = false;

  function padNumber(num) {
    return String(num).padStart(5, '0');
  }

  function getFramePath(index) {
    return encodeURI(`${FRAME_DIR}/${FRAME_PREFIX}${padNumber(index)}.png`);
  }

  function preloadFrames() {
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      img.onload = () => {
        imagesLoaded++;
        // Set canvas size from first loaded image
        if (imagesLoaded === 1) {
          resizeCanvas(img);
          drawFrame(0);
        }
        if (imagesLoaded === TOTAL_FRAMES) {
          animationReady = true;
        }
      };
      img.onerror = () => {
        imagesLoaded++;
        if (imagesLoaded === TOTAL_FRAMES) {
          animationReady = true;
        }
      };
      frames[i] = img;
    }
  }

  // ---------- Canvas Management ----------
  function resizeCanvas(referenceImg) {
    const dpr = window.devicePixelRatio || 1;
    const aspect = referenceImg.naturalWidth / referenceImg.naturalHeight;

    // Calculate display size
    const maxW = window.innerWidth * 0.7;
    const maxH = window.innerHeight * 0.7;

    let displayW, displayH;
    if (maxW / aspect <= maxH) {
      displayW = maxW;
      displayH = maxW / aspect;
    } else {
      displayH = maxH;
      displayW = maxH * aspect;
    }

    // Set display size via CSS
    canvas.style.width = displayW + 'px';
    canvas.style.height = displayH + 'px';

    // Set actual canvas resolution
    canvas.width = displayW * dpr;
    canvas.height = displayH * dpr;
    ctx.scale(dpr, dpr);
  }

  function drawFrame(index) {
    const img = frames[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const displayW = parseFloat(canvas.style.width);
    const displayH = parseFloat(canvas.style.height);

    ctx.clearRect(0, 0, displayW, displayH);
    ctx.drawImage(img, 0, 0, displayW, displayH);
  }

  // ---------- Scroll Animation ----------
  function getHeroScrollProgress() {
    const heroTop = heroSection.offsetTop;
    const heroHeight = heroSection.offsetHeight;
    const scrollY = window.scrollY;
    const windowH = window.innerHeight;

    const scrollRange = heroHeight - windowH;
    if (scrollRange <= 0) return 0;

    const progress = (scrollY - heroTop) / scrollRange;
    return Math.max(0, Math.min(1, progress));
  }

  function updateHeroAnimation() {
    const progress = getHeroScrollProgress();

    // Hide scroll hint after initial scroll
    if (scrollHint) {
      scrollHint.style.opacity = Math.max(0, 1 - progress * 5);
    }

    // Frame animation phase (0 → HERO_ANIM_END)
    if (progress <= HERO_ANIM_END) {
      const frameProgress = progress / HERO_ANIM_END;
      const frameIndex = Math.min(
        TOTAL_FRAMES - 1,
        Math.floor(frameProgress * (TOTAL_FRAMES - 1))
      );

      if (frameIndex !== currentFrame) {
        currentFrame = frameIndex;
        drawFrame(currentFrame);
      }

      // Reset transform
      canvas.style.transform = 'translateY(0)';
      canvas.style.opacity = '1';
    }
    // Exit phase — model scrolls upward (HERO_ANIM_END → 1)
    else {
      // Keep showing last frame
      if (currentFrame !== TOTAL_FRAMES - 1) {
        currentFrame = TOTAL_FRAMES - 1;
        drawFrame(currentFrame);
      }

      const exitProgress = (progress - HERO_ANIM_END) / (1 - HERO_ANIM_END);
      const translateY = -exitProgress * window.innerHeight * 0.6;
      const opacity = 1 - exitProgress;

      canvas.style.transform = `translateY(${translateY}px) scale(${1 - exitProgress * 0.1})`;
      canvas.style.opacity = Math.max(0, opacity);
    }
  }

  // ---------- Nav Scroll Effect ----------
  function updateNav() {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  // ---------- Section Reveal (Intersection Observer) ----------
  function initRevealAnimations() {
    const reveals = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px',
      }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // ---------- Smooth Scroll for Nav Links ----------
  function initSmoothScroll() {
    document.querySelectorAll('.nav__link, .footer__column a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }

  // ---------- Resize Handler ----------
  let resizeTimeout;
  function handleResize() {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (frames[0] && frames[0].complete && frames[0].naturalWidth > 0) {
        resizeCanvas(frames[0]);
        drawFrame(currentFrame);
      }
    }, 150);
  }

  // ---------- RAF-based Scroll Loop ----------
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        updateHeroAnimation();
        updateNav();
        ticking = false;
      });
      ticking = true;
    }
  }

  // ---------- Initialize ----------
  function init() {
    preloadFrames();
    initRevealAnimations();
    initSmoothScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    // Initial state
    updateNav();
    updateHeroAnimation();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
