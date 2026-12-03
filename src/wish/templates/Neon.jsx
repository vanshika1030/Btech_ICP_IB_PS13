import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { assetUrl } from '../../lib/api';
import { Decorations, Message, Timeline, Gallery, Videos, Wishes, Finale } from '../sections';

export default function Neon({ page, t, inline, preview }) {
  const ref = useRef(),
    reduced = useReducedMotion(),
    { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const back = useTransform(scrollYProgress, [0, 1], [0, -180]),
    mid = useTransform(scrollYProgress, [0, 1], [0, -80]),
    front = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const image = page.media.find((m) => m.type === 'image');
  const name = page.recipient.nickname || page.recipient.name;
  return (
    <>
      <section className="neon-hero" ref={ref}>
        <motion.div className="neon-starfield" style={{ y: inline || reduced ? 0 : back }}>
          {Array.from({ length: 35 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 29 + 7) % 100}%`,
                top: `${(i * 17 + 3) % 100}%`,
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </motion.div>
        <div className="neon-hero-grid" />
        <Decorations page={page} />
        <div className="wish-topline">
          <span>DEARLY AFTER DARK</span>
          <span>{page.occasionDate?.slice(0, 10).replaceAll('-', '.') || '✦'}</span>
        </div>
        <motion.div className="neon-hero-copy" style={{ y: inline || reduced ? 0 : front }}>
          <span className="neon-hero-kicker">{t.hero[page.occasion]}</span>
          <h1>
            {name}
            <span>!</span>
          </h1>
          <div className="neon-hero-tag">
            {page.language === 'HINDI'
              ? 'आज का हर पल आपके नाम।'
              : page.language === 'HINGLISH'
                ? 'AAJ KA MAIN CHARACTER: TU.'
                : 'YOUR MAIN CHARACTER MOMENT.'}
          </div>
        </motion.div>
        <motion.div className="neon-hero-graphic" style={{ y: inline || reduced ? 0 : mid }}>
          <span className="neon-big-star">✷</span>
          {image && (
            <div className="neon-photo-orbit">
              <img
                src={assetUrl(image, 900)}
                alt={image.caption || name}
                fetchPriority="high"
                width={image.w}
                height={image.h}
              />
            </div>
          )}
          <span className="neon-orbit-label">
            {page.language === 'HINDI' ? 'आप ही तो सितारे हैं ✦' : 'ONE OF ONE ✦ ONE OF ONE ✦'}
          </span>
          <span className="neon-sticker">
            {page.language === 'HINDI' ? 'ख़ास दिन' : 'GOOD\nVIBES\nONLY'}
          </span>
        </motion.div>
        <a className="wish-scroll-cue" href="#the-memories">
          <span />
          {t.scroll}
        </a>
      </section>
      <div className="neon-marquee" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i}>
            {name} ✦ {t.hero[page.occasion]} ✦{' '}
          </span>
        ))}
      </div>
      <Gallery page={page} t={t} inline={inline} />
      <Message page={page} t={t} inline={inline} />
      <Timeline page={page} t={t} inline={inline} />
      <Videos page={page} t={t} inline={inline} />
      <Wishes page={page} t={t} inline={inline} preview={preview} />
      <Finale page={page} t={t} inline={inline} />
    </>
  );
}
