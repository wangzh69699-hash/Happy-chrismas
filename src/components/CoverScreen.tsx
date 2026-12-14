import { Download, Sparkles } from 'lucide-react';
import { useCallback, useState } from 'react';

const COVER_IMAGE_SRC = '/src/assets/images/starry_ethereal_cover_1796717950593.jpg';

interface CoverScreenProps {
  onClaim: () => void;
}

export function CoverScreen({ onClaim }: CoverScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveCover = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const width = 1080;
      const height = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsSaving(false);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = COVER_IMAGE_SRC;
      });

      if (img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, width, height);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, '#04060E');
        bgGrad.addColorStop(0.5, '#0B1224');
        bgGrad.addColorStop(1, '#020308');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Soft bottom scrim
      const scrim = ctx.createLinearGradient(0, height * 0.72, 0, height);
      scrim.addColorStop(0, 'rgba(0, 0, 0, 0)');
      scrim.addColorStop(0.6, 'rgba(2, 4, 10, 0.48)');
      scrim.addColorStop(1, 'rgba(0, 0, 0, 0.82)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);

      // Calligraphic English subtitle
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(252, 227, 157, 0.55)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#FCE39D';
      ctx.font = 'italic 54px "Snell Roundhand", "Apple Chancery", Georgia, serif';
      ctx.fillText('Merry Christmas', width / 2, height * 0.832);

      // Minimalist dreamy frosted-gold "点击制作" button
      const btnW = 460;
      const btnH = 104;
      const btnX = (width - btnW) / 2;
      const btnY = height * 0.896 - btnH / 2;
      const radius = 52;

      ctx.shadowBlur = 28;
      ctx.shadowColor = 'rgba(252, 227, 157, 0.28)';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnW, btnH, radius);
      ctx.fillStyle = 'rgba(255, 250, 238, 0.14)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(252, 227, 157, 0.65)';
      ctx.stroke();

      ctx.shadowBlur = 12;
      ctx.shadowColor = 'rgba(252, 227, 157, 0.45)';
      ctx.fillStyle = '#FFF7E6';
      ctx.font = '600 42px "PingFang SC", "Kaiti SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('点击制作', width / 2, height * 0.896 + 2);

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'christmas_starry_cover.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setIsSaving(false);
    }
  }, [isSaving]);

  return (
    <div className="relative z-20 w-full h-full flex items-center justify-center p-2 sm:p-4 lg:px-12 xl:px-20">
      <div className="w-full h-full lg:h-auto lg:max-w-5xl flex items-center justify-center lg:grid lg:grid-cols-12 lg:gap-12 xl:gap-16">
        {/* Left: 9:16 Dreamy Starry Artwork */}
        <div className="w-full h-full lg:col-span-6 flex items-center justify-center">
          <div
            className="relative w-full h-full max-w-[min(94vw,calc(94dvh*9/16))] max-h-[min(94dvh,calc(94vw*16/9))] lg:max-h-[82dvh] lg:w-auto aspect-[9/16] rounded-3xl overflow-hidden border border-white/12 bg-gradient-to-b from-[#04060E] via-[#0B1224] to-[#020308] shadow-[0_24px_90px_rgba(0,0,0,0.92)]"
            style={{ containerType: 'inline-size' }}
          >
            {/* Dreamy Starry Ethereal Light-Tree Illustration */}
            {!imgFailed ? (
              <img
                src={COVER_IMAGE_SRC}
                alt="梦幻星空光影圣诞树封面"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#04060E] via-[#0B1224] to-[#020308] px-6 text-center">
                <Sparkles className="w-10 h-10 text-[#FCE39D] mb-4" aria-hidden="true" />
                <p className="font-handwriting-en text-[8cqw] text-[#FCE39D]">Merry Christmas</p>
              </div>
            )}

            {/* Measured bottom scrim for crisp mobile typography contrast */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/82 via-black/38 to-transparent pointer-events-none"
            />

            {/* Mobile Save Cover action in top-right */}
            <div data-ui-control="true" className="lg:hidden absolute top-3 right-3 z-30">
              <button
                type="button"
                onClick={handleSaveCover}
                disabled={isSaving}
                className="min-h-[44px] px-3 rounded-xl bg-black/40 hover:bg-black/60 active:scale-95 border border-white/12 text-white/75 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70 disabled:opacity-60"
                aria-label="保存高清梦幻星空封面"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isSaving ? '生成中...' : '保存封面'}</span>
              </button>
            </div>

            {/* Mobile Cover Title & "点击制作" CTA */}
            <div
              data-ui-control="true"
              className="lg:hidden absolute inset-x-0 bottom-[6.2%] px-[10%] flex flex-col items-center text-center z-20"
            >
              <p className="font-handwriting-en text-[6.6cqw] text-[#FCE39D] tracking-[0.04em] drop-shadow-[0_2px_14px_rgba(252,227,157,0.55)] mb-[3.2cqw]">
                Merry Christmas
              </p>

              <button
                type="button"
                onClick={onClaim}
                className="group min-w-[46cqw] min-h-[48px] py-[2.8cqw] px-[8cqw] rounded-full bg-white/[0.1] hover:bg-white/[0.18] active:scale-[0.97] border border-[#FCE39D]/55 text-[#FFF7E6] font-medium text-[4.3cqw] tracking-[0.18em] flex items-center justify-center gap-2 backdrop-blur-md shadow-[0_0_28px_rgba(252,227,157,0.22)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]"
              >
                <Sparkles
                  className="w-[4.2cqw] h-[4.2cqw] text-[#FCE39D] shrink-0 transition-transform duration-200 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>点击制作</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Desktop-Only Editorial Welcome & Actions */}
        <div
          data-ui-control="true"
          className="hidden lg:flex lg:col-span-6 flex-col items-start text-left space-y-6"
        >
          <p className="font-handwriting-en text-5xl xl:text-6xl text-[#FCE39D] tracking-[0.04em] drop-shadow-[0_4px_20px_rgba(252,227,157,0.42)]">
            Merry Christmas
          </p>

          <div className="w-24 h-[1px] bg-gradient-to-r from-[#F7D78C]/80 to-transparent" />

          <h1 className="font-storybook-serif text-2xl xl:text-3xl font-medium text-[#FFF7E6] tracking-[0.12em]">
            点亮你的星光圣诞树
          </h1>

          <p className="text-sm xl:text-base text-white/65 leading-relaxed max-w-md">
            在纯黑夜空中汇聚星辰与金色螺旋光影，写下收礼人姓名与专属祝福语，生成一棵可以分享给重要之人的动态圣诞树。
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClaim}
              className="group min-h-[48px] px-8 rounded-full bg-gradient-to-r from-[#FCE39D] via-[#F7CE6D] to-[#F6B2C8] text-zinc-950 font-semibold text-sm tracking-[0.12em] flex items-center justify-center gap-2 shadow-[0_10px_32px_rgba(252,227,157,0.28)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]"
            >
              <Sparkles
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>点击制作</span>
            </button>

            <button
              type="button"
              onClick={handleSaveCover}
              disabled={isSaving}
              className="min-h-[48px] px-5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] active:scale-[0.98] border border-white/15 text-white/80 hover:text-white text-sm font-medium flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70 disabled:opacity-60"
              aria-label="保存高清梦幻星空封面"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{isSaving ? '生成中...' : '保存封面'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
