// Single media/animation lifecycle. Native media events, not the video duration,
// determine when to enter the splash. A run token rejects stale completions.
export const SPLASH_DURATION_MS = 10000;
export const INITIAL_HERO_STATE = Object.freeze({phase:'videoPlaying', cycle:0, isPlaying:false, videoFailed:false});

export function createHeroCycle(video, onChange) {
  let state = {...INITIAL_HERO_STATE};
  let disposed = false, fallback = null, playRequest = 0;
  const publish = patch => { if (disposed) return; state = {...state,...patch}; onChange(state); };
  const clearFallback = () => { if (fallback !== null) clearTimeout(fallback); fallback = null; };
  const requestPlay = () => {
    const id = ++playRequest;
    video.muted = true;
    const failed = () => { if (!disposed && id === playRequest) publish({phase:'videoPlaying',isPlaying:false}); };
    try { return Promise.resolve(video.play()).catch(failed); } catch { failed(); }
  };
  const finishSplash = run => {
    if (disposed || state.phase !== 'splashPlaying' || run !== state.cycle) return false;
    clearFallback();
    publish({phase:'replaying',isPlaying:false});
    try { video.currentTime = 0; } catch { publish({phase:'videoPlaying',isPlaying:false}); return false; }
    requestPlay();
    return true;
  };
  const handlers = {
    playing: () => { if (state.phase !== 'splashPlaying') publish({phase:'videoPlaying',isPlaying:true,videoFailed:false}); },
    pause: () => publish({isPlaying:false}),
    ended: () => {
      if (state.phase !== 'videoPlaying' || !video.ended) return;
      const run = state.cycle + 1;
      publish({phase:'splashPlaying',cycle:run,isPlaying:false});
      // Event is primary. Watchdog is only for suppressed animationend events.
      clearFallback();
      fallback = setTimeout(() => finishSplash(run), SPLASH_DURATION_MS + 2000);
    },
    error: () => { clearFallback(); ++playRequest; publish({phase:'videoPlaying',isPlaying:false,videoFailed:true}); },
  };
  Object.entries(handlers).forEach(([event,handler]) => video.addEventListener(event,handler));
  return {
    start: requestPlay,
    finishSplash,
    toggle() {
      if (disposed || state.videoFailed || state.phase !== 'videoPlaying') return;
      if (video.paused) requestPlay(); else { ++playRequest; video.pause(); }
    },
    dispose() {
      disposed=true; ++playRequest; clearFallback();
      Object.entries(handlers).forEach(([event,handler]) => video.removeEventListener(event,handler));
      video.pause();
    },
  };
}
