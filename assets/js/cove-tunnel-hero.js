/* ============================================================================
   Cove Cebu Cafe — Master Motion & Production Engine
   1. Full-Site Right-Edge Precision Scroll Ruler (110 Gaussian Ticks)
   2. Global Anti-Copy & No-Highlight Protection (Form Inputs Preserved)
   3. Kinetic Scroll-Reveal Typography & Section Motion (All 10 Pages)
   4. Floating Pill Header + Mobile Drawer
   5. Cinematic Smoke-Fade Preloader + Scattered-to-Center Logo Intro
   6. 3D Scroll-Driven Radial Tunnel Hero + Synced Logo/Card Fold Timing
   7. GSAP 3D Hardcover Award Book Hover Controller (Who We Are)
   ============================================================================ */
(function () {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // =========================================================================
  // 1. GLOBAL ANTI-COPY & NO-TEXT-SELECTION PROTECTION (FORM INPUTS SAFE)
  // =========================================================================
  function initAntiCopyProtection() {
    function isEditable(el) {
      if (!el || !el.tagName) return false;
      const tag = el.tagName.toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    document.addEventListener('selectstart', (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });
    document.addEventListener('copy', (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });
    document.addEventListener('cut', (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });
    document.addEventListener('dragstart', (e) => {
      if (e.target && e.target.tagName === 'IMG') e.preventDefault();
    });
    document.addEventListener('contextmenu', (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });
  }

  // =========================================================================
  // 2. KINETIC SCROLL-REVEAL TYPOGRAPHY & CONTENT MOTION (PLANE PROJECT STYLE)
  // =========================================================================
  function initKineticScrollReveal() {
    const selectors = [
      '.short-text-container .heading-2',
      '.short-text-container .about-text',
      '.cove-carousel-header .cove-eyebrow',
      '.cove-carousel-header .cove-section-title',
      '.cove-carousel-header .cove-section-sub',
      '.cove-gallery-head .cove-eyebrow',
      '.cove-gallery-head .cove-section-title',
      '.cove-gallery-head .cove-gallery-sub',
      '.cove-album-card',
      '.cove-quote-eyebrow',
      '.cove-quote-headline',
      '.cove-quote-body',
      '.cove-quote-author',
      '.cove-minimap-eyebrow',
      '.cove-minimap-title',
      '.cove-minimap-desc',
      '.cove-minimap-details',
      '.cove-minimap-actions',
      '.cove-award-book-slot',
      '.cove-promo-eyebrow',
      '.cove-promo-headline',
      '.cove-promo-desc',
      '.cove-promo-cta',
      '.cove-blog-card',
    ];

    const nodes = Array.from(document.querySelectorAll(selectors.join(',')));
    if (!nodes.length) return;

    nodes.forEach((el, idx) => {
      el.classList.add('cove-reveal');
      el.style.transitionDelay = ((idx % 4) * 0.14).toFixed(2) + 's';
    });

    if (!('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -55px 0px' }
    );
    nodes.forEach((el) => io.observe(el));
  }

  // =========================================================================
  // 3. 3D GSAP HARDCOVER AWARD BOOK (filipz/pen/VYwqwXN STYLE)
  // =========================================================================
  function initAwardBooks() {
    const books = document.querySelectorAll('.cove-3d-book-wrap');
    if (!books.length) return;

    books.forEach((wrap) => {
      const book = wrap.querySelector('.cove-3d-book');
      const cover = wrap.querySelector('.cove-book-front');
      const shadow = wrap.querySelector('.cove-book-shadow');
      if (!book) return;

      const hasGsap = typeof window.gsap !== 'undefined';

      function onEnter() {
        if (hasGsap) {
          window.gsap.to(book, {
            rotationY: -28,
            rotationX: 6,
            z: 24,
            scale: 1.05,
            duration: 0.65,
            ease: 'power3.out',
            overwrite: 'auto',
          });
          if (cover) {
            window.gsap.to(cover, {
              rotationY: -10,
              duration: 0.65,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
          if (shadow) {
            window.gsap.to(shadow, {
              scaleX: 1.12,
              opacity: 0.82,
              x: 10,
              duration: 0.65,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
        } else {
          wrap.classList.add('is-hovered');
        }
      }

      function onLeave() {
        if (hasGsap) {
          window.gsap.to(book, {
            rotationY: 0,
            rotationX: 0,
            z: 0,
            scale: 1,
            duration: 0.6,
            ease: 'power3.out',
            overwrite: 'auto',
          });
          if (cover) {
            window.gsap.to(cover, {
              rotationY: 0,
              duration: 0.6,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
          if (shadow) {
            window.gsap.to(shadow, {
              scaleX: 1,
              opacity: 0.55,
              x: 0,
              duration: 0.6,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
        } else {
          wrap.classList.remove('is-hovered');
        }
      }

      wrap.addEventListener('mouseenter', onEnter);
      wrap.addEventListener('mouseleave', onLeave);
      wrap.addEventListener('focus', onEnter);
      wrap.addEventListener('blur', onLeave);
    });
  }

  // =========================================================================
  // 4. FULL-SITE RIGHT-EDGE PRECISION SCROLL RULER (110 GAUSSIAN TICKS)
  // =========================================================================
  function initScrollRuler() {
    if (document.getElementById('cove-scroll-ruler')) return;
    const ruler = document.createElement('div');
    ruler.id = 'cove-scroll-ruler';
    ruler.className = 'cove-scroll-ruler';
    ruler.setAttribute('aria-hidden', 'true');

    const tickCount = 110;
    const ticks = [];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < tickCount; i++) {
      const span = document.createElement('span');
      span.className = 'cove-ruler-tick';
      frag.appendChild(span);
      ticks.push(span);
    }
    ruler.appendChild(frag);
    document.body.appendChild(ruler);

    let scrubbing = false;
    function scrubToClientY(clientY) {
      const ratio = clamp(clientY / Math.max(window.innerHeight, 1), 0, 1);
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
    }
    ruler.addEventListener('pointerdown', (e) => {
      scrubbing = true;
      ruler.setPointerCapture(e.pointerId);
      scrubToClientY(e.clientY);
    });
    ruler.addEventListener('pointermove', (e) => {
      if (scrubbing) scrubToClientY(e.clientY);
    });
    ruler.addEventListener('pointerup', () => {
      scrubbing = false;
    });
    ruler.addEventListener('pointercancel', () => {
      scrubbing = false;
    });

    let smoothGlobalP = 0;
    function tickRuler() {
      requestAnimationFrame(tickRuler);
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const rawP = clamp(window.scrollY / maxScroll, 0, 1);
      smoothGlobalP += (rawP - smoothGlobalP) * 0.14;

      for (let t = 0; t < tickCount; t++) {
        const el = ticks[t];
        const normPos = t / (tickCount - 1);
        const d = normPos - smoothGlobalP;
        const gauss = Math.exp(-(d * d) / 0.0018);
        el.style.width = (4 + gauss * 9).toFixed(2) + 'px';
        el.style.opacity = (0.2 + gauss * 0.72).toFixed(3);
      }
    }
    requestAnimationFrame(tickRuler);
  }

  // =========================================================================
  // 5. FLOATING PILL HEADER MOBILE DRAWER & SCROLL VISIBILITY (ALL PAGES)
  // =========================================================================
  function initPillNav() {
    const navWrap = document.getElementById('cove-pill-nav-wrap');
    const burger = document.getElementById('cove-pill-burger');
    const drawer = document.getElementById('cove-pill-drawer');
    if (burger && drawer) {
      burger.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        burger.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          drawer.classList.remove('is-open');
          burger.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const hasTunnel = !!document.getElementById('cove-tunnel-track');
    if (!hasTunnel && navWrap) {
      let lastY = window.scrollY;
      window.addEventListener(
        'scroll',
        () => {
          const y = window.scrollY;
          if (y < 60 || y < lastY) {
            navWrap.classList.remove('is-hidden');
          } else if (y > lastY + 8 && y > 160) {
            navWrap.classList.add('is-hidden');
          }
          lastY = y;
        },
        { passive: true }
      );
    }
  }

  // =========================================================================
  // 6. CINEMATIC SMOKE-FADE PRELOADER + SCATTERED-TO-CENTER LOGO INTRO
  // =========================================================================
  function runHomeSmokePreloader(onReadyPromise) {
    const curtain = document.getElementById('cove-intro-curtain');
    const portalLogo = document.getElementById('cove-portal-center-logo');
    if (!curtain || !portalLogo) return;

    const ringImg = document.getElementById('cove-mint-ring-img');
    const discImg = document.getElementById('cove-mint-disc-img');
    const pKicker = portalLogo.querySelector('.cove-portal-kicker');
    const hasGsap = typeof window.gsap !== 'undefined';

    portalLogo.classList.add('is-intro-stage');

    if (hasGsap && ringImg && discImg) {
      const tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        ringImg,
        { scale: 0.42, opacity: 0, rotation: -140 },
        { scale: 1, opacity: 1, rotation: 0, duration: 1.15, ease: 'back.out(1.2)' },
        0.08
      ).fromTo(
        discImg,
        { scale: 0.65, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' },
        0.22
      );
      if (pKicker) {
        tl.fromTo(pKicker, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85 }, 0.68);
      }
    }

    const minDisplayMs = new Promise((res) => setTimeout(res, 1220));
    const maxTimeoutMs = new Promise((res) => setTimeout(res, 2400));

    Promise.race([Promise.all([minDisplayMs, onReadyPromise]), maxTimeoutMs]).then(() => {
      curtain.classList.add('is-smoke-fading');
      setTimeout(() => {
        portalLogo.classList.remove('is-intro-stage');
        curtain.classList.add('is-gone');
      }, 1150);
    });
  }

  // =========================================================================
  // 7. 3D SCROLL-DRIVEN RADIAL TUNNEL HERO (EXACT CODEPEN + SYNCED LOGO)
  // =========================================================================
  const CARD_VERTEX_SHADER = `
    varying vec2 vUv;
    varying vec3 vWorldPos;

    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const CARD_FRAGMENT_SHADER = `
    uniform sampler2D uMap;
    uniform float uOpacity;
    uniform float uBlurStrength;
    uniform float uChromatic;
    uniform vec2 uBlurDir;
    uniform float uCornerRadius;
    uniform float uPortalActive;
    uniform float uPortalRadius;
    uniform float uRimWidth;
    uniform float uOuterRadius;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
      return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
    }

    vec4 sampleArtwork(vec2 pUv, float cornerR) {
      vec2 artUv = (pUv - 0.15) / 0.70;
      if (artUv.x < 0.0 || artUv.x > 1.0 || artUv.y < 0.0 || artUv.y > 1.0) {
        return vec4(0.0);
      }
      vec2 centered = artUv - 0.5;
      float dist = roundedBoxSDF(centered, vec2(0.5), cornerR);
      float mask = 1.0 - smoothstep(-0.004, 0.004, dist);
      if (mask <= 0.001) return vec4(0.0);

      vec3 rgb = texture2D(uMap, clamp(artUv, 0.002, 0.998)).rgb;
      return vec4(rgb * mask, mask);
    }

    void main() {
      vec2 uv = vUv;
      if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

      float r = length(vWorldPos.xy);

      if (uPortalActive > 0.95 && r < uPortalRadius - 0.24) {
        discard;
      }

      float pEdge = 0.26;
      float pShift = 0.085 * uPortalActive;
      float gateR = mix(1.0, smoothstep(uPortalRadius - pEdge, uPortalRadius + pEdge, r + pShift), uPortalActive);
      float gateG = mix(1.0, smoothstep(uPortalRadius - pEdge, uPortalRadius + pEdge, r), uPortalActive);
      float gateB = mix(1.0, smoothstep(uPortalRadius - pEdge, uPortalRadius + pEdge, r - pShift), uPortalActive);
      vec3 portalGate = vec3(gateR, gateG, gateB);

      float innerZone = 1.0 - smoothstep(uPortalRadius - 0.05, uPortalRadius + uRimWidth, r);
      float outerZone = smoothstep(uOuterRadius, uOuterRadius + 1.5, r);
      float portalBlur = clamp(innerZone * 0.92 + outerZone * 0.55, 0.0, 1.0);
      float portalChroma = clamp(innerZone * 0.95 + outerZone * 0.65, 0.0, 1.0);

      float localBlur = mix(uBlurStrength, portalBlur, uPortalActive);
      float localChroma = mix(uChromatic, portalChroma, uPortalActive);

      if (localBlur < 0.01 && localChroma < 0.01) {
        vec4 crisp = sampleArtwork(uv, uCornerRadius);
        vec3 gA = vec3(crisp.a) * portalGate;
        float maxA = max(gA.g, max(gA.r, gA.b));
        float a = maxA * uOpacity;
        if (a < 0.003) discard;
        vec3 baseRgb = crisp.rgb / max(crisp.a, 0.001);
        gl_FragColor = vec4(baseRgb * (gA / max(maxA, 0.0001)), a);
        return;
      }

      vec2 dir = normalize(uBlurDir + vec2(0.0001, 0.0));
      float blurSpan = localBlur * 0.088;
      vec2 chromaVec = dir * (localChroma * 0.032);
      float jitter = (hash12(gl_FragCoord.xy) - 0.5) / 14.0;

      vec3 accumRGB = vec3(0.0);
      vec3 accumA = vec3(0.0);
      float totalWeight = 0.0;

      for (int i = -14; i <= 14; i++) {
        float fi = (float(i) / 14.0) + jitter;
        float w = exp(-fi * fi * 2.1);
        vec2 offset = dir * fi * blurSpan;

        vec4 sR = sampleArtwork(uv + offset - chromaVec, uCornerRadius);
        vec4 sG = sampleArtwork(uv + offset, uCornerRadius);
        vec4 sB = sampleArtwork(uv + offset + chromaVec, uCornerRadius);

        float warm = smoothstep(0.0, -1.0, fi) * localChroma * 0.35;
        float cool = smoothstep(0.0, 1.0, fi) * localChroma * 0.35;

        accumRGB.r += sR.r * w * (1.0 + warm);
        accumRGB.g += sG.g * w * (1.0 + (warm + cool) * 0.14);
        accumRGB.b += sB.b * w * (1.0 + cool);

        accumA.r += sR.a * w;
        accumA.g += sG.a * w;
        accumA.b += sB.a * w;
        totalWeight += w;
      }

      vec3 chanA = (accumA / totalWeight) * portalGate;
      float maxA = max(chanA.g, max(chanA.r, chanA.b));
      float finalAlpha = maxA * uOpacity;
      if (finalAlpha < 0.003) discard;

      vec3 rawA = accumA / totalWeight;
      vec3 straightRGB = vec3(
        rawA.r > 0.0005 ? (accumRGB.r / totalWeight) / rawA.r : 0.0,
        rawA.g > 0.0005 ? (accumRGB.g / totalWeight) / rawA.g : 0.0,
        rawA.b > 0.0005 ? (accumRGB.b / totalWeight) / rawA.b : 0.0
      );

      vec3 outCol = straightRGB * (chanA / max(maxA, 0.0001));
      gl_FragColor = vec4(outCol, finalAlpha);
    }
  `;

  const COVE_BOOK_IMAGES = [
    './assets/images/cove/main-gourmet-humba.jpg',
    './assets/images/cove/hero-mango-shake.jpg',
    './assets/images/cove/hero-mocha-frappe.jpg',
    './assets/images/cove/side-veggie-springrolls.jpg',
    './assets/images/gallery/bento2026/photo-1.jpg',
    './assets/images/cove/side-pica-grazing.jpg',
    './assets/images/cove/hero-mango-float.jpg',
    './assets/images/cove/main-fried-salmon-strips.jpg',
    './assets/images/cove/hero-barako-coffee.jpg',
    './assets/images/cove/main-spicy-shrimp-potato.jpg',
    './assets/images/cove/dessert-mango-pandan.jpg',
    './assets/images/cove/contact-catering.jpg',
    './assets/images/cove/side-sushi-rice-balls.jpg',
    './assets/images/cove/salad-mango-papaya.jpg',
    './assets/images/cove/events/event-fb-1.jpg',
    './assets/images/cove/dessert-fruity-salad.jpg',
  ];

  const COVE_ARTWORKS = [
    { mode: 'editorial-cream', title: 'slow-braised', subtitle: 'gourmet humba.', bg: '#F4EFE6', accent: '#181410', imageIndex: 0 },
    { mode: 'cove-cobalt', title: 'COVE', subtitle: 'MANGO SHAKE', bg: '#164E63', accent: '#FFFFFF', imageIndex: 1 },
    { mode: 'fullbleed-photo', title: 'MOCHA', subtitle: 'FRAPPEPINO', bg: '#3E2723', accent: '#FFFFFF', imageIndex: 2 },
    { mode: 'light-frame', title: '01 / LUMPIA', subtitle: '', bg: '#F2ECE1', accent: '#1C1917', imageIndex: 3 },
    { mode: 'terracotta-bold', title: 'BENTO', subtitle: '2026 EDITION', bg: '#9A3412', accent: '#FFF7ED', imageIndex: 4 },
    { mode: 'light-frame', title: '02 / GRAZING', subtitle: '', bg: '#EDE9E0', accent: '#18181B', imageIndex: 5 },
    { mode: 'fullbleed-photo', title: 'FLOAT', subtitle: '', bg: '#FDE68A', accent: '#FFFFFF', imageIndex: 6 },
    { mode: 'light-frame', title: '03 / SALMON', subtitle: '', bg: '#E8EEF2', accent: '#0F172A', imageIndex: 7 },
    { mode: 'cove-cobalt', title: 'BREW', subtitle: 'BARAKO COFFEE', bg: '#1E3A5F', accent: '#FFFFFF', imageIndex: 8 },
    { mode: 'fullbleed-photo', title: 'SHRIMP', subtitle: '', bg: '#7C2D12', accent: '#FFFFFF', imageIndex: 9 },
    { mode: 'light-frame', title: '04 / PANDAN', subtitle: '', bg: '#ECFDF5', accent: '#064E3B', imageIndex: 10 },
    { mode: 'editorial-cream', title: 'bespoke catering', subtitle: 'across cebu.', bg: '#F5F0E6', accent: '#181410', imageIndex: 11 },
    { mode: 'fullbleed-photo', title: 'SUSHI', subtitle: '', bg: '#27272A', accent: '#FFFFFF', imageIndex: 12 },
    { mode: 'light-frame', title: '05 / SALAD', subtitle: '', bg: '#FEF9C3', accent: '#1C1917', imageIndex: 13 },
    { mode: 'terracotta-bold', title: 'FEAST', subtitle: 'EVENT BUFFET', bg: '#854D0E', accent: '#FEFCE8', imageIndex: 14 },
    { mode: 'light-frame', title: '06 / SWEETS', subtitle: '', bg: '#F3EFEA', accent: '#18181B', imageIndex: 15 },
  ];

  function drawCoverImage(ctx, img, x, y, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) * 0.5;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function renderCulinaryBookCanvas(canvas, spec, img, seed) {
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    if (spec.mode === 'editorial-cream') {
      ctx.fillStyle = spec.bg || '#F4EFE6';
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth > 0) {
        drawCoverImage(ctx, img, 0, H * 0.28, W, H * 0.72);
        const topFade = ctx.createLinearGradient(0, H * 0.26, 0, H * 0.45);
        topFade.addColorStop(0, spec.bg || '#F4EFE6');
        topFade.addColorStop(1, 'rgba(244,239,230,0)');
        ctx.fillStyle = topFade;
        ctx.fillRect(0, H * 0.26, W, H * 0.22);
      }
      ctx.fillStyle = '#141210';
      ctx.font = '600 40px Poppins, Inter, sans-serif';
      ctx.fillText(spec.title, 34, 80);
      ctx.fillText(spec.subtitle, 34, 126);
    } else if (spec.mode === 'cove-cobalt' || spec.mode === 'terracotta-bold') {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      if (spec.mode === 'cove-cobalt') {
        grad.addColorStop(0, '#005FE6');
        grad.addColorStop(1, '#07347A');
      } else {
        grad.addColorStop(0, '#B45309');
        grad.addColorStop(1, '#451A03');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        drawCoverImage(ctx, img, 0, H * 0.28, W, H * 0.72);
        ctx.restore();
        const topTint = ctx.createLinearGradient(0, H * 0.24, 0, H * 0.44);
        topTint.addColorStop(0, spec.mode === 'cove-cobalt' ? '#0055D4' : '#9A4309');
        topTint.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = topTint;
        ctx.fillRect(0, H * 0.24, W, H * 0.22);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 132px Poppins, Inter, sans-serif';
      ctx.fillText(spec.title, 10, 146);
      if (spec.subtitle) {
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = '600 22px Poppins, Inter, sans-serif';
        ctx.fillText(spec.subtitle, 22, 182);
      }
    } else if (spec.mode === 'light-frame') {
      ctx.fillStyle = spec.bg || '#F2ECE1';
      ctx.fillRect(0, 0, W, H);
      const pad = 26;
      if (img && img.complete && img.naturalWidth > 0) {
        drawCoverImage(ctx, img, pad, pad, W - pad * 2, H - pad * 2.8);
      } else {
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2.8);
      }
      if (spec.title) {
        ctx.fillStyle = spec.accent || '#18181B';
        ctx.font = '600 24px Poppins, Inter, sans-serif';
        ctx.fillText(spec.title, pad, H - 24);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, spec.bg || '#1C1917');
      grad.addColorStop(1, '#09090B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      if (img && img.complete && img.naturalWidth > 0) {
        drawCoverImage(ctx, img, 0, 0, W, H);
        const topShade = ctx.createLinearGradient(0, 0, 0, H * 0.34);
        topShade.addColorStop(0, 'rgba(0,0,0,0.62)');
        topShade.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = topShade;
        ctx.fillRect(0, 0, W, H * 0.34);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.arc(W * (0.35 + (seed % 3) * 0.15), H * 0.48, 165, 0, Math.PI * 2);
        ctx.fill();
      }
      if (spec.title) {
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.font = '700 68px Poppins, Inter, sans-serif';
        ctx.fillText(spec.title, 26, 86);
      }
    }
  }

  function initRadialTunnelHero() {
    const track = document.getElementById('cove-tunnel-track');
    const host = document.getElementById('cove-tunnel-canvas');
    if (!track || !host || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    const heroOverlay = document.getElementById('cove-tunnel-hero-overlay');
    const portalLogo = document.getElementById('cove-portal-center-logo');
    const voidEl = document.getElementById('cove-tunnel-void');
    const splitPanel = document.getElementById('cove-tunnel-split');
    const blackVeil = document.getElementById('cove-hero-black-veil');
    const navWrap = document.getElementById('cove-pill-nav-wrap');
    const ringImg = document.getElementById('cove-mint-ring-img');
    const detentHint = document.getElementById('cove-split-detent-hint');

    const totalCards = 32;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);

    let viewportIsMobile = width < 768;
    let visW = 11.7;
    let visH = 6.6;

    function updateCameraForAspect(w, h) {
      const aspect = w / Math.max(h, 1);
      viewportIsMobile = w < 768;
      const baseZ = 8.6;
      camera.aspect = aspect;
      camera.fov = 42;
      camera.position.set(0, 0, aspect < 1 ? baseZ / Math.max(aspect, 0.54) : baseZ);
      camera.updateProjectionMatrix();

      visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      visW = visH * aspect;
    }
    updateCameraForAspect(width, height);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const ART_H = 1.74;
    const geometry = new THREE.PlaneGeometry(1.86, 2.48, 1, 1);
    const cards = [];
    const canvasRecords = [];
    const streamCount = 16;

    for (let i = 0; i < totalCards; i++) {
      const spec = COVE_ARTWORKS[i % COVE_ARTWORKS.length];
      const offscreen = document.createElement('canvas');
      offscreen.width = 512;
      offscreen.height = 680;
      renderCulinaryBookCanvas(offscreen, spec, null, i);

      const texture = new THREE.CanvasTexture(offscreen);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      if ('colorSpace' in texture && THREE.SRGBColorSpace) {
        texture.colorSpace = THREE.SRGBColorSpace;
      } else if (THREE.sRGBEncoding) {
        texture.encoding = THREE.sRGBEncoding;
      }
      texture.needsUpdate = true;

      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uMap: { value: texture },
          uOpacity: { value: 1.0 },
          uBlurStrength: { value: 0.0 },
          uChromatic: { value: 0.0 },
          uBlurDir: { value: new THREE.Vector2(0, 1) },
          uCornerRadius: { value: 0.015 },
          uPortalActive: { value: 1.0 },
          uPortalRadius: { value: 1.48 },
          uRimWidth: { value: 0.85 },
          uOuterRadius: { value: 4.5 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const col = i % 4;
      const row = Math.floor(i / 4);
      const inStream = i % 2 === 0;
      const streamSlot = Math.floor(i / 2);
      const streamAngle = streamSlot * 2.3999632297;

      cards.push({
        mesh,
        material,
        index: i,
        inStream,
        streamAngle,
        phaseOffset: streamSlot / streamCount,
        perimeterAngle: (streamSlot / streamCount) * Math.PI * 2 + 0.2,
        ringAngle: (i / totalCards) * Math.PI * 2,
        gridCol: col,
        gridRow: row,
        morphStagger: ((i % 7) - 3) * 0.008,
        unfurlRank: (i + 16) % totalCards,
      });

      canvasRecords.push({ offscreen, texture, spec, index: i });
    }

    let loadedImgs = 0;
    let resolveTexturesReady;
    const texturesReadyPromise = new Promise((res) => {
      resolveTexturesReady = res;
    });

    COVE_BOOK_IMAGES.forEach((url, imgIdx) => {
      const img = new Image();
      img.onload = () => {
        canvasRecords.forEach((rec) => {
          if (rec.spec.imageIndex === imgIdx) {
            renderCulinaryBookCanvas(rec.offscreen, rec.spec, img, rec.index);
            rec.texture.needsUpdate = true;
          }
        });
        loadedImgs++;
        if (loadedImgs >= Math.min(8, COVE_BOOK_IMAGES.length)) resolveTexturesReady();
      };
      img.onerror = () => {
        loadedImgs++;
        if (loadedImgs >= Math.min(8, COVE_BOOK_IMAGES.length)) resolveTexturesReady();
      };
      img.src = url;
    });

    // Trigger Cinematic Smoke-Fade Preloader + Scattered-to-Center Logo Intro
    runHomeSmokePreloader(texturesReadyPromise);

    window.addEventListener('resize', () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      updateCameraForAspect(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    });

    const tunnelPos = new THREE.Vector3();
    const tunnelQuat = new THREE.Quaternion();
    const tunnelScale = new THREE.Vector3();
    const tunnelEuler = new THREE.Euler();

    const ringPos = new THREE.Vector3();
    const ringQuat = new THREE.Quaternion();
    const ringScale = new THREE.Vector3();
    const ringEuler = new THREE.Euler();
    const ringGroupQuat = new THREE.Quaternion();
    const ringGroupEuler = new THREE.Euler();

    const gridPos = new THREE.Vector3();
    const gridQuat = new THREE.Quaternion();
    const gridScale = new THREE.Vector3();
    const gridGroupQuat = new THREE.Quaternion();
    const gridGroupEuler = new THREE.Euler(-0.44, 0.22, 0.38, 'XYZ');
    gridGroupQuat.setFromEuler(gridGroupEuler);

    let smoothP = 0;
    let lastScrollY = window.scrollY;
    let scrolledUpBelowHero = false;
    let phase3DetentTriggered = false;
    let detentLockedUntil = 0;
    let detentLockScrollY = 0;
    const startTime = performance.now();

    // Gentle one-shot scroll-brake detent when first arriving at Phase 3 ("Begin with the best bites" + Book Catering)
    // Absorbs continuous fast scroll momentum so users naturally stop here; the next scroll continues smoothly below!
    window.addEventListener(
      'wheel',
      (e) => {
        if (performance.now() < detentLockedUntil && e.deltaY > 0) {
          e.preventDefault();
          window.scrollTo({ top: detentLockScrollY, behavior: 'auto' });
        }
      },
      { passive: false }
    );

    let lastNow = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dtFrames = Math.min(Math.max((now - lastNow) / 16.667, 0.2), 6);
      lastNow = now;
      const elapsed = (now - startTime) * 0.001;

      const rect = track.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      const scrollable = Math.max(track.offsetHeight - vh, 1);
      const rawP = clamp(-rect.top / scrollable, 0, 1);
      smoothP += (rawP - smoothP) * (1 - Math.pow(1 - 0.085, dtFrames));
      const scrollVel = Math.abs(rawP - smoothP);

      const curY = window.scrollY;
      const scrollingDown = curY > lastScrollY + 2;
      if (curY < lastScrollY - 2) scrolledUpBelowHero = true;
      else if (scrollingDown) scrolledUpBelowHero = false;

      // Trigger one-shot detent pause at Phase 3 sweet spot (~80%) when scrolling down
      if (rawP < 0.64) {
        phase3DetentTriggered = false;
      } else if (!phase3DetentTriggered && scrollingDown && rawP >= 0.79 && rawP <= 0.89) {
        phase3DetentTriggered = true;
        detentLockScrollY = Math.round(track.offsetTop + scrollable * 0.815);
        detentLockedUntil = now + 680;
        window.scrollTo({ top: detentLockScrollY, behavior: 'auto' });
      }
      if (detentHint) {
        detentHint.classList.toggle('is-active', smoothP >= 0.77 && smoothP <= 0.89);
      }

      lastScrollY = curY;

      // 1. Floating Pill Nav Scroll Behavior
      if (navWrap) {
        if (rect.bottom > vh * 0.15) {
          const navAlpha = 1 - smoothstep(0.06, 0.22, smoothP);
          navWrap.style.opacity = navAlpha.toFixed(3);
          navWrap.style.transform = 'translate3d(0,' + (-18 * (1 - navAlpha)).toFixed(2) + 'px,0)';
          navWrap.style.pointerEvents = navAlpha > 0.15 ? 'auto' : 'none';
        } else {
          const show = scrolledUpBelowHero ? 1 : 0;
          navWrap.style.opacity = String(show);
          navWrap.style.transform = show ? 'translate3d(0,0,0)' : 'translate3d(0,-20px,0)';
          navWrap.style.pointerEvents = show ? 'auto' : 'none';
        }
      }

      if (rect.bottom < -120) return;

      // 2. Synchronized Logo + Hero Typography Timing Matching Card Fold (m1: 0.09 -> 0.28)
      // Folds smoothly inward with chromatic/soft-focus feel when cards fold down,
      // and unfolds smoothly in exact lockstep when scrolling back up!
      const cardFoldSync = easeInOutCubic(clamp((smoothP - 0.09) / 0.19, 0, 1));
      const syncAlpha = 1 - cardFoldSync;
      const syncScale = 1 - 0.18 * cardFoldSync;
      const syncBlur = (cardFoldSync * 10).toFixed(2);

      if (heroOverlay) {
        heroOverlay.style.opacity = syncAlpha.toFixed(3);
        heroOverlay.style.transform = 'scale(' + (1 - 0.05 * cardFoldSync).toFixed(4) + ')';
      }
      if (portalLogo && !portalLogo.classList.contains('is-intro-stage')) {
        portalLogo.style.opacity = syncAlpha.toFixed(3);
        portalLogo.style.transform = 'translate(-50%, -50%) scale(' + syncScale.toFixed(4) + ')';
        portalLogo.style.filter = cardFoldSync > 0.02 ? 'blur(' + syncBlur + 'px)' : 'none';
      }
      if (ringImg && !portalLogo.classList.contains('is-intro-stage')) {
        const ringDeg = (elapsed * 16 + smoothP * 760) % 360;
        ringImg.style.transform = 'rotate(' + ringDeg.toFixed(2) + 'deg)';
      }

      // 3. Void Darkness & Phase 3 Split Panel (generous dwell window 0.73 -> 0.90)
      if (voidEl) {
        const vIn = smoothstep(0.1, 0.25, smoothP);
        const vOut = 1 - smoothstep(0.71, 0.82, smoothP);
        voidEl.style.opacity = (vIn * vOut).toFixed(3);
      }
      if (splitPanel) {
        const sAlpha = smoothstep(0.72, 0.80, smoothP);
        splitPanel.style.opacity = sAlpha.toFixed(3);
        splitPanel.style.pointerEvents = sAlpha > 0.5 ? 'auto' : 'none';
        splitPanel.classList.toggle('is-revealed', smoothP >= 0.75);
      }

      // 4. Smooth Scroll-Scrubbed Black Curtain Covering Top Page into What We Do (0.90 -> 0.995)
      if (blackVeil) {
        const veilProgress = smoothstep(0.90, 0.995, smoothP);
        blackVeil.style.opacity = veilProgress.toFixed(3);
      }

      // 5. Three.js 3-Phase Radial Tunnel -> Finned Carousel -> Angled Isometric Grid
      const minDim = Math.min(visW, visH);
      const portalRadius = minDim * 0.24;
      const rimWidth = portalRadius * 0.58;
      const outerRadius = minDim * 0.56;
      const tScaleBase = (minDim * 0.185) / ART_H;
      const cardHalfH = ART_H * tScaleBase * 0.5;
      const rStart = Math.max(0.25, portalRadius - cardHalfH - 0.18);
      const rEnd = Math.hypot(visW * 0.5, visH * 0.5) + cardHalfH * 2.2;

      const portalActive = 1.0 - smoothstep(0.16, 0.3, smoothP);

      const ringPhaseProgress = smoothstep(0.32, 0.64, smoothP);
      const ringSpin = ringPhaseProgress * 3.1 + elapsed * 0.09;
      const ringTiltX = 0.24 + smoothstep(0.36, 0.62, smoothP) * 0.06;
      const ringTiltZ = Math.sin(ringPhaseProgress * Math.PI) * -0.04;
      ringGroupEuler.set(ringTiltX, ringSpin, ringTiltZ, 'XYZ');
      ringGroupQuat.setFromEuler(ringGroupEuler);

      const ringRadius = viewportIsMobile ? 1.45 : 1.28;
      const ringCardScaleVal = viewportIsMobile ? 1.02 : 1.18;
      const ringBlur = clamp(scrollVel * 0.28, 0, 0.05);
      const ringChroma = clamp(scrollVel * 0.42, 0, 0.08);

      const gridCenterX = viewportIsMobile ? 0 : -2.65;
      const gridCenterY = viewportIsMobile ? 2.55 : 0;
      const gridCardScale = viewportIsMobile ? 0.86 : 0.96;

      for (let i = 0; i < totalCards; i++) {
        const c = cards[i];

        let tunnelAlpha = 0.0;
        if (c.inStream) {
          const travel = (c.phaseOffset + elapsed * 0.092) % 1.0;
          const orbitAngle = c.streamAngle + elapsed * 0.014;
          const radius = rStart + Math.pow(travel, 1.06) * (rEnd - rStart);
          const z = -0.5 + travel * 0.65;

          tunnelPos.set(Math.cos(orbitAngle) * radius, Math.sin(orbitAngle) * radius, z);
          tunnelEuler.set(0.1 * (1.0 - travel), 0, orbitAngle - Math.PI * 0.5, 'ZXY');
          tunnelQuat.setFromEuler(tunnelEuler);

          const tScaleVal = tScaleBase * (0.94 + travel * 0.14);
          tunnelScale.set(tScaleVal, tScaleVal, 1);

          const wrapIn = smoothstep(0.0, 0.04, travel);
          const edgeOut = 1.0 - smoothstep(0.86, 0.98, travel);
          tunnelAlpha = wrapIn * edgeOut;
        } else {
          const a = c.perimeterAngle + elapsed * 0.02;
          const offR = rEnd + 1.2;
          tunnelPos.set(Math.cos(a) * offR, Math.sin(a) * offR, -1.5);
          tunnelEuler.set(0, 0, a - Math.PI * 0.5, 'ZXY');
          tunnelQuat.setFromEuler(tunnelEuler);
          tunnelScale.set(tScaleBase, tScaleBase, 1);
          tunnelAlpha = 0.0;
        }

        const rx = Math.cos(c.ringAngle) * ringRadius;
        const rz = Math.sin(c.ringAngle) * ringRadius;
        ringPos.set(rx, 0, rz).applyQuaternion(ringGroupQuat);
        ringEuler.set(0, -c.ringAngle, 0, 'XYZ');
        ringQuat.setFromEuler(ringEuler).premultiply(ringGroupQuat);
        ringScale.set(ringCardScaleVal, ringCardScaleVal, 1);

        const colGap = 1.46;
        const rowGap = 1.9;
        const localX = (c.gridCol - 1.5) * colGap;
        const rowDir = c.gridCol % 2 === 0 ? 1 : -1;
        const spanY = 8 * rowGap;
        const conveyorOffset = (elapsed * 0.13 * rowDir) % spanY;
        const rawLocalY = (3.5 - c.gridRow) * rowGap + (c.gridCol % 2) * 0.62 + conveyorOffset;
        const wrappedLocalY = ((((rawLocalY + spanY * 0.5) % spanY) + spanY) % spanY) - spanY * 0.5;

        gridPos.set(localX, wrappedLocalY, 0);
        gridPos.multiplyScalar(gridCardScale);
        gridPos.applyQuaternion(gridGroupQuat);
        gridPos.x += gridCenterX;
        gridPos.y += gridCenterY;
        gridPos.z += 0.4;
        gridQuat.copy(gridGroupQuat);
        gridScale.set(gridCardScale, gridCardScale, 1);

        const m1 = easeInOutCubic(clamp((smoothP - (0.12 + c.morphStagger)) / 0.22, 0, 1));
        const cardStart = 0.62 + (c.unfurlRank / totalCards) * 0.11;
        const cardEnd = cardStart + 0.09;
        const m2 = easeInOutCubic(clamp((smoothP - cardStart) / (cardEnd - cardStart), 0, 1));

        c.mesh.position.copy(tunnelPos).lerp(ringPos, m1).lerp(gridPos, m2);
        c.mesh.quaternion.copy(tunnelQuat).slerp(ringQuat, m1).slerp(gridQuat, m2);
        c.mesh.scale.copy(tunnelScale).lerp(ringScale, m1).lerp(gridScale, m2);

        c.mesh.renderOrder = Math.round(10000 - c.mesh.position.distanceToSquared(camera.position) * 10);

        const activeOpacity = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(tunnelAlpha, 1.0, smoothstep(0.1, 0.85, m1)),
          1.0,
          m2
        );

        c.material.uniforms.uOpacity.value = activeOpacity;
        c.material.uniforms.uBlurStrength.value = THREE.MathUtils.lerp(ringBlur, 0.0, m2);
        c.material.uniforms.uChromatic.value = THREE.MathUtils.lerp(ringChroma, 0.0, m2);
        c.material.uniforms.uPortalActive.value = portalActive;
        c.material.uniforms.uPortalRadius.value = portalRadius;
        c.material.uniforms.uRimWidth.value = rimWidth;
        c.material.uniforms.uOuterRadius.value = outerRadius;
        c.material.uniforms.uBlurDir.value.set(m1 * 0.75, 1.0 - m1 * 0.75);
      }

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
  }

  function boot() {
    initAntiCopyProtection();
    initScrollRuler();
    initPillNav();
    initKineticScrollReveal();
    initAwardBooks();
    initRadialTunnelHero();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
