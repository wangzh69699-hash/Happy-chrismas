import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { type BlessingData, DEFAULT_BLESSING } from '../utils/blessingParams';

interface BlessingGeneratorProps {
  initialData: BlessingData;
  onGenerate: (data: BlessingData) => void;
  onPreviewDefault: () => void;
  onBackToCover?: () => void;
}

export function BlessingGenerator({
  initialData,
  onGenerate,
  onPreviewDefault,
  onBackToCover,
}: BlessingGeneratorProps) {
  const [to, setTo] = useState(initialData.to);
  const [from, setFrom] = useState(initialData.from);
  const [msg, setMsg] = useState(initialData.msg);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      to: to.trim(),
      from: from.trim() || DEFAULT_BLESSING.from,
      msg: msg.trim() || DEFAULT_BLESSING.msg,
    });
  };

  return (
    <div
      data-ui-control="true"
      className="relative z-20 w-full max-w-[440px] px-5 py-6 overflow-y-auto max-h-[100dvh]"
    >
      <div className="rounded-2xl bg-zinc-950/78 border border-white/12 backdrop-blur-xl px-6 py-7 sm:px-8 sm:py-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="text-center mb-6">
          <p className="font-handwriting-en text-2xl sm:text-3xl text-[#FCE39D] tracking-wide drop-shadow-[0_0_12px_rgba(252,227,157,0.32)]">
            Merry Christmas
          </p>
          <h1 className="font-storybook-serif text-lg sm:text-xl font-medium text-[#FFF7E6] mt-1.5 tracking-[0.12em]">
            专属圣诞祝福生成器
          </h1>
          <p className="text-xs sm:text-[13px] text-white/55 mt-2 leading-relaxed">
            填好姓名与祝福语，生成一棵由金色星光绘成的专属圣诞树
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="recipient-input"
              className="block text-xs font-medium text-[#F5D8C5]/85 mb-1.5 tracking-wide"
            >
              收礼人姓名（选填）
            </label>
            <input
              id="recipient-input"
              type="text"
              maxLength={36}
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="例如：小雪 / Alice"
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-black/65 border border-white/15 focus:border-[#FCE39D]/75 focus:outline-none text-sm text-[#FFF7E6] placeholder:text-white/30 transition-colors select-text"
            />
          </div>

          <div>
            <label
              htmlFor="sender-input"
              className="block text-xs font-medium text-[#F5D8C5]/85 mb-1.5 tracking-wide"
            >
              赠送人姓名
            </label>
            <input
              id="sender-input"
              type="text"
              maxLength={36}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="例如：你的圣诞老人"
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-black/65 border border-white/15 focus:border-[#FCE39D]/75 focus:outline-none text-sm text-[#FFF7E6] placeholder:text-white/30 transition-colors select-text"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="blessing-input"
                className="block text-xs font-medium text-[#F5D8C5]/85 tracking-wide"
              >
                自定义祝福语
              </label>
              <span className="text-[11px] text-white/40 tabular-nums">
                {msg.length}/120
              </span>
            </div>
            <textarea
              id="blessing-input"
              rows={3}
              maxLength={120}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="愿你岁岁平安，日日欢喜。"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/65 border border-white/15 focus:border-[#FCE39D]/75 focus:outline-none text-sm text-[#FFF7E6] placeholder:text-white/30 leading-relaxed resize-none transition-colors select-text"
            />
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-[#FCE39D] via-[#F7CE6D] to-[#F6B2C8] text-zinc-950 font-semibold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(252,227,157,0.22)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>生成专属圣诞树</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPreviewDefault}
                className="flex-1 min-h-[44px] px-3 rounded-xl text-xs text-white/60 hover:text-white/90 hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                直接观看默认圣诞树
              </button>
              {onBackToCover && (
                <button
                  type="button"
                  onClick={onBackToCover}
                  className="min-h-[44px] px-3 rounded-xl text-xs text-white/50 hover:text-white/85 hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  查看封面
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
