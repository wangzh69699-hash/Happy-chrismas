import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  getTreeRadiusAtY,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STAR_CENTER,
  TREE_BASE_Y,
  TREE_CENTER_X,
  TREE_TOP_Y,
} from '../data/treeGeometry';

export interface ActiveTip {
  x: number;
  y: number;
  color: string;
}

export interface ParticleCanvasHandle {
  spawnStarBurst: () => void;
  spawnRipple: (clientX: number, clientY: number) => void;
  resetParticles: () => void;
}

interface ParticleCanvasProps {
  elapsedRef: React.MutableRefObject<number>;
  activeTipsRef: React.MutableRefObject<ActiveTip[]>;
  ambientOnly?: boolean;
  stageRef?: React.RefObject<HTMLDivElement | null>;
}

interface BgStar {
  nx: number;
  ny: number;
  r: number;
  phase: number;
  speed: number;
  tint: 'gold' | 'ivory' | 'rose';
}

interface ConvergeParticle {
  startAngle: number;
  startDist: number;
  spinTurns: number;
  delay: number;
  size: number;
  tint: 'gold' | 'rose';
}

interface HelixParticle {
  t: number; // 0 (top) to 1 (bottom)
  baseAngle: number;
  radialOffset: number;
  yJitter: number;
  size: number;
  phase: number;
  strand: 0 | 1;
  tint: 'gold' | 'ivory' | 'rose';
}

interface Snowflake {
  x: number;
  y: number;
  vy: number;
  vxDrift: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  r: number;
  opacity: number;
  blurType: 'crisp' | 'bokeh';
}

interface DynamicSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tint: 'gold' | 'rose' | 'ivory';
  gravity: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  tint: 'gold' | 'rose';
  lineWidth: number;
}

function createGlowSprite(inner: string, mid: string, outer: string, size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (g) {
    const half = size / 2;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, mid);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return c;
}

interface WingBokehMote {
  side: -1 | 1;
  wingFrac: number;
  ny: number;
  r: number;
  driftSpeed: number;
  swayAmp: number;
  phase: number;
  tint: 'gold' | 'rose' | 'ivory';
}

export const ParticleCanvas = forwardRef<ParticleCanvasHandle, ParticleCanvasProps>(
  function ParticleCanvas({ elapsedRef, activeTipsRef, ambientOnly = false, stageRef }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const ambientOnlyRef = useRef<boolean>(ambientOnly);
    ambientOnlyRef.current = ambientOnly;
    const syncMetricsFnRef = useRef<(() => void) | null>(null);
    const dynamicSparksRef = useRef<DynamicSpark[]>([]);
    const ripplesRef = useRef<RippleWave[]>([]);
    const starBoostRef = useRef<number>(0);
    const stageMetricsRef = useRef({
      width: 450,
      height: 800,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    });

    useImperativeHandle(ref, () => ({
      spawnStarBurst() {
        const { scale, offsetX, offsetY } = stageMetricsRef.current;
        const sx = offsetX + STAR_CENTER.x * scale;
        const sy = offsetY + STAR_CENTER.y * scale;

        starBoostRef.current = 1.0;

        // Expanding golden & rose light waves from the crown star
        ripplesRef.current.push(
          {
            x: sx,
            y: sy,
            radius: 6 * scale,
            maxRadius: 155 * scale,
            life: 0,
            maxLife: 1.35,
            tint: 'gold',
            lineWidth: 2.2,
          },
          {
            x: sx,
            y: sy,
            radius: 2 * scale,
            maxRadius: 105 * scale,
            life: 0,
            maxLife: 1.05,
            tint: 'rose',
            lineWidth: 1.4,
          }
        );

        // Radiant starlight burst + gentle cascading stardust
        for (let i = 0; i < 72; i++) {
          const angle = (Math.PI * 2 * i) / 72 + (Math.random() - 0.5) * 0.25;
          const speed = (50 + Math.random() * 145) * scale;
          const tint: DynamicSpark['tint'] =
            i % 4 === 0 ? 'rose' : i % 3 === 0 ? 'ivory' : 'gold';
          dynamicSparksRef.current.push({
            x: sx,
            y: sy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed * 0.85,
            life: 0,
            maxLife: 1.1 + Math.random() * 1.1,
            size: (2.2 + Math.random() * 3.4) * Math.max(0.8, scale),
            tint,
            gravity: 34 * scale,
          });
        }
      },

      spawnRipple(clientX: number, clientY: number) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const { scale } = stageMetricsRef.current;
        const s = Math.max(0.75, scale);

        ripplesRef.current.push(
          {
            x,
            y,
            radius: 4,
            maxRadius: 88 * s,
            life: 0,
            maxLife: 1.1,
            tint: 'gold',
            lineWidth: 1.5,
          },
          {
            x,
            y,
            radius: 2,
            maxRadius: 56 * s,
            life: 0,
            maxLife: 0.85,
            tint: 'rose',
            lineWidth: 1.1,
          }
        );

        for (let i = 0; i < 16; i++) {
          const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
          const speed = (22 + Math.random() * 48) * s;
          dynamicSparksRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 14 * s,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.65,
            size: (1.8 + Math.random() * 2.4) * s,
            tint: i % 3 === 0 ? 'rose' : 'gold',
            gravity: -10 * s, // softly float upward
          });
        }
      },

      resetParticles() {
        dynamicSparksRef.current = [];
        ripplesRef.current = [];
        starBoostRef.current = 0;
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      // Pre-rendered radial glow sprites for smooth 60fps performance
      const sprites = {
        gold: createGlowSprite(
          'rgba(255, 248, 220, 1)',
          'rgba(253, 214, 120, 0.48)',
          'rgba(253, 186, 70, 0)'
        ),
        ivory: createGlowSprite(
          'rgba(255, 255, 255, 1)',
          'rgba(255, 244, 224, 0.42)',
          'rgba(255, 240, 210, 0)'
        ),
        rose: createGlowSprite(
          'rgba(255, 240, 246, 1)',
          'rgba(249, 168, 212, 0.44)',
          'rgba(244, 114, 182, 0)'
        ),
        snow: createGlowSprite(
          'rgba(255, 255, 255, 0.92)',
          'rgba(226, 238, 255, 0.34)',
          'rgba(200, 220, 255, 0)'
        ),
      };

      // 1. Distant sky starfield
      const bgStars: BgStar[] = Array.from({ length: 82 }, (_, i) => ({
        nx: Math.random(),
        ny: Math.random(),
        r: 0.7 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
        tint: i % 5 === 0 ? 'rose' : i % 2 === 0 ? 'gold' : 'ivory',
      }));

      // 1b. Widescreen desktop peripheral stardust & floating bokeh motes
      const wingMotes: WingBokehMote[] = Array.from({ length: 76 }, (_, i) => ({
        side: i % 2 === 0 ? -1 : 1,
        wingFrac: 0.08 + Math.random() * 0.88,
        ny: Math.random(),
        r: i % 5 === 0 ? 3.2 + Math.random() * 3.4 : 1.0 + Math.random() * 1.8,
        driftSpeed: 0.008 + Math.random() * 0.015,
        swayAmp: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        tint: i % 4 === 0 ? 'rose' : i % 3 === 0 ? 'ivory' : 'gold',
      }));

      // 2. Crown star convergence particles (1.0s - 2.05s)
      const convergeParticles: ConvergeParticle[] = Array.from({ length: 115 }, (_, i) => ({
        startAngle: (i / 115) * Math.PI * 6 + Math.random() * 0.4,
        startDist: 65 + Math.random() * 195,
        spinTurns: 1.1 + Math.random() * 1.4,
        delay: Math.random() * 0.28,
        size: 2.2 + Math.random() * 3.8,
        tint: i % 5 === 0 ? 'rose' : 'gold',
      }));

      // 3. 3D Rotating Helical Golden Virtual Tree (250 luminous particles)
      const helixParticles: HelixParticle[] = Array.from({ length: 250 }, (_, i) => {
        const strand: 0 | 1 = i % 2 === 0 ? 0 : 1;
        const t = i / 250;
        const turns = 5.4;
        return {
          t,
          baseAngle: t * Math.PI * 2 * turns + (strand === 1 ? Math.PI : 0) + (Math.random() - 0.5) * 0.35,
          radialOffset: 0.88 + Math.random() * 0.28,
          yJitter: (Math.random() - 0.5) * 9,
          size: 2.0 + Math.random() * 3.6 + t * 1.2,
          phase: Math.random() * Math.PI * 2,
          strand,
          tint: i % 7 === 0 ? 'rose' : i % 3 === 0 ? 'ivory' : 'gold',
        };
      });

      // 4. Snowflakes
      const snowflakes: Snowflake[] = [];
      const initSnow = (w: number, h: number) => {
        snowflakes.length = 0;
        const count = Math.min(95, Math.max(58, Math.round((w * h) / 14000)));
        for (let i = 0; i < count; i++) {
          const isBokeh = i % 4 === 0;
          snowflakes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vy: isBokeh ? 14 + Math.random() * 16 : 20 + Math.random() * 24,
            vxDrift: -4 + Math.random() * 8,
            swayAmp: 8 + Math.random() * 18,
            swayFreq: 0.45 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            r: isBokeh ? 4.2 + Math.random() * 4.5 : 1.3 + Math.random() * 2.1,
            opacity: isBokeh ? 0.22 + Math.random() * 0.25 : 0.45 + Math.random() * 0.42,
            blurType: isBokeh ? 'bokeh' : 'crisp',
          });
        }
      };

      let prevInitW = 0;

      const handleResize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.parentElement?.clientWidth || window.innerWidth;
        const h = canvas.parentElement?.clientHeight || window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const stageRect = stageRef?.current?.getBoundingClientRect();
        const canvasRect = canvas.getBoundingClientRect();
        if (stageRect && stageRect.width > 0 && stageRect.height > 0) {
          const scale = Math.min(stageRect.width / STAGE_WIDTH, stageRect.height / STAGE_HEIGHT);
          stageMetricsRef.current = {
            width: w,
            height: h,
            scale,
            offsetX: stageRect.left - canvasRect.left + (stageRect.width - STAGE_WIDTH * scale) / 2,
            offsetY: stageRect.top - canvasRect.top + (stageRect.height - STAGE_HEIGHT * scale) / 2,
          };
        } else {
          const scale = Math.min(w / STAGE_WIDTH, h / STAGE_HEIGHT);
          stageMetricsRef.current = {
            width: w,
            height: h,
            scale,
            offsetX: (w - STAGE_WIDTH * scale) / 2,
            offsetY: (h - STAGE_HEIGHT * scale) / 2,
          };
        }

        if (snowflakes.length === 0 || Math.abs(w - prevInitW) > 120) {
          prevInitW = w;
          initSnow(w, h);
        }
      };

      syncMetricsFnRef.current = handleResize;
      handleResize();
      window.addEventListener('resize', handleResize);
      let resizeObs: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObs = new ResizeObserver(handleResize);
        if (canvas.parentElement) resizeObs.observe(canvas.parentElement);
        if (stageRef?.current) resizeObs.observe(stageRef.current);
      }

      let rafId = 0;
      let lastFrameTime = performance.now();
      let tipEmitAccumulator = 0;

      const drawFrame = (now: number) => {
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;

        const isAmbientOnly = ambientOnlyRef.current;
        const elapsed = isAmbientOnly ? now / 1000 : elapsedRef.current;
        const { width, height, scale, offsetX, offsetY } = stageMetricsRef.current;
        const stagePixelW = STAGE_WIDTH * scale;
        const leftSpace = Math.max(0, offsetX);
        const rightSpace = Math.max(0, width - (offsetX + stagePixelW));
        const isWidescreen = leftSpace + rightSpace > 120;

        // Pure black night sky fill
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);

        // Widescreen desktop atmospheric midnight & golden-rose ambient extensions
        if (isWidescreen) {
          const ambientFade = isAmbientOnly ? 0.85 : Math.min(1, elapsed / 2.2);
          const breathe = 0.88 + 0.12 * Math.sin(elapsed * 0.65);

          if (leftSpace > 30) {
            const leftWingX = leftSpace * 0.5;
            const leftR = Math.max(leftSpace * 1.15, height * 0.42);
            const leftGrad = ctx.createRadialGradient(leftWingX, height * 0.42, 8, leftWingX, height * 0.42, leftR);
            leftGrad.addColorStop(0, `rgba(22, 36, 74, ${0.32 * ambientFade * breathe})`);
            leftGrad.addColorStop(0.5, `rgba(48, 32, 64, ${0.14 * ambientFade})`);
            leftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = leftGrad;
            ctx.fillRect(0, 0, leftSpace + stagePixelW * 0.35, height);
          }

          if (rightSpace > 30) {
            const rightStart = offsetX + stagePixelW;
            const rightWingX = rightStart + rightSpace * 0.52;
            const rightR = Math.max(rightSpace * 0.95, height * 0.48);
            const rightGrad = ctx.createRadialGradient(rightWingX, height * 0.44, 8, rightWingX, height * 0.44, rightR);
            rightGrad.addColorStop(0, `rgba(24, 38, 76, ${0.3 * ambientFade * breathe})`);
            rightGrad.addColorStop(0.55, `rgba(76, 48, 42, ${0.12 * ambientFade})`);
            rightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = rightGrad;
            ctx.fillRect(rightStart - stagePixelW * 0.2, 0, rightSpace + stagePixelW * 0.2, height);
          }

          // Continuous subtle winter snow horizon glow across full desktop width
          const treeCenterPx = offsetX + TREE_CENTER_X * scale;
          const horizonY = offsetY + (TREE_BASE_Y + 42) * scale;
          const horizonGrad = ctx.createRadialGradient(treeCenterPx, horizonY, 20, treeCenterPx, horizonY, width * 0.68);
          horizonGrad.addColorStop(0, `rgba(252, 224, 158, ${0.11 * ambientFade})`);
          horizonGrad.addColorStop(0.45, `rgba(110, 168, 210, ${0.06 * ambientFade})`);
          horizonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = horizonGrad;
          ctx.fillRect(0, horizonY - height * 0.25, width, height * 0.5);
        }

        // Subtle warm ambient floor halo under tree & gifts after 5s
        if (!isAmbientOnly && elapsed > 4.2) {
          const floorAlpha = Math.min(1, (elapsed - 4.2) / 3.0) * 0.16;
          const fx = offsetX + TREE_CENTER_X * scale;
          const fy = offsetY + (TREE_BASE_Y + 34) * scale;
          const grad = ctx.createRadialGradient(fx, fy, 4, fx, fy, 175 * scale);
          grad.addColorStop(0, `rgba(252, 211, 130, ${floorAlpha})`);
          grad.addColorStop(0.55, `rgba(244, 143, 177, ${floorAlpha * 0.35})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 175 * scale, 52 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1. Distant background starlight (fades in 0s - 1s)
        const starfieldFade = isAmbientOnly ? 0.9 : Math.min(1, elapsed / 1.0);
        for (let i = 0; i < bgStars.length; i++) {
          const s = bgStars[i];
          const twinkle = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
          const alpha = starfieldFade * twinkle * 0.72;
          if (alpha <= 0.01) continue;
          const sx = s.nx * width;
          const sy = s.ny * height;
          const drawSize = s.r * 5.2;
          ctx.globalAlpha = alpha;
          ctx.drawImage(sprites[s.tint], sx - drawSize / 2, sy - drawSize / 2, drawSize, drawSize);
        }

        // 1b. Widescreen bilateral floating golden/rose stardust & bokeh
        if (isWidescreen) {
          const rightStart = offsetX + stagePixelW;
          for (let i = 0; i < wingMotes.length; i++) {
            const m = wingMotes[i];
            const useRight = m.side === 1 || leftSpace <= 30;
            const span = useRight ? rightSpace : leftSpace;
            if (span <= 24) continue;
            const yNorm = ((m.ny - elapsed * m.driftSpeed) % 1 + 1) % 1;
            const xBase = useRight
              ? rightStart + span * m.wingFrac
              : leftSpace * (1 - m.wingFrac);
            const px = xBase + Math.sin(elapsed * 0.7 + m.phase) * m.swayAmp;
            const py = yNorm * height;
            const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + m.phase));
            const edgeFade = Math.min(1, m.wingFrac * 1.6);
            const alpha = starfieldFade * twinkle * edgeFade * 0.58;
            if (alpha <= 0.01) continue;
            const sz = m.r * 5.4;
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprites[m.tint], px - sz / 2, py - sz / 2, sz, sz);
          }
        }

        // 2. Crown Star Convergence (0.9s - 2.15s)
        if (!isAmbientOnly && elapsed >= 0.85 && elapsed <= 2.35) {
          const starX = offsetX + STAR_CENTER.x * scale;
          const starY = offsetY + STAR_CENTER.y * scale;
          for (let i = 0; i < convergeParticles.length; i++) {
            const p = convergeParticles[i];
            const localT = (elapsed - (0.9 + p.delay)) / 0.95;
            if (localT < 0 || localT > 1.15) continue;
            const eased = 1 - Math.pow(1 - Math.min(1, localT), 2.5);
            const fade =
              localT < 0.2
                ? localT / 0.2
                : localT > 0.88
                  ? Math.max(0, 1 - (localT - 0.88) / 0.27)
                  : 1;
            const dist = p.startDist * (1 - eased) * scale;
            const angle = p.startAngle + eased * Math.PI * 2 * p.spinTurns;
            const px = starX + Math.cos(angle) * dist;
            const py = starY + Math.sin(angle) * dist * 0.82;
            const sz = p.size * (1.2 - eased * 0.45) * Math.max(0.85, scale) * 3.2;

            ctx.globalAlpha = fade * 0.88;
            ctx.drawImage(sprites[p.tint], px - sz / 2, py - sz / 2, sz, sz);
          }
        }

        // Star ignition bloom around 1.85s - 2.6s + interactive star boost
        if (starBoostRef.current > 0) {
          starBoostRef.current = Math.max(0, starBoostRef.current - dt * 0.75);
        }
        const starBloom = isAmbientOnly
          ? 0
          : (elapsed > 1.65 ? Math.min(1, (elapsed - 1.65) / 0.45) * 0.48 : 0) +
            starBoostRef.current * 0.55;
        if (starBloom > 0.01) {
          const sx = offsetX + STAR_CENTER.x * scale;
          const sy = offsetY + STAR_CENTER.y * scale;
          const pulse = 0.92 + 0.08 * Math.sin(elapsed * 2.6);
          const haloSz = (128 + starBoostRef.current * 65) * scale * pulse;
          ctx.globalAlpha = Math.min(0.95, starBloom);
          ctx.drawImage(sprites.gold, sx - haloSz / 2, sy - haloSz / 2, haloSz, haloSz);
        }

        // 3. 3D Rotating Helical Golden Virtual Christmas Tree (2.0s+)
        if (!isAmbientOnly && elapsed >= 2.0) {
          const drawWavefront = Math.min(1.06, (elapsed - 2.0) / 3.85);
          const rotSpeed = 0.42 + starBoostRef.current * 0.9;
          const rotAngle = (elapsed - 2.0) * rotSpeed;

          for (let i = 0; i < helixParticles.length; i++) {
            const hp = helixParticles[i];
            if (hp.t > drawWavefront) continue;

            const revealAlpha = Math.min(1, (drawWavefront - hp.t) * 14);
            const treeY = TREE_TOP_Y + hp.t * (TREE_BASE_Y - TREE_TOP_Y) + hp.yJitter;
            const radius = getTreeRadiusAtY(treeY) * hp.radialOffset;
            const angle = hp.baseAngle + rotAngle;
            const depth = Math.sin(angle); // -1 back, +1 front

            const px = offsetX + (TREE_CENTER_X + Math.cos(angle) * radius) * scale;
            const py = offsetY + (treeY + depth * radius * 0.16) * scale;

            const depthBright = 0.36 + 0.64 * ((depth + 1) * 0.5);
            const shimmer = 0.62 + 0.38 * Math.sin(elapsed * 2.8 + hp.phase);
            // Slightly soften spiral opacity after tree finishes so pine boughs & lights shine harmoniously
            const settleFactor = elapsed > 6.5 ? 0.74 : 0.95;

            const alpha = revealAlpha * depthBright * shimmer * settleFactor;
            if (alpha <= 0.02) continue;

            const sz =
              hp.size *
              (0.75 + 0.45 * ((depth + 1) * 0.5)) *
              Math.max(0.78, scale) *
              3.4;

            ctx.globalAlpha = Math.min(1, alpha + starBoostRef.current * 0.25);
            ctx.drawImage(sprites[hp.tint], px - sz / 2, py - sz / 2, sz, sz);
          }
        }

        // 4. Emit sparks from live SVG drawing brush tips
        const tips = activeTipsRef.current;
        if (tips.length > 0) {
          tipEmitAccumulator += dt;
          if (tipEmitAccumulator >= 0.016) {
            tipEmitAccumulator = 0;
            for (let i = 0; i < tips.length; i++) {
              const tip = tips[i];
              if (Math.random() > 0.68) continue;
              const cx = offsetX + tip.x * scale;
              const cy = offsetY + tip.y * scale;
              dynamicSparksRef.current.push({
                x: cx + (Math.random() - 0.5) * 4,
                y: cy + (Math.random() - 0.5) * 4,
                vx: (Math.random() - 0.5) * 32 * scale,
                vy: (-12 - Math.random() * 28) * scale,
                life: 0,
                maxLife: 0.45 + Math.random() * 0.55,
                size: (1.8 + Math.random() * 2.5) * Math.max(0.75, scale),
                tint: tip.color.includes('F9') || tip.color.includes('FB') ? 'rose' : 'gold',
                gravity: 22 * scale,
              });
            }
          }
        }

        // Update and render dynamic sparks (brush embers, star bursts, tap sparkles)
        const sparks = dynamicSparksRef.current;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.vy += sp.gravity * dt;
          sp.vx *= 0.985;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;

          const p = sp.life / sp.maxLife;
          const alpha = p < 0.2 ? p / 0.2 : Math.pow(1 - (p - 0.2) / 0.8, 1.5);
          const sz = sp.size * (1 - p * 0.4) * 3.8;

          ctx.globalAlpha = Math.max(0, alpha * 0.92);
          ctx.drawImage(sprites[sp.tint], sp.x - sz / 2, sp.y - sz / 2, sz, sz);
        }

        // Update and render ripple waves
        const ripples = ripplesRef.current;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rw = ripples[i];
          rw.life += dt;
          if (rw.life >= rw.maxLife) {
            ripples.splice(i, 1);
            continue;
          }
          const t = rw.life / rw.maxLife;
          const eased = 1 - Math.pow(1 - t, 2.6);
          const currR = rw.radius + (rw.maxRadius - rw.radius) * eased;
          const alpha = (1 - t) * (1 - t) * 0.55;

          ctx.globalAlpha = alpha;
          ctx.strokeStyle = rw.tint === 'rose' ? '#F9A8D4' : '#FDE68A';
          ctx.lineWidth = rw.lineWidth * (1 - t * 0.4);
          ctx.beginPath();
          ctx.arc(rw.x, rw.y, currR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 5. Slow Romantic Snowfall (fades in smoothly from 7.2s to 9.5s, or gentle ambient in generator)
        if (isAmbientOnly || elapsed >= 7.2) {
          const snowFade = isAmbientOnly ? 0.55 : Math.min(1, (elapsed - 7.2) / 2.2);
          for (let i = 0; i < snowflakes.length; i++) {
            const fl = snowflakes[i];
            fl.y += fl.vy * dt;
            fl.x +=
              (fl.vxDrift + Math.sin(elapsed * fl.swayFreq + fl.phase) * fl.swayAmp) * dt;

            if (fl.y > height + 16) {
              fl.y = -14;
              fl.x = Math.random() * width;
            }
            if (fl.x < -20) fl.x = width + 18;
            if (fl.x > width + 20) fl.x = -18;

            ctx.globalAlpha = fl.opacity * snowFade;
            const drawSz = fl.blurType === 'bokeh' ? fl.r * 3.8 : fl.r * 3.2;
            ctx.drawImage(
              sprites.snow,
              fl.x - drawSz / 2,
              fl.y - drawSz / 2,
              drawSz,
              drawSz
            );
          }
        }

        ctx.restore();
        rafId = requestAnimationFrame(drawFrame);
      };

      rafId = requestAnimationFrame(drawFrame);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        resizeObs?.disconnect();
        syncMetricsFnRef.current = null;
      };
    }, [elapsedRef, activeTipsRef, stageRef]);

    // Re-sync stageRect & ResizeObserver whenever stage mounts/unmounts (e.g., edit -> view)
    useEffect(() => {
      if (ambientOnly) return;
      const rafId = requestAnimationFrame(() => {
        syncMetricsFnRef.current?.();
      });
      let obs: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined' && stageRef?.current) {
        obs = new ResizeObserver(() => {
          syncMetricsFnRef.current?.();
        });
        obs.observe(stageRef.current);
      }
      return () => {
        cancelAnimationFrame(rafId);
        obs?.disconnect();
      };
    }, [ambientOnly, stageRef]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />
    );
  }
);
