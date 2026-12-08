export interface StrokePathItem {
  id: string;
  d: string;
  stroke: string;
  strokeWidth: number;
  fill?: string;
  fillOpacity?: number;
  opacity?: number;
  startTime: number;
  duration: number;
  emitSparks?: boolean;
  sparkColor?: string;
  layer?: 'back' | 'main' | 'rim';
}

export interface BoughTier {
  tierIndex: number;
  startTime: number;
  duration: number;
  washPath: string;
  washOpacity: number;
  strokes: StrokePathItem[];
}

export interface SpiralSegment {
  id: string;
  d: string;
  isFront: boolean;
  startTime: number;
  duration: number;
}

export interface BowItem {
  id: string;
  cx: number;
  cy: number;
  scale: number;
  rotate: number;
  startTime: number;
  duration: number;
  paths: {
    d: string;
    fill?: string;
    stroke: string;
    strokeWidth: number;
  }[];
}

export interface BaubleItem {
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  highlightColor: string;
  startTime: number;
  duration: number;
}

export interface LightBulbItem {
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  glowColor: string;
  startTime: number;
  twinkleDelay: number;
  twinkleDuration: number;
}

export interface GarlandStrand {
  id: string;
  d: string;
  startTime: number;
  duration: number;
}

export interface GiftBoxItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  boxFill: string;
  boxStroke: string;
  ribbonColor: string;
  startTime: number;
  duration: number;
  paths: {
    d: string;
    fill?: string;
    stroke: string;
    strokeWidth: number;
  }[];
}

export const STAGE_WIDTH = 450;
export const STAGE_HEIGHT = 800;
export const TREE_CENTER_X = 225;
export const STAR_CENTER = { x: 225, y: 108 };
export const TREE_TOP_Y = 128;
export const TREE_BASE_Y = 552;

// Deterministic pseudo-random helper so procedural hand-drawn curves stay consistent
function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes the conical radius of the tree at vertical position y.
 * Slightly organic bell/pine profile (narrow delicate crown, fuller graceful skirt).
 */
export function getTreeRadiusAtY(y: number): number {
  const t = Math.max(0, Math.min(1, (y - TREE_TOP_Y) / (TREE_BASE_Y - TREE_TOP_Y)));
  return 10 + 128 * Math.pow(t, 0.86);
}

/**
 * Hand-drawn top 5-pointed star paths (slightly organic storybook curves).
 */
export function buildTopStarPaths(): {
  outerPath: string;
  innerFacetPaths: string[];
  haloRadius: number;
} {
  const cx = STAR_CENTER.x;
  const cy = STAR_CENTER.y;
  const outerR = 23;
  const innerR = 9.8;
  const points: { x: number; y: number }[] = [];

  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const jitter = i % 2 === 0 ? (seeded(i + 1) - 0.5) * 1.4 : (seeded(i + 9) - 0.5) * 0.8;
    points.push({
      x: cx + Math.cos(angle) * (r + jitter),
      y: cy + Math.sin(angle) * (r + jitter),
    });
  }

  let outerPath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i <= points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i % points.length];
    const mx = (prev.x + curr.x) / 2;
    const my = (prev.y + curr.y) / 2;
    // Slight inward/outward organic hand-drawn bow
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const ctrlX = mx - dy * 0.04;
    const ctrlY = my + dx * 0.04;
    outerPath += ` Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  outerPath += ' Z';

  // Inner delicate starburst facets
  const innerFacetPaths: string[] = [];
  for (let i = 0; i < 5; i++) {
    const p = points[i * 2];
    innerFacetPaths.push(
      `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${(cx + (p.x - cx) * 0.72).toFixed(1)} ${(cy + (p.y - cy) * 0.72).toFixed(1)}`
    );
  }

  return { outerPath, innerFacetPaths, haloRadius: 46 };
}

/**
 * Generates 8 overlapping storybook pine bough tiers drawn from top to bottom (2.0s - 6.0s).
 * Each tier contains organic pine-needle curves, sketchy inner strokes, and warm golden rim highlights.
 */
export function buildTreeBoughTiers(): BoughTier[] {
  const tiers: BoughTier[] = [];
  const totalTiers = 8;
  const drawStart = 2.0;
  const drawEnd = 5.75;
  const span = drawEnd - drawStart;

  for (let i = 0; i < totalTiers; i++) {
    const t0 = i / totalTiers;
    const t1 = (i + 1.15) / totalTiers;
    const yTop = TREE_TOP_Y + t0 * (TREE_BASE_Y - TREE_TOP_Y) * 0.94;
    const yBot = Math.min(TREE_BASE_Y + 8, TREE_TOP_Y + t1 * (TREE_BASE_Y - TREE_TOP_Y));

    const rTop = getTreeRadiusAtY(yTop) * 0.42;
    const rBot = getTreeRadiusAtY(yBot) * (1.02 + (i % 2 === 0 ? 0.04 : -0.02));
    const sway = (seeded(i * 7 + 3) - 0.5) * 6;

    const startTime = drawStart + (i / totalTiers) * (span - 0.85);
    const duration = 0.85 + (i / totalTiers) * 0.35;

    const leftTipX = TREE_CENTER_X - rBot + sway - 4;
    const leftTipY = yBot - 6 + (seeded(i + 21) - 0.5) * 5;
    const rightTipX = TREE_CENTER_X + rBot + sway + 4;
    const rightTipY = yBot - 4 + (seeded(i + 37) - 0.5) * 5;

    // Scalloped organic bottom hem with natural pine frond dips
    const scallops = 3 + Math.floor(i * 0.65);
    let bottomCurve = '';
    const hemPoints: { x: number; y: number }[] = [];
    for (let s = 0; s <= scallops; s++) {
      const frac = s / scallops;
      const hx = leftTipX + (rightTipX - leftTipX) * frac;
      const arch = Math.sin(frac * Math.PI) * (14 + i * 2.2);
      const wave = Math.sin(frac * Math.PI * scallops) * 4.5;
      const hy = yBot + arch * 0.65 + wave + (seeded(i * 19 + s) - 0.5) * 4;
      hemPoints.push({ x: hx, y: hy });
    }

    for (let s = 1; s < hemPoints.length; s++) {
      const p0 = hemPoints[s - 1];
      const p1 = hemPoints[s];
      const midX = (p0.x + p1.x) / 2;
      const midY = Math.max(p0.y, p1.y) + 5 + (seeded(i + s * 5) * 4);
      bottomCurve += ` Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const washPath =
      `M ${(TREE_CENTER_X - rTop * 0.55 + sway).toFixed(1)} ${yTop.toFixed(1)} ` +
      `Q ${(TREE_CENTER_X - rBot * 0.72).toFixed(1)} ${((yTop + yBot) * 0.52).toFixed(1)} ${leftTipX.toFixed(1)} ${leftTipY.toFixed(1)} ` +
      bottomCurve +
      ` Q ${(TREE_CENTER_X + rBot * 0.72).toFixed(1)} ${((yTop + yBot) * 0.52).toFixed(1)} ${(TREE_CENTER_X + rTop * 0.55 + sway).toFixed(1)} ${yTop.toFixed(1)} Z`;

    const strokes: StrokePathItem[] = [];

    // 1. Primary left sweeping bough contour (upturned fairy-tale tip)
    strokes.push({
      id: `tier-${i}-left-edge`,
      d: `M ${(TREE_CENTER_X - rTop * 0.28 + sway).toFixed(1)} ${yTop.toFixed(1)} C ${(TREE_CENTER_X - rBot * 0.45).toFixed(1)} ${(yTop + (yBot - yTop) * 0.45).toFixed(1)}, ${(leftTipX + 18).toFixed(1)} ${(leftTipY + 4).toFixed(1)}, ${(leftTipX - 3).toFixed(1)} ${(leftTipY - 4).toFixed(1)}`,
      stroke: 'url(#pineGradient)',
      strokeWidth: 2.1 - i * 0.04,
      opacity: 0.92,
      startTime,
      duration: duration * 0.72,
      emitSparks: true,
      sparkColor: '#FDE68A',
      layer: 'main',
    });

    // 2. Primary right sweeping bough contour
    strokes.push({
      id: `tier-${i}-right-edge`,
      d: `M ${(TREE_CENTER_X + rTop * 0.28 + sway).toFixed(1)} ${yTop.toFixed(1)} C ${(TREE_CENTER_X + rBot * 0.45).toFixed(1)} ${(yTop + (yBot - yTop) * 0.45).toFixed(1)}, ${(rightTipX - 18).toFixed(1)} ${(rightTipY + 4).toFixed(1)}, ${(rightTipX + 3).toFixed(1)} ${(rightTipY - 4).toFixed(1)}`,
      stroke: 'url(#pineGradient)',
      strokeWidth: 2.1 - i * 0.04,
      opacity: 0.92,
      startTime: startTime + 0.06,
      duration: duration * 0.72,
      emitSparks: true,
      sparkColor: '#FDE68A',
      layer: 'main',
    });

    // 3. Golden rim-light whispers along upper slopes
    strokes.push({
      id: `tier-${i}-gold-rim-l`,
      d: `M ${(TREE_CENTER_X - rTop * 0.15 + sway).toFixed(1)} ${(yTop + 2).toFixed(1)} Q ${(TREE_CENTER_X - rBot * 0.56).toFixed(1)} ${((yTop + yBot) * 0.54).toFixed(1)} ${(leftTipX + 4).toFixed(1)} ${(leftTipY - 1).toFixed(1)}`,
      stroke: 'url(#goldRimGradient)',
      strokeWidth: 1.15,
      opacity: 0.72,
      startTime: startTime + 0.12,
      duration: duration * 0.65,
      layer: 'rim',
    });
    strokes.push({
      id: `tier-${i}-gold-rim-r`,
      d: `M ${(TREE_CENTER_X + rTop * 0.15 + sway).toFixed(1)} ${(yTop + 2).toFixed(1)} Q ${(TREE_CENTER_X + rBot * 0.56).toFixed(1)} ${((yTop + yBot) * 0.54).toFixed(1)} ${(rightTipX - 4).toFixed(1)} ${(rightTipY - 1).toFixed(1)}`,
      stroke: 'url(#goldRimGradient)',
      strokeWidth: 1.15,
      opacity: 0.72,
      startTime: startTime + 0.16,
      duration: duration * 0.65,
      layer: 'rim',
    });

    // 4. Scalloped hand-drawn pine frond hem arcs
    for (let s = 1; s < hemPoints.length; s++) {
      const p0 = hemPoints[s - 1];
      const p1 = hemPoints[s];
      const midX = (p0.x + p1.x) / 2;
      const midY = Math.max(p0.y, p1.y) + 5 + seeded(i + s * 5) * 4;
      strokes.push({
        id: `tier-${i}-hem-${s}`,
        d: `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
        stroke: s % 2 === 0 ? '#57B385' : '#3C8F66',
        strokeWidth: 1.55,
        opacity: 0.84,
        startTime: startTime + 0.2 + s * 0.05,
        duration: duration * 0.45,
        emitSparks: s === Math.floor(hemPoints.length / 2),
        sparkColor: '#A7F3D0',
        layer: 'main',
      });
    }

    // 5. Internal painterly pine-needle cluster strokes (creates rich storybook texture, not flat geometry)
    const frondCount = 4 + i * 2;
    for (let f = 0; f < frondCount; f++) {
      const frac = (f + 0.5) / frondCount - 0.5; // -0.5 to 0.5
      const startX = TREE_CENTER_X + sway + frac * rTop * 1.4;
      const startY = yTop + 4 + Math.abs(frac) * 10 + seeded(i * 31 + f) * 6;
      const endX = TREE_CENTER_X + sway + frac * rBot * 1.65;
      const endY = yBot - 4 + (1 - Math.abs(frac) * 1.4) * 12 + seeded(i * 41 + f) * 5;
      const ctrlX = (startX + endX) / 2 + frac * 14;
      const ctrlY = (startY + endY) / 2 + 4;

      const isGoldSketch = f % 3 === 1;
      strokes.push({
        id: `tier-${i}-frond-${f}`,
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        stroke: isGoldSketch ? 'rgba(250, 224, 152, 0.52)' : f % 2 === 0 ? '#49A377' : '#2C7552',
        strokeWidth: isGoldSketch ? 0.9 : 1.25,
        opacity: isGoldSketch ? 0.65 : 0.72,
        startTime: startTime + 0.14 + (f / frondCount) * 0.35,
        duration: duration * 0.48,
        layer: isGoldSketch ? 'rim' : 'main',
      });
    }

    tiers.push({
      tierIndex: i,
      startTime,
      duration,
      washPath,
      washOpacity: 0.14 + (i / totalTiers) * 0.08,
      strokes,
    });
  }

  return tiers;
}

/**
 * Generates a continuous 3D-projected helical golden light ribbon from the crown down to the base.
 * Split into front-facing and back-facing segments so it wraps around the tree in true 3D depth.
 */
export function buildGoldenSpiralSegments(): SpiralSegment[] {
  const segments: SpiralSegment[] = [];
  const totalSteps = 150;
  const turns = 5.25;
  const startTime = 2.0;
  const totalDuration = 3.85; // 2.0s -> 5.85s

  let currentPoints: { x: number; y: number }[] = [];
  let currentFront: boolean | null = null;
  let segIndex = 0;
  let segStartFrac = 0;

  for (let s = 0; s <= totalSteps; s++) {
    const frac = s / totalSteps;
    const y = TREE_TOP_Y - 4 + frac * (TREE_BASE_Y - TREE_TOP_Y + 8);
    const radius = getTreeRadiusAtY(y) * 1.08;
    const angle = frac * Math.PI * 2 * turns - Math.PI * 0.35;
    const x = TREE_CENTER_X + Math.cos(angle) * radius;
    const yProj = y + Math.sin(angle) * (radius * 0.18);
    const isFront = Math.sin(angle) >= 0;

    if (currentFront === null) {
      currentFront = isFront;
      segStartFrac = frac;
      currentPoints.push({ x, y: yProj });
    } else if (isFront !== currentFront || s === totalSteps) {
      currentPoints.push({ x, y: yProj });
      if (currentPoints.length >= 2) {
        let d = `M ${currentPoints[0].x.toFixed(1)} ${currentPoints[0].y.toFixed(1)}`;
        for (let k = 1; k < currentPoints.length; k++) {
          d += ` L ${currentPoints[k].x.toFixed(1)} ${currentPoints[k].y.toFixed(1)}`;
        }
        const segDuration = Math.max(0.22, (frac - segStartFrac) * totalDuration);
        segments.push({
          id: `spiral-${segIndex++}`,
          d,
          isFront: currentFront,
          startTime: startTime + segStartFrac * totalDuration,
          duration: segDuration,
        });
      }
      currentFront = isFront;
      segStartFrac = frac;
      currentPoints = [{ x, y: yProj }];
    } else {
      currentPoints.push({ x, y: yProj });
    }
  }

  return segments;
}

/**
 * Generates 7 hand-drawn pink silk bows (6.0s - 6.7s).
 */
export function buildPinkBows(): BowItem[] {
  const placements = [
    { cx: 225, cy: 148, scale: 0.92, rotate: -3 },
    { cx: 192, cy: 232, scale: 0.78, rotate: -10 },
    { cx: 266, cy: 268, scale: 0.82, rotate: 9 },
    { cx: 158, cy: 342, scale: 0.86, rotate: -8 },
    { cx: 278, cy: 374, scale: 0.84, rotate: 11 },
    { cx: 138, cy: 462, scale: 0.92, rotate: -6 },
    { cx: 306, cy: 482, scale: 0.9, rotate: 7 },
  ];

  return placements.map((p, idx) => {
    const startTime = 6.0 + idx * 0.08;
    return {
      id: `bow-${idx}`,
      cx: p.cx,
      cy: p.cy,
      scale: p.scale,
      rotate: p.rotate,
      startTime,
      duration: 0.55,
      paths: [
        // Left silk loop
        {
          d: 'M 0 0 C -10 -12, -24 -10, -21 2 C -19 10, -6 7, 0 1 Z',
          fill: 'rgba(244, 143, 177, 0.34)',
          stroke: '#F9B4CD',
          strokeWidth: 1.5,
        },
        // Right silk loop
        {
          d: 'M 0 0 C 10 -12, 24 -10, 21 2 C 19 10, 6 7, 0 1 Z',
          fill: 'rgba(244, 143, 177, 0.34)',
          stroke: '#F9B4CD',
          strokeWidth: 1.5,
        },
        // Left flowing ribbon tail
        {
          d: 'M -2 2 Q -9 14, -14 23',
          stroke: '#FBCFE8',
          strokeWidth: 1.5,
        },
        // Right flowing ribbon tail
        {
          d: 'M 2 2 Q 9 14, 15 22',
          stroke: '#FBCFE8',
          strokeWidth: 1.5,
        },
        // Center knot
        {
          d: 'M -3 -2 Q 0 -5 3 -2 Q 4 2 0 4 Q -4 2 -3 -2 Z',
          fill: '#F48FB1',
          stroke: '#FDE2EC',
          strokeWidth: 1.2,
        },
      ],
    };
  });
}

/**
 * Generates 18 colorful storybook Christmas baubles (6.35s - 7.25s).
 */
export function buildBaubles(): BaubleItem[] {
  const palette = [
    { color: '#E85D75', highlight: '#FFD6DF' }, // warm cranberry rose
    { color: '#F2C96B', highlight: '#FFF6D6' }, // champagne gold
    { color: '#F39AB8', highlight: '#FFE8F0' }, // sakura pink
    { color: '#7AC9A0', highlight: '#DDFBE9' }, // soft pine mint
    { color: '#F5E4C8', highlight: '#FFFFFF' }, // warm pearl
  ];

  const coords: { cx: number; cy: number; r: number }[] = [
    { cx: 214, cy: 184, r: 5.5 },
    { cx: 242, cy: 202, r: 6 },
    { cx: 205, cy: 258, r: 6.5 },
    { cx: 248, cy: 246, r: 5.8 },
    { cx: 175, cy: 294, r: 6.5 },
    { cx: 229, cy: 306, r: 7.2 },
    { cx: 278, cy: 320, r: 6.2 },
    { cx: 192, cy: 362, r: 7 },
    { cx: 245, cy: 356, r: 6.8 },
    { cx: 140, cy: 404, r: 6.8 },
    { cx: 214, cy: 416, r: 7.5 },
    { cx: 266, cy: 422, r: 6.8 },
    { cx: 304, cy: 428, r: 6.2 },
    { cx: 168, cy: 478, r: 7.5 },
    { cx: 232, cy: 486, r: 7.8 },
    { cx: 282, cy: 492, r: 7.2 },
    { cx: 118, cy: 508, r: 6.8 },
    { cx: 332, cy: 514, r: 6.8 },
  ];

  return coords.map((c, idx) => {
    const p = palette[idx % palette.length];
    return {
      id: `bauble-${idx}`,
      cx: c.cx,
      cy: c.cy,
      r: c.r,
      color: p.color,
      highlightColor: p.highlight,
      startTime: 6.35 + (idx / coords.length) * 0.72,
      duration: 0.42,
    };
  });
}

/**
 * Generates sweeping fairy-light garland strands and sequential glowing bulbs (6.75s - 7.75s).
 */
export function buildGarlandsAndLights(): {
  strands: GarlandStrand[];
  bulbs: LightBulbItem[];
} {
  const strandDefs = [
    { x1: 196, y1: 176, x2: 256, y2: 196, sag: 18, bulbs: 5 },
    { x1: 174, y1: 244, x2: 282, y2: 268, sag: 24, bulbs: 7 },
    { x1: 146, y1: 322, x2: 302, y2: 352, sag: 30, bulbs: 8 },
    { x1: 120, y1: 408, x2: 324, y2: 438, sag: 34, bulbs: 9 },
    { x1: 98, y1: 492, x2: 348, y2: 516, sag: 36, bulbs: 10 },
  ];

  const bulbPalette = [
    { color: '#FFE89E', glow: 'rgba(255, 224, 130, 0.85)' },
    { color: '#FFD2E2', glow: 'rgba(255, 179, 209, 0.82)' },
    { color: '#FFF5DB', glow: 'rgba(255, 245, 219, 0.85)' },
    { color: '#FFC578', glow: 'rgba(255, 190, 105, 0.85)' },
  ];

  const strands: GarlandStrand[] = [];
  const bulbs: LightBulbItem[] = [];
  let bulbIdx = 0;

  strandDefs.forEach((s, idx) => {
    const cx = (s.x1 + s.x2) / 2;
    const cy = (s.y1 + s.y2) / 2 + s.sag;
    const d = `M ${s.x1} ${s.y1} Q ${cx} ${cy} ${s.x2} ${s.y2}`;
    const strandStart = 6.72 + idx * 0.14;
    const strandDuration = 0.48;

    strands.push({
      id: `strand-${idx}`,
      d,
      startTime: strandStart,
      duration: strandDuration,
    });

    for (let b = 0; b < s.bulbs; b++) {
      const t = (b + 0.5) / s.bulbs;
      // Quadratic Bezier point at t
      const omt = 1 - t;
      const bx = omt * omt * s.x1 + 2 * omt * t * cx + t * t * s.x2;
      const by = omt * omt * s.y1 + 2 * omt * t * cy + t * t * s.y2 + 3;
      const palette = bulbPalette[bulbIdx % bulbPalette.length];

      bulbs.push({
        id: `bulb-${bulbIdx}`,
        cx: bx,
        cy: by,
        r: 2.6 + (bulbIdx % 2) * 0.5,
        color: palette.color,
        glowColor: palette.glow,
        startTime: strandStart + 0.1 + t * strandDuration,
        twinkleDelay: (bulbIdx * 0.37) % 3.2,
        twinkleDuration: 2.4 + (bulbIdx % 4) * 0.55,
      });
      bulbIdx++;
    }
  });

  return { strands, bulbs };
}

/**
 * Generates 4 delicate hand-drawn gift boxes under the tree (7.2s - 8.0s).
 */
export function buildGiftBoxes(): GiftBoxItem[] {
  const defs = [
    {
      x: 136,
      y: 556,
      w: 44,
      h: 36,
      rotate: -4,
      boxFill: 'rgba(244, 143, 177, 0.24)',
      boxStroke: '#F6A7C1',
      ribbonColor: '#FCE4B8',
      startTime: 7.22,
    },
    {
      x: 184,
      y: 562,
      w: 50,
      h: 40,
      rotate: 2,
      boxFill: 'rgba(253, 230, 178, 0.2)',
      boxStroke: '#F7D78C',
      ribbonColor: '#E86C82',
      startTime: 7.38,
    },
    {
      x: 248,
      y: 558,
      w: 48,
      h: 42,
      rotate: -2,
      boxFill: 'rgba(73, 163, 119, 0.24)',
      boxStroke: '#72C29B',
      ribbonColor: '#F9B4CD',
      startTime: 7.52,
    },
    {
      x: 304,
      y: 566,
      w: 36,
      h: 30,
      rotate: 5,
      boxFill: 'rgba(248, 210, 150, 0.2)',
      boxStroke: '#EFC985',
      ribbonColor: '#F48FB1',
      startTime: 7.66,
    },
  ];

  return defs.map((g, idx) => {
    const hw = g.w / 2;
    const hh = g.h / 2;
    const lidH = 7;

    return {
      id: `gift-${idx}`,
      ...g,
      duration: 0.45,
      paths: [
        // Box body (slightly organic hand-drawn rect)
        {
          d: `M ${-hw} ${-hh + lidH} Q 0 ${-hh + lidH - 1} ${hw} ${-hh + lidH} L ${hw - 1} ${hh} Q 0 ${hh + 1.5} ${-hw + 1} ${hh} Z`,
          fill: g.boxFill,
          stroke: g.boxStroke,
          strokeWidth: 1.5,
        },
        // Box lid
        {
          d: `M ${-hw - 2.5} ${-hh} Q 0 ${-hh - 1.5} ${hw + 2.5} ${-hh} L ${hw + 2} ${-hh + lidH} Q 0 ${-hh + lidH + 1} ${-hw - 2} ${-hh + lidH} Z`,
          fill: g.boxFill,
          stroke: g.boxStroke,
          strokeWidth: 1.5,
        },
        // Vertical ribbon
        {
          d: `M -3 ${-hh - 0.5} L -2.5 ${hh} M 3 ${-hh - 0.5} L 2.5 ${hh}`,
          stroke: g.ribbonColor,
          strokeWidth: 1.5,
        },
        // Top bow loops
        {
          d: `M 0 ${-hh - 1} C -6 ${-hh - 10}, -14 ${-hh - 7}, -10 ${-hh - 1} C -7 ${-hh + 2}, -2 ${-hh} 0 ${-hh - 1} Z`,
          fill: 'rgba(255, 224, 236, 0.24)',
          stroke: g.ribbonColor,
          strokeWidth: 1.3,
        },
        {
          d: `M 0 ${-hh - 1} C 6 ${-hh - 10}, 14 ${-hh - 7}, 10 ${-hh - 1} C 7 ${-hh + 2}, 2 ${-hh} 0 ${-hh - 1} Z`,
          fill: 'rgba(255, 224, 236, 0.24)',
          stroke: g.ribbonColor,
          strokeWidth: 1.3,
        },
      ],
    };
  });
}
