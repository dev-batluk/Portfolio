import { useEffect, useRef, type MutableRefObject } from 'react';

interface FloralValleyBgProps {
  gatherRef: MutableRefObject<boolean>;
}

const LOOP_LENGTH = 150;

function pathX(t: number): number {
  return Math.sin(t * 0.025) * 4.5 + Math.sin(t * 0.011) * 2.5;
}

function terrainHeight(x: number, z: number): number {
  const valley = Math.pow(Math.min(Math.abs(x), 60) / 30, 2) * 5;
  return (
    Math.sin(x * 0.045) * 2.2 +
    Math.sin(z * 0.031 + x * 0.017) * 2.0 +
    Math.sin(z * 0.013) * 3.5 +
    valley
  );
}

function pickFlowerColor(r: number): [number, number, number] {
  if (r < 0.34) return [0.99, 0.98, 0.97];
  if (r < 0.56) return [0.96, 0.94, 0.89];
  if (r < 0.72) return [1.0, 0.78, 0.85];
  if (r < 0.88) return [0.81, 0.76, 1.0];
  return [0.69, 0.85, 1.0];
}

function pickLeafColor(r: number): [number, number, number] {
  if (r < 0.3) return [0.1, 0.34, 0.28];
  if (r < 0.6) return [0.15, 0.45, 0.35];
  if (r < 0.85) return [0.24, 0.37, 0.19];
  return [0.11, 0.25, 0.29];
}

export function FloralValleyBg({ gatherRef }: FloralValleyBgProps) {
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!canvas || !canvasWrap) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    const init = async () => {
      const THREE = await import('three');
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'high-performance',
        });
      } catch {
        // Fallback gracefully to the CSS night sky gradient if WebGL is unavailable
        return;
      }

      const reducedMotionQuery = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );
      const isCoarseOrSmall =
        window.innerWidth < 820 ||
        window.matchMedia('(pointer: coarse)').matches;

      const maxDpr = isCoarseOrSmall ? 1.35 : 1.75;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        58,
        window.innerWidth / Math.max(window.innerHeight, 1),
        0.1,
        240,
      );
      scene.add(camera);

      // Twinkling warm/cool starfield attached to camera
      const starCount = isCoarseOrSmall ? 460 : 1200;
      const starPositions = new Float32Array(starCount * 3);
      const starColors = new Float32Array(starCount * 3);
      const starSizes = new Float32Array(starCount);
      const starSeeds = new Float32Array(starCount);

      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.48;
        const dist = 162;
        starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * dist;
        starPositions[i * 3 + 1] = Math.cos(phi) * dist * 0.85 + 8;
        starPositions[i * 3 + 2] =
          -Math.abs(Math.sin(phi) * Math.sin(theta) * dist) - 10;

        const warmth = Math.random();
        if (warmth < 0.55) {
          starColors[i * 3] = 0.96;
          starColors[i * 3 + 1] = 0.94;
          starColors[i * 3 + 2] = 0.89;
        } else if (warmth < 0.85) {
          starColors[i * 3] = 0.86;
          starColors[i * 3 + 1] = 0.91;
          starColors[i * 3 + 2] = 1.0;
        } else {
          starColors[i * 3] = 0.98;
          starColors[i * 3 + 1] = 0.88;
          starColors[i * 3 + 2] = 0.92;
        }

        starSizes[i] = 1.1 + Math.pow(Math.random(), 2.2) * 2.2;
        starSeeds[i] = Math.random() * 100;
      }

      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
      starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
      starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeeds, 1));

      const starMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aSeed;

          uniform float uTime;
          uniform float uPixelRatio;

          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vColor = aColor;
            float twinkle = 0.62 + 0.38 * sin(uTime * (0.9 + fract(aSeed) * 1.4) + aSeed * 6.283);
            vAlpha = twinkle * 0.72;
            gl_PointSize = aSize * uPixelRatio;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vec2 uv = gl_PointCoord * 2.0 - 1.0;
            float r2 = dot(uv, uv);
            if (r2 > 1.0) discard;
            float soft = exp(-r2 * 3.4);
            gl_FragColor = vec4(vColor, soft * vAlpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });

      const stars = new THREE.Points(starGeo, starMat);
      camera.add(stars);

      // Procedural valley terrain mesh with subtle horizon mist
      const terrainGeo = new THREE.PlaneGeometry(700, 190, 140, 96);
      terrainGeo.rotateX(-Math.PI / 2);
      const terrainMat = new THREE.ShaderMaterial({
        uniforms: {
          uZOffset: { value: 0 },
          uHorizon: { value: new THREE.Color(0x110d1b) },
          uNear: { value: new THREE.Color(0x030407) },
        },
        vertexShader: `
          uniform float uZOffset;
          varying float vDist;
          float h(float x, float z) {
            float valley = pow(min(abs(x), 60.0) / 30.0, 2.0) * 5.0;
            return sin(x * 0.045) * 2.2
                 + sin(z * 0.031 + x * 0.017) * 2.0
                 + sin(z * 0.013) * 3.5
                 + valley;
          }
          void main() {
            vec3 p = position;
            float worldZ = p.z + uZOffset - 78.0;
            p.y = h(p.x, worldZ) - 1.15;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vDist = -mv.z;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uHorizon;
          uniform vec3 uNear;
          varying float vDist;
          void main() {
            float fog = smoothstep(24.0, 155.0, vDist);
            vec3 col = mix(uNear, uHorizon, fog);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
        depthWrite: true,
        depthTest: true,
      });
      const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
      terrainMesh.position.set(0, 0, -78);
      terrainMesh.renderOrder = 0;
      scene.add(terrainMesh);

      // Layer 1: Leaves first, then velvet flowers on top (NormalBlending, depthTest: false)
      const leafCount = isCoarseOrSmall ? 6400 : 20000;
      const flowerCount = isCoarseOrSmall ? 5000 : 15000;
      const foliageTotal = leafCount + flowerCount;

      const foliagePositions = new Float32Array(foliageTotal * 3);
      const foliageColors = new Float32Array(foliageTotal * 3);
      const foliageTypes = new Float32Array(foliageTotal);
      const foliageSizes = new Float32Array(foliageTotal);
      const foliageSeeds = new Float32Array(foliageTotal);

      let fIdx = 0;
      const populateFoliage = (
        count: number,
        type: number,
        sizeMin: number,
        sizeMax: number,
        pickColor: (r: number) => [number, number, number],
      ) => {
        for (let i = 0; i < count; i++) {
          const x = (Math.random() - 0.5) * 145;
          const z = -Math.random() * LOOP_LENGTH;
          const lift = 0.18 + Math.random() * 0.48;

          foliagePositions[fIdx * 3] = x;
          foliagePositions[fIdx * 3 + 1] = lift;
          foliagePositions[fIdx * 3 + 2] = z;

          const [cr, cg, cb] = pickColor(Math.random());
          foliageColors[fIdx * 3] = cr;
          foliageColors[fIdx * 3 + 1] = cg;
          foliageColors[fIdx * 3 + 2] = cb;

          foliageTypes[fIdx] = type;
          foliageSizes[fIdx] = sizeMin + Math.random() * (sizeMax - sizeMin);
          foliageSeeds[fIdx] = Math.random() * 100.0;
          fIdx++;
        }
      };

      // Populate leaves BEFORE flowers so luminous petals render cleanly above foliage
      populateFoliage(leafCount, 1, 11, 23, pickLeafColor);
      populateFoliage(flowerCount, 0, 15, 36, pickFlowerColor);

      const foliageGeo = new THREE.BufferGeometry();
      foliageGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(foliagePositions, 3),
      );
      foliageGeo.setAttribute(
        'aColor',
        new THREE.BufferAttribute(foliageColors, 3),
      );
      foliageGeo.setAttribute(
        'aType',
        new THREE.BufferAttribute(foliageTypes, 1),
      );
      foliageGeo.setAttribute(
        'aSize',
        new THREE.BufferAttribute(foliageSizes, 1),
      );
      foliageGeo.setAttribute(
        'aSeed',
        new THREE.BufferAttribute(foliageSeeds, 1),
      );

      const foliageMat = new THREE.ShaderMaterial({
        uniforms: {
          uCamZ: { value: 0 },
          uTime: { value: 0 },
          uIntro: { value: reducedMotionQuery.matches ? 1 : 0 },
          uGather: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
          uLoop: { value: LOOP_LENGTH },
          uPointer: { value: new THREE.Vector2(99, 99) },
          uPointerActive: { value: 0 },
        },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aType;
          attribute float aSize;
          attribute float aSeed;

          uniform float uCamZ;
          uniform float uTime;
          uniform float uIntro;
          uniform float uGather;
          uniform float uPixelRatio;
          uniform float uAspect;
          uniform float uLoop;
          uniform vec2 uPointer;
          uniform float uPointerActive;

          varying vec3 vColor;
          varying float vType;
          varying float vSeed;
          varying float vAlpha;
          varying float vGlow;
          varying float vBokeh;

          float hash(float n) {
            return fract(sin(n) * 43758.5453123);
          }

          float h(float x, float z) {
            float valley = pow(min(abs(x), 60.0) / 30.0, 2.0) * 5.0;
            return sin(x * 0.045) * 2.2
                 + sin(z * 0.031 + x * 0.017) * 2.0
                 + sin(z * 0.013) * 3.5
                 + valley;
          }

          void main() {
            vColor = aColor;
            vType = aType;
            vSeed = aSeed;

            float lift = position.y;
            vec3 w = vec3(position.x, 0.0, position.z);
            float relZ = mod(w.z - uCamZ, uLoop);
            if (relZ > 0.0) relZ -= uLoop;
            w.z = uCamZ + relZ;

            // Gentle wind sway
            float sway = sin(uTime * 1.1 + aSeed * 0.7 + w.x * 0.08) * 0.17;
            w.x += sway;
            w.y = h(w.x, w.z) + lift;

            // Lift blossoms smoothly when hero scroll arrow is hovered
            if (uGather > 0.001) {
              float dir = sign(w.x + 0.001);
              float liftAmt = uGather * (2.2 + hash(aSeed) * 5.2);
              w.y += liftAmt * (aType < 0.5 ? 1.0 : 0.45);
              w.x += dir * uGather * 1.6;
            }

            // Analytical hill occlusion along view ray (prevents hard triangle slicing)
            float occ = 1.0;
            for (int k = 1; k <= 3; k++) {
              float f = float(k) * 0.25;
              vec3 sp = mix(cameraPosition, w, f);
              float groundY = h(sp.x, sp.z) - 0.55;
              occ *= smoothstep(-1.4, 0.45, sp.y - groundY);
            }

            float bloom = smoothstep(0.0, 1.0, clamp((uIntro - hash(aSeed) * 0.55) * 2.2, 0.0, 1.0));

            vec4 mv = modelViewMatrix * vec4(w, 1.0);
            float dist = -mv.z;
            vec4 clip = projectionMatrix * mv;

            // Optical depth-of-field bokeh factor (mid-plane stays crisp, near/far soften)
            float nearBlur = smoothstep(13.0, 4.5, dist);
            float farBlur = smoothstep(54.0, 125.0, dist);
            vBokeh = clamp(max(nearBlur, farBlur), 0.0, 1.0);

            float glow = 0.0;
            if (uPointerActive > 0.01 && clip.w > 0.01) {
              vec2 ndc = clip.xy / clip.w;
              vec2 rawDiff = ndc - uPointer;
              vec2 diff = rawDiff * vec2(uAspect, 1.0);
              float r2 = dot(diff, diff);
              float farT = smoothstep(22.0, 95.0, dist);
              float radiusSq = mix(0.034, 0.0075, farT);
              float pushAmp  = mix(0.125, 0.009, farT);
              float organic  = mix(0.5, 1.35, hash(aSeed));
              float push = exp(-r2 / radiusSq) * pushAmp * organic * uPointerActive;
              clip.xy += normalize(rawDiff + vec2(0.0001)) * push * clip.w;
              glow = exp(-r2 / mix(0.018, 0.01, farT)) * uPointerActive;
            }

            vGlow = glow;
            float distFade = smoothstep(145.0, 38.0, dist) * smoothstep(1.4, 5.2, dist);
            vAlpha = distFade * bloom * occ;

            float scale = aSize * uPixelRatio * (24.0 / max(dist, 4.0));
            float bokehExpand = 1.0 + vBokeh * 0.24;
            gl_PointSize = clamp(scale * bokehExpand * (0.65 + 0.35 * bloom), 1.0, 90.0);
            gl_Position = clip;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vType;
          varying float vSeed;
          varying float vAlpha;
          varying float vGlow;
          varying float vBokeh;

          void main() {
            if (vAlpha <= 0.004) discard;

            vec2 uv = gl_PointCoord * 2.0 - 1.0;
            float angle = vSeed * 0.6283;
            float c = cos(angle);
            float s = sin(angle);
            vec2 p = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);

            float r = length(p);
            if (r > 0.96) discard;

            // Smooth quadratic radial envelope guarantees alpha hits 0 well inside sprite quad
            float env = smoothstep(0.96, 0.42, r);
            env *= env;

            float alpha = 0.0;
            vec3 col = vColor;

            if (vType < 0.5) {
              // 5-petal polar SDF kept strictly inside the inscribed circle (max tip r = 0.62)
              float ang = atan(p.y, p.x);
              float R = 0.28 + 0.34 * pow(abs(cos(2.5 * ang)), 1.35);
              float edgeSoft = mix(0.06, 0.30, vBokeh);
              float petal = smoothstep(R + edgeSoft, R - edgeSoft, r);

              // Out-of-focus optical bokeh circle blend
              float bokehDisc = smoothstep(0.76, 0.22, r) * (0.45 + 0.35 * smoothstep(0.62, 0.32, r));
              float shape = mix(petal, max(petal * 0.55, bokehDisc), vBokeh * 0.72);

              // Subtle velvet petal depth shading + warm golden-cream stamen core
              float shading = mix(0.84, 1.04, smoothstep(0.62, 0.12, r));
              float core = smoothstep(0.19, 0.03, r) * (1.0 - vBokeh * 0.65);
              col = mix(col * shading, vec3(1.0, 0.93, 0.78), core * 0.88);
              col += vec3(0.18, 0.15, 0.24) * vGlow;

              // Subtle outer mist glow strictly within envelope
              float halo = exp(-r * r * 6.5) * 0.22 * env;
              alpha = (shape * 0.86 + halo) * vAlpha * env;
            } else {
              // Narrow rotated leaf strictly inside circle
              float ell = length(p * vec2(1.0, 2.7));
              float leaf = smoothstep(0.92, 0.36, ell);
              alpha = leaf * 0.58 * vAlpha * env;
            }

            // 1-bit high-frequency dithering to eliminate dark banding
            float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
            col = clamp(col + dither, 0.0, 1.0);

            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        depthWrite: false,
        depthTest: false,
      });

      const foliagePoints = new THREE.Points(foliageGeo, foliageMat);
      foliagePoints.frustumCulled = false;
      foliagePoints.renderOrder = 1;
      scene.add(foliagePoints);

      // Layer 2: Golden pollen & fireflies drifting above the valley
      const pollenCount = isCoarseOrSmall ? 180 : 420;
      const pollenPositions = new Float32Array(pollenCount * 3);
      const pollenColors = new Float32Array(pollenCount * 3);
      const pollenSizes = new Float32Array(pollenCount);
      const pollenSeeds = new Float32Array(pollenCount);

      for (let i = 0; i < pollenCount; i++) {
        pollenPositions[i * 3] = (Math.random() - 0.5) * 125;
        pollenPositions[i * 3 + 1] = 1.2 + Math.random() * 6.3;
        pollenPositions[i * 3 + 2] = -Math.random() * LOOP_LENGTH;

        const tint = Math.random();
        if (tint < 0.7) {
          // Warm golden-champagne pollen
          pollenColors[i * 3] = 1.0;
          pollenColors[i * 3 + 1] = 0.9;
          pollenColors[i * 3 + 2] = 0.68;
        } else {
          // Soft cream-lavender mote
          pollenColors[i * 3] = 0.94;
          pollenColors[i * 3 + 1] = 0.89;
          pollenColors[i * 3 + 2] = 1.0;
        }

        pollenSizes[i] = 7 + Math.random() * 11;
        pollenSeeds[i] = Math.random() * 100.0;
      }

      const pollenGeo = new THREE.BufferGeometry();
      pollenGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(pollenPositions, 3),
      );
      pollenGeo.setAttribute(
        'aColor',
        new THREE.BufferAttribute(pollenColors, 3),
      );
      pollenGeo.setAttribute(
        'aSize',
        new THREE.BufferAttribute(pollenSizes, 1),
      );
      pollenGeo.setAttribute(
        'aSeed',
        new THREE.BufferAttribute(pollenSeeds, 1),
      );

      const pollenMat = new THREE.ShaderMaterial({
        uniforms: {
          uCamZ: { value: 0 },
          uTime: { value: 0 },
          uIntro: { value: reducedMotionQuery.matches ? 1 : 0 },
          uGather: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
          uLoop: { value: LOOP_LENGTH },
          uPointer: { value: new THREE.Vector2(99, 99) },
          uPointerActive: { value: 0 },
        },
        vertexShader: `
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aSeed;

          uniform float uCamZ;
          uniform float uTime;
          uniform float uIntro;
          uniform float uGather;
          uniform float uPixelRatio;
          uniform float uAspect;
          uniform float uLoop;
          uniform vec2 uPointer;
          uniform float uPointerActive;

          varying vec3 vColor;
          varying float vAlpha;

          float hash(float n) {
            return fract(sin(n) * 43758.5453123);
          }

          float h(float x, float z) {
            float valley = pow(min(abs(x), 60.0) / 30.0, 2.0) * 5.0;
            return sin(x * 0.045) * 2.2
                 + sin(z * 0.031 + x * 0.017) * 2.0
                 + sin(z * 0.013) * 3.5
                 + valley;
          }

          void main() {
            vColor = aColor;

            float lift = position.y;
            vec3 w = vec3(position.x, 0.0, position.z);
            float relZ = mod(w.z - uCamZ, uLoop);
            if (relZ > 0.0) relZ -= uLoop;
            w.z = uCamZ + relZ;

            w.x += sin(uTime * 0.55 + aSeed) * 0.65;
            w.y = h(w.x, w.z) + lift + sin(uTime * 0.8 + aSeed * 1.3) * 0.62;

            if (uGather > 0.001) {
              w.y += uGather * (1.8 + hash(aSeed) * 3.4);
            }

            float occ = 1.0;
            for (int k = 1; k <= 3; k++) {
              float f = float(k) * 0.25;
              vec3 sp = mix(cameraPosition, w, f);
              float groundY = h(sp.x, sp.z) - 0.55;
              occ *= smoothstep(-1.4, 0.45, sp.y - groundY);
            }

            vec4 mv = modelViewMatrix * vec4(w, 1.0);
            float dist = -mv.z;
            vec4 clip = projectionMatrix * mv;

            if (uPointerActive > 0.01 && clip.w > 0.01) {
              vec2 ndc = clip.xy / clip.w;
              vec2 rawDiff = ndc - uPointer;
              vec2 diff = rawDiff * vec2(uAspect, 1.0);
              float r2 = dot(diff, diff);
              float farT = smoothstep(22.0, 95.0, dist);
              float radiusSq = mix(0.04, 0.01, farT);
              float pushAmp = mix(0.11, 0.012, farT);
              float push = exp(-r2 / radiusSq) * pushAmp * uPointerActive;
              clip.xy += normalize(rawDiff + vec2(0.0001)) * push * clip.w;
            }

            float twinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aSeed * 3.1);
            float distFade = smoothstep(135.0, 32.0, dist) * smoothstep(1.2, 5.0, dist);
            vAlpha = distFade * uIntro * occ * twinkle * 0.78;

            float scale = aSize * uPixelRatio * (24.0 / max(dist, 4.0));
            gl_PointSize = clamp(scale, 1.0, 44.0);
            gl_Position = clip;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            if (vAlpha <= 0.005) discard;
            vec2 uv = gl_PointCoord * 2.0 - 1.0;
            float r = length(uv);
            if (r > 0.96) discard;
            float env = smoothstep(0.96, 0.35, r);
            float dotGlow = exp(-r * r * 6.5) * env;
            gl_FragColor = vec4(vColor, dotGlow * vAlpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      });

      const pollenPoints = new THREE.Points(pollenGeo, pollenMat);
      pollenPoints.frustumCulled = false;
      pollenPoints.renderOrder = 2;
      scene.add(pollenPoints);

      let camZ = 0;
      let speed = 1.6;
      let targetSpeed = 1.6;
      let gatherVal = 0;
      let finaleTarget = 0;
      let finaleVal = 0;
      let pointerActive = 0;
      let pointerTarget = 0;
      let lastTime = performance.now();
      const introStart = lastTime;
      let lastScrollY = window.scrollY;
      let scrollVelocity = 0;
      let lookTargetX = 0;
      let lookTargetY = 0;
      let lookX = 0;
      let lookY = 0;
      let isPageVisible = document.visibilityState === 'visible';
      let lastMobileTick = 0;

      const updateScrollDim = () => {
        const vh = Math.max(window.innerHeight, 1);
        const scrollY = window.scrollY;
        const heroExit = Math.min(Math.max(scrollY / (vh * 0.95), 0), 1);

        let finaleEntry = 0;
        const contactsEl = document.getElementById('contacts');
        if (contactsEl) {
          const rect = contactsEl.getBoundingClientRect();
          finaleEntry = Math.min(
            Math.max((vh * 1.05 - rect.top) / (vh * 0.83), 0),
            1,
          );
        } else {
          const maxScroll = Math.max(
            document.documentElement.scrollHeight - vh,
            1,
          );
          finaleEntry = Math.min(
            Math.max((scrollY - (maxScroll - vh * 0.9)) / (vh * 0.7), 0),
            1,
          );
        }

        finaleTarget = finaleEntry;
        const opacity = Math.min(
          1,
          Math.max(0.34, 1.0 - heroExit * 0.66 + finaleEntry * 0.56),
        );
        canvasWrap.style.opacity = opacity.toFixed(3);
      };
      updateScrollDim();

      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(window.innerHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(w, h, false);
        const pr = renderer.getPixelRatio();
        const aspect = w / h;
        starMat.uniforms.uPixelRatio.value = pr;
        foliageMat.uniforms.uPixelRatio.value = pr;
        foliageMat.uniforms.uAspect.value = aspect;
        pollenMat.uniforms.uPixelRatio.value = pr;
        pollenMat.uniforms.uAspect.value = aspect;
        updateScrollDim();
      };

      const onScroll = () => {
        const currentY = window.scrollY;
        const delta = Math.abs(currentY - lastScrollY);
        lastScrollY = currentY;
        scrollVelocity = Math.min(scrollVelocity + delta * 0.088, 22);
        updateScrollDim();
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isCoarseOrSmall || e.pointerType === 'touch') return;
        const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
        foliageMat.uniforms.uPointer.value.set(nx, ny);
        pollenMat.uniforms.uPointer.value.set(nx, ny);
        pointerTarget = 1;
        lookTargetX = nx;
        lookTargetY = ny;
      };

      const onPointerLeave = () => {
        pointerTarget = 0;
        lookTargetX = 0;
        lookTargetY = 0;
      };

      const renderFrame = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const isReduced = reducedMotionQuery.matches;
        const gathering = gatherRef.current;

        pointerActive += (pointerTarget - pointerActive) * Math.min(dt * 5.0, 1);
        gatherVal += ((gathering ? 1 : 0) - gatherVal) * Math.min(dt * 4.5, 1);
        finaleVal += (finaleTarget - finaleVal) * Math.min(dt * 3.8, 1);

        targetSpeed = gathering ? 0 : 1.6 + scrollVelocity;
        speed += (targetSpeed - speed) * Math.min(dt * 4.0, 1);
        scrollVelocity *= Math.pow(0.14, dt);

        if (!isReduced) {
          camZ -= speed * dt;
        }

        const introProgress = isReduced
          ? 1
          : Math.min((now - introStart) / 2800, 1);
        const introEase = 1 - Math.pow(1 - introProgress, 3);

        const cx = pathX(-camZ);
        const terrainY = terrainHeight(cx, camZ);
        lookX += (lookTargetX - lookX) * Math.min(dt * 3.5, 1);
        lookY += (lookTargetY - lookY) * Math.min(dt * 3.5, 1);

        camera.position.set(
          cx,
          terrainY + 2.4 + (1 - introEase) * 9.0,
          camZ,
        );
        camera.lookAt(
          pathX(-camZ + 14) + lookX * 2.2,
          terrainY + 1.5 + lookY * 1.1 + finaleVal * 1.45,
          camZ - 26,
        );

        terrainMesh.position.z = camZ - 78;
        terrainMat.uniforms.uZOffset.value = camZ;

        const tSec = isReduced ? 0 : now * 0.001;
        starMat.uniforms.uTime.value = tSec;

        foliageMat.uniforms.uCamZ.value = camZ;
        foliageMat.uniforms.uTime.value = tSec;
        foliageMat.uniforms.uIntro.value = introEase;
        foliageMat.uniforms.uGather.value = gatherVal;
        foliageMat.uniforms.uPointerActive.value = pointerActive;

        pollenMat.uniforms.uCamZ.value = camZ;
        pollenMat.uniforms.uTime.value = tSec;
        pollenMat.uniforms.uIntro.value = introEase;
        pollenMat.uniforms.uGather.value = gatherVal;
        pollenMat.uniforms.uPointerActive.value = pointerActive;

        if (vignetteRef.current) {
          const baseVig = 0.38 - finaleVal * 0.08;
          const vigOpacity = Math.min(baseVig + speed * 0.04, 0.9);
          vignetteRef.current.style.opacity = Math.max(0.24, vigOpacity).toFixed(3);
        }

        renderer.render(scene, camera);
      };

      const tick = (now: number) => {
        if (disposed || !isPageVisible || reducedMotionQuery.matches) return;

        // Throttle mobile background fps when scrolled through middle sections
        if (
          isCoarseOrSmall &&
          window.scrollY > window.innerHeight * 0.9 &&
          finaleTarget < 0.1
        ) {
          if (now - lastMobileTick < 33) {
            rafId = requestAnimationFrame(tick);
            return;
          }
          lastMobileTick = now;
        }

        renderFrame(now);
        rafId = requestAnimationFrame(tick);
      };

      const onVisibilityChange = () => {
        isPageVisible = document.visibilityState === 'visible';
        if (isPageVisible && !reducedMotionQuery.matches) {
          lastTime = performance.now();
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      };

      const onMotionChange = () => {
        if (reducedMotionQuery.matches) {
          cancelAnimationFrame(rafId);
          renderFrame(performance.now());
        } else if (isPageVisible) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      };

      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.addEventListener('change', onMotionChange);

      renderFrame(performance.now());
      if (!reducedMotionQuery.matches && isPageVisible) {
        rafId = requestAnimationFrame(tick);
      }

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        reducedMotionQuery.removeEventListener('change', onMotionChange);
        starGeo.dispose();
        starMat.dispose();
        terrainGeo.dispose();
        terrainMat.dispose();
        foliageGeo.dispose();
        foliageMat.dispose();
        pollenGeo.dispose();
        pollenMat.dispose();
        renderer.dispose();
      };
    };

    void init();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupFn?.();
    };
  }, [gatherRef]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      <div className="sky-layer absolute inset-0" />
      <div
        ref={canvasWrapRef}
        className="absolute inset-0 transition-opacity duration-200"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <div
        ref={vignetteRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(0, 0, 0, 0.84) 100%)',
          opacity: 0.38,
        }}
      />
    </div>
  );
}
