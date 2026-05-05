'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ALBUMS } from '../lib/albums';

function makePlaceholderTexture(slug, idx) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');

  const palette = [
    ['#1a0006', '#ff0033'],
    ['#0a0a14', '#5b0d1f'],
    ['#1b1207', '#ff6a00'],
    ['#070707', '#ff0033'],
    ['#0c0006', '#a30024'],
    ['#10000a', '#ff0033'],
  ];
  const [a, b] = palette[idx % palette.length];

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 6) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(24, 24, size - 48, 4);
  ctx.fillRect(24, size - 96, size - 48, 4);

  ctx.fillStyle = '#f4ede0';
  ctx.font = '700 48px "Syne", "Helvetica Neue", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText('DL91', 32, 40);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px "Syne", "Helvetica Neue", sans-serif';
  const label = slug.replace(/-/g, ' ').toUpperCase();
  ctx.fillText(label, 32, size - 86);

  return c;
}

function makeNoiseNormalTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const id = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const n = Math.random();
    const m = Math.random();
    id.data[i * 4 + 0] = 128 + (n - 0.5) * 90;
    id.data[i * 4 + 1] = 128 + (m - 0.5) * 90;
    id.data[i * 4 + 2] = 235 + Math.random() * 20;
    id.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
const smoothstep = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hash = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

const isMobile = () => typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);

export default function HeroSection() {
  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const flashRef = useRef(null);
  const chromaRef = useRef(null);
  const corner3Ref = useRef(null);
  const driftlineRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mobile = isMobile();
    const ASSEMBLE_COUNT = mobile ? 3000 : 6000;
    const HOVER_POOL = mobile ? 0 : 1200;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 200);
    const camHome = new THREE.Vector3(0, 0, 8);
    camera.position.copy(camHome);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0xff1a3d, 0.55);
    rim.position.set(-6, -2, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xff0033, 0.4, 30);
    fill.position.set(0, -3, 5);
    scene.add(fill);

    const objGroup = new THREE.Group();
    scene.add(objGroup);
    const albumGroup = new THREE.Group();
    scene.add(albumGroup);

    const noiseNormal = makeNoiseNormalTexture(256);

    let frameId = 0;
    let scrollProgress = 0;
    let isVisible = true;
    let objMeshes = [];

    // Visible viewport extents at z=0 (used for diagonal wrap and top-left logo offset).
    const viewport = { width: 12, height: 7 };
    const updateViewport = () => {
      const dist = camHome.z;
      const vh = 2 * dist * Math.tan((camera.fov * Math.PI / 180) / 2);
      viewport.height = vh;
      viewport.width = vh * camera.aspect;
    };
    updateViewport();

    // ---- Time / state ----
    const t0 = performance.now();
    let introPhase = 'pending'; // 'pending' (OBJ not loaded) → 'assemble' → 'done'
    let introStart = 0;

    // ---- Particle systems ----
    let assemblePoints = null;
    let assembleData = null;   // { starts, targets, targetsNav, delays, positions, count }
    let hoverPoints = null;
    let hoverData = null;
    let backIndices = null;    // indices into targets where z<0 (back face)

    // World-space anchor where the OBJ reconstitutes (matches nav-brand screen rect).
    const navLogoWorld = new THREE.Vector3(0, 0, 0);

    // ---- Hover state ----
    let objHover = false;
    let objHoverActive = 0;
    let cardHover = -1;

    // ---- OBJ load ----
    const tryLoadMtl = (mtlPath) =>
      new Promise((resolve) => {
        new MTLLoader().setResourcePath('/models/').load(
          mtlPath,
          (mat) => { mat.preload(); resolve(mat); },
          undefined,
          () => resolve(null)
        );
      });

    (async () => {
      const materials = (await tryLoadMtl('/models/dl91.mtl').catch(() => null)) || null;
      const objLoader = new OBJLoader();
      if (materials) objLoader.setMaterials(materials);

      objLoader.load(
        '/models/dl91.obj',
        (obj) => {
          obj.traverse((child) => {
            if (!child.isMesh) return;
            child.geometry.computeVertexNormals();
            child.material = new THREE.MeshPhysicalMaterial({
              color: 0x6a6a6a,
              metalness: 0.78,
              roughness: 0.55,
              clearcoat: 0.3,
              clearcoatRoughness: 0.55,
              envMapIntensity: 0.45,
              normalMap: noiseNormal,
              normalScale: new THREE.Vector2(0.6, 0.6),
              transparent: true,
              opacity: 0,
            });
            objMeshes.push(child);
          });

          const box = new THREE.Box3().setFromObject(obj);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          obj.position.sub(center);
          const scale = 3.4 / Math.max(size.x, size.y, size.z);
          obj.scale.setScalar(scale);
          objGroup.add(obj);

          buildParticles();
          introPhase = 'assemble';
          introStart = performance.now();
        },
        undefined,
        (err) => console.error('OBJ load error', err)
      );
    })();

    // Locates the navbar brand's screen rect and converts to world coords at z=0,
    // so the OBJ reconstitution + particle convergence both anchor on the real DOM logo.
    const computeNavLogoWorld = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (!Number.isFinite(cw) || !Number.isFinite(ch) || cw <= 0 || ch <= 0) return;
      const slot = document.querySelector('.nav__logo-slot');
      let cx, cy;
      if (slot) {
        const r = slot.getBoundingClientRect();
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
      } else {
        cx = 80;
        cy = 32;
      }
      const ndcX = (cx / cw) * 2 - 1;
      const ndcY = -((cy / ch) * 2 - 1);
      navLogoWorld.set(
        ndcX * viewport.width / 2,
        ndcY * viewport.height / 2,
        0
      );
    };

    // Computes the per-particle "nav-logo" target by scaling the OBJ surface samples
    // down and offsetting to navLogoWorld. Particles converge here, then OBJ takes over.
    const recomputeNavTargets = () => {
      if (!assembleData) return;
      if (!Number.isFinite(viewport.width) || viewport.width <= 0) return;
      computeNavLogoWorld();
      const k = 0.10; // matches the OBJ reconstitute scale so cloud/OBJ sit congruent
      const offX = navLogoWorld.x;
      const offY = navLogoWorld.y;
      const { targets, targetsNav, count } = assembleData;
      for (let i = 0; i < count; i++) {
        targetsNav[i * 3]     = targets[i * 3]     * k + offX;
        targetsNav[i * 3 + 1] = targets[i * 3 + 1] * k + offY;
        targetsNav[i * 3 + 2] = targets[i * 3 + 2] * k;
      }
    };

    const buildParticles = () => {
      objGroup.updateMatrixWorld(true);

      // Strip each mesh's geometry to position-only (non-indexed). OBJLoader sometimes
      // produces meshes with mismatched attribute layouts (some have uvs, some don't),
      // which makes mergeGeometries return null silently → MeshSurfaceSampler emits NaN
      // samples → BufferAttribute NaN → "computeBoundingSphere: radius NaN". Forcing
      // a uniform position-only schema is the simplest robust fix.
      const transformed = objMeshes.map((m) => {
        let src = m.geometry;
        if (src.index) src = src.toNonIndexed();
        const pos = src.attributes.position;
        const arr = new Float32Array(pos.array.length);
        arr.set(pos.array);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        g.applyMatrix4(m.matrixWorld);
        return g;
      });
      let merged = transformed.length === 1
        ? transformed[0]
        : BufferGeometryUtils.mergeGeometries(transformed, false);
      if (!merged) merged = transformed[0]; // defensive: fall back to first geometry
      transformed.forEach((g) => { if (g !== merged) g.dispose(); });

      const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)).build();
      const tmp = new THREE.Vector3();

      const starts = new Float32Array(ASSEMBLE_COUNT * 3);
      const targets = new Float32Array(ASSEMBLE_COUNT * 3);
      const targetsNav = new Float32Array(ASSEMBLE_COUNT * 3);
      const delays = new Float32Array(ASSEMBLE_COUNT);
      const positions = new Float32Array(ASSEMBLE_COUNT * 3);
      const back = [];

      for (let i = 0; i < ASSEMBLE_COUNT; i++) {
        sampler.sample(tmp);
        // Skip degenerate samples (NaN/Infinity) — extremely rare but cheap to guard.
        if (!Number.isFinite(tmp.x) || !Number.isFinite(tmp.y) || !Number.isFinite(tmp.z)) {
          tmp.set(0, 0, 0);
        }
        targets[i * 3] = tmp.x;
        targets[i * 3 + 1] = tmp.y;
        targets[i * 3 + 2] = tmp.z;
        if (tmp.z < 0) back.push(i);

        const phi = Math.random() * Math.PI * 2;
        const cosTheta = Math.random() * 2 - 1;
        const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
        const r = 22 + Math.random() * 8;
        const sx = r * sinTheta * Math.cos(phi);
        const sy = r * sinTheta * Math.sin(phi);
        const sz = r * cosTheta;
        starts[i * 3] = sx;
        starts[i * 3 + 1] = sy;
        starts[i * 3 + 2] = sz;
        positions[i * 3] = sx;
        positions[i * 3 + 1] = sy;
        positions[i * 3 + 2] = sz;

        delays[i] = Math.random() * 0.8;
      }
      backIndices = back.length ? back : Array.from({ length: ASSEMBLE_COUNT }, (_, i) => i);

      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xff5570,
        size: 0.045,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      });
      assemblePoints = new THREE.Points(geom, mat);
      assemblePoints.frustumCulled = false; // bounding-sphere is recomputed per-frame; skip cull
      scene.add(assemblePoints);
      assembleData = { starts, targets, targetsNav, delays, positions, count: ASSEMBLE_COUNT };

      recomputeNavTargets();

      // Hover-spawn pool — same color/size, separate buffer that pops out from the back.
      if (HOVER_POOL > 0) {
        const hPos = new Float32Array(HOVER_POOL * 3);
        const hBirth = new Float32Array(HOVER_POOL);
        const hVel = new Float32Array(HOVER_POOL * 3);
        for (let i = 0; i < HOVER_POOL; i++) {
          hBirth[i] = -1;
          hPos[i * 3] = 1000;
        }
        const hg = new THREE.BufferGeometry();
        hg.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
        const hm = new THREE.PointsMaterial({
          color: 0xff5570,
          size: 0.05,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        hoverPoints = new THREE.Points(hg, hm);
        hoverPoints.frustumCulled = false;
        scene.add(hoverPoints);
        hoverData = {
          positions: hPos,
          births: hBirth,
          velocities: hVel,
          writeIdx: 0,
          lastFrame: performance.now(),
        };
      }
    };

    // ---- Cards ----
    const planeGeom = new THREE.PlaneGeometry(1, 1); // back to original 1:1
    const cards = [];

    const CARD_COUNT = 16;
    const heroAlbums = Array.from({ length: CARD_COUNT }, (_, i) => ALBUMS[i % ALBUMS.length]);

    const makeCard = (album, i, total) => {
      const tex = new THREE.CanvasTexture(makePlaceholderTexture(album.slug, i));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      tex.needsUpdate = true;

      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 });

      if (album.cover) {
        new THREE.TextureLoader().load(album.cover, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          mat.map = t;
          mat.needsUpdate = true;
        });
      }

      const mesh = new THREE.Mesh(planeGeom, mat);
      const baseScale = 0.78 + ((i * 0.31) % 0.42); // 0.78 – 1.20
      mesh.scale.set(baseScale, baseScale, 1);

      // Burst home (radial scatter when the OBJ explodes).
      const angle = (i / total) * Math.PI * 2 + i * 0.27;
      const radius = 2.4 + ((i * 1.61803398) % 2.6);
      const burstHome = new THREE.Vector3(
        Math.cos(angle) * radius * 1.3,
        Math.sin(angle) * radius * 0.85 + ((i % 5) - 2) * 0.18,
        -1.2 + ((i * 0.63) % 2.4)
      );

      // Diagonal-stream parameterization: each card occupies a fixed paramFrac in [0,1)
      // along the screen diagonal. Render time, that fraction is mapped to a world
      // position along (cosA, -sinA) of length diagLen. Drift increments paramFrac
      // uniformly so every card travels the same direction at the same pace; when one
      // exits the bottom-right end (paramT >= diagLen), it re-emerges at top-left
      // (paramT mod diagLen). This eliminates the "random re-entry" feel of independent
      // per-axis modulo wraps.
      const paramFrac = i / total;                   // 0..1, evenly spaced
      const perpJitter = hash(i + 1);                // -1..1, perpendicular spread

      mesh.userData = {
        baseScale,
        burstHome,
        paramFrac,
        perpJitter,
        zJitter: hash(i + 5) * 0.5,
        homeRot: hash(i + 7) * 0.18,
        burstDelay: (i * 0.04) % 0.16,
        bobSeed: i * 1.37,
        hover: 0,
      };
      mesh.position.set(0, 0, 0);
      mesh.rotation.z = 0;

      albumGroup.add(mesh);
      cards.push(mesh);
    };

    heroAlbums.forEach((a, i) => makeCard(a, i, CARD_COUNT));

    // ---- Resize ----
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateViewport();
      recomputeNavTargets();
    };

    // ---- Scroll ----
    const onScroll = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const range = hero.offsetHeight - window.innerHeight;
      if (range <= 0) return;
      scrollProgress = clamp01(-rect.top / range);
    };

    // ---- Pointer ----
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (objMeshes.length && scrollProgress < 0.30 && introPhase === 'done') {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(objMeshes, false);
        objHover = hits.length > 0;
      } else {
        objHover = false;
      }
      if (cards.length && scrollProgress > 0.45) {
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(cards, false);
        cardHover = hits.length ? cards.indexOf(hits[0].object) : -1;
        renderer.domElement.style.cursor = cardHover >= 0 ? 'pointer' : 'default';
      } else {
        if (cardHover !== -1) renderer.domElement.style.cursor = 'default';
        cardHover = -1;
      }
    };
    const onPointerLeave = () => {
      objHover = false;
      cardHover = -1;
      renderer.domElement.style.cursor = 'default';
    };

    // ---- Hover-spawn helper: pulls from back-face surface samples (z<0 in OBJ frame).
    const spawnHoverParticle = (n = 1) => {
      if (!hoverData || !assembleData || !backIndices) return;
      const { targets } = assembleData;
      const pool = backIndices;
      for (let k = 0; k < n; k++) {
        const idx = hoverData.writeIdx;
        hoverData.writeIdx = (hoverData.writeIdx + 1) % HOVER_POOL;
        const si = pool[Math.floor(Math.random() * pool.length)];
        const sx = targets[si * 3];
        const sy = targets[si * 3 + 1];
        const sz = targets[si * 3 + 2];
        hoverData.positions[idx * 3]     = sx;
        hoverData.positions[idx * 3 + 1] = sy;
        hoverData.positions[idx * 3 + 2] = sz;
        // Velocity: outward from origin (back-face samples have z<0, so this carries
        // particles further behind the object — away from the camera).
        const len = Math.hypot(sx, sy, sz) || 1;
        const speed = 1.4 + Math.random() * 0.8;
        hoverData.velocities[idx * 3]     = (sx / len) * speed + (Math.random() - 0.5) * 0.5;
        hoverData.velocities[idx * 3 + 1] = (sy / len) * speed + (Math.random() - 0.5) * 0.5;
        hoverData.velocities[idx * 3 + 2] = (sz / len) * speed + (Math.random() - 0.5) * 0.5;
        hoverData.births[idx] = performance.now();
      }
    };

    // ---- Render ----
    const setOverlay = (el, op) => { if (el) el.style.opacity = String(op); };

    let prevDriftLineOpacity = -1;

    const render = () => {
      const p = scrollProgress;
      const now = performance.now();
      const elapsed = (now - t0) / 1000;

      // ===== INTRO ASSEMBLY (one-shot) =====
      if (introPhase === 'assemble' && assembleData) {
        const t = (now - introStart) / 1000;
        const { positions, starts, targets, delays, count } = assembleData;
        const fadeIn = clamp01(t / 0.4);
        let allDone = true;
        for (let i = 0; i < count; i++) {
          const localT = clamp01((t - delays[i]) / 1.4);
          const eased = easeOutCubic(localT);
          positions[i * 3]     = lerp(starts[i * 3],     targets[i * 3],     eased);
          positions[i * 3 + 1] = lerp(starts[i * 3 + 1], targets[i * 3 + 1], eased);
          positions[i * 3 + 2] = lerp(starts[i * 3 + 2], targets[i * 3 + 2], eased);
          if (eased < 1) allDone = false;
        }
        assemblePoints.geometry.attributes.position.needsUpdate = true;
        assemblePoints.material.opacity = fadeIn;

        if (allDone && t > 1.8) {
          // Fade particles out, fade OBJ in over 450ms — then enter idle.
          const k = clamp01((t - 1.8) / 0.45);
          assemblePoints.material.opacity = (1 - k) * fadeIn;
          // OBJ opacity will be set in the OBJ block below; stash an "intro fade-in" factor.
          if (k >= 1) {
            introPhase = 'done';
            assemblePoints.material.opacity = 0;
          }
        }
      }

      const introFade = introPhase === 'done' ? 1 : (() => {
        const t = (now - introStart) / 1000;
        return clamp01((t - 1.8) / 0.45);
      })();

      // ===== OBJ + scroll choreography =====
      let objScale = 1;
      let objRotY = 0;
      let objJitterX = 0, objJitterY = 0;
      let objOpacityScroll = 1;
      let camShakeX = 0, camShakeY = 0;
      let flash = 0, chroma = 0;

      const idleWeight = 1 - smoothstep(p / 0.10);
      const floatY = Math.sin(elapsed * 0.9) * 0.18 * idleWeight;
      const floatX = Math.cos(elapsed * 0.6) * 0.10 * idleWeight;
      const floatRot = Math.sin(elapsed * 0.4) * 0.22 * idleWeight;

      if (p < 0.10) {
        objRotY = floatRot;
        objJitterX = floatX;
        objJitterY = floatY;
      } else if (p < 0.30) {
        const t = (p - 0.10) / 0.20;
        objRotY = floatRot * (1 - t) + t * Math.PI * 1.5;
        objJitterX = floatX * (1 - t) + Math.sin(p * 380) * 0.06 * t;
        objJitterY = floatY * (1 - t) + Math.cos(p * 410) * 0.06 * t;
        objScale = 1 + t * 0.18;
      } else if (p < 0.45) {
        const t = (p - 0.30) / 0.15;
        const k = smoothstep(t);
        objRotY = Math.PI * 1.5 + k * Math.PI * 3.2;
        objScale = lerp(1.18, 0.0, smoothstep(t * 1.05));
        const vibE = 1 - t;
        objJitterX = Math.sin(p * 520) * 0.10 * vibE;
        objJitterY = Math.cos(p * 540) * 0.10 * vibE;
        camShakeX = hash(Math.floor(p * 200)) * 0.18 * (1 - t);
        camShakeY = hash(Math.floor(p * 200) + 17) * 0.18 * (1 - t);
        flash = Math.max(0, 1 - Math.abs(t - 0.18) * 6);
        chroma = Math.max(0, 1 - Math.abs(t - 0.30) * 4) * 0.9;
        objOpacityScroll = 1 - smoothstep(t * 1.4);
      } else if (p < 0.55) {
        // Particles are migrating to nav anchor — OBJ stays gone.
        objScale = 0;
        objOpacityScroll = 0;
      } else {
        // Reconstitute the OBJ at the navbar logo position. Particles fade out in
        // the same window so it reads as: cloud collapses → solid 3D logo materializes.
        const reconK = clamp01((p - 0.55) / 0.10);
        objScale = 0.14 * reconK;
        objOpacityScroll = reconK;
        objJitterX = Math.sin(elapsed * 0.6) * 0.015 * reconK;
        objJitterY = Math.cos(elapsed * 0.5) * 0.015 * reconK;
        objRotY = Math.sin(elapsed * 0.4) * 0.18;
      }

      objHoverActive += ((objHover ? 1 : 0) - objHoverActive) * 0.18;

      // After p >= 0.55 the OBJ lives at navLogoWorld; before, it's centered.
      const baseX = (p >= 0.55) ? navLogoWorld.x : 0;
      const baseY = (p >= 0.55) ? navLogoWorld.y : 0;
      objGroup.rotation.y = objRotY;
      objGroup.position.set(baseX + objJitterX, baseY + objJitterY, 0);
      objGroup.scale.setScalar(objScale);
      const finalObjOpacity = objOpacityScroll * introFade;
      for (const m of objMeshes) m.material.opacity = finalObjOpacity;

      // ===== Particle behaviour post-assembly =====
      // p < 0.30: invisible (assembly is done, points sit at OBJ surface)
      // 0.30 ≤ p < 0.55: migrate from OBJ-surface targets → nav-logo targets
      // 0.55 ≤ p < 0.65: handoff — particles fade out as OBJ reconstitutes at nav
      // p ≥ 0.65: invisible
      if (introPhase === 'done' && assembleData) {
        const { positions, targets, targetsNav, delays, count } = assembleData;
        const mat = assemblePoints.material;

        if (p < 0.30) {
          mat.opacity = 0;
        } else if (p < 0.55) {
          const burstP = (p - 0.30) / 0.25; // 0..1
          for (let i = 0; i < count; i++) {
            const localT = clamp01((burstP * 1.4 - delays[i] * 0.4) / 1.0);
            const eased = easeInOutCubic(localT);
            positions[i * 3]     = lerp(targets[i * 3],     targetsNav[i * 3],     eased);
            positions[i * 3 + 1] = lerp(targets[i * 3 + 1], targetsNav[i * 3 + 1], eased);
            positions[i * 3 + 2] = lerp(targets[i * 3 + 2], targetsNav[i * 3 + 2], eased);
          }
          assemblePoints.geometry.attributes.position.needsUpdate = true;
          mat.opacity = clamp01((p - 0.30) / 0.05);
        } else if (p < 0.65) {
          // Hold position at nav targets with a tiny breathing offset; fade out as OBJ rises.
          for (let i = 0; i < count; i++) {
            positions[i * 3]     = targetsNav[i * 3]     + Math.sin(elapsed * 0.5 + i * 0.013) * 0.012;
            positions[i * 3 + 1] = targetsNav[i * 3 + 1] + Math.cos(elapsed * 0.45 + i * 0.017) * 0.012;
            positions[i * 3 + 2] = targetsNav[i * 3 + 2];
          }
          assemblePoints.geometry.attributes.position.needsUpdate = true;
          mat.opacity = 1 - clamp01((p - 0.55) / 0.10);
        } else {
          mat.opacity = 0;
        }
      }

      // Hover-spawn (back-face). Active while OBJ is solid + idle.
      if (hoverData && hoverPoints) {
        const dt = Math.min(0.05, (now - hoverData.lastFrame) / 1000);
        hoverData.lastFrame = now;

        if (objHoverActive > 0.05 && finalObjOpacity > 0.1) {
          const spawn = Math.round(6 + 22 * objHoverActive);
          spawnHoverParticle(spawn);
        }
        let live = 0;
        for (let i = 0; i < HOVER_POOL; i++) {
          const b = hoverData.births[i];
          if (b < 0) continue;
          const age = (now - b) / 1000;
          if (age > 1.0) {
            hoverData.births[i] = -1;
            hoverData.positions[i * 3] = 1000;
            hoverData.positions[i * 3 + 1] = 1000;
            hoverData.positions[i * 3 + 2] = 1000;
            continue;
          }
          live++;
          // Slight drift so back-face particles read as "popping out from behind".
          hoverData.velocities[i * 3 + 2] -= dt * 0.6; // pull further back
          hoverData.positions[i * 3]     += hoverData.velocities[i * 3]     * dt;
          hoverData.positions[i * 3 + 1] += hoverData.velocities[i * 3 + 1] * dt;
          hoverData.positions[i * 3 + 2] += hoverData.velocities[i * 3 + 2] * dt;
        }
        hoverPoints.geometry.attributes.position.needsUpdate = true;
        hoverPoints.material.opacity = live > 0 ? 0.85 : 0;
      }

      // ===== Cards =====
      // Single diagonal stream: every card travels along the screen diagonal at the
      // same world-units-per-second rate. Each card's paramFrac ∈ [0,1) gives its
      // baseline position along the diagonal; a shared driftDist advances them. When
      // paramT exits the bottom-right end, modulo wrap returns it to the top-left —
      // so cards always re-emerge from the same corner, never "a random point".
      const spanX = viewport.width + 4;
      const spanY = viewport.height + 3;
      const diagLen = Math.hypot(spanX, spanY);
      const cosA = spanX / diagLen;
      const sinA = spanY / diagLen;
      const driftSpeed = 0.55;
      const driftDist = elapsed * driftSpeed + Math.max(0, p - 0.55) * 4.0;

      cards.forEach((card, i) => {
        const ud = card.userData;
        const cStart = 0.30 + ud.burstDelay;
        const cEnd = 0.45 + ud.burstDelay;
        const bp = clamp01((p - cStart) / (cEnd - cStart));
        const c1 = 1.70158;
        const c3 = c1 + 1;
        const easeBack = bp === 0 ? 0 : bp === 1 ? 1 : 1 + c3 * Math.pow(bp - 1, 3) + c1 * Math.pow(bp - 1, 2);

        const bx = ud.burstHome.x * easeBack;
        const by = ud.burstHome.y * easeBack;
        const bz = ud.burstHome.z * easeBack;

        // Diagonal-stream position: paramT cycles through [0, diagLen).
        let paramT = (ud.paramFrac * diagLen + driftDist) % diagLen;
        if (paramT < 0) paramT += diagLen;
        const along = paramT - diagLen / 2;       // -L/2 .. +L/2
        const ax = along * cosA;
        const ay = -along * sinA;
        // Perpendicular spread (rotate +90° around z): perpDir = (-sinA, +cosA)
        const perpAmp = 1.55;
        const px = ud.perpJitter * perpAmp * (-sinA);
        const py = ud.perpJitter * perpAmp * (cosA);
        const lx = ax + px + Math.cos(elapsed * 0.35 + ud.bobSeed) * 0.10;
        const ly = ay + py + Math.sin(elapsed * 0.55 + ud.bobSeed) * 0.14;
        const lz = ud.zJitter + Math.cos(elapsed * 0.45 + ud.bobSeed) * 0.18;

        // Edge fade at both ends of the diagonal so cards softly enter/exit.
        const edge = clamp01((diagLen / 2 - Math.abs(along)) / 1.4);

        const rg = clamp01((p - 0.45) / 0.10);
        const rgK = smoothstep(rg);

        const x = lerp(bx, lx, rgK);
        const y = lerp(by, ly, rgK);
        const z = lerp(bz, lz, rgK);

        const hoverTarget = (i === cardHover) ? 1 : 0;
        ud.hover += (hoverTarget - ud.hover) * 0.18;
        if (Math.abs(ud.hover - hoverTarget) < 0.001) ud.hover = hoverTarget;
        const s = ud.baseScale * (1 + 0.13 * ud.hover);
        card.scale.set(s, s, 1);
        card.material.color.setScalar(1 + 0.32 * ud.hover);

        card.position.set(x, y, z);
        card.rotation.z = ud.homeRot * (1 + Math.sin(elapsed * 0.4 + ud.bobSeed) * 0.2 * rgK)
          + lerp(0, hash(i + 11) * 0.10, rgK);

        const burstOpacity = smoothstep(clamp01(bp * 1.6));
        const linearOpacity = edge;
        card.material.opacity = lerp(burstOpacity, linearOpacity, rgK);
      });

      // Camera
      camera.position.set(camHome.x + camShakeX, camHome.y + camShakeY, camHome.z);
      camera.lookAt(0, 0, 0);

      setOverlay(flashRef.current, flash);
      setOverlay(chromaRef.current, chroma);
      if (corner3Ref.current) {
        const label = p > 0.55 ? 'ALBUMS / DRIFT' : p > 0.45 ? 'ALBUMS / REGROUP' : p > 0.30 ? 'BURST / LIVE' : 'OBJ.MESH / LIVE';
        if (corner3Ref.current.textContent !== label) corner3Ref.current.textContent = label;
      }
      if (driftlineRef.current) {
        const op = p > 0.55 ? clamp01((p - 0.55) / 0.10) : 0;
        if (Math.abs(op - prevDriftLineOpacity) > 0.01) {
          driftlineRef.current.style.opacity = String(op);
          prevDriftLineOpacity = op;
        }
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      // Always render when visible — we have continuous time-driven motion (idle float,
      // particle breathing, linear drift, hover transitions). Cost: ~22 cards + 6k point
      // updates per frame, well within budget on desktop.
      if (isVisible) render();
      frameId = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { isVisible = e.isIntersecting; }),
      { threshold: 0.01 }
    );
    io.observe(container);

    onScroll();
    render();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      pmrem.dispose();
      noiseNormal.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
      planeGeom.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh || obj.isPoints) {
          obj.geometry?.dispose?.();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => { m.map?.dispose?.(); m.dispose?.(); });
          else { obj.material?.map?.dispose?.(); obj.material?.dispose?.(); }
        }
      });
    };
  }, []);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="hero__sticky">
        <div className="hero__bg-grid" aria-hidden="true" />
        <div className="hero__noise" aria-hidden="true" />
        <div className="hero__canvas" ref={containerRef} />
        <div className="hero__driftline" ref={driftlineRef} aria-hidden="true">
          DL91 FM<span className="hero__driftline-accent">is the Future.</span>
        </div>
        <div className="hero__chroma" ref={chromaRef} aria-hidden="true" />
        <div className="hero__flash" ref={flashRef} aria-hidden="true" />
        <div className="hero__bottom-fade" aria-hidden="true" />

        <div className="hero__corner hero__corner--tl"><span>{'// 00.HERO'}</span></div>
        <div className="hero__corner hero__corner--tr"><span>SCROLL TO BURST</span></div>
        <div className="hero__corner hero__corner--bl"><span ref={corner3Ref}>OBJ.MESH / LIVE</span></div>
        <div className="hero__corner hero__corner--br"><span>DL91 / 2026</span></div>
      </div>
    </section>
  );
}
