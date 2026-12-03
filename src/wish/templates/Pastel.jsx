import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { assetUrl } from '../../lib/api';
import { Decorations, Message, Timeline, Gallery, Videos, Wishes, Finale } from '../sections';

export default function Pastel({ page, t, inline, preview }) {
  const ref = useRef(),
    reduced = useReducedMotion(),
    { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const back = useTransform(scrollYProgress, [0, 1], [0, -130]),
    mid = useTransform(scrollYProgress, [0, 1], [0, -65]),
    front = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const images = page.media.filter((m) => m.type === 'image');
  const name = page.recipient.nickname || page.recipient.name;
  return (
    <>
      <section className="pastel-hero" ref={ref}>
        <motion.div
          className="pastel-hero-background"
          style={{ y: inline || reduced ? 0 : back }}
        />
        <Decorations page={page} />
        <div className="wish-topline">
          <span>dearly, yours.</span>
          <span>
            {page.occasionDate
              ? new Date(page.occasionDate).toLocaleDateString(
                  page.language === 'HINDI' ? 'hi-IN' : 'en-IN',
                  { day: 'numeric', month: 'long' },
                )
              : '♡'}
          </span>
        </div>
        <motion.div className="pastel-title" style={{ y: inline || reduced ? 0 : front }}>
          <span>{t.hero[page.occasion]}</span>
          <h1>
            {name}
            <em>♡</em>
          </h1>
          <p>
            {page.language === 'HINDI'
              ? 'आपके लिए, दिल से।'
              : page.language === 'HINGLISH'
                ? 'Tere liye, dil se.'
                : 'A little world, made just for you.'}
          </p>
        </motion.div>
        <motion.div className="pastel-hero-photos" style={{ y: inline || reduced ? 0 : mid }}>
          {images.slice(0, 3).map((image, i) => (
            <motion.div
              className={`hero-memory hero-memory-${i}`}
              key={image.id}
              initial={inline || reduced ? false : { opacity: 0, rotate: 0, y: 40 }}
              animate={{ opacity: 1, rotate: [-10, 5, -5][i], y: 0 }}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.15 }}
            >
              <img
                src={assetUrl(image, 800)}
                alt={image.caption || `A memory for ${name}`}
                width={image.w}
                height={image.h}
                fetchPriority={i === 0 ? 'high' : 'auto'}
              />
              <span>
                {image.caption ||
                  (page.language === 'HINDI' ? 'हमारे प्यारे पल ♡' : 'the little things, always ♡')}
              </span>
            </motion.div>
          ))}
        </motion.div>
        <div className="pastel-hero-scribble">
          {page.language === 'HINDI'
            ? 'आप ही तो हमारी ख़ुशी हैं'
            : page.language === 'HINGLISH'
              ? 'tu hai toh sab hai'
              : 'you make the ordinary extraordinary'}
        </div>
        <a className="wish-scroll-cue" href="#the-words">
          <span />
          {t.scroll}
        </a>
      </section>
      <Message page={page} t={t} inline={inline} />
      <Timeline page={page} t={t} inline={inline} />
      <Gallery page={page} t={t} inline={inline} />
      <Videos page={page} t={t} inline={inline} />
      <Wishes page={page} t={t} inline={inline} preview={preview} />
      <Finale page={page} t={t} inline={inline} />
    </>
  );
}
