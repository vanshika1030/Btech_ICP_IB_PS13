import { Link } from 'react-router-dom';
import { Heart, Sparkles, Eye } from 'lucide-react';
import { templateInfo } from '../lib/api';

export function ThemeArt({ id, mini = false, name, photos }) {
  const first = photos?.[0]?.url || '/demo/photo-1.webp';
  const second = photos?.[1]?.url || '/demo/photo-3.webp';
  const royal = photos?.[0]?.url || '/demo/photo-4.webp';
  return (
    <div className={`theme-art ${id} ${mini ? 'mini' : ''}`}>
      {id === 'pastel-dream' ? (
        <>
          <span className="art-daisy">✳</span>
          <span className="art-kicker">A LITTLE NOTE, JUST FOR YOU</span>
          <h3>
            {name || 'Riya'}, you’re
            <br />
            <em>a little magic.</em>
          </h3>
          <div className="art-photo art-photo-one">
            <img src={first} alt="" loading="lazy" />
            <span>the good old days ♡</span>
          </div>
          <div className="art-photo art-photo-two">
            <img src={second} alt="" loading="lazy" />
            <span>more of these, please</span>
          </div>
          <span className="art-heart">♡</span>
        </>
      ) : id === 'neon-night' ? (
        <>
          <div className="neon-orb" />
          <span className="art-kicker">THE WORLD’S A LITTLE LOUDER TODAY.</span>
          <div className="neon-star">✷</div>
          <h3>
            HEY,
            <br />
            <em>{name || 'AARAV'}.</em>
          </h3>
          <div className="neon-pill">IT’S YOUR MAIN CHARACTER MOMENT</div>
          <div className="neon-lines" />
          <span className="neon-mini-star">✦</span>
        </>
      ) : (
        <>
          <div className="gold-frame" />
          <span className="gold-ornament">✧</span>
          <span className="art-kicker">ANOTHER CHAPTER OF US</span>
          <h3>
            To all the days
            <br />
            <em>still to come.</em>
          </h3>
          <div className="gold-photo">
            <img src={royal} alt="" loading="lazy" />
          </div>
          <span className="gold-signature">{name || 'Aisha & Kabir'}</span>
        </>
      )}
    </div>
  );
}
export function ThemeCard({ id, onSelect, selected, compact = false }) {
  const info = templateInfo[id];
  return (
    <article className={`theme-card ${selected ? 'selected' : ''} ${compact ? 'compact' : ''}`}>
      {onSelect ? (
        <button
          className="theme-art-button"
          onClick={() => onSelect(id)}
          aria-label={`Choose ${info.name}`}
          aria-pressed={selected}
        >
          <ThemeArt id={id} />
          {selected && <span className="selected-check">✓</span>}
        </button>
      ) : (
        <Link className="theme-art-link" to={`/preview/${id}`} aria-label={`Preview ${info.name}`}>
          <ThemeArt id={id} />
          <span className="theme-hover">
            <Eye size={17} />
            Step inside
          </span>
        </Link>
      )}
      <div className="theme-card-info">
        <div>
          <h3>{info.name}</h3>
          <p>{info.mood}</p>
        </div>
        <div className="palette-dots">
          {info.palette.map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
      </div>
      {!compact && (
        <div className="theme-tags">
          <span>{info.tag}</span>
          <span>Scroll to feel it</span>
        </div>
      )}
    </article>
  );
}
