import { useEffect, useMemo, useRef } from 'react';
import {
  buildBaubles,
  buildGarlandsAndLights,
  buildGiftBoxes,
  buildGoldenSpiralSegments,
  buildPinkBows,
  buildTopStarPaths,
  buildTreeBoughTiers,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STAR_CENTER,
  TREE_BASE_Y,
  TREE_CENTER_X,
} from '../data/treeGeometry';
import type { ActiveTip } from './ParticleCanvas';

interface ChristmasTreeSvgProps {
  elapsedRef: React.MutableRefObject<number>;
  activeTipsRef: React.MutableRefObject<ActiveTip[]>;
  onStarClick: () => void;
}

interface AnimatedPathMeta {
  el: SVGPathElement;
  length: number;
  startTime: number;
  duration: number;
  targetOpacity: number;
  emitSparks: boolean;
  sparkColor: string;
}

interface AnimatedFadeMeta {
  el: SVGElement;
  startTime: number;
  duration: number;
  targetOpacity: number;
  scaleFrom?: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function ChristmasTreeSvg({
  elapsedRef,
  activeTipsRef,
  onStarClick,
}: ChristmasTreeSvgProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRegistryRef = useRef<AnimatedPathMeta[]>([]);
  const fadeRegistryRef = useRef<AnimatedFadeMeta[]>([]);

  const geometry = useMemo(() => {
    const star = buildTopStarPaths();
    const tiers = buildTreeBoughTiers();
    const spiral = buildGoldenSpiralSegments();
    const bows = buildPinkBows();
    const baubles = buildBaubles();
    const { strands, bulbs } = buildGarlandsAndLights();
    const gifts = buildGiftBoxes();
    return { star, tiers, spiral, bows, baubles, strands, bulbs, gifts };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const pathMetas: AnimatedPathMeta[] = [];
    const fadeMetas: AnimatedFadeMeta[] = [];

    const strokeEls = svg.querySelectorAll<SVGPathElement>('[data-anim-path="true"]');
    strokeEls.forEach((el) => {
      const length = Math.max(1, el.getTotalLength());
      const startTime = Number(el.dataset.start || '0');
      const duration = Math.max(0.05, Number(el.dataset.duration || '0.5'));
      const targetOpacity = Number(el.dataset.opacity || '1');
      const emitSparks = el.dataset.sparks === 'true';
      const sparkColor = el.dataset.sparkColor || '#FDE68A';

      el.style.strokeDasharray = `${length} ${length}`;
      el.style.strokeDashoffset = `${length}`;
      el.style.opacity = '0';

      pathMetas.push({
        el,
        length,
        startTime,
        duration,
        targetOpacity,
        emitSparks,
        sparkColor,
      });
    });

    const fadeEls = svg.querySelectorAll<SVGElement>('[data-anim-fade="true"]');
    fadeEls.forEach((el) => {
      const startTime = Number(el.dataset.start || '0');
      const duration = Math.max(0.05, Number(el.dataset.duration || '0.4'));
      const targetOpacity = Number(el.dataset.opacity || '1');
      const scaleFrom = el.dataset.scaleFrom ? Number(el.dataset.scaleFrom) : undefined;

      el.style.opacity = '0';
      if (scaleFrom !== undefined) {
        el.style.transformBox = 'fill-box';
        el.style.transformOrigin = 'center';
        el.style.transform = `scale(${scaleFrom})`;
      }

      fadeMetas.push({
        el,
        startTime,
        duration,
        targetOpacity,
        scaleFrom,
      });
    });

    pathRegistryRef.current = pathMetas;
    fadeRegistryRef.current = fadeMetas;

    let rafId = 0;

    const tick = () => {
      const elapsed = elapsedRef.current;
      const tips: ActiveTip[] = [];

      // Update stroke-dashoffset paths
      const paths = pathRegistryRef.current;
      for (let i = 0; i < paths.length; i++) {
        const item = paths[i];
        if (elapsed <= item.startTime) {
          item.el.style.strokeDashoffset = `${item.length}`;
          item.el.style.opacity = '0';
        } else if (elapsed >= item.startTime + item.duration) {
          item.el.style.strokeDashoffset = '0';
          item.el.style.opacity = `${item.targetOpacity}`;
        } else {
          const raw = (elapsed - item.startTime) / item.duration;
          const eased = easeOutCubic(raw);
          const dist = item.length * eased;
          item.el.style.strokeDashoffset = `${item.length - dist}`;
          item.el.style.opacity = `${item.targetOpacity}`;

          if (item.emitSparks) {
            try {
              const pt = item.el.getPointAtLength(dist);
              tips.push({ x: pt.x, y: pt.y, color: item.sparkColor });
            } catch {
              // Ignore edge cases during unmount
            }
          }
        }
      }

      // Update fades (washes, fills, ornaments, lights)
      const fades = fadeRegistryRef.current;
      for (let i = 0; i < fades.length; i++) {
        const f = fades[i];
        if (elapsed <= f.startTime) {
          f.el.style.opacity = '0';
          if (f.scaleFrom !== undefined) {
            f.el.style.transform = `scale(${f.scaleFrom})`;
          }
        } else if (elapsed >= f.startTime + f.duration) {
          f.el.style.opacity = `${f.targetOpacity}`;
          if (f.scaleFrom !== undefined) {
            f.el.style.transform = 'scale(1)';
          }
        } else {
          const raw = (elapsed - f.startTime) / f.duration;
          const eased = easeOutCubic(raw);
          f.el.style.opacity = `${f.targetOpacity * eased}`;
          if (f.scaleFrom !== undefined) {
            const s = f.scaleFrom + (1 - f.scaleFrom) * eased;
            f.el.style.transform = `scale(${s})`;
          }
        }
      }

      activeTipsRef.current = tips;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      activeTipsRef.current = [];
    };
  }, [elapsedRef, activeTipsRef, geometry]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
      className="w-full h-full overflow-visible pointer-events-none select-none"
      aria-label="手绘梦幻圣诞树"
    >
      <defs>
        {/* Soft pine emerald stroke gradient */}
        <linearGradient id="pineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#86DFB2" />
          <stop offset="45%" stopColor="#48A478" />
          <stop offset="100%" stopColor="#266848" />
        </linearGradient>

        {/* Translucent bough wash for dreamy layered volume */}
        <linearGradient id="boughWashGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6CD3A0" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2E7D58" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#144530" stopOpacity="0.06" />
        </linearGradient>

        {/* Warm golden rim-light filament */}
        <linearGradient id="goldRimGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#F7D070" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#F5A9B8" stopOpacity="0.35" />
        </linearGradient>

        {/* Helical golden ribbon gradient */}
        <linearGradient id="spiralGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7DC" />
          <stop offset="50%" stopColor="#FAD26E" />
          <stop offset="100%" stopColor="#F7A8C4" />
        </linearGradient>

        {/* Crown star warm radial glow */}
        <radialGradient id="starAuraGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBE6" stopOpacity="0.95" />
          <stop offset="32%" stopColor="#FDE08D" stopOpacity="0.52" />
          <stop offset="70%" stopColor="#F8B4C8" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Soft star body fill */}
        <radialGradient id="starBodyGradient" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#FFFDF2" />
          <stop offset="50%" stopColor="#FDE08D" />
          <stop offset="100%" stopColor="#F2B84B" />
        </radialGradient>

        {/* Fairy light warm glow halo */}
        <radialGradient id="warmBulbAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF9E6" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#FFD97D" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFD97D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roseBulbAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF5F8" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#F9A8D4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#F9A8D4" stopOpacity="0" />
        </radialGradient>

        {/* Soft snow & starlight floor pool */}
        <radialGradient id="snowGroundGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE6B3" stopOpacity="0.24" />
          <stop offset="48%" stopColor="#68B890" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ethereal ground light pool beneath tree & gifts */}
      <ellipse
        cx={TREE_CENTER_X}
        cy={TREE_BASE_Y + 38}
        rx={148}
        ry={26}
        fill="url(#snowGroundGlow)"
        data-anim-fade="true"
        data-start="5.2"
        data-duration="1.8"
        data-opacity="1"
      />

      {/* Back pass of 3D helical golden light ribbon */}
      <g>
        {geometry.spiral
          .filter((seg) => !seg.isFront)
          .map((seg) => (
            <path
              key={seg.id}
              d={seg.d}
              fill="none"
              stroke="url(#spiralGoldGradient)"
              strokeWidth={1.35}
              strokeLinecap="round"
              data-anim-path="true"
              data-start={seg.startTime}
              data-duration={seg.duration}
              data-opacity="0.28"
            />
          ))}
      </g>

      {/* Subtle delicate hand-drawn trunk & snow shadow at very base */}
      <g>
        <path
          d={`M ${TREE_CENTER_X - 7} ${TREE_BASE_Y - 14} Q ${TREE_CENTER_X - 8} ${TREE_BASE_Y + 14} ${TREE_CENTER_X - 11} ${TREE_BASE_Y + 26}`}
          fill="none"
          stroke="#9A7250"
          strokeWidth={2.2}
          strokeLinecap="round"
          data-anim-path="true"
          data-start="5.45"
          data-duration="0.45"
          data-opacity="0.72"
        />
        <path
          d={`M ${TREE_CENTER_X + 7} ${TREE_BASE_Y - 14} Q ${TREE_CENTER_X + 8} ${TREE_BASE_Y + 14} ${TREE_CENTER_X + 11} ${TREE_BASE_Y + 26}`}
          fill="none"
          stroke="#9A7250"
          strokeWidth={2.2}
          strokeLinecap="round"
          data-anim-path="true"
          data-start="5.5"
          data-duration="0.45"
          data-opacity="0.72"
        />
      </g>

      {/* 8 Overlapping Storybook Pine Bough Tiers (drawn top-to-bottom 2.0s - 5.8s) */}
      <g>
        {geometry.tiers.map((tier) => (
          <g key={`tier-${tier.tierIndex}`}>
            {/* Soft translucent watercolor/light wash */}
            <path
              d={tier.washPath}
              fill="url(#boughWashGradient)"
              data-anim-fade="true"
              data-start={tier.startTime + tier.duration * 0.35}
              data-duration={tier.duration * 0.65}
              data-opacity={tier.washOpacity}
            />
            {/* Individual hand-drawn bough & needle strokes */}
            {tier.strokes.map((st) => (
              <path
                key={st.id}
                d={st.d}
                fill="none"
                stroke={st.stroke}
                strokeWidth={st.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                data-anim-path="true"
                data-start={st.startTime}
                data-duration={st.duration}
                data-opacity={st.opacity ?? 0.9}
                data-sparks={st.emitSparks ? 'true' : 'false'}
                data-spark-color={st.sparkColor ?? '#FDE68A'}
              />
            ))}
          </g>
        ))}
      </g>

      {/* Front pass of 3D helical golden light ribbon */}
      <g>
        {geometry.spiral
          .filter((seg) => seg.isFront)
          .map((seg) => (
            <g key={seg.id}>
              {/* Soft outer bloom filament */}
              <path
                d={seg.d}
                fill="none"
                stroke="#FDE68A"
                strokeWidth={5.5}
                strokeLinecap="round"
                data-anim-path="true"
                data-start={seg.startTime}
                data-duration={seg.duration}
                data-opacity="0.16"
              />
              {/* Crisp luminous golden light-ribbon */}
              <path
                d={seg.d}
                fill="none"
                stroke="url(#spiralGoldGradient)"
                strokeWidth={1.9}
                strokeLinecap="round"
                data-anim-path="true"
                data-start={seg.startTime}
                data-duration={seg.duration}
                data-opacity="0.88"
                data-sparks="true"
                data-spark-color="#FDE68A"
              />
            </g>
          ))}
      </g>

      {/* Fairy String Light Garland Strands (6.72s - 7.75s) */}
      <g>
        {geometry.strands.map((strand) => (
          <path
            key={strand.id}
            d={strand.d}
            fill="none"
            stroke="rgba(252, 224, 152, 0.45)"
            strokeWidth={1}
            strokeLinecap="round"
            data-anim-path="true"
            data-start={strand.startTime}
            data-duration={strand.duration}
            data-opacity="0.72"
            data-sparks="true"
            data-spark-color="#FFF5DB"
          />
        ))}
      </g>

      {/* Pink Silk Bows (6.0s - 6.7s) */}
      <g>
        {geometry.bows.map((bow) => (
          <g
            key={bow.id}
            transform={`translate(${bow.cx}, ${bow.cy}) rotate(${bow.rotate}) scale(${bow.scale})`}
          >
            {bow.paths.map((p, idx) => (
              <g key={`${bow.id}-p-${idx}`}>
                {p.fill && (
                  <path
                    d={p.d}
                    fill={p.fill}
                    data-anim-fade="true"
                    data-start={bow.startTime + 0.22}
                    data-duration="0.32"
                    data-opacity="1"
                  />
                )}
                <path
                  d={p.d}
                  fill="none"
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  data-anim-path="true"
                  data-start={bow.startTime + idx * 0.04}
                  data-duration={bow.duration * 0.72}
                  data-opacity="0.96"
                  data-sparks={idx === 0 ? 'true' : 'false'}
                  data-spark-color="#FBCFE8"
                />
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* Colorful Storybook Christmas Baubles (6.35s - 7.3s) */}
      <g>
        {geometry.baubles.map((b) => (
          <g
            key={b.id}
            data-anim-fade="true"
            data-start={b.startTime}
            data-duration={b.duration}
            data-opacity="1"
            data-scale-from="0.35"
          >
            {/* Gold hanging thread & cap */}
            <line
              x1={b.cx}
              y1={b.cy - b.r - 5}
              x2={b.cx}
              y2={b.cy - b.r}
              stroke="#F7D78C"
              strokeWidth={0.9}
              strokeLinecap="round"
            />
            <rect
              x={b.cx - 2}
              y={b.cy - b.r - 1.5}
              width={4}
              height={2.4}
              rx={0.7}
              fill="#F5C76B"
            />
            {/* Soft outer ambient tint */}
            <circle cx={b.cx} cy={b.cy} r={b.r * 1.45} fill={b.color} opacity={0.14} />
            {/* Bauble sphere */}
            <circle
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              fill={b.color}
              fillOpacity={0.86}
              stroke={b.highlightColor}
              strokeWidth={0.95}
              strokeOpacity={0.8}
            />
            {/* Hand-drawn specular highlight crescent */}
            <path
              d={`M ${b.cx - b.r * 0.45} ${b.cy - b.r * 0.3} Q ${b.cx - b.r * 0.25} ${b.cy - b.r * 0.58} ${b.cx + b.r * 0.1} ${b.cy - b.r * 0.48}`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={1.15}
              strokeLinecap="round"
              opacity={0.85}
            />
          </g>
        ))}
      </g>

      {/* Glowing Fairy String Light Bulbs (6.8s - 7.8s, then gentle twinkle) */}
      <g>
        {geometry.bulbs.map((bulb, i) => (
          <g
            key={bulb.id}
            data-anim-fade="true"
            data-start={bulb.startTime}
            data-duration="0.28"
            data-opacity="1"
            data-scale-from="0.4"
          >
            <g
              style={{
                animation: `light-twinkle ${bulb.twinkleDuration}s ease-in-out ${bulb.twinkleDelay}s infinite`,
              }}
            >
              <circle
                cx={bulb.cx}
                cy={bulb.cy}
                r={bulb.r * 4.2}
                fill={i % 2 === 1 ? 'url(#roseBulbAura)' : 'url(#warmBulbAura)'}
              />
              <circle cx={bulb.cx} cy={bulb.cy} r={bulb.r} fill={bulb.color} />
              <circle cx={bulb.cx} cy={bulb.cy} r={bulb.r * 0.48} fill="#FFFFFF" opacity={0.9} />
            </g>
          </g>
        ))}
      </g>

      {/* Delicate Hand-Drawn Gift Boxes (7.22s - 8.05s) */}
      <g>
        {geometry.gifts.map((gift) => (
          <g
            key={gift.id}
            transform={`translate(${gift.x}, ${gift.y}) rotate(${gift.rotate})`}
          >
            {gift.paths.map((p, idx) => (
              <g key={`${gift.id}-p-${idx}`}>
                {p.fill && (
                  <path
                    d={p.d}
                    fill={p.fill}
                    data-anim-fade="true"
                    data-start={gift.startTime + 0.22}
                    data-duration="0.28"
                    data-opacity="1"
                  />
                )}
                <path
                  d={p.d}
                  fill="none"
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  data-anim-path="true"
                  data-start={gift.startTime + idx * 0.05}
                  data-duration={gift.duration * 0.72}
                  data-opacity="0.95"
                  data-sparks={idx === 0 ? 'true' : 'false'}
                  data-spark-color="#FDE68A"
                />
              </g>
            ))}
          </g>
        ))}
      </g>

      {/* Crown Top 5-Pointed Star (1.55s - 2.15s) + Interactive Hitbox */}
      <g>
        {/* Outer soft ambient glow */}
        <circle
          cx={STAR_CENTER.x}
          cy={STAR_CENTER.y}
          r={geometry.star.haloRadius}
          fill="url(#starAuraGradient)"
          className="animate-gentle-breathe"
          data-anim-fade="true"
          data-start="1.62"
          data-duration="0.5"
          data-opacity="0.92"
        />

        {/* Subtle starburst cross rays */}
        <g
          className="animate-star-pulse"
          data-anim-fade="true"
          data-start="1.8"
          data-duration="0.45"
          data-opacity="0.75"
        >
          <line
            x1={STAR_CENTER.x}
            y1={STAR_CENTER.y - 35}
            x2={STAR_CENTER.x}
            y2={STAR_CENTER.y + 35}
            stroke="#FFF4CC"
            strokeWidth={0.9}
            strokeLinecap="round"
            opacity={0.55}
          />
          <line
            x1={STAR_CENTER.x - 32}
            y1={STAR_CENTER.y}
            x2={STAR_CENTER.x + 32}
            y2={STAR_CENTER.y}
            stroke="#FFF4CC"
            strokeWidth={0.9}
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>

        {/* Star glowing body */}
        <path
          d={geometry.star.outerPath}
          fill="url(#starBodyGradient)"
          data-anim-fade="true"
          data-start="1.84"
          data-duration="0.36"
          data-opacity="0.96"
        />

        {/* Hand-drawn star outline path */}
        <path
          d={geometry.star.outerPath}
          fill="none"
          stroke="#FFFBE6"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          data-anim-path="true"
          data-start="1.56"
          data-duration="0.48"
          data-opacity="1"
          data-sparks="true"
          data-spark-color="#FFFBE6"
        />

        {/* Inner faceted sparkle lines */}
        {geometry.star.innerFacetPaths.map((d, idx) => (
          <path
            key={`star-facet-${idx}`}
            d={d}
            fill="none"
            stroke="#FFFDF5"
            strokeWidth={0.95}
            strokeLinecap="round"
            data-anim-path="true"
            data-start={1.85 + idx * 0.03}
            data-duration="0.22"
            data-opacity="0.82"
          />
        ))}

        {/* Interactive accessible touch target for the top star (>= 56x56 logical units) */}
        <circle
          cx={STAR_CENTER.x}
          cy={STAR_CENTER.y}
          r={34}
          fill="transparent"
          className="pointer-events-auto cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="点击顶部星星释放梦幻星光"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            onStarClick();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onStarClick();
            }
          }}
        />
      </g>
    </svg>
  );
}
