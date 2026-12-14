import { useEffect, useMemo, useRef } from 'react';
import { type BlessingData, DEFAULT_BLESSING } from '../utils/blessingParams';

interface BlessingTextProps {
  elapsedRef: React.MutableRefObject<number>;
  blessing: BlessingData;
}

interface LineConfig {
  id: string;
  text: string;
  startTime: number;
  duration: number;
  className: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function BlessingText({ elapsedRef, blessing }: BlessingTextProps) {
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const dividerRef = useRef<HTMLDivElement | null>(null);

  const lines = useMemo<LineConfig[]>(() => {
    const cleanTo = blessing.to.trim();
    const cleanFrom = blessing.from.trim() || DEFAULT_BLESSING.from;
    const cleanMsg = blessing.msg.trim() || DEFAULT_BLESSING.msg;
    const isLongMsg = cleanMsg.length > 34 || cleanMsg.includes('\n');

    const result: LineConfig[] = [
      {
        id: 'en',
        text: 'Merry Christmas',
        startTime: 10.0,
        duration: 0.85,
        className:
          'font-handwriting-en tracking-[0.04em] text-[7.3cqw] leading-tight text-[#FCE39D] drop-shadow-[0_0_14px_rgba(252,227,157,0.42)]',
      },
    ];

    if (cleanTo) {
      result.push({
        id: 'zh-to',
        text: `To：${cleanTo}`,
        startTime: 10.35,
        duration: 0.75,
        className:
          'font-handwriting-zh tracking-[0.1em] text-[4.15cqw] leading-snug text-[#F9C6D7] mt-[0.8cqw] max-w-[84cqw] break-words',
      });
    }

    result.push({
      id: 'zh-title',
      text: '圣诞节快乐',
      startTime: cleanTo ? 10.6 : 10.45,
      duration: 0.8,
      className:
        'font-handwriting-zh tracking-[0.16em] text-[4.9cqw] leading-snug text-[#FFF7E6] mt-[0.8cqw] drop-shadow-[0_0_10px_rgba(255,244,214,0.3)]',
    });

    result.push({
      id: 'zh-wish',
      text: cleanMsg,
      startTime: cleanTo ? 10.95 : 10.9,
      duration: 0.85,
      className: `font-handwriting-zh tracking-[0.06em] ${
        isLongMsg ? 'text-[3.4cqw] leading-[1.45]' : 'text-[3.9cqw] leading-relaxed'
      } text-[#F5D8C5] mt-[1.1cqw] max-w-[84cqw] whitespace-pre-wrap break-words`,
    });

    result.push({
      id: 'zh-from',
      text: `From：${cleanFrom}`,
      startTime: cleanTo ? 11.4 : 11.35,
      duration: 0.75,
      className:
        'font-handwriting-zh tracking-[0.08em] text-[3.45cqw] leading-relaxed text-[#E7C286]/90 mt-[1.6cqw] max-w-[84cqw] break-words',
    });

    return result;
  }, [blessing.to, blessing.from, blessing.msg]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const elapsed = elapsedRef.current;

      if (dividerRef.current) {
        const dp = Math.max(0, Math.min(1, (elapsed - 9.95) / 0.75));
        const eased = easeOutCubic(dp);
        dividerRef.current.style.opacity = `${eased * 0.55}`;
        dividerRef.current.style.transform = `scaleX(${eased})`;
      }

      for (let i = 0; i < lines.length; i++) {
        const el = lineRefs.current[i];
        if (!el) continue;
        const line = lines[i];
        if (elapsed <= line.startTime) {
          el.style.opacity = '0';
          el.style.transform = 'translate3d(0, 10px, 0)';
        } else if (elapsed >= line.startTime + line.duration) {
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        } else {
          const p = (elapsed - line.startTime) / line.duration;
          const eased = easeOutCubic(p);
          el.style.opacity = `${eased}`;
          el.style.transform = `translate3d(0, ${(1 - eased) * 10}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [elapsedRef, lines]);

  return (
    <div
      className="absolute inset-x-0 bottom-[7.6%] sm:bottom-[5%] px-[7%] flex flex-col items-center text-center pointer-events-none select-none z-10"
      aria-live="polite"
    >
      <div
        ref={dividerRef}
        className="w-[26cqw] h-[1px] mb-[1.8cqw] bg-gradient-to-r from-transparent via-[#F7D78C]/75 to-transparent origin-center"
        style={{ opacity: 0, transform: 'scaleX(0)' }}
      />
      {lines.map((line, idx) => (
        <p
          key={line.id}
          ref={(el) => {
            lineRefs.current[idx] = el;
          }}
          className={line.className}
          style={{ opacity: 0, transform: 'translate3d(0, 10px, 0)' }}
        >
          {line.text}
        </p>
      ))}
    </div>
  );
}
