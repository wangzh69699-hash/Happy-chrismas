import { Check, EyeOff, Link2, PenLine, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BlessingGenerator } from './components/BlessingGenerator';
import { BlessingText } from './components/BlessingText';
import { ChristmasTreeSvg } from './components/ChristmasTreeSvg';
import { CoverScreen } from './components/CoverScreen';
import { DesktopBlessingPanel } from './components/DesktopBlessingPanel';
import { MusicControls } from './components/MusicControls';
import {
  type ActiveTip,
  ParticleCanvas,
  type ParticleCanvasHandle,
} from './components/ParticleCanvas';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import {
  type BlessingData,
  buildBlessingUrl,
  copyTextToClipboard,
  DEFAULT_BLESSING,
  parseBlessingFromUrl,
} from './utils/blessingParams';

type PageMode = 'cover' | 'edit' | 'view';

export default function App() {
  const initialParsed = useRef(parseBlessingFromUrl());
  const music = useBackgroundMusic();

  const [mode, setMode] = useState<PageMode>(
    initialParsed.current.shouldAutoPlay ? 'view' : 'cover'
  );
  const [blessing, setBlessing] = useState<BlessingData>(initialParsed.current.data);
  const [isCleanMode, setIsCleanMode] = useState(false);
  const [showCleanHint, setShowCleanHint] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const elapsedRef = useRef<number>(0);
  const startTimeRef = useRef<number>(performance.now());
  const activeTipsRef = useRef<ActiveTip[]>([]);
  const canvasRef = useRef<ParticleCanvasHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Master 60fps animation clock (active while viewing the tree)
  useEffect(() => {
    if (mode !== 'view') return;

    startTimeRef.current = performance.now();
    elapsedRef.current = 0;
    let rafId = 0;

    const loop = (now: number) => {
      elapsedRef.current = (now - startTimeRef.current) / 1000;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  // Update document title to reflect custom recipient when viewing
  useEffect(() => {
    if (mode === 'view' && blessing.to.trim()) {
      document.title = `给 ${blessing.to.trim()} 的星光圣诞树 · Merry Christmas`;
    } else {
      document.title = '星光圣诞树 · Merry Christmas';
    }
  }, [mode, blessing.to]);

  // Sync with browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseBlessingFromUrl();
      setBlessing(parsed.data);
      setIsCleanMode(false);
      setShowCleanHint(false);
      activeTipsRef.current = [];
      canvasRef.current?.resetParticles();
      startTimeRef.current = performance.now();
      elapsedRef.current = 0;
      setMode(parsed.shouldAutoPlay ? 'view' : 'cover');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keyboard shortcut (Esc) to exit clean recording mode on desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCleanMode) {
        setIsCleanMode(false);
        setShowCleanHint(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCleanMode]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const enterTreeView = useCallback((nextData: BlessingData, updateUrl: boolean) => {
    setBlessing(nextData);
    setIsCleanMode(false);
    setShowCleanHint(false);
    setCopyStatus('idle');
    activeTipsRef.current = [];
    canvasRef.current?.resetParticles();
    startTimeRef.current = performance.now();
    elapsedRef.current = 0;

    if (updateUrl) {
      try {
        const shareUrl = buildBlessingUrl(nextData);
        window.history.pushState({}, '', shareUrl);
      } catch {
        // Ignore restricted history API errors
      }
    }

    setMode('view');
  }, []);

  const handleClaimFromCover = useCallback(() => {
    music.unlockOnGesture();
    setMode('edit');
  }, [music]);

  const handleBackToCover = useCallback(() => {
    try {
      const baseUrl = new URL(window.location.href);
      baseUrl.search = '';
      window.history.pushState({}, '', baseUrl.toString());
    } catch {
      // Ignore restricted history API errors
    }
    setMode('cover');
  }, []);

  const handleGenerate = useCallback(
    (data: BlessingData) => {
      music.unlockOnGesture();
      enterTreeView(data, true);
    },
    [enterTreeView, music]
  );

  const handlePreviewDefault = useCallback(() => {
    music.unlockOnGesture();
    enterTreeView({ ...DEFAULT_BLESSING }, true);
  }, [enterTreeView, music]);

  const handleOpenGenerator = useCallback(() => {
    setIsCleanMode(false);
    setShowCleanHint(false);
    activeTipsRef.current = [];
    canvasRef.current?.resetParticles();

    try {
      const baseUrl = new URL(window.location.href);
      baseUrl.search = '';
      window.history.pushState({}, '', baseUrl.toString());
    } catch {
      // Ignore restricted history API errors
    }
    setMode('edit');
  }, []);

  const handleReplay = useCallback(() => {
    startTimeRef.current = performance.now();
    elapsedRef.current = 0;
    activeTipsRef.current = [];
    canvasRef.current?.resetParticles();
  }, []);

  const handleCopyLink = useCallback(async () => {
    const shareUrl = buildBlessingUrl(blessing);
    const ok = await copyTextToClipboard(shareUrl);
    setCopyStatus(ok ? 'copied' : 'failed');
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
    }, 2200);
  }, [blessing]);

  const handleEnterCleanMode = useCallback(() => {
    setIsCleanMode(true);
    setShowCleanHint(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setShowCleanHint(false);
    }, 2800);
  }, []);

  const handleStarClick = useCallback(() => {
    music.unlockOnGesture();
    canvasRef.current?.spawnStarBurst();
  }, [music]);

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-ui-control="true"]')) {
        return;
      }

      music.unlockOnGesture();
      canvasRef.current?.spawnRipple(e.clientX, e.clientY);

      if (mode === 'view' && isCleanMode) {
        const now = performance.now();
        if (now - lastTapTimeRef.current < 320) {
          setIsCleanMode(false);
          setShowCleanHint(false);
          lastTapTimeRef.current = 0;
        } else {
          lastTapTimeRef.current = now;
        }
      }
    },
    [isCleanMode, mode, music]
  );

  const showTopMusicControls = !(mode === 'view' && isCleanMode);

  return (
    <main
      onPointerDown={handleStagePointerDown}
      className="relative w-full h-[100dvh] bg-black overflow-hidden flex items-center justify-center"
    >
      {/* Full-screen Canvas: starfield, star convergence, 3D spiral golden tree, sparks, snow & ripples */}
      <ParticleCanvas
        ref={canvasRef}
        elapsedRef={elapsedRef}
        activeTipsRef={activeTipsRef}
        ambientOnly={mode !== 'view'}
        stageRef={stageRef}
      />

      {showTopMusicControls && (
        <div className={mode === 'view' ? 'lg:hidden' : undefined}>
          <MusicControls
            isPlaying={music.isPlaying}
            isMuted={music.isMuted}
            onTogglePlay={music.togglePlay}
            onToggleMute={music.toggleMute}
          />
        </div>
      )}

      {mode === 'cover' ? (
        <CoverScreen onClaim={handleClaimFromCover} />
      ) : mode === 'edit' ? (
        <BlessingGenerator
          initialData={blessing}
          onGenerate={handleGenerate}
          onPreviewDefault={handlePreviewDefault}
          onBackToCover={handleBackToCover}
        />
      ) : (
        <>
          {/* Responsive layout: centered 9:16 on mobile (<1024px), 60% tree / 40% panel split on desktop (>=1024px) */}
          <div className="relative z-10 w-full h-full flex flex-col lg:flex-row items-center justify-center">
            {/* Left ~60% on desktop, full stage on mobile */}
            <div className="w-full h-full lg:w-[60%] flex items-center justify-center lg:py-4 lg:pl-6 pointer-events-none">
              <div
                ref={stageRef}
                className="relative flex items-center justify-center pointer-events-none aspect-[9/16] w-[min(100vw,calc(100dvh*9/16))] h-[min(100dvh,calc(100vw*16/9))] lg:w-auto lg:h-[min(96dvh,calc(56vw*16/9))] [container-type:inline-size]"
              >
                <ChristmasTreeSvg
                  elapsedRef={elapsedRef}
                  activeTipsRef={activeTipsRef}
                  onStarClick={handleStarClick}
                />
                <div className="lg:hidden">
                  <BlessingText elapsedRef={elapsedRef} blessing={blessing} />
                </div>
              </div>
            </div>

            {/* Right ~40% on desktop */}
            <DesktopBlessingPanel
              blessing={blessing}
              isCleanMode={isCleanMode}
              copyStatus={copyStatus}
              isPlayingMusic={music.isPlaying}
              isMutedMusic={music.isMuted}
              onTogglePlayMusic={music.togglePlay}
              onToggleMuteMusic={music.toggleMute}
              onCopyLink={handleCopyLink}
              onOpenGenerator={handleOpenGenerator}
              onReplay={handleReplay}
              onEnterCleanMode={handleEnterCleanMode}
            />
          </div>

          {/* Whisper-quiet ephemeral hint when entering Pure Mode */}
          <div
            aria-live="polite"
            className={`fixed top-5 left-1/2 -translate-x-1/2 z-30 max-w-[90vw] pointer-events-none transition-opacity duration-500 ${
              showCleanHint ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p className="px-4 py-2 rounded-xl bg-zinc-950/80 border border-white/12 text-xs text-white/85 text-center leading-relaxed tracking-wide backdrop-blur-md">
              已进入纯净模式 · 可使用手机系统录屏（双击屏幕恢复按钮）
            </p>
          </div>

          {/* Mobile low-interference controls (hidden in Pure Mode and on lg+ desktop) */}
          {!isCleanMode && (
            <div
              data-ui-control="true"
              className="lg:hidden fixed bottom-3.5 inset-x-2.5 sm:inset-x-auto sm:right-4 sm:bottom-4 z-30 flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]"
            >
              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/75 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="复制专属圣诞祝福链接"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#86DFB2]" aria-hidden="true" />
                    <span className="text-[#86DFB2]">已复制</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <span>请复制地址栏</span>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>复制链接</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenGenerator}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/70 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="定制专属圣诞祝福"
              >
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span>定制</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/70 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="重新播放动画"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重播</span>
              </button>

              <button
                type="button"
                onClick={handleEnterCleanMode}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-zinc-950/60 hover:bg-zinc-900/80 active:scale-95 border border-white/12 text-white/70 hover:text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE39D]/70"
                aria-label="进入纯净模式并隐藏全部按钮，方便使用手机系统录屏"
              >
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>纯净模式</span>
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
