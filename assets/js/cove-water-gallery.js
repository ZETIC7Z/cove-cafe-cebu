/* ============================================================================
   Cove Cebu Cafe — WebGL 2 Wavy Water Glassy Gallery
   Ported verbatim from CodePen "Wavy Water Gallery" (ol-ivier)
   Scoped cleanly inside #cove-water-team-stage with 100% uncropped native-aspect
   portraits so Chef Reeves' and every crew member's face is completely visible!
   ============================================================================ */
(function () {
  'use strict';

  const TEAM_GALLERY_ITEMS = [
    {
      title: 'Chef Reeves & Our Culinary Crew — Together Behind Every Dish',
      url: './assets/images/cove/chef-crew-full.jpg',
      aspect: 0.67,
    },
    {
      title: 'Chef Reeves — Founder & Executive Chef · Punta Princesa, Cebu',
      url: './assets/images/cove/chef-reeves.jpg',
      aspect: 0.67,
    },
    {
      title: 'Our Culinary Crew — Behind Every 2026 Bento Box & Event Buffet',
      url: './assets/images/cove/chef-team.jpg',
      aspect: 0.67,
    },
    {
      title: 'Artisanal Grazing Tables, Canapes & Cove Cafe Catering Spreads',
      url: './assets/images/cove/contact-catering.jpg',
      aspect: 1.0,
    },
    {
      title: '2026 Corporate Bento Box Meals — Prepared Fresh Daily',
      url: './assets/images/cove/team/chef-fb-2.jpg',
      aspect: 1.33,
    },
    {
      title: 'ETH63 Networking Mixer — Live Pica-Pica Buffet at Enspace Cebu',
      url: './assets/images/cove/events/event-fb-1.jpg',
      aspect: 1.33,
    },
    {
      title: 'Signature Party Skewers & Savory Finger Foods',
      url: './assets/images/cove/team/chef-fb-3.jpg',
      aspect: 1.33,
    },
    {
      title: 'DOHE All Aboard — Startup Session Nights Event Catering',
      url: './assets/images/cove/events/event-fb-2.jpg',
      aspect: 1.33,
    },
    {
      title: 'Artisan Bite-Sized Canapes for Cebu Exhibitions & Workshops',
      url: './assets/images/cove/team/chef-fb-4.jpg',
      aspect: 1.33,
    },
  ];

  const TRAIL_COUNT = 6;

  const ribbonCurveGLSL = `
  float evalRibbonZ(float x, float amp, float freq) {
      return amp * (sin(freq * x) + 0.16 * sin(2.0 * freq * x));
  }
  float evalRibbonDzDx(float x, float amp, float freq) {
      return amp * freq * (cos(freq * x) + 0.32 * cos(2.0 * freq * x));
  }
  `;

  const waterWaveGLSL = `
  ${ribbonCurveGLSL}

  float sampleWaterHeight(
      vec2 xz,
      float time,
      float energy,
      float amp,
      float freq,
      float scrollPhase,
      float scrollDir,
      vec4 trail[${TRAIL_COUNT}]
  ) {
      float ribbonZ = evalRibbonZ(xz.x, amp, freq);
      float distToRibbon = abs(xz.y - ribbonZ);

      float wakeBand = exp(-distToRibbon * 1.15) * smoothstep(7.2, 3.2, abs(xz.x));
      float wakePhase = distToRibbon * 16.0 - time * 5.2 + xz.x * scrollDir * 4.5 - scrollPhase * 1.4;
      float wakeWave = sin(wakePhase) * exp(-distToRibbon * 0.65);
      float capillary = sin(distToRibbon * 34.0 - time * 8.5 - scrollPhase * 2.2) * exp(-distToRibbon * 2.4);

      vec2 p1 = mat2(0.80, -0.60, 0.60, 0.80) * xz;
      vec2 p2 = mat2(0.36, 0.93, -0.93, 0.36) * xz;

      float w1 = sin(p1.x * 4.2 + p1.y * 2.7 - time * 1.65 - scrollPhase * 0.65);
      float w2 = cos(p2.x * 7.8 - p2.y * 5.4 + time * 2.35 + scrollPhase * 0.95);

      float calmWaves = (w1 * 0.55 + w2 * 0.45) * 0.0014;
      float scrollRipples = (wakeWave * 0.52 + capillary * 0.30 + w2 * 0.35)
                          * energy * (0.35 + 0.95 * wakeBand) * 0.012;

      float pointerRipples = 0.0;
      float warpTimeSin = sin(time * 1.4);
      for (int i = 0; i < ${TRAIL_COUNT}; i++) {
          float nodeEnergy = trail[i].z;
          float age = time - trail[i].w;
          if (nodeEnergy <= 0.005 || age < 0.0 || age > 5.5) continue;

          vec2 delta = xz - trail[i].xy;
          if (dot(delta, delta) > 25.0) continue;

          vec2 p = mat2(0.866, -0.500, 0.500, 0.866) * delta;
          p.x *= 0.52;
          p.y *= 0.32;

          float r2 = dot(p, p);
          float d = sqrt(r2);
          float warp = 1.0 + 0.14 * (p.x * p.y) / (r2 + 0.04) * warpTimeSin;
          float dw = d * warp;

          float frontDiff = (dw - age * 2.1) * 1.15;
          float packet = exp(-(frontDiff * frontDiff)) + exp(-dw * 1.25) * 0.48;
          float primaryRing = sin(dw * 16.0 - age * 12.0);
          float harmonicRing = sin(dw * 27.0 - age * 18.0) * 0.28;

          pointerRipples += (primaryRing + harmonicRing) * packet * nodeEnergy;
      }
      return calmWaves + scrollRipples + pointerRipples * 0.014;
  }

  vec3 computeWaterNormal(
      vec2 xz,
      float time,
      float energy,
      float amp,
      float freq,
      float scrollPhase,
      float scrollDir,
      vec4 trail[${TRAIL_COUNT}]
  ) {
      float eps = 0.032;
      float hC = sampleWaterHeight(xz, time, energy, amp, freq, scrollPhase, scrollDir, trail);
      float hX = sampleWaterHeight(xz + vec2(eps, 0.0), time, energy, amp, freq, scrollPhase, scrollDir, trail);
      float hZ = sampleWaterHeight(xz + vec2(0.0, eps), time, energy, amp, freq, scrollPhase, scrollDir, trail);

      return normalize(vec3(hC - hX, eps, hC - hZ));
  }
  `;

  const cardVS = `#version 300 es
  layout(location = 0) in vec3 aPosition;
  layout(location = 1) in vec2 aTexCoord;

  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform float uArcCenter;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uOffsetY;
  uniform float uAmp;
  uniform float uFreq;
  uniform float uFocusBlend;
  uniform float uFullWidth;
  uniform float uFullHeight;

  out vec2 vTexCoord;
  out vec3 vLocalPos;
  out float vWorldX;
  out float vWorldZ;
  out float vSlope;

  ${ribbonCurveGLSL}

  float arcLengthToX(float targetS) {
      float signS = sign(targetS);
      float absS = abs(targetS);
      float x = 0.0;
      float s = 0.0;
      const int STEPS = 32;
      float dx = absS / float(STEPS);

      for (int i = 0; i < STEPS; i++) {
          float midX = (x + dx * 0.5) * signS;
          float dzdx = evalRibbonDzDx(midX, uAmp, uFreq);
          float ds = sqrt(1.0 + dzdx * dzdx) * dx;
          if (s + ds >= absS) {
              x += (absS - s) / sqrt(1.0 + dzdx * dzdx);
              break;
          }
          s += ds;
          x += dx;
      }
      return x * signS;
  }

  void main() {
      vLocalPos = aPosition;
      vTexCoord = aTexCoord;

      float arcPos = uArcCenter + aPosition.x * uWidth;
      float x = arcLengthToX(arcPos);
      float z = evalRibbonZ(x, uAmp, uFreq);
      vec3 ribbonPos = vec3(x, aPosition.y * uHeight + uOffsetY, z);

      vec3 fullPos = vec3(
          aPosition.x * uFullWidth,
          aPosition.y * uFullHeight + uOffsetY,
          0.15
      );

      vec3 finalPos = mix(ribbonPos, fullPos, uFocusBlend);

      vWorldX = mix(x, 0.0, uFocusBlend);
      vWorldZ = mix(z, 0.15, uFocusBlend);
      vSlope = mix(evalRibbonDzDx(x, uAmp, uFreq), 0.0, uFocusBlend);

      gl_Position = uProjection * uView * vec4(finalPos, 1.0);
  }`;

  const cardFS = `#version 300 es
  precision highp float;

  in vec2 vTexCoord;
  in vec3 vLocalPos;
  in float vWorldX;
  in float vWorldZ;
  in float vSlope;

  uniform sampler2D uTexture;
  uniform float uIsReflection;
  uniform float uOpacity;
  uniform float uAspect;
  uniform float uFocusBlend;
  uniform float uTime;
  uniform float uRippleEnergy;
  uniform float uScrollPhase;
  uniform float uScrollDir;
  uniform float uAmp;
  uniform float uFreq;
  uniform vec4 uTrail[${TRAIL_COUNT}];
  uniform float uMouseEnergy;

  out vec4 fragColor;

  ${waterWaveGLSL}

  void main() {
      float edgeFade = 1.0 - smoothstep(4.2, 6.4, abs(vWorldX));
      float finalAlpha = uOpacity * edgeFade;
      if (finalAlpha <= 0.001) discard;

      float borderScale = mix(0.010, 0.004, uFocusBlend);
      vec2 borderSize = vec2(borderScale / max(uAspect, 0.5), borderScale);
      float borderX = smoothstep(0.0, borderSize.x, vTexCoord.x) * smoothstep(0.0, borderSize.x, 1.0 - vTexCoord.x);
      float borderTop = smoothstep(0.0, borderSize.y, vTexCoord.y);
      float borderMask = borderX * borderTop;

      float normalZ = 1.0 / sqrt(1.0 + vSlope * vSlope);
      float normalX = -vSlope * normalZ;
      float shade = mix(0.90 + 0.10 * clamp(normalZ * 0.9 - normalX * 0.35, 0.0, 1.0), 1.0, uFocusBlend);

      if (uIsReflection > 0.5) {
          float depth = clamp(vLocalPos.y, 0.0, 1.0);
          float baseRefl = mix(0.70, 0.76, uFocusBlend);
          float reflectionAlpha = pow(max(1.0 - depth, 0.0001), 1.6) * baseRefl;
          float outAlpha = reflectionAlpha * finalAlpha;
          if (outAlpha <= 0.002) discard;

          vec2 waterXZ = vec2(vWorldX, vWorldZ + depth * 1.85);
          vec3 waterNormal = computeWaterNormal(
              waterXZ, uTime, uRippleEnergy, uAmp, uFreq, uScrollPhase, uScrollDir, uTrail
          );

          float waveSlope = length(waterNormal.xz);
          float refractStrength = (0.12 + depth * 0.85) * (0.40 + uRippleEnergy * 1.05) + waveSlope * 0.24;
          vec2 distUV = clamp(vTexCoord + waterNormal.xz * refractStrength, vec2(0.002), vec2(0.998));

          float blurLod = depth * (1.7 + uRippleEnergy * 1.8 + waveSlope * 1.4);
          vec4 texColor = textureLod(uTexture, distUV, blurLod);

          vec3 waterTint = mix(vec3(0.88, 0.94, 1.0), vec3(0.72, 0.84, 0.96), depth);
          vec3 lightDir = normalize(vec3(0.15, 0.82, 0.55));
          float spec = pow(max(dot(waterNormal, lightDir), 0.0001), 36.0);
          float waveCrest = spec * (0.14 + max(uRippleEnergy, uMouseEnergy) * 0.48) * (1.0 - depth * 0.4) * smoothstep(0.0, 0.06, depth);

          vec3 finalColor = mix(vec3(0.76, 0.82, 0.88), texColor.rgb, borderMask) * shade * waterTint
                          + vec3(0.86, 0.94, 1.0) * waveCrest;

          fragColor = vec4(finalColor * reflectionAlpha, outAlpha);
      } else {
          vec4 texColor = texture(uTexture, vTexCoord);
          vec3 finalColor = mix(vec3(0.92), texColor.rgb, borderMask) * shade;
          fragColor = vec4(finalColor, finalAlpha);
      }
  }`;

  const floorVS = `#version 300 es
  layout(location = 0) in vec3 aPosition;
  uniform mat4 uProjection;
  uniform mat4 uView;
  out vec3 vWorldPos;

  void main() {
      vWorldPos = aPosition;
      gl_Position = uProjection * uView * vec4(aPosition, 1.0);
  }`;

  const floorFS = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  uniform vec3 uCamPos;
  uniform vec3 uLightPos;
  uniform float uTime;
  uniform float uRippleEnergy;
  uniform float uAmp;
  uniform float uFreq;
  uniform float uScrollPhase;
  uniform float uScrollDir;
  uniform vec4 uTrail[${TRAIL_COUNT}];
  uniform float uMouseEnergy;

  out vec4 fragColor;

  ${waterWaveGLSL}

  void main() {
      vec3 N = computeWaterNormal(
          vWorldPos.xz, uTime, uRippleEnergy, uAmp, uFreq, uScrollPhase, uScrollDir, uTrail
      );
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 L = normalize(uLightPos - vWorldPos);
      vec3 H = normalize(L + V);
      float NdotH = max(dot(N, H), 0.0001);

      float slopeMag = length(N.xz);
      float specularCrests = pow(NdotH, 86.0) * (0.04 + max(uRippleEnergy, uMouseEnergy) * 0.48);
      float causticGlow = smoothstep(0.022, 0.28, slopeMag) * 0.13;

      // Deep glassy obsidian-sapphire cove water that blends cleanly with #050608
      vec3 baseColor = vec3(0.045, 0.075, 0.125);
      vec3 crestHighlight = vec3(0.80, 0.92, 1.0);
      vec3 troughShadow = vec3(0.020, 0.036, 0.064);

      float waveTilt = clamp(N.z * 1.6 - N.x * 0.8, -1.0, 1.0);
      vec3 waterColor = mix(baseColor, crestHighlight, max(0.0, waveTilt) * 0.11);
      waterColor = mix(waterColor, troughShadow, max(0.0, -waveTilt) * 0.22);
      waterColor += crestHighlight * (specularCrests + causticGlow);

      fragColor = vec4(waterColor, 1.0);
  }`;

  function createProgram(gl, vsSource, fsSource) {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      console.error('Water VS Error:', gl.getShaderInfoLog(vs));
      return null;
    }
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      console.error('Water FS Error:', gl.getShaderInfoLog(fs));
      return null;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Water Link Error:', gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  function perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function lookAt(eye, center, up) {
    let z0 = eye[0] - center[0], z1 = eye[1] - center[1], z2 = eye[2] - center[2];
    let len = 1 / Math.hypot(z0, z1, z2);
    z0 *= len; z1 *= len; z2 *= len;

    let x0 = up[1] * z2 - up[2] * z1;
    let x1 = up[2] * z0 - up[0] * z2;
    let x2 = up[0] * z1 - up[1] * z0;
    len = Math.hypot(x0, x1, x2);
    if (!len) { x0 = 0; x1 = 0; x2 = 0; } else { len = 1 / len; x0 *= len; x1 *= len; x2 *= len; }

    const y0 = z1 * x2 - z2 * x1;
    const y1 = z2 * x0 - z0 * x2;
    const y2 = z0 * x1 - z1 * x0;

    return new Float32Array([
      x0, y0, z0, 0,
      x1, y1, z1, 0,
      x2, y2, z2, 0,
      -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]),
      -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]),
      -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]),
      1,
    ]);
  }

  function initWaterGallery() {
    const stage = document.getElementById('cove-water-team-stage');
    const canvas = document.getElementById('cove-water-glcanvas');
    const titleEl = document.getElementById('cove-water-title');
    const hintEl = document.getElementById('cove-water-hint');
    const closeBtn = document.getElementById('cove-water-close');
    const prevBtn = document.getElementById('cove-water-prev');
    const nextBtn = document.getElementById('cove-water-next');
    if (!stage || !canvas) return;

    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) return;

    const cardProgram = createProgram(gl, cardVS, cardFS);
    const floorProgram = createProgram(gl, floorVS, floorFS);
    if (!cardProgram || !floorProgram) return;

    const floorLocs = {
      projection: gl.getUniformLocation(floorProgram, 'uProjection'),
      view: gl.getUniformLocation(floorProgram, 'uView'),
      camPos: gl.getUniformLocation(floorProgram, 'uCamPos'),
      lightPos: gl.getUniformLocation(floorProgram, 'uLightPos'),
      time: gl.getUniformLocation(floorProgram, 'uTime'),
      rippleEnergy: gl.getUniformLocation(floorProgram, 'uRippleEnergy'),
      amp: gl.getUniformLocation(floorProgram, 'uAmp'),
      freq: gl.getUniformLocation(floorProgram, 'uFreq'),
      scrollPhase: gl.getUniformLocation(floorProgram, 'uScrollPhase'),
      scrollDir: gl.getUniformLocation(floorProgram, 'uScrollDir'),
      trail: gl.getUniformLocation(floorProgram, 'uTrail'),
      mouseEnergy: gl.getUniformLocation(floorProgram, 'uMouseEnergy'),
    };

    const cardLocs = {
      projection: gl.getUniformLocation(cardProgram, 'uProjection'),
      view: gl.getUniformLocation(cardProgram, 'uView'),
      arcCenter: gl.getUniformLocation(cardProgram, 'uArcCenter'),
      width: gl.getUniformLocation(cardProgram, 'uWidth'),
      height: gl.getUniformLocation(cardProgram, 'uHeight'),
      offsetY: gl.getUniformLocation(cardProgram, 'uOffsetY'),
      amp: gl.getUniformLocation(cardProgram, 'uAmp'),
      freq: gl.getUniformLocation(cardProgram, 'uFreq'),
      isReflection: gl.getUniformLocation(cardProgram, 'uIsReflection'),
      opacity: gl.getUniformLocation(cardProgram, 'uOpacity'),
      aspect: gl.getUniformLocation(cardProgram, 'uAspect'),
      focusBlend: gl.getUniformLocation(cardProgram, 'uFocusBlend'),
      fullWidth: gl.getUniformLocation(cardProgram, 'uFullWidth'),
      fullHeight: gl.getUniformLocation(cardProgram, 'uFullHeight'),
      time: gl.getUniformLocation(cardProgram, 'uTime'),
      rippleEnergy: gl.getUniformLocation(cardProgram, 'uRippleEnergy'),
      scrollPhase: gl.getUniformLocation(cardProgram, 'uScrollPhase'),
      scrollDir: gl.getUniformLocation(cardProgram, 'uScrollDir'),
      trail: gl.getUniformLocation(cardProgram, 'uTrail'),
      mouseEnergy: gl.getUniformLocation(cardProgram, 'uMouseEnergy'),
    };

    const cardVAO = gl.createVertexArray();
    gl.bindVertexArray(cardVAO);
    const SEGMENTS = 40;
    const vertices = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      const u = i / SEGMENTS;
      const x = u - 0.5;
      vertices.push(x, 0.0, 0.0, u, 1.0);
      vertices.push(x, 1.0, 0.0, u, 0.0);
    }
    const cardVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cardVBO);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    const vertexCount = (SEGMENTS + 1) * 2;

    const floorVAO = gl.createVertexArray();
    gl.bindVertexArray(floorVAO);
    const floorVBO = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, floorVBO);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -350.0, 0.0, -350.0,
         350.0, 0.0, -350.0,
        -350.0, 0.0,  350.0,
         350.0, 0.0,  350.0,
      ]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);

    const textures = TEAM_GALLERY_ITEMS.map((item) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([14, 22, 36, 255]));
      const img = new Image();
      img.src = item.url;
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          // Exact native aspect ratio guarantees 100% uncropped faces for Chef Reeves & Team!
          item.aspect = img.naturalWidth / img.naturalHeight;
        }
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      };
      return tex;
    });

    const CARD_HEIGHT = 2.28;
    const GAP = 0.42;
    const S_AMPLITUDE = 0.72;
    const S_FREQUENCY = 0.50;

    function getRibbonLayout() {
      let cursor = 0;
      const centers = [];
      for (let i = 0; i < TEAM_GALLERY_ITEMS.length; i++) {
        const width = CARD_HEIGHT * TEAM_GALLERY_ITEMS[i].aspect;
        if (i === 0) {
          centers.push(0);
          cursor = width / 2 + GAP;
        } else {
          centers.push(cursor + width / 2);
          cursor += width + GAP;
        }
      }
      const firstWidth = CARD_HEIGHT * TEAM_GALLERY_ITEMS[0].aspect;
      return { centers, totalLength: cursor + firstWidth / 2 };
    }

    function evalXZFromArc(arcS) {
      const signS = Math.sign(arcS);
      const absS = Math.abs(arcS);
      let x = 0;
      let s = 0;
      const steps = 20;
      const dx = absS / steps;
      for (let i = 0; i < steps; i++) {
        const midX = (x + dx * 0.5) * signS;
        const dzdx = S_AMPLITUDE * S_FREQUENCY * (Math.cos(S_FREQUENCY * midX) + 0.32 * Math.cos(2.0 * S_FREQUENCY * midX));
        const ds = Math.sqrt(1 + dzdx * dzdx) * dx;
        if (s + ds >= absS) {
          x += (absS - s) / Math.sqrt(1 + dzdx * dzdx);
          break;
        }
        s += ds;
        x += dx;
      }
      x *= signS;
      return {
        x,
        z: S_AMPLITUDE * (Math.sin(S_FREQUENCY * x) + 0.16 * Math.sin(2.0 * S_FREQUENCY * x)),
      };
    }

    function projectToStage(point, viewMatrix, projMatrix, stageW, stageH) {
      const vx = viewMatrix[0] * point[0] + viewMatrix[4] * point[1] + viewMatrix[8] * point[2] + viewMatrix[12];
      const vy = viewMatrix[1] * point[0] + viewMatrix[5] * point[1] + viewMatrix[9] * point[2] + viewMatrix[13];
      const vz = viewMatrix[2] * point[0] + viewMatrix[6] * point[1] + viewMatrix[10] * point[2] + viewMatrix[14];
      const vw = viewMatrix[3] * point[0] + viewMatrix[7] * point[1] + viewMatrix[11] * point[2] + viewMatrix[15];

      const cx = projMatrix[0] * vx + projMatrix[4] * vy + projMatrix[8] * vz + projMatrix[12] * vw;
      const cy = projMatrix[1] * vx + projMatrix[5] * vy + projMatrix[9] * vz + projMatrix[13] * vw;
      const cw = projMatrix[3] * vx + projMatrix[7] * vy + projMatrix[11] * vz + projMatrix[15] * vw;
      const safeW = Math.abs(cw) < 1e-6 ? 1e-6 : cw;
      return {
        x: ((cx / safeW) * 0.5 + 0.5) * stageW,
        y: (-(cy / safeW) * 0.5 + 0.5) * stageH,
      };
    }

    function raycastToWaterPlane(ndcX, ndcY, eye, center, up, fov, aspect) {
      let z0 = eye[0] - center[0], z1 = eye[1] - center[1], z2 = eye[2] - center[2];
      let len = 1 / Math.hypot(z0, z1, z2);
      z0 *= len; z1 *= len; z2 *= len;
      let x0 = up[1] * z2 - up[2] * z1;
      let x1 = up[2] * z0 - up[0] * z2;
      let x2 = up[0] * z1 - up[1] * z0;
      len = 1 / Math.hypot(x0, x1, x2);
      x0 *= len; x1 *= len; x2 *= len;
      const y0 = z1 * x2 - z2 * x1;
      const y1 = z2 * x0 - z0 * x2;
      const y2 = z0 * x1 - z1 * x0;

      const tanHalfFov = Math.tan(fov * 0.5);
      const sx = ndcX * aspect * tanHalfFov;
      const sy = -ndcY * tanHalfFov;
      const dirX = x0 * sx + y0 * sy - z0;
      const dirY = x1 * sx + y1 * sy - z1;
      const dirZ = x2 * sx + y2 * sy - z2;
      if (dirY >= -0.015) return null;
      const t = -eye[1] / dirY;
      if (t < 0 || t > 45) return null;
      return { x: eye[0] + dirX * t, z: eye[2] + dirZ * t };
    }

    let targetIndex = 0.28; // Frames Chef Reeves + 3-person Culinary Crew prominently side-by-side!
    let currentIndex = 0.28;
    let prevIndex = 0.28;
    let rippleEnergy = 0.22;
    let scrollPhase = 0;
    let scrollDir = 1.0;
    let activeDisplayIndex = 0;
    let focusedIndex = null;
    const focusBlends = TEAM_GALLERY_ITEMS.map(() => 0);
    let globalFocusBlend = 0;
    let latestCardsBounds = [];
    let waterlineLocalY = 300;
    let isDragging = false;
    let lastClientX = 0;
    let dragDistance = 0;
    let velocity = 0;
    let mouseX = 0, mouseY = 0;
    let lastLocalY = null;
    let isVisible = true;

    const trailData = new Float32Array(TRAIL_COUNT * 4);
    let trailWriteIndex = 0;
    let lastSpawnX = null;
    let lastSpawnZ = null;
    let pendingSplashImpulse = 0;

    function spawnRippleNode(x, z, energy, timeSec) {
      const offset = trailWriteIndex * 4;
      trailData[offset] = x;
      trailData[offset + 1] = z;
      trailData[offset + 2] = Math.min(0.85, energy);
      trailData[offset + 3] = timeSec;
      trailWriteIndex = (trailWriteIndex + 1) % TRAIL_COUNT;
      lastSpawnX = x;
      lastSpawnZ = z;
    }

    function updateTitle(idx, force) {
      if (!titleEl || focusedIndex !== null) return;
      const total = TEAM_GALLERY_ITEMS.length;
      const norm = ((Math.round(idx) % total) + total) % total;
      if (norm !== activeDisplayIndex || force) {
        activeDisplayIndex = norm;
        titleEl.textContent = TEAM_GALLERY_ITEMS[activeDisplayIndex].title;
      }
    }

    function setFocusMode(idx) {
      focusedIndex = idx;
      rippleEnergy = Math.min(1.0, rippleEnergy + 0.42);
      if (focusedIndex !== null) {
        if (closeBtn) closeBtn.classList.add('visible');
        canvas.style.cursor = 'zoom-out';
        if (titleEl) titleEl.textContent = TEAM_GALLERY_ITEMS[focusedIndex].title;
        if (hintEl) hintEl.textContent = 'Click photo or Close to return • Move over water for ripples';
      } else {
        if (closeBtn) closeBtn.classList.remove('visible');
        canvas.style.cursor = 'grab';
        if (hintEl) hintEl.textContent = 'Drag or click arrows to glide • Click any portrait to enlarge • Hover water for ripples';
        updateTitle(targetIndex, true);
      }
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setFocusMode(null);
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (focusedIndex !== null) {
          setFocusMode((focusedIndex - 1 + TEAM_GALLERY_ITEMS.length) % TEAM_GALLERY_ITEMS.length);
        } else {
          targetIndex = Math.round(targetIndex) - 1;
          updateTitle(targetIndex, true);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (focusedIndex !== null) {
          setFocusMode((focusedIndex + 1) % TEAM_GALLERY_ITEMS.length);
        } else {
          targetIndex = Math.round(targetIndex) + 1;
          updateTitle(targetIndex, true);
        }
      });
    }

    function getLocalCoords(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        w: Math.max(rect.width, 1),
        h: Math.max(rect.height, 1),
      };
    }

    function findClickedCard(localX, localY) {
      const sorted = [...latestCardsBounds].sort((a, b) => b.sortKey - a.sortKey);
      for (const box of sorted) {
        if (localX >= box.minX && localX <= box.maxX && localY >= box.minY && localY <= box.maxY) {
          return box.index;
        }
      }
      return null;
    }

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      lastClientX = e.clientX;
      dragDistance = 0;
      velocity = 0;
      const loc = getLocalCoords(e.clientX, e.clientY);
      lastLocalY = loc.y;
      mouseX = (loc.x / loc.w - 0.5) * 2;
      mouseY = (loc.y / loc.h - 0.5) * 2;
      if (loc.y >= waterlineLocalY - 8) {
        pendingSplashImpulse = 0.78;
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const loc = getLocalCoords(e.clientX, e.clientY);
      lastLocalY = loc.y;
      mouseX = (loc.x / loc.w - 0.5) * 2;
      mouseY = (loc.y / loc.h - 0.5) * 2;

      if (!isDragging || focusedIndex !== null) return;
      const dx = e.clientX - lastClientX;
      dragDistance += Math.abs(dx);
      lastClientX = e.clientX;
      const move = (-dx * 2.3) / Math.min(loc.w, 1000);
      targetIndex += move;
      velocity = move;
      updateTitle(targetIndex);
    });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const loc = getLocalCoords(e.clientX, e.clientY);
      if (dragDistance < 6) {
        const hitIdx = findClickedCard(loc.x, loc.y);
        if (focusedIndex !== null) {
          if (hitIdx === focusedIndex || loc.y < waterlineLocalY - 8) setFocusMode(null);
        } else if (hitIdx !== null) {
          setFocusMode(hitIdx);
        }
        return;
      }
      if (focusedIndex === null) {
        targetIndex = Math.round(targetIndex + velocity * 5);
        updateTitle(targetIndex);
      }
    });

    canvas.addEventListener('pointerleave', () => {
      lastLocalY = null;
    });

    // Horizontal trackpad swipe without hijacking vertical page scroll
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
          e.preventDefault();
          if (focusedIndex !== null) return;
          targetIndex += e.deltaX * 0.0022;
          updateTitle(targetIndex);
        }
      },
      { passive: false }
    );

    let responsiveCamZ = 5.25;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || 680;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const aspect = w / Math.max(h, 1);
      responsiveCamZ = aspect < 0.8 ? 7.8 : aspect < 1.4 ? 6.0 : 5.2;
    }
    window.addEventListener('resize', resize);
    resize();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0].isIntersecting;
        },
        { rootMargin: '120px' }
      );
      io.observe(stage);
    }

    let startTime = null;
    let lastFrameNow = null;
    function render(now) {
      requestAnimationFrame(render);
      if (document.hidden || !isVisible) {
        lastFrameNow = now;
        return;
      }

      if (startTime === null) startTime = now;
      const dt = lastFrameNow === null ? 0.016 : Math.min(0.05, Math.max(0.001, (now - lastFrameNow) * 0.001));
      lastFrameNow = now;
      const timeSec = Math.max(0, (now - startTime) * 0.001);

      // Smooth continuous auto-slide when not dragging or zoomed in (matches previous carousel glide!)
      if (!isDragging && focusedIndex === null) {
        targetIndex += dt * 0.22;
        updateTitle(targetIndex);
      }

      const ease = isDragging ? 0.22 : 0.085;
      currentIndex += (targetIndex - currentIndex) * ease;
      const deltaIndex = currentIndex - prevIndex;
      prevIndex = currentIndex;
      scrollPhase += deltaIndex * 3.8;

      if (Math.abs(deltaIndex) > 0.0002) {
        scrollDir += (Math.sign(deltaIndex) - scrollDir) * 0.15;
      }

      const instantSpeed = Math.min(1.0, Math.abs(deltaIndex) * 28.0);
      if (instantSpeed > rippleEnergy) {
        rippleEnergy += (instantSpeed - rippleEnergy) * 0.32;
      } else {
        rippleEnergy = Math.max(0.18, rippleEnergy * 0.978);
      }

      const targetGlobalFocus = focusedIndex !== null ? 1.0 : 0.0;
      globalFocusBlend += (targetGlobalFocus - globalFocusBlend) * 0.09;
      for (let i = 0; i < TEAM_GALLERY_ITEMS.length; i++) {
        focusBlends[i] += ((focusedIndex === i ? 1.0 : 0.0) - focusBlends[i]) * 0.09;
      }

      gl.clearColor(0.025, 0.042, 0.070, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);

      const stageW = stage.clientWidth || window.innerWidth;
      const stageH = stage.clientHeight || 680;
      const screenAspect = canvas.width / Math.max(canvas.height, 1);
      const fov = Math.PI / 4;
      const projMatrix = perspective(fov, screenAspect, 0.1, 500.0);

      // Rock-solid stable camera with very gentle parallax
      const ribbonCamX = mouseX * 0.14;
      const ribbonCamY = 1.98 - mouseY * 0.05;
      const ribbonCamZ = responsiveCamZ;

      const fullCamX = mouseX * 0.1;
      const fullCamY = 1.55 - mouseY * 0.08;
      const fullCamZ = 4.6;

      const camX = ribbonCamX + (fullCamX - ribbonCamX) * globalFocusBlend;
      const camY = ribbonCamY + (fullCamY - ribbonCamY) * globalFocusBlend;
      const camZ = ribbonCamZ + (fullCamZ - ribbonCamZ) * globalFocusBlend;

      const targetLookY = 0.72 + (0.98 - 0.72) * globalFocusBlend;
      const eye = [camX, camY, camZ];
      const center = [0, targetLookY, 0];
      const up = [0, 1, 0];
      const viewMatrix = lookAt(eye, center, up);

      const waterPt = projectToStage([0, 0, 0], viewMatrix, projMatrix, stageW, stageH);
      waterlineLocalY = waterPt.y;

      const inWater = lastLocalY !== null && lastLocalY >= waterlineLocalY - 8;
      const hit = inWater ? raycastToWaterPlane(mouseX, mouseY, eye, center, up, fov, screenAspect) : null;
      if (hit) {
        if (pendingSplashImpulse > 0) {
          spawnRippleNode(hit.x, hit.z, pendingSplashImpulse, timeSec);
          pendingSplashImpulse = 0;
        } else if (lastSpawnX === null) {
          spawnRippleNode(hit.x, hit.z, 0.30, timeSec);
        } else {
          const stepDist = Math.hypot(hit.x - lastSpawnX, hit.z - lastSpawnZ);
          if (stepDist > 0.22) {
            spawnRippleNode(hit.x, hit.z, Math.min(0.75, 0.24 + stepDist * 0.45), timeSec);
          }
        }
      } else {
        pendingSplashImpulse = 0;
        lastSpawnX = null;
        lastSpawnZ = null;
      }

      let maxMouseEnergy = 0;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const offset = i * 4;
        trailData[offset + 2] *= 0.988;
        if (trailData[offset + 2] > maxMouseEnergy) maxMouseEnergy = trailData[offset + 2];
      }

      const distToPlane = fullCamZ - 0.15;
      const visibleHeightAtPlane = 2 * distToPlane * Math.tan(fov / 2);
      const visibleWidthAtPlane = visibleHeightAtPlane * screenAspect;

      const { centers, totalLength } = getRibbonLayout();
      const total = TEAM_GALLERY_ITEMS.length;
      const wrappedIndex = ((currentIndex % total) + total) % total;
      const baseIdx = Math.floor(wrappedIndex);
      const frac = wrappedIndex - baseIdx;
      const nextIdx = (baseIdx + 1) % total;
      const startPos = centers[baseIdx];
      const endPos = baseIdx === total - 1 ? totalLength : centers[nextIdx];
      const cameraRibbonX = startPos + (endPos - startPos) * frac;

      latestCardsBounds = [];
      const cardsData = TEAM_GALLERY_ITEMS.map((item, i) => {
        let arcCenter = centers[i] - cameraRibbonX;
        while (arcCenter > totalLength / 2) arcCenter -= totalLength;
        while (arcCenter < -totalLength / 2) arcCenter += totalLength;

        const width = CARD_HEIGHT * item.aspect;
        const posXZ = evalXZFromArc(arcCenter);
        const fBlend = focusBlends[i];

        const maxFullH = visibleHeightAtPlane * 0.72;
        const maxFullW = visibleWidthAtPlane * 0.84;
        let fullHeight = maxFullH;
        let fullWidth = fullHeight * item.aspect;
        if (fullWidth > maxFullW) {
          fullWidth = maxFullW;
          fullHeight = fullWidth / item.aspect;
        }

        const otherFade = Math.max(0.0, 1.0 - (globalFocusBlend - fBlend) * 1.45);
        const cardCenterX = posXZ.x * (1.0 - fBlend);
        const cardCenterY = CARD_HEIGHT * 0.5 * (1.0 - fBlend) + fullHeight * 0.5 * fBlend;
        const cardCenterZ = posXZ.z * (1.0 - fBlend) + 0.15 * fBlend;
        const distToCam = Math.hypot(cardCenterX - camX, cardCenterY - camY, cardCenterZ - camZ);

        const cardW = width * (1.0 - fBlend) + fullWidth * fBlend;
        const cardH = CARD_HEIGHT * (1.0 - fBlend) + fullHeight * fBlend;
        const halfW = cardW * 0.5;
        const leftXZ = evalXZFromArc(arcCenter - width * 0.5);
        const rightXZ = evalXZFromArc(arcCenter + width * 0.5);

        const pBL = fBlend > 0.001 ? projectToStage([-halfW, 0, 0.15], viewMatrix, projMatrix, stageW, stageH) : projectToStage([leftXZ.x, 0, leftXZ.z], viewMatrix, projMatrix, stageW, stageH);
        const pBR = fBlend > 0.001 ? projectToStage([halfW, 0, 0.15], viewMatrix, projMatrix, stageW, stageH) : projectToStage([rightXZ.x, 0, rightXZ.z], viewMatrix, projMatrix, stageW, stageH);
        const pTL = fBlend > 0.001 ? projectToStage([-halfW, cardH, 0.15], viewMatrix, projMatrix, stageW, stageH) : projectToStage([leftXZ.x, CARD_HEIGHT, leftXZ.z], viewMatrix, projMatrix, stageW, stageH);
        const pTR = fBlend > 0.001 ? projectToStage([halfW, cardH, 0.15], viewMatrix, projMatrix, stageW, stageH) : projectToStage([rightXZ.x, CARD_HEIGHT, rightXZ.z], viewMatrix, projMatrix, stageW, stageH);

        const pts = [pBL, pBR, pTL, pTR];
        latestCardsBounds.push({
          index: i,
          sortKey: fBlend > 0.05 ? 1000.0 + fBlend * 100.0 : -distToCam,
          minX: Math.min(...pts.map((p) => p.x)),
          maxX: Math.max(...pts.map((p) => p.x)),
          minY: Math.min(...pts.map((p) => p.y)),
          maxY: Math.max(...pts.map((p) => p.y)),
        });

        return {
          index: i,
          arcCenter,
          width,
          aspect: item.aspect,
          opacity: otherFade,
          renderOrder: fBlend > 0.05 ? 1000.0 + fBlend * 100.0 : -distToCam,
          focusBlend: fBlend,
          fullWidth,
          fullHeight,
        };
      });

      cardsData.sort((a, b) => a.renderOrder - b.renderOrder);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);

      gl.useProgram(floorProgram);
      gl.bindVertexArray(floorVAO);
      gl.uniformMatrix4fv(floorLocs.projection, false, projMatrix);
      gl.uniformMatrix4fv(floorLocs.view, false, viewMatrix);
      gl.uniform3f(floorLocs.camPos, camX, camY, camZ);
      gl.uniform3f(floorLocs.lightPos, 0.0, 4.8, 2.2);
      gl.uniform1f(floorLocs.time, timeSec);
      gl.uniform1f(floorLocs.rippleEnergy, rippleEnergy);
      gl.uniform1f(floorLocs.amp, S_AMPLITUDE);
      gl.uniform1f(floorLocs.freq, S_FREQUENCY);
      gl.uniform1f(floorLocs.scrollPhase, scrollPhase);
      gl.uniform1f(floorLocs.scrollDir, scrollDir);
      gl.uniform4fv(floorLocs.trail, trailData);
      gl.uniform1f(floorLocs.mouseEnergy, maxMouseEnergy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.useProgram(cardProgram);
      gl.bindVertexArray(cardVAO);
      gl.uniformMatrix4fv(cardLocs.projection, false, projMatrix);
      gl.uniformMatrix4fv(cardLocs.view, false, viewMatrix);
      gl.uniform1f(cardLocs.amp, S_AMPLITUDE);
      gl.uniform1f(cardLocs.freq, S_FREQUENCY);
      gl.uniform1f(cardLocs.time, timeSec);
      gl.uniform1f(cardLocs.rippleEnergy, rippleEnergy);
      gl.uniform1f(cardLocs.scrollPhase, scrollPhase);
      gl.uniform1f(cardLocs.scrollDir, scrollDir);
      gl.uniform4fv(cardLocs.trail, trailData);
      gl.uniform1f(cardLocs.mouseEnergy, maxMouseEnergy);

      gl.activeTexture(gl.TEXTURE0);

      // Reflections pass (inverted below y = 0 with refractive water ripple distortion)
      gl.uniform1f(cardLocs.isReflection, 1.0);
      gl.uniform1f(cardLocs.height, -CARD_HEIGHT);
      gl.uniform1f(cardLocs.offsetY, 0.0);
      for (const card of cardsData) {
        if (card.opacity <= 0.001) continue;
        gl.uniform1f(cardLocs.arcCenter, card.arcCenter);
        gl.uniform1f(cardLocs.width, card.width);
        gl.uniform1f(cardLocs.opacity, card.opacity);
        gl.uniform1f(cardLocs.aspect, card.aspect);
        gl.uniform1f(cardLocs.focusBlend, card.focusBlend);
        gl.uniform1f(cardLocs.fullWidth, card.fullWidth);
        gl.uniform1f(cardLocs.fullHeight, -card.fullHeight);
        gl.bindTexture(gl.TEXTURE_2D, textures[card.index]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertexCount);
      }

      // Upright portrait cards pass (100% uncropped native aspect ratio!)
      gl.uniform1f(cardLocs.isReflection, 0.0);
      gl.uniform1f(cardLocs.height, CARD_HEIGHT);
      gl.uniform1f(cardLocs.offsetY, 0.0);
      for (const card of cardsData) {
        if (card.opacity <= 0.001) continue;
        gl.uniform1f(cardLocs.arcCenter, card.arcCenter);
        gl.uniform1f(cardLocs.width, card.width);
        gl.uniform1f(cardLocs.opacity, card.opacity);
        gl.uniform1f(cardLocs.aspect, card.aspect);
        gl.uniform1f(cardLocs.focusBlend, card.focusBlend);
        gl.uniform1f(cardLocs.fullWidth, card.fullWidth);
        gl.uniform1f(cardLocs.fullHeight, card.fullHeight);
        gl.bindTexture(gl.TEXTURE_2D, textures[card.index]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertexCount);
      }
    }

    updateTitle(0, true);
    requestAnimationFrame(render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWaterGallery);
  } else {
    initWaterGallery();
  }
})();
