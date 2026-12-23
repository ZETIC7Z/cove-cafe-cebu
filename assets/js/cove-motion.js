/* Cove Cebu Cafe Motion Engine — GSAP 3D Wooden Logo Scatter + Three.js Curved Carousels */
(function () {
  'use strict';

  // =========================================================================
  // 1. HERO 3D WOODEN LOGO + SPINNING CAPTAIN'S WHEEL + SCROLL EXPAND/SCATTER
  // =========================================================================
  function initWoodenLogoHero() {
    const hero = document.getElementById('up');
    const stage = document.getElementById('cove-logo-stage');
    if (!hero || !stage || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    const pieceC = stage.querySelector('.cove-piece-c');
    const pieceWheel = stage.querySelector('.cove-piece-wheel');
    const pieceV = stage.querySelector('.cove-piece-v');
    const pieceE = stage.querySelector('.cove-piece-e');
    const pieceCafe = stage.querySelector('.cove-piece-cafe');
    const logoLockup = stage.querySelector('.cove-logo-lockup');
    const cebuPride = stage.querySelector('.cove-cebu-pride');
    const scrollCue = stage.querySelector('.cove-scroll-cue');

    // Continuous serene rotation on the wooden captain's wheel (inner img so scroll scatter can stack rotation)
    const wheelImg = pieceWheel ? pieceWheel.querySelector('img') : null;
    if (wheelImg) {
      gsap.to(wheelImg, {
        rotation: 360,
        duration: 22,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
      });
    }

    // Cinematic Page-Load Entrance (3D assembly)
    const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    introTl
      .fromTo(
        [pieceC, pieceV, pieceE, pieceCafe],
        { opacity: 0, y: 38, z: -120, scale: 0.78 },
        { opacity: 1, y: 0, z: 0, scale: 1, duration: 1.05, stagger: 0.08 },
        0.1
      )
      .fromTo(
        pieceWheel,
        { opacity: 0, scale: 0.45, rotation: -180 },
        { opacity: 1, scale: 1, rotation: 0, duration: 1.25, ease: 'back.out(1.35)' },
        0.15
      )
      .fromTo(
        [cebuPride, scrollCue],
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.14 },
        0.65
      );

    // Scroll-Locked Expand -> 3D Scatter -> Reassemble on Scroll Up
    if (window.ScrollTrigger) {
      const scrubTl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=110%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Phase A (0 -> 0.42): Expand hero logo dramatically while wheel accelerates
      scrubTl.to(
        logoLockup,
        { scale: 1.34, duration: 0.42, ease: 'power1.inOut' },
        0
      );
      scrubTl.to(
        pieceWheel,
        { rotation: 210, duration: 0.42, ease: 'none' },
        0
      );
      scrubTl.fromTo(
        scrollCue,
        { opacity: 1, y: 0 },
        { opacity: 0, y: 14, duration: 0.2, immediateRender: false },
        0
      );

      // Phase B (0.42 -> 1.0): Scatter wooden pieces apart in 3D space (reassembles on scroll up!)
      scrubTl.to(
        pieceC,
        { xPercent: -175, yPercent: -85, rotation: -36, rotationY: -32, scale: 1.18, opacity: 0, duration: 0.58, ease: 'power2.in' },
        0.42
      );
      scrubTl.to(
        pieceWheel,
        { yPercent: -45, rotation: 540, scale: 1.9, opacity: 0, duration: 0.58, ease: 'power2.in' },
        0.42
      );
      scrubTl.to(
        pieceV,
        { xPercent: 145, yPercent: -105, rotation: 30, rotationY: 28, scale: 1.15, opacity: 0, duration: 0.58, ease: 'power2.in' },
        0.42
      );
      scrubTl.to(
        pieceE,
        { xPercent: 205, yPercent: 65, rotation: 42, rotationX: 22, scale: 1.18, opacity: 0, duration: 0.58, ease: 'power2.in' },
        0.42
      );
      scrubTl.to(
        pieceCafe,
        { xPercent: 120, yPercent: 195, rotation: -18, scale: 1.12, opacity: 0, duration: 0.58, ease: 'power2.in' },
        0.42
      );
      scrubTl.to(
        cebuPride,
        { y: 55, scale: 1.08, opacity: 0, duration: 0.48, ease: 'power2.in' },
        0.42
      );
      const heroCtaWrap = hero.querySelector('.info-large-screen');
      if (heroCtaWrap) {
        scrubTl.fromTo(
          heroCtaWrap,
          { opacity: 1, y: 0 },
          { opacity: 0, y: 28, duration: 0.36, ease: 'power2.in', immediateRender: false },
          0.42
        );
      }
    }
  }

  // =========================================================================
  // 2. SHARED STORY LIGHTBOX MODAL (FOR CLICKING CAROUSEL CARDS)
  // =========================================================================
  let modalEl = null;
  function ensureCarouselModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'cove-story-modal';
    modalEl.className = 'cove-carousel-modal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.innerHTML =
      '<div class="cove-carousel-modal-box">' +
        '<div class="cove-cm-head">' +
          '<span id="cove-cm-badge" class="cove-cm-badge"></span>' +
          '<button type="button" id="cove-cm-close" class="cove-cm-close">Close &#x2715;</button>' +
        '</div>' +
        '<img id="cove-cm-img" src="" alt="" class="cove-cm-img">' +
        '<h3 id="cove-cm-title" class="cove-cm-title"></h3>' +
        '<p id="cove-cm-loc" class="cove-cm-loc"></p>' +
        '<p id="cove-cm-body" class="cove-cm-body"></p>' +
      '</div>';
    document.body.appendChild(modalEl);
    modalEl.querySelector('#cove-cm-close').addEventListener('click', () => modalEl.classList.remove('open'));
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) modalEl.classList.remove('open');
    });
    return modalEl;
  }

  function openCarouselStory(item) {
    const m = ensureCarouselModal();
    m.querySelector('#cove-cm-badge').textContent = item.badge || 'COVE CEBU CAFE';
    const img = m.querySelector('#cove-cm-img');
    img.src = item.img;
    img.alt = item.title;
    m.querySelector('#cove-cm-title').textContent = item.title;
    m.querySelector('#cove-cm-loc').textContent = item.location || '';
    m.querySelector('#cove-cm-body').textContent = item.summary || item.teaser || '';
    m.classList.add('open');
  }

  // =========================================================================
  // 3. EL FARM THREE.JS CURVED 3D WEBGL CAROUSEL ENGINE
  // =========================================================================
  function createLabelTexture(THREE, caption, subtitle) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Location/Badge eyebrow (Official Cove Mint-Blue)
    if (subtitle) {
      ctx.font = '600 22px "Poppins", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#56d4e4';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 10;
      ctx.fillText(String(subtitle).toUpperCase(), 38, canvas.height - 132);
    }

    ctx.font = '700 34px "Poppins", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 2;

    const words = String(caption || '').split(/\s+/);
    const maxW = 944;
    const lines = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (lines.length === 2) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < 2) lines.push(cur);

    const lineH = 44;
    const baseBottom = canvas.height - 38;
    for (let li = 0; li < lines.length; li++) {
      const y = baseBottom - (lines.length - 1 - li) * lineH;
      ctx.fillText(lines[li], 38, y);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  function mountCoveWebGLCarousel(hostId, posts, autoSpeed) {
    const hostEl = document.getElementById(hostId);
    if (!hostEl || !posts || posts.length === 0) return;

    const wrap = document.createElement('div');
    wrap.className = 'cove-toc-wrap';
    wrap.innerHTML =
      '<div class="cove-toc-stage" tabindex="0" role="region" aria-label="Interactive 3D Photo Carousel. Drag or scroll to browse; click any card for details."></div>' +
      '<div class="cove-toc-below">' +
        '<p class="cove-toc-desc"></p>' +
        '<div class="cove-toc-hud">Drag or swipe &bull; Click any photo to view story</div>' +
      '</div>';
    hostEl.innerHTML = '';
    hostEl.appendChild(wrap);

    const stageEl = wrap.querySelector('.cove-toc-stage');
    const descEl = wrap.querySelector('.cove-toc-desc');
    descEl.textContent = posts[0].teaser || posts[0].summary || '';

    // Graceful CSS fallback if WebGL is unavailable
    if (typeof window.THREE === 'undefined') return;
    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
    } catch {
      return;
    }

    const BASE_AUTO_SPEED = typeof autoSpeed === 'number' ? autoSpeed : 0.0038;
    renderer.setClearColor(0x000000, 0);
    stageEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 2, 0.1, 100);
    camera.position.set(-0.4, 0.1, 6.2);
    camera.lookAt(0.3, -0.05, 0);

    const vertexShader = [
      'varying vec2 vUv;',
      'varying float vSlope;',
      'varying float vDistX;',
      'uniform float uStepDepth;',
      'uniform float uTransitionStart;',
      'uniform float uTransitionEnd;',
      'void main() {',
      '  vUv = uv;',
      '  vec4 worldPosition = modelMatrix * vec4(position, 1.0);',
      '  float stepCurve = smoothstep(uTransitionStart, uTransitionEnd, worldPosition.x);',
      '  worldPosition.z += mix(uStepDepth * 0.45, -uStepDepth * 0.55, stepCurve);',
      '  vSlope = stepCurve * (1.0 - stepCurve) * 4.0;',
      '  vDistX = abs(worldPosition.x);',
      '  gl_Position = projectionMatrix * viewMatrix * worldPosition;',
      '}',
    ].join('\n');

    const fragmentShader = [
      'varying vec2 vUv;',
      'varying float vSlope;',
      'varying float vDistX;',
      'uniform sampler2D uTexture;',
      'uniform sampler2D uLabelTexture;',
      'uniform vec2 uMediaScale;',
      'uniform vec2 uMediaOffset;',
      'uniform float uEdgeStart;',
      'uniform float uEdgeEnd;',
      'float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {',
      '  return length(max(abs(centerPos) - size + radius, 0.0)) - radius;',
      '}',
      'void main() {',
      '  vec2 aspect = vec2(1.606, 1.0);',
      '  vec2 p = (vUv - 0.5) * aspect;',
      '  vec2 halfSize = 0.5 * aspect;',
      '  float dist = roundedBoxSDF(p, halfSize, 0.045);',
      '  float roundAlpha = 1.0 - smoothstep(-0.004, 0.004, dist);',
      '  if (roundAlpha < 0.01) discard;',
      '  vec2 coverUv = vUv * uMediaScale + uMediaOffset;',
      '  vec4 texColor = texture2D(uTexture, coverUv);',
      '  float bottomGrad = smoothstep(0.46, 0.0, vUv.y) * 0.88;',
      '  vec3 color = mix(texColor.rgb, vec3(0.0), bottomGrad);',
      '  vec4 labelColor = texture2D(uLabelTexture, vUv);',
      '  color = mix(color, labelColor.rgb, labelColor.a);',
      '  float lighting = 1.0 - (vSlope * 0.22);',
      '  float edgeAlpha = 1.0 - smoothstep(uEdgeStart, uEdgeEnd, vDistX);',
      '  gl_FragColor = vec4(color * lighting, roundAlpha * edgeAlpha);',
      '}',
    ].join('\n');

    const cardWidth = 5.3;
    const cardHeight = 3.3;
    const cardRatio = cardWidth / cardHeight;
    const cardGap = 0.28;
    const totalCardStep = cardWidth + cardGap;

    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 40, 1);
    const repeatTimes = posts.length < 5 ? 3 : 2;
    const items = [];
    for (let r = 0; r < repeatTimes; r++) {
      for (let k = 0; k < posts.length; k++) items.push({ post: posts[k], origIdx: k });
    }
    const totalWidth = items.length * totalCardStep;
    const meshes = [];
    const texLoader = new THREE.TextureLoader();

    function computeCoverTransform(mediaW, mediaH, scaleVec, offsetVec, focalY) {
      if (!mediaW || !mediaH) return;
      const mediaRatio = mediaW / mediaH;
      if (mediaRatio > cardRatio) {
        const scaleX = cardRatio / mediaRatio;
        scaleVec.set(scaleX, 1.0);
        offsetVec.set((1.0 - scaleX) * 0.5, 0.0);
      } else {
        const scaleY = mediaRatio / cardRatio;
        const fy = typeof focalY === 'number' ? focalY : 0.65;
        scaleVec.set(1.0, scaleY);
        offsetVec.set(0.0, (1.0 - scaleY) * fy);
      }
    }

    const mediaCache = new Map();
    function getMediaEntry(post) {
      const key = post.img + '||' + post.title;
      if (mediaCache.has(key)) return mediaCache.get(key);
      const labelTex = createLabelTexture(THREE, post.title, post.location || post.badge);
      labelTex.anisotropy = 8;
      const entry = {
        texture: null,
        labelTexture: labelTex,
        scale: new THREE.Vector2(1, 1),
        offset: new THREE.Vector2(0, 0),
      };
      const tex = texLoader.load(post.img, (loaded) => {
        if (loaded && loaded.image) {
          computeCoverTransform(loaded.image.width, loaded.image.height, entry.scale, entry.offset, post.focalY);
        }
      });
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = 8;
      entry.texture = tex;
      mediaCache.set(key, entry);
      return entry;
    }

    let edgeStart = 8.4;
    let edgeEnd = 12.2;
    let edgeCull = 14.5;

    items.forEach(({ post, origIdx }) => {
      const mediaEntry = getMediaEntry(post);
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        uniforms: {
          uTexture: { value: mediaEntry.texture },
          uLabelTexture: { value: mediaEntry.labelTexture },
          uMediaScale: { value: mediaEntry.scale },
          uMediaOffset: { value: mediaEntry.offset },
          uStepDepth: { value: 1.55 },
          uTransitionStart: { value: -1.4 },
          uTransitionEnd: { value: 2.3 },
          uEdgeStart: { value: edgeStart },
          uEdgeEnd: { value: edgeEnd },
        },
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { origIdx, post };
      scene.add(mesh);
      meshes.push(mesh);
    });

    let scrollTarget = 0;
    let scrollCurrent = 0;
    let autoScrollSpeed = BASE_AUTO_SPEED;
    let resumeTimer = null;
    let isDragging = false;
    let dragStartX = 0;
    let lastX = 0;
    let hasMoved = false;
    let activeIdx = 0;

    function pauseAuto() {
      autoScrollSpeed = 0;
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        if (!isDragging) autoScrollSpeed = BASE_AUTO_SPEED;
      }, 3200);
    }

    function resize() {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || 390;
      const aspect = w / Math.max(h, 1);
      const camZ = aspect >= 1.8 ? 5.75 : aspect >= 1.2 ? 6.55 : Math.min(10.2, 6.55 * Math.pow(1.2 / Math.max(aspect, 0.55), 0.52));
      camera.position.set(-0.4, 0.1, camZ);
      camera.lookAt(0.3, -0.05, 0);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

      const halfWorldW = camZ * Math.tan((21 * Math.PI) / 180) * aspect;
      edgeStart = Math.max(6.8, halfWorldW * 0.9);
      edgeEnd = Math.max(10.8, halfWorldW * 1.24);
      edgeCull = Math.max(13.5, halfWorldW + cardWidth + 1.5);
      meshes.forEach((m) => {
        m.material.uniforms.uEdgeStart.value = edgeStart;
        m.material.uniforms.uEdgeEnd.value = edgeEnd;
      });
    }

    stageEl.addEventListener('pointerdown', (e) => {
      isDragging = true;
      hasMoved = false;
      dragStartX = e.clientX;
      lastX = e.clientX;
      pauseAuto();
      stageEl.setPointerCapture?.(e.pointerId);
    });
    stageEl.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(e.clientX - dragStartX) > 6) hasMoved = true;
      scrollTarget -= dx * 0.015;
      lastX = e.clientX;
    });
    stageEl.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      stageEl.releasePointerCapture?.(e.pointerId);
      if (!hasMoved) {
        // Pick clicked card via raycaster
        const rect = stageEl.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        const rc = new THREE.Raycaster();
        rc.setFromCamera(ndc, camera);
        const hits = rc.intersectObjects(meshes, false);
        const hitPost = hits.length > 0 ? hits[0].object.userData.post : posts[activeIdx];
        if (hitPost) openCarouselStory(hitPost);
      }
    });
    stageEl.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          scrollTarget += e.deltaX * 0.008;
          pauseAuto();
        }
      },
      { passive: false }
    );

    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);
    resize();

    function animate() {
      requestAnimationFrame(animate);
      scrollTarget += autoScrollSpeed;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.085;

      let closestDist = Infinity;
      let closestOrig = activeIdx;
      for (let i = 0; i < meshes.length; i++) {
        const mesh = meshes[i];
        let x = ((i * totalCardStep - scrollCurrent) % totalWidth + totalWidth) % totalWidth;
        if (x > totalWidth * 0.5) x -= totalWidth;
        mesh.position.x = x;
        mesh.visible = Math.abs(x) < edgeCull;
        const distCenter = Math.abs(x + 0.5);
        if (distCenter < closestDist) {
          closestDist = distCenter;
          closestOrig = mesh.userData.origIdx;
        }
      }
      if (closestOrig !== activeIdx) {
        activeIdx = closestOrig;
        const p = posts[activeIdx];
        if (p) descEl.textContent = p.teaser || p.summary || '';
      }
      renderer.render(scene, camera);
    }
    animate();
  }

  // Expose initializer for Home & Blog carousels
  window.CoveMotion = {
    initWoodenLogoHero,
    mountCoveWebGLCarousel,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWoodenLogoHero);
  } else {
    initWoodenLogoHero();
  }
})();
