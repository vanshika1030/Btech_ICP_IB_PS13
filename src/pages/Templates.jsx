import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import { Brand } from '../components/UI';
import { ThemeCard } from '../components/ThemeCard';
import { templateInfo } from '../lib/api';
import { useApp } from '../lib/context';

export default function Templates() {
  const { user } = useApp();
  return (
    <div className="templates-page">
      <header className="marketing-nav">
        <Brand to={user ? '/dashboard' : '/'} />
        <Link className="text-link" to={user ? '/dashboard' : '/'}>
          {user ? 'Back to my studio' : 'Back to home'}
        </Link>
        <Link className="btn btn-dark" to="/create">
          Create a page <Plus size={16} />
        </Link>
      </header>
      <main>
        <div className="templates-intro">
          <span className="eyebrow">THE DEARLY COLLECTION</span>
          <h1>
            Find their
            <br />
            <em>kind of lovely.</em>
            <span>✳</span>
          </h1>
          <p>
            Three little worlds, thoughtfully made.
            <br />
            Choose the one that feels like your person.
          </p>
        </div>
        <div className="theme-grid">
          {Object.keys(templateInfo).map((id) => (
            <ThemeCard key={id} id={id} />
          ))}
        </div>
        <div className="template-footnote">
          <Heart size={18} />
          <p>
            Every template comes with your words, your memories, and a little bit of magic.
            <br />
            Preview a world to feel its animations, then make it yours.
          </p>
        </div>
      </main>
    </div>
  );
}
