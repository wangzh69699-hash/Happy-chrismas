import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface MusicControlsProps {
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export function MusicControls({
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
}: MusicControlsProps) {
  return (
    <div
      data-ui-control="true"
      className="fixed top-3.5 left-3.5 sm:top-4 sm:left-4 z-30 flex items-center gap-1.5 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)]"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        className="min-h-[44px] px-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/75 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
        aria-label={isPlaying ? '暂停背景音乐' : '播放背景音乐'}
      >
        {isPlaying && !isMuted ? (
          <>
            <Pause className="w-3.5 h-3.5 text-[#FCE39D]" aria-hidden="true" />
            <span>暂停音乐</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5 text-[#FCE39D]" aria-hidden="true" />
            <span>{isPlaying ? '音乐中' : '播放音乐'}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onToggleMute}
        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/75 hover:text-white flex items-center justify-center backdrop-blur-md transition-all duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
        aria-label={isMuted ? '取消静音' : '静音背景音乐'}
        title={isMuted ? '取消静音' : '静音'}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-white/50" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4 text-[#FCE39D]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
