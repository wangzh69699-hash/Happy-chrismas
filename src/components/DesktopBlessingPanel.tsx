import {
  Check,
  EyeOff,
  Link2,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { type BlessingData, DEFAULT_BLESSING } from '../utils/blessingParams';

interface DesktopBlessingPanelProps {
  blessing: BlessingData;
  isCleanMode: boolean;
  copyStatus: 'idle' | 'copied' | 'failed';
  isPlayingMusic: boolean;
  isMutedMusic: boolean;
  onTogglePlayMusic: () => void;
  onToggleMuteMusic: () => void;
  onCopyLink: () => void;
  onOpenGenerator: () => void;
  onReplay: () => void;
  onEnterCleanMode: () => void;
}

export function DesktopBlessingPanel({
  blessing,
  isCleanMode,
  copyStatus,
  isPlayingMusic,
  isMutedMusic,
  onTogglePlayMusic,
  onToggleMuteMusic,
  onCopyLink,
  onOpenGenerator,
  onReplay,
  onEnterCleanMode,
}: DesktopBlessingPanelProps) {
  const cleanTo = blessing.to.trim();
  const cleanFrom = blessing.from.trim() || DEFAULT_BLESSING.from;
  const cleanMsg = blessing.msg.trim() || DEFAULT_BLESSING.msg;

  return (
    <aside className="hidden lg:flex lg:w-[40%] lg:h-full items-center justify-center lg:pr-10 xl:pr-16 lg:pl-4 z-20 pointer-events-none select-none">
      <div className="w-full max-w-[460px] rounded-3xl bg-zinc-950/38 border border-white/[0.08] backdrop-blur-md px-8 py-9 xl:px-10 xl:py-11 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Blessing Content */}
        <div className="space-y-4">
          <p className="font-handwriting-en text-4xl xl:text-[46px] leading-tight tracking-[0.04em] text-[#FCE39D] drop-shadow-[0_0_18px_rgba(252,227,157,0.42)]">
            Merry Christmas
          </p>

          <div className="w-24 h-[1px] bg-gradient-to-r from-[#F7D78C]/75 via-[#F7D78C]/30 to-transparent" />

          {cleanTo && (
            <p className="font-handwriting-zh text-xl xl:text-2xl tracking-[0.08em] text-[#F9C6D7] break-words">
              To：{cleanTo}
            </p>
          )}

          <h2 className="font-handwriting-zh text-2xl xl:text-[28px] tracking-[0.14em] text-[#FFF7E6] drop-shadow-[0_0_12px_rgba(255,244,214,0.28)]">
            圣诞节快乐
          </h2>

          <p className="font-handwriting-zh text-lg xl:text-xl leading-relaxed tracking-[0.06em] text-[#F5D8C5] whitespace-pre-wrap break-words pt-1">
            {cleanMsg}
          </p>

          <p className="font-handwriting-zh text-base xl:text-lg tracking-[0.08em] text-[#E7C286]/90 pt-2 break-words">
            From：{cleanFrom}
          </p>
        </div>

        {/* Interactive Controls (hidden in Pure Mode) */}
        {!isCleanMode && (
          <div
            data-ui-control="true"
            className="mt-8 pt-6 border-t border-white/[0.08] space-y-3 pointer-events-auto"
          >
            {/* Background Music Row */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlayMusic}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-[0.98] border border-white/10 text-white/85 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label={isPlayingMusic ? '暂停背景音乐' : '播放背景音乐'}
              >
                {isPlayingMusic && !isMutedMusic ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#FCE39D]" aria-hidden="true" />
                    <span>暂停音乐</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#FCE39D]" aria-hidden="true" />
                    <span>{isPlayingMusic ? '音乐播放中' : '播放音乐'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleMuteMusic}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-[0.98] border border-white/10 text-white/80 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label={isMutedMusic ? '取消静音' : '静音背景音乐'}
              >
                {isMutedMusic ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-white/50" aria-hidden="true" />
                    <span className="text-white/55">已静音</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#FCE39D]" aria-hidden="true" />
                    <span>静音</span>
                  </>
                )}
              </button>
            </div>

            {/* Share & Customize Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onCopyLink}
                className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#FCE39D]/90 to-[#F7CE6D]/90 hover:brightness-105 active:scale-[0.98] text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_22px_rgba(252,227,157,0.18)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]"
                aria-label="复制专属圣诞祝福链接"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>已复制链接</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <span>请复制地址栏</span>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>复制专属链接</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenGenerator}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] active:scale-[0.98] border border-white/12 text-white/85 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="重新定制专属圣诞祝福"
              >
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重新定制</span>
              </button>

              <button
                type="button"
                onClick={onReplay}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-[0.98] border border-white/10 text-white/75 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="重新播放动画"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重播动画</span>
              </button>

              <button
                type="button"
                onClick={onEnterCleanMode}
                className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-[0.98] border border-white/10 text-white/75 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="进入纯净模式并隐藏操作按钮"
              >
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>纯净模式</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
