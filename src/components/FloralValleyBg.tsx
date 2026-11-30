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
  if (r < 0.34) return [1.0, 1.0, 1.0]; // #ffffff
  if (r < 0.56) return [0.96, 0.94, 0.89]; // #f5efe2
  if (r < 0.72) return [1.0, 0.76, 0.83]; // #ffc2d4
  if (r < 0.88) return [0.79, 0.74, 1.0]; // #c9bcff
  return [0.66, 0.83, 1.0]; // #a9d4ff
}

function pickLeafColor(r: number): [number, number, number] {
  if (r < 0.3) return [0.11, 0.37, 0.31]; // #1d5f50
  if (r < 0.6) return [0.17, 0.49, 0.38]; // #2c7d62
  if (r < 0.85) return [0.29, 0.42, 0.21]; // #4b6a36
  return [0.13, 0.28, 0.31]; // #21474f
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

      // Fixed starfield attached to camera
      const starCount = isCoarseOrSmall ? 420 : 1100;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.48;
        const dist = 160;
        starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * dist;
        starPositions[i * 3 + 1] = Math.cos(phi) * dist * 0.85 + 8;
        starPositions[i * 3 + 2] = -Math.abs(Math.sin(phi) * Math.sin(theta) * dist) - 10;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xf5efe2,
        size: 1.2,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const stars = new THREE.Points(starGeo, starMat);
      camera.add(stars);

      // Procedural valley terrain mesh
      const terrainGeo = new THREE.PlaneGeometry(700, 190, 140, 96);
      terrainGeo.rotateX(-Math.PI / 2);
      const terrainMat = new THREE.ShaderMaterial({
        uniforms: {
          uZOffset: { value: 0 },
          uHorizon: { value: new THREE.Color(0x0d0a13) },
          uNear: { value: new THREE.Color(0x030405) },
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
            // Keep terrain slightly below the flower sprite plane so foreground blossoms are never sliced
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
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      });
      const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
      terrainMesh.position.set(0, 0, -78);
      terrainMesh.renderOrder = 0;
      scene.add(terrainMesh);

      // Procedural particle field: flowers, leaves, dust
      const flowerCount = isCoarseOrSmall ? 5200 : 16000;
      const leafCount = isCoarseOrSmall ? 6800 : 22000;
      const dustCount = isCoarseOrSmall ? 140 : 360;
      const total = flowerCount + leafCount + dustCount;

      const positions = new Float32Array(total * 3);
      const colors = new Float32Array(total * 3);
      const types = new Float32Array(total);
      const sizes = new Float32Array(total);
      const seeds = new Float32Array(total);

      let idx = 0;
      const populate = (
        count: number,
        type: number,
        sizeMin: number,
        sizeMax: number,
        pickColor: (r: number) => [number, number, number],
      ) => {
        for (let i = 0; i < count; i++) {
          const x = (Math.random() - 0.5) * 145;
          const z = -Math.random() * LOOP_LENGTH;
          const lift =
            type === 2 ? 1.0 + Math.random() * 6.0 : 0.15 + Math.random() * 0.45;
          positions[idx * 3] = x;
          positions[idx * 3 + 1] = lift;
          positions[idx * 3 + 2] = z;

          const [cr, cg, cb] = pickColor(Math.random());
          colors[idx * 3] = cr;
          colors[idx * 3 + 1] = cg;
          colors[idx * 3 + 2] = cb;

          types[idx] = type;
          sizes[idx] = sizeMin + Math.random() * (sizeMax - sizeMin);
          seeds[idx] = Math.random() * 100.0;
          idx++;
        }
      };

      populate(flowerCount, 0, 14, 34, pickFlowerColor);
      populate(leafCount, 1, 10, 22, pickLeafColor);
      populate(dustCount, 2, 7, 16, () => [1.0, 0.96, 0.92]);

      const fieldGeo = new THREE.BufferGeometry();
      fieldGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      fieldGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      fieldGeo.setAttribute('aType', new THREE.BufferAttribute(types, 1));
      fieldGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      fieldGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

      const fieldMat = new THREE.ShaderMaterial({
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
            float sway = sin(uTime * 1.15 + aSeed * 0.7 + w.x * 0.08) * 0.16;
            w.x += sway;
            w.y = h(w.x, w.z) + lift;
            if (aType > 1.5) {
              w.y += sin(uTime * 0.8 + aSeed) * 0.55;
            }

            // Lift blossoms smoothly when hero scroll arrow is hovered
            if (uGather > 0.001) {
              float dir = sign(w.x + 0.001);
              float liftAmt = uGather * (2.2 + hash(aSeed) * 5.2);
              w.y += liftAmt * (aType < 0.5 ? 1.0 : 0.45);
              w.x += dir * uGather * 1.6;
            }

            // Staggered intro bloom
            float bloom = smoothstep(0.0, 1.0, clamp((uIntro - hash(aSeed) * 0.55) * 2.2, 0.0, 1.0));

            vec4 mv = modelViewMatrix * vec4(w, 1.0);
            float dist = -mv.z;
            vec4 clip = projectionMatrix * mv;

            // Desktop pointer perspective-scaled repulsion & glow: lush near camera, soft organic breeze in distant valley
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
            float distFade = smoothstep(145.0, 40.0, dist) * smoothstep(1.2, 5.5, dist);
            vAlpha = distFade * bloom;

            float scale = aSize * uPixelRatio * (24.0 / max(dist, 4.0));
            gl_PointSize = clamp(scale * (0.65 + 0.35 * bloom), 1.0, 86.0);
            gl_Position = clip;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vType;
          varying float vSeed;
          varying float vAlpha;
          varying float vGlow;

          void main() {
            if (vAlpha <= 0.01) discard;

            vec2 uv = gl_PointCoord * 2.0 - 1.0;
            float angle = vSeed * 0.6283;
            float c = cos(angle);
            float s = sin(angle);
            vec2 p = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);

            float r = length(p);
            // Smooth circular boundary so alpha hits 0 strictly inside the sprite quad
            float edgeFade = smoothstep(1.0, 0.68, r);
            if (edgeFade <= 0.001) discard;

            float alpha = 0.0;
            vec3 col = vColor;

            if (vType < 0.5) {
              // 5-petal polar SDF flower
              float ang = atan(p.y, p.x);
              float R = 0.42 + 0.5 * pow(abs(cos(2.5 * ang)), 1.4);
              float petal = smoothstep(R + 0.08, R - 0.12, r);
              float halo = exp(-r * r * 2.8) * 0.35 * edgeFade;
              float core = smoothstep(0.24, 0.05, r);
              col = mix(col, vec3(1.0, 0.96, 0.88), core * 0.85);
              col += vec3(0.25, 0.22, 0.3) * vGlow;
              alpha = (petal * 0.82 + halo) * vAlpha * edgeFade;
            } else if (vType < 1.5) {
              // Narrow rotated leaf
              float ell = length(p * vec2(1.0, 2.8));
              float leaf = smoothstep(1.0, 0.55, ell);
              alpha = leaf * 0.52 * vAlpha * edgeFade;
            } else {
              // Floating glowing dust
              float dotGlow = exp(-r * r * 5.0) * edgeFade;
              alpha = dotGlow * 0.72 * vAlpha;
            }

            if (alpha <= 0.01) discard;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const fieldPoints = new THREE.Points(fieldGeo, fieldMat);
      fieldPoints.frustumCulled = false;
      fieldPoints.renderOrder = 1;
      scene.add(fieldPoints);

      let camZ = 0;
      let speed = 1.6;
      let targetSpeed = 1.6;
      let gatherVal = 0;
      let pointerActive = 0;
      let pointerTarget = 0;
      let lastTime = performance.now();
      let introStart = lastTime;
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
        const scrollRatio = Math.min(window.scrollY / vh, 1);
        canvasWrap.style.opacity = String(1 - scrollRatio * 0.62);
      };
      updateScrollDim();

      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(window.innerHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(w, h, false);
        fieldMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
        fieldMat.uniforms.uAspect.value = w / h;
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
        fieldMat.uniforms.uPointer.value.set(nx, ny);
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
          terrainY + 1.5 + lookY * 1.1,
          camZ - 26,
        );

        terrainMesh.position.z = camZ - 78;
        terrainMat.uniforms.uZOffset.value = camZ;

        fieldMat.uniforms.uCamZ.value = camZ;
        fieldMat.uniforms.uTime.value = isReduced ? 0 : now * 0.001;
        fieldMat.uniforms.uIntro.value = introEase;
        fieldMat.uniforms.uGather.value = gatherVal;
        fieldMat.uniforms.uPointerActive.value = pointerActive;

        if (vignetteRef.current) {
          const vigOpacity = Math.min(0.38 + speed * 0.04, 0.92);
          vignetteRef.current.style.opacity = vigOpacity.toFixed(3);
        }

        renderer.render(scene, camera);
      };

      const tick = (now: number) => {
        if (disposed || !isPageVisible || reducedMotionQuery.matches) return;

        // Throttle mobile background fps when scrolled below hero to save battery
        if (isCoarseOrSmall && window.scrollY > window.innerHeight * 0.9) {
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
        fieldGeo.dispose();
        fieldMat.dispose();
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
        className="absolute inset-0 transition-opacity duration-150"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
      <div
        ref={vignetteRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(0, 0, 0, 0.84) 100%)',
          opacity: 0.42,
        }}
      />
    </div>
  );
}
