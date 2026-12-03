import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll } from 'framer-motion';
import { Volume2, VolumeX, Heart, Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { locales } from '../lib/locales';
import { Loading } from '../components/UI';
import './wish.css';

const registry = {
  'pastel-dream': lazy(() => import('./templates/Pastel')),
  'neon-night': lazy(() => import('./templates/Neon')),
  'royal-gold': lazy(() => import('./templates/Royal')),
};
export default function WishRenderer({ page, inline = false, preview = false }) {
  const Template = registry[page.theme?.templateId] || registry['pastel-dream'];
  const reduced = useReducedMotion(),
    [started, setStarted] = useState(inline),
    [ready, setReady] = useState(inline),
    [muted, setMuted] = useState(false),
    [soundError, setSoundError] = useState(false);
  const audio = useRef(),
    root = useRef();
  const { scrollYProgress } = useScroll();
  const t = locales[page.language] || locales.ENGLISH;
  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), reduced ? 0 : 1400);
    return () => clearTimeout(timeout);
  }, [reduced]);
  useEffect(() => {
    if (inline || reduced || !started) return;
    let lenis,
      cancelled = false,
      frame;
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: true });
      const raf = (time) => {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
    };
  }, [started, inline, reduced]);
  useEffect(() => {
    if (inline || started) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [inline, started]);
  function begin() {
    setStarted(true);
    if (audio.current)
      audio.current.play().catch(() => {
        setMuted(true);
        setSoundError(true);
      });
  }
  function toggleMusic() {
    if (!audio.current) return;
    if (muted || audio.current.paused)
      audio.current
        .play()
        .then(() => {
          setMuted(false);
          setSoundError(false);
        })
        .catch(() => setSoundError(true));
    else {
      audio.current.pause();
      setMuted(true);
    }
  }
  return (
    <div
      ref={root}
      className={`wish-page ${page.theme?.templateId || 'pastel-dream'} ${inline ? 'wish-inline' : ''} ${page.language === 'HINDI' ? 'hindi' : ''} font-${page.theme?.font || 'default'}`}
      style={{ '--wish-accent': page.theme?.accent || '#e56b8b' }}
      lang={page.language === 'HINDI' ? 'hi' : 'en'}
    >
      {!inline && (
        <motion.div className="wish-scroll-progress" style={{ scaleX: scrollYProgress }} />
      )}
      <Suspense fallback={<Loading text={t.loading} />}>
        <Template
          key={started ? 'opened' : 'prelude'}
          page={page}
          t={t}
          inline={inline}
          preview={preview}
        />
      </Suspense>
      {!inline && page.theme?.music !== 'none' && page.theme?.music && (
        <>
          <audio ref={audio} src={`/audio/${page.theme.music}.wav`} loop preload="none" />
          <button
            className={`music-toggle ${!muted && started ? 'playing' : ''}`}
            onClick={toggleMusic}
            title={soundError ? 'Tap to start music' : muted ? 'Play music' : 'Pause music'}
            aria-label={muted ? 'Play background music' : 'Pause background music'}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span className="music-bars">
              <i />
              <i />
              <i />
            </span>
          </button>
        </>
      )}
      <footer className="wish-footer">
        <span>
          {t.made}{' '}
          <Link to="/">
            dearly
            <Flower2 size={14} />
          </Link>
        </span>
        {page.settings?.showViews && !preview && (
          <span>
            {page.stats?.views || 0}{' '}
            {page.language === 'HINDI'
              ? 'बार देखा गया'
              : page.language === 'HINGLISH'
                ? 'baar dekha'
                : 'little visits'}
          </span>
        )}
      </footer>
      <AnimatePresence>
        {!started && (
          <motion.div
            className="wish-intro"
            initial={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: '-100%' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="intro-ornament">
              {page.theme?.templateId === 'neon-night'
                ? '✷'
                : page.theme?.templateId === 'royal-gold'
                  ? '✧'
                  : '✳'}
            </div>
            <motion.span className="intro-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {t.begin}
            </motion.span>
            <h1>
              {Array.from(page.recipient.nickname || page.recipient.name || 'You').map(
                (letter, i) => (
                  <motion.span
                    key={i}
                    initial={reduced ? {} : { opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduced ? 0 : Math.min(i * 0.055, 0.8), duration: 0.6 }}
                  >
                    {letter === ' ' ? '\u00a0' : letter}
                  </motion.span>
                ),
              )}
            </h1>
            <AnimatePresence mode="wait">
              {ready ? (
                <motion.button
                  key="begin"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="wish-begin"
                  onClick={begin}
                >
                  {t.tap}
                  <Heart size={16} />
                </motion.button>
              ) : (
                <motion.div key="load" className="intro-loading">
                  <span />
                  <span />
                  <span />
                </motion.div>
              )}
            </AnimatePresence>
            <span className="intro-bottom">dearly · a little page, a lot of love</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
