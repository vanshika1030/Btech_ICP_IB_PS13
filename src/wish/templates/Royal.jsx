import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { assetUrl } from '../../lib/api';
import { Decorations, Message, Timeline, Gallery, Videos, Wishes, Finale } from '../sections';

export default function Royal({ page, t, inline, preview }) {
  const ref = useRef(),
    reduced = useReducedMotion(),
    { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const back = useTransform(scrollYProgress, [0, 1], [0, -110]),
    mid = useTransform(scrollYProgress, [0, 1], [0, -60]),
    front = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const image = page.media.find((m) => m.type === 'image');
  const name = page.recipient.nickname || page.recipient.name;
  return (
    <>
      <section className="royal-hero" ref={ref}>
        <motion.div className="royal-hero-glow" style={{ y: inline || reduced ? 0 : back }} />
        <Decorations page={page} />
        <div className="royal-outer-frame" />
        <div className="wish-topline">
          <span>A LETTER TO KEEP</span>
          <span>DEARLY</span>
        </div>
        <motion.div className="royal-hero-heading" style={{ y: inline || reduced ? 0 : front }}>
          <span className="royal-flourish">✧</span>
          <p>{t.hero[page.occasion]}</p>
          <h1>{name}</h1>
          <span className="royal-hero-rule" />
        </motion.div>
        {image && (
          <motion.div className="royal-arch-photo" style={{ y: inline || reduced ? 0 : mid }}>
            <img
              src={assetUrl(image, 1200)}
              alt={image.caption || name}
              fetchPriority="high"
              width={image.w}
              height={image.h}
            />
            <span className="royal-photo-veil" />
          </motion.div>
        )}
        <div className="royal-hero-caption">
          {page.language === 'HINDI'
            ? 'हर जन्म में, हर बार, आप ही।'
            : page.language === 'HINGLISH'
              ? 'Har dafa, har baar, tum.'
              : 'In every lifetime, in every little way.'}
        </div>
        <a className="wish-scroll-cue" href="#the-words">
          <span />
          {t.scroll}
        </a>
      </section>
      <Message page={page} t={t} inline={inline} />
      <Gallery page={page} t={t} inline={inline} />
      <Timeline page={page} t={t} inline={inline} />
      <Videos page={page} t={t} inline={inline} />
      <Wishes page={page} t={t} inline={inline} preview={preview} />
      <Finale page={page} t={t} inline={inline} />
    </>
  );
}
