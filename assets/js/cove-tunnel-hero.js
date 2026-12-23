/* ============================================================================
   Cove Cebu Cafe — 3D Scroll-Driven Radial Tunnel Hero + Floating Pill Nav
   + Full-Site Right-Edge Precision Scroll Ruler + Smooth Black Veil Curtain
   Ported verbatim from CodePen "3D Scroll-Driven Radial Tunnel (threejs)"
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
  // 1. FULL-SITE RIGHT-EDGE PRECISION SCROLL RULER (110 GAUSSIAN TICKS)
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

    // Allow clicking/dragging the precision ruler to scrub the whole page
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
  // 2. FLOATING PILL HEADER MOBILE DRAWER & SCROLL VISIBILITY (ALL PAGES)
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

    // On subpages without the 3D tunnel track, show pill nav cleanly (hide gently on fast scroll down, reveal on scroll up)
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
  // 3. 3D SCROLL-DRIVEN RADIAL TUNNEL HERO (EXACT CODEPEN ENGINE)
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

  // Exact 29-tap dithered radial dispersion + world-space circular aperture mask (zero banding)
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

  // 16 Curated Cove Cebu Cafe Menu, Drink, Dessert, Bento & Catering Editorial Book Covers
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
    {
      mode: 'editorial-cream',
      title: 'slow-braised',
      subtitle: 'gourmet humba.',
      bg: '#F4EFE6',
      accent: '#181410',
      imageIndex: 0,
    },
    {
      mode: 'cove-cobalt',
      title: 'COVE',
      subtitle: 'MANGO SHAKE',
      bg: '#164E63',
      accent: '#FFFFFF',
      imageIndex: 1,
    },
    {
      mode: 'fullbleed-photo',
      title: 'MOCHA',
      subtitle: 'FRAPPEPINO',
      bg: '#3E2723',
      accent: '#FFFFFF',
      imageIndex: 2,
    },
    {
      mode: 'light-frame',
      title: '01 / LUMPIA',
      subtitle: '',
      bg: '#F2ECE1',
      accent: '#1C1917',
      imageIndex: 3,
    },
    {
      mode: 'terracotta-bold',
      title: 'BENTO',
      subtitle: '2026 EDITION',
      bg: '#9A3412',
      accent: '#FFF7ED',
      imageIndex: 4,
    },
    {
      mode: 'light-frame',
      title: '02 / GRAZING',
      subtitle: '',
      bg: '#EDE9E0',
      accent: '#18181B',
      imageIndex: 5,
    },
    {
      mode: 'fullbleed-photo',
      title: 'FLOAT',
      subtitle: '',
      bg: '#FDE68A',
      accent: '#FFFFFF',
      imageIndex: 6,
    },
    {
      mode: 'light-frame',
      title: '03 / SALMON',
      subtitle: '',
      bg: '#E8EEF2',
      accent: '#0F172A',
      imageIndex: 7,
    },
    {
      mode: 'cove-cobalt',
      title: 'BREW',
      subtitle: 'BARAKO COFFEE',
      bg: '#1E3A5F',
      accent: '#FFFFFF',
      imageIndex: 8,
    },
    {
      mode: 'fullbleed-photo',
      title: 'SHRIMP',
      subtitle: '',
      bg: '#7C2D12',
      accent: '#FFFFFF',
      imageIndex: 9,
    },
    {
      mode: 'light-frame',
      title: '04 / PANDAN',
      subtitle: '',
      bg: '#ECFDF5',
      accent: '#064E3B',
      imageIndex: 10,
    },
    {
      mode: 'editorial-cream',
      title: 'bespoke catering',
      subtitle: 'across cebu.',
      bg: '#F5F0E6',
      accent: '#181410',
      imageIndex: 11,
    },
    {
      mode: 'fullbleed-photo',
      title: 'SUSHI',
      subtitle: '',
      bg: '#27272A',
      accent: '#FFFFFF',
      imageIndex: 12,
    },
    {
      mode: 'light-frame',
      title: '05 / SALAD',
      subtitle: '',
      bg: '#FEF9C3',
      accent: '#1C1917',
      imageIndex: 13,
    },
    {
      mode: 'terracotta-bold',
      title: 'FEAST',
      subtitle: 'EVENT BUFFET',
      bg: '#854D0E',
      accent: '#FEFCE8',
      imageIndex: 14,
    },
    {
      mode: 'light-frame',
      title: '06 / SWEETS',
      subtitle: '',
      bg: '#F3EFEA',
      accent: '#18181B',
      imageIndex: 15,
    },
  ];

  function drawCoverImage(ctx, img, x, y, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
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
    const voidEl = document.getElementById('cove-tunnel-void');
    const splitPanel = document.getElementById('cove-tunnel-split');
    const blackVeil = document.getElementById('cove-hero-black-veil');
    const navWrap = document.getElementById('cove-pill-nav-wrap');
    const wheelImg = document.getElementById('cove-portal-wheel-img');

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
      camera.position.set(
        0,
        0,
        aspect < 1 ? baseZ / Math.max(aspect, 0.54) : baseZ
      );
      camera.updateProjectionMatrix();

      visH =
        2 *
        camera.position.z *
        Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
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

    COVE_BOOK_IMAGES.forEach((url, imgIdx) => {
      const img = new Image();
      img.onload = () => {
        canvasRecords.forEach((rec) => {
          if (rec.spec.imageIndex === imgIdx) {
            renderCulinaryBookCanvas(rec.offscreen, rec.spec, img, rec.index);
            rec.texture.needsUpdate = true;
          }
        });
      };
      img.src = url;
    });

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
    const startTime = performance.now();

    function animate(now) {
      requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;

      const rect = track.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      const scrollable = Math.max(track.offsetHeight - vh, 1);
      const rawP = clamp(-rect.top / scrollable, 0, 1);
      smoothP += (rawP - smoothP) * 0.09;
      const scrollVel = Math.abs(rawP - smoothP);

      const curY = window.scrollY;
      if (curY < lastScrollY - 2) scrolledUpBelowHero = true;
      else if (curY > lastScrollY + 4) scrolledUpBelowHero = false;
      lastScrollY = curY;

      // 1. Update Top Floating Pill Nav: visible at top, softly covered as scrolling down, smoothly shows again when scrolling up
      if (navWrap) {
        if (rect.bottom > vh * 0.15) {
          // Inside the 3D tunnel track: fade smoothly as user scrolls into tunnel, restore cleanly near top
          const navAlpha = 1 - smoothstep(0.015, 0.13, smoothP);
          navWrap.style.opacity = navAlpha.toFixed(3);
          navWrap.style.transform =
            'translate3d(0,' + (-18 * (1 - navAlpha)).toFixed(2) + 'px,0)';
          navWrap.style.pointerEvents = navAlpha > 0.15 ? 'auto' : 'none';
        } else {
          // Below hero (What We Do & rest of site): smoothly cover when scrolling down, reveal when scrolling up
          const show = scrolledUpBelowHero ? 1 : 0;
          navWrap.style.opacity = String(show);
          navWrap.style.transform = show ? 'translate3d(0,0,0)' : 'translate3d(0,-20px,0)';
          navWrap.style.pointerEvents = show ? 'auto' : 'none';
        }
      }

      // Skip heavy WebGL work when tunnel is completely scrolled off-screen above viewport
      if (rect.bottom < -120) return;

      // 2. Hero Typography + Center Portal Wooden Logo + Spinning Captain's Wheel
      if (heroOverlay) {
        const hAlpha = 1 - smoothstep(0.02, 0.16, smoothP);
        const hScale = 1 - 0.04 * smoothstep(0.02, 0.16, smoothP);
        heroOverlay.style.opacity = hAlpha.toFixed(3);
        heroOverlay.style.transform = 'scale(' + hScale.toFixed(4) + ')';
      }
      if (wheelImg) {
        const wheelDeg = (elapsed * 18 + smoothP * 720) % 360;
        wheelImg.style.transform = 'rotate(' + wheelDeg.toFixed(2) + 'deg)';
      }

      // 3. Void Darkness & Phase 3 Split Panel
      if (voidEl) {
        const vIn = smoothstep(0.1, 0.25, smoothP);
        const vOut = 1 - smoothstep(0.72, 0.85, smoothP);
        voidEl.style.opacity = (vIn * vOut).toFixed(3);
      }
      if (splitPanel) {
        const sAlpha = smoothstep(0.74, 0.84, smoothP);
        splitPanel.style.opacity = sAlpha.toFixed(3);
        splitPanel.style.pointerEvents = sAlpha > 0.5 ? 'auto' : 'none';
        splitPanel.classList.toggle('is-revealed', smoothP >= 0.78);
      }

      // 4. Smooth Scroll-Scrubbed Black Curtain Covering Top Page into "What We Do"
      // Starts gradually covering with black as you approach the bottom of the tunnel track (0.87 -> 1.0)
      // and smoothly reveals again when scrolling back up!
      if (blackVeil) {
        const veilProgress = smoothstep(0.87, 0.995, smoothP);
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

          tunnelPos.set(
            Math.cos(orbitAngle) * radius,
            Math.sin(orbitAngle) * radius,
            z
          );
          tunnelEuler.set(
            0.1 * (1.0 - travel),
            0,
            orbitAngle - Math.PI * 0.5,
            'ZXY'
          );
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
        const rawLocalY =
          (3.5 - c.gridRow) * rowGap + (c.gridCol % 2) * 0.62 + conveyorOffset;
        const wrappedLocalY =
          ((((rawLocalY + spanY * 0.5) % spanY) + spanY) % spanY) -
          spanY * 0.5;

        gridPos.set(localX, wrappedLocalY, 0);
        gridPos.multiplyScalar(gridCardScale);
        gridPos.applyQuaternion(gridGroupQuat);
        gridPos.x += gridCenterX;
        gridPos.y += gridCenterY;
        gridPos.z += 0.4;
        gridQuat.copy(gridGroupQuat);
        gridScale.set(gridCardScale, gridCardScale, 1);

        const m1 = easeInOutCubic(
          clamp((smoothP - (0.12 + c.morphStagger)) / 0.22, 0, 1)
        );
        const cardStart = 0.62 + (c.unfurlRank / totalCards) * 0.11;
        const cardEnd = cardStart + 0.09;
        const m2 = easeInOutCubic(
          clamp((smoothP - cardStart) / (cardEnd - cardStart), 0, 1)
        );

        c.mesh.position.copy(tunnelPos).lerp(ringPos, m1).lerp(gridPos, m2);
        c.mesh.quaternion
          .copy(tunnelQuat)
          .slerp(ringQuat, m1)
          .slerp(gridQuat, m2);
        c.mesh.scale.copy(tunnelScale).lerp(ringScale, m1).lerp(gridScale, m2);

        c.mesh.renderOrder = Math.round(
          10000 - c.mesh.position.distanceToSquared(camera.position) * 10
        );

        const activeOpacity = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(tunnelAlpha, 1.0, smoothstep(0.1, 0.85, m1)),
          1.0,
          m2
        );

        c.material.uniforms.uOpacity.value = activeOpacity;
        c.material.uniforms.uBlurStrength.value = THREE.MathUtils.lerp(
          ringBlur,
          0.0,
          m2
        );
        c.material.uniforms.uChromatic.value = THREE.MathUtils.lerp(
          ringChroma,
          0.0,
          m2
        );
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
    initScrollRuler();
    initPillNav();
    initRadialTunnelHero();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
