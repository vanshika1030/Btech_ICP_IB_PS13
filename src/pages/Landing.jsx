import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Sparkles,
  Plus,
  Play,
  Check,
  Flower2,
  ChevronDown,
  Smartphone,
  Link2,
  WandSparkles,
} from 'lucide-react';
import { Brand } from '../components/UI';
import { useApp } from '../lib/context';
import { templateInfo } from '../lib/api';
import { ThemeCard } from '../components/ThemeCard';

const faq = [
  [
    'What exactly am I making?',
    'A personalised little website for someone you love. Add your words, photos, and memories, choose a style, and share their very own link. They can open it on any phone or computer.',
  ],
  [
    'Does it have to be a birthday?',
    'Any reason is a good reason. Make a birthday surprise, an anniversary love letter, a farewell, a congratulations, or a just-because page.',
  ],
  [
    'Can I keep the surprise a secret?',
    'Absolutely. Add a password or schedule the reveal for a special date and time. Until then, your person sees a countdown, and the story stays tucked away.',
  ],
  [
    'Can I change it after sharing?',
    'Yes. Your page keeps the same link when you edit it. You can also unpublish it, make a copy, or delete it from your studio.',
  ],
];
export default function Landing() {
  const { user } = useApp();
  const [active, setActive] = useState(null);
  return (
    <div className="landing">
      <header className="marketing-nav">
        <Brand />
        <nav>
          <a href="#how-it-works">How it works</a>
          <a href="#collection">The collection</a>
          <a href="#questions">Good questions</a>
        </nav>
        <div>
          <Link className="nav-login" to={user ? '/dashboard' : '/login'}>
            {user ? 'My studio' : 'Log in'}
          </Link>
          <Link className="btn btn-dark" to="/create">
            Make someone’s day <Plus size={16} />
          </Link>
        </div>
      </header>
      <main>
        <section className="landing-hero">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="eyebrow">
              <span className="tiny-flower">✳</span> FOR YOUR FAVOURITE PEOPLE
            </span>
            <h1>
              Some feelings
              <br />
              deserve{' '}
              <em>
                their
                <br />
                own little page.
              </em>
              <span className="handdrawn-heart">♡</span>
            </h1>
            <p>
              Turn your photos, inside jokes, and heart-on-your-sleeve words into a beautiful
              surprise. One little link. A whole lot of love.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/create">
                Create a little magic <Sparkles size={18} />
              </Link>
              <Link className="watch-link" to="/preview/pastel-dream">
                <span>
                  <Play size={14} fill="currentColor" />
                </span>
                See a little example
              </Link>
            </div>
            <div className="hero-reassurance">
              <span>
                <Check size={14} />
                No design skills needed
              </span>
              <span>
                <Check size={14} />
                Made to be shared
              </span>
            </div>
          </motion.div>
          <motion.div
            className="hero-art"
            initial={{ opacity: 0, rotate: 3, y: 25 }}
            animate={{ opacity: 1, rotate: 0, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15 }}
          >
            <div className="orbit-text">a feeling they can open.</div>
            <div className="hero-sun">✹</div>
            <div className="browser-paper">
              <div className="paper-browserbar">
                <span />
                <span />
                <span />
                <small>a little corner of the internet, for you</small>
                <Heart size={12} />
              </div>
              <div className="paper-content">
                <div className="paper-eyebrow">DECEMBER 14 · YOUR DAY, YOUR WORLD</div>
                <span className="paper-script">to my favourite human,</span>
                <h2>
                  Riya, you’re
                  <br />a <em>little magic.</em>
                </h2>
                <div className="hero-polaroids">
                  <div className="polaroid polaroid-left">
                    <img
                      src="/demo/photo-1.webp"
                      alt="Friends sharing a happy moment"
                      fetchPriority="high"
                    />
                    <span>my favourite kind of chaos</span>
                  </div>
                  <div className="polaroid polaroid-right">
                    <img
                      src="/demo/photo-3.webp"
                      alt="A sunlit memory together"
                      fetchPriority="high"
                    />
                    <span>more days like these ♡</span>
                  </div>
                </div>
                <div className="paper-bottom">the world is a little lovelier with you in it.</div>
              </div>
            </div>
            <div className="floating-note">
              <Heart size={18} fill="#f25441" color="#f25441" />
              <span>“okay, I’m actually crying.”</span>
              <small>the reaction you’re going for</small>
            </div>
            <div className="hero-squiggle">
              made with a lot of love <span>⌁</span>
            </div>
          </motion.div>
        </section>
        <div className="occasion-ribbon">
          <span>BIRTHDAYS</span>
          <Flower2 />
          <span>ANNIVERSARIES</span>
          <Flower2 />
          <span>NEW BEGINNINGS</span>
          <Flower2 />
          <span>JUST BECAUSE</span>
          <Flower2 />
          <span>YOUR KIND OF LOVE</span>
          <Flower2 />
        </div>
        <section className="how-section" id="how-it-works">
          <div className="section-intro">
            <span className="eyebrow">A FEW MINUTES. A FOREVER FEELING.</span>
            <h2>
              A little thought.
              <br />
              <em>A lovely thing.</em>
            </h2>
            <p>
              You bring the memories. We’ll help you turn them into something they’ll come back to.
            </p>
          </div>
          <div className="how-steps">
            <article>
              <span className="step-drawing">
                <Heart />
              </span>
              <h3>Make it personal.</h3>
              <p>
                Their name, your words, the photos you both love. The little details make it theirs.
              </p>
            </article>
            <article>
              <span className="step-drawing">
                <WandSparkles />
              </span>
              <h3>Find their feeling.</h3>
              <p>Soft and dreamy or a whole neon party? Pick a world that feels just like them.</p>
            </article>
            <article>
              <span className="step-drawing">
                <Link2 />
              </span>
              <h3>Send a little joy.</h3>
              <p>
                Share their link or a QR code. Let them open it, scroll it, and feel every bit of
                it.
              </p>
            </article>
          </div>
        </section>
        <section className="collection-section" id="collection">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THREE WORLDS. ENDLESS LITTLE STORIES.</span>
              <h2>
                Find their <em>kind of lovely.</em>
              </h2>
            </div>
            <Link className="text-link" to="/templates">
              Explore the collection <Plus size={16} />
            </Link>
          </div>
          <div className="theme-grid">
            {Object.entries(templateInfo).map(([id]) => (
              <ThemeCard key={id} id={id} />
            ))}
          </div>
        </section>
        <section className="love-letter-band">
          <span className="love-band-flower">✳</span>
          <blockquote>
            “It’s not just a birthday page.
            <br />
            It’s all our favourite memories,
            <br />
            <em>in one very happy place.</em>”
          </blockquote>
          <p>An example of the feeling we’re here for.</p>
          <span className="band-handwriting">a keepsake, in pixels.</span>
        </section>
        <section className="faq-section" id="questions">
          <div>
            <span className="eyebrow">BEFORE YOU MAKE THEIR DAY</span>
            <h2>
              Good questions.
              <br />
              <em>Little answers.</em>
            </h2>
            <Flower2 size={56} strokeWidth={1} />
          </div>
          <div className="faq-list">
            {faq.map(([q, a], i) => (
              <article key={q} className={active === i ? 'expanded' : ''}>
                <button
                  onClick={() => setActive(active === i ? null : i)}
                  aria-expanded={active === i}
                >
                  {q}
                  <Plus size={19} />
                </button>
                {active === i && <p>{a}</p>}
              </article>
            ))}
          </div>
        </section>
        <section className="closing-cta">
          <span className="eyebrow">YOU ALREADY HAVE SOMEONE IN MIND.</span>
          <h2>
            Go on.
            <br />
            Make them <em>feel loved.</em>
          </h2>
          <Link className="btn btn-primary btn-lg" to="/create">
            Let’s make something lovely <Heart size={18} />
          </Link>
          <span className="closing-doodle">they’re going to love this ♡</span>
        </section>
      </main>
      <footer className="marketing-footer">
        <Brand />
        <p>A little page. A lot of love.</p>
        <span>For the moments that matter.</span>
        <Link to="/templates">Find your feeling</Link>
      </footer>
    </div>
  );
}
