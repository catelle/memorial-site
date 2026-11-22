import { useEffect, useRef, useState } from 'react';
import { Music, Pause } from 'lucide-react';

const SRC = '/audio/river-flows-in-you.mp3';
const STORAGE_KEY = 'memorial-music-muted';
const TARGET_VOLUME = 0.35;

const readMuted = () => {
  try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
};
const writeMuted = (muted: boolean) => {
  try { localStorage.setItem(STORAGE_KEY, muted ? '1' : '0'); } catch { /* storage unavailable */ }
};

/*
 * Plays "River Flows in You" softly on loop while visitors browse, by default.
 * It tries to start as soon as the page opens; when the browser blocks sound
 * before any interaction, it starts on the first click, tap or key press instead.
 * A visitor who paused it keeps it paused on later visits.
 */
export function BackgroundMusic() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const [playing, setPlaying] = useState(false);

  const fadeTo = (el: HTMLAudioElement, target: number, done?: () => void) => {
    window.clearInterval(fade.current);
    fade.current = window.setInterval(() => {
      const step = 0.02;
      const next = el.volume < target ? Math.min(target, el.volume + step) : Math.max(target, el.volume - step);
      el.volume = next;
      if (next === target) { window.clearInterval(fade.current); done?.(); }
    }, 60);
  };

  const play = () => {
    const el = audio.current;
    if (!el) return Promise.resolve(false);
    el.volume = 0;
    return el.play()
      .then(() => { setPlaying(true); fadeTo(el, TARGET_VOLUME); return true; })
      .catch(() => { setPlaying(false); return false; });
  };

  const pause = () => {
    const el = audio.current;
    if (!el) return;
    setPlaying(false);
    fadeTo(el, 0, () => el.pause());
  };

  useEffect(() => {
    const el = new Audio(SRC);
    el.loop = true;
    el.preload = 'auto';
    audio.current = el;
    let cancelled = false;

    const events = ['pointerdown', 'click', 'keydown', 'touchend', 'scroll', 'wheel'] as const;
    const removeListeners = () => events.forEach(name => window.removeEventListener(name, start));
    // Fallback when the browser blocked autoplay: retry on each interaction until it works.
    function start(event: Event) {
      // The toggle button handles its own click.
      if ((event.target as Element | null)?.closest?.('.music-toggle')) return;
      if (readMuted() || !el.paused) { removeListeners(); return; }
      play().then(ok => { if (ok) removeListeners(); });
    }

    if (!readMuted()) {
      // Play by default as soon as the page opens; browsers that block sound
      // without an interaction reject this, and the listeners below take over.
      play().then(ok => { if (!ok && !cancelled) events.forEach(name => window.addEventListener(name, start, { passive: true })); });
    }

    return () => {
      cancelled = true;
      removeListeners();
      window.clearInterval(fade.current);
      el.pause();
      audio.current = null;
    };
  }, []);

  const toggle = () => {
    if (playing) { writeMuted(true); pause(); }
    else { writeMuted(false); play(); }
  };

  return (
    <button
      className={`music-toggle${playing ? ' playing' : ''}`}
      onClick={toggle}
      aria-label={playing ? 'Mettre la musique en pause' : 'Jouer la musique'}
      title={playing ? 'Musique : River Flows in You — pause' : 'Jouer la musique'}
    >
      {playing ? <Pause size={17} /> : <Music size={17} />}
      {playing && <span className="music-bars" aria-hidden="true"><i /><i /><i /></span>}
    </button>
  );
}
