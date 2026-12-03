import { useEffect, useRef, useState, Suspense } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cake,
  Heart,
  PartyPopper,
  Flower2,
  GraduationCap,
  Trophy,
  Sparkles,
  Check,
  CheckCircle2,
  ChevronLeft,
  Eye,
  Save,
  Plus,
  Trash2,
  LockKeyhole,
  CalendarHeart,
  Music2,
  Smartphone,
  WandSparkles,
  X,
  Cloud,
  CircleHelp,
} from 'lucide-react';
import { useApp } from '../lib/context';
import { api, post, patch, pagePayload, occasionLabel, templateInfo, dateLabel } from '../lib/api';
import { Button, Field, Toggle, Loading, ErrorState, Modal } from '../components/UI';
import { ThemeCard } from '../components/ThemeCard';
import MediaUpload from '../components/MediaUpload';
import ShareModal from '../components/ShareModal';
import WishRenderer from '../wish/WishRenderer';

const steps = [
  'The occasion',
  'Your person',
  'Your words',
  'The memories',
  'The feeling',
  'One last look',
];
const occasions = [
  ['BIRTHDAY', 'Birthday', Cake, 'Another trip around the sun'],
  ['ANNIVERSARY', 'Anniversary', Heart, 'Another chapter of together'],
  ['WEDDING', 'Wedding', Flower2, 'A beautiful new beginning'],
  ['FAREWELL', 'Farewell', GraduationCap, 'Until our next chapter'],
  ['CONGRATS', 'Congratulations', Trophy, 'Their well-deserved moment'],
  ['FRIENDSHIP', 'Friendship', PartyPopper, 'Your favourite kind of chaos'],
  ['CUSTOM', 'Just because', Sparkles, 'Love doesn’t need a reason'],
];
const blank = {
  occasion: 'BIRTHDAY',
  customOccasionLabel: '',
  occasionDate: '',
  revealAt: null,
  recipient: { name: '', nickname: '', relation: '' },
  from: '',
  language: 'ENGLISH',
  messages: [''],
  memories: [],
  media: [],
  theme: {
    templateId: 'pastel-dream',
    accent: '#e56b8b',
    font: 'default',
    music: 'none',
    decorations: [],
  },
  settings: { wishesWall: true, showViews: false, allowDownload: false },
};
function localDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export default function Wizard({ review = false }) {
  const { user, toast } = useApp(),
    { id } = useParams(),
    navigate = useNavigate(),
    [params] = useSearchParams();
  const [page, setPage] = useState(null),
    [step, setStep] = useState(review ? 5 : 0),
    [errors, setErrors] = useState({}),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [saveState, setSaveState] = useState('Saved'),
    [publishing, setPublishing] = useState(false),
    [published, setPublished] = useState(null),
    [preview, setPreview] = useState(false),
    [aiBusy, setAiBusy] = useState(false),
    [resumed, setResumed] = useState(false),
    [availableTemplates, setAvailableTemplates] = useState([]),
    [passwordEnabled, setPasswordEnabled] = useState(false);
  const latest = useRef(page),
    saveQueue = useRef(Promise.resolve()),
    disposed = useRef(false),
    initial = useRef(true);
  latest.current = page;
  const draftKey = `dearly-draft-${user.id}`;
  useEffect(() => {
    disposed.current = false;
    (async () => {
      try {
        const templates = await api('/templates');
        setAvailableTemplates(templates.map((t) => t.id));
        let stored;
        try {
          stored = JSON.parse(localStorage.getItem(draftKey) || 'null');
        } catch {}
        let loaded;
        if (id) loaded = await api(`/pages/${id}`);
        else if (stored?.id) {
          try {
            loaded = await api(`/pages/${stored.id}`);
            if (loaded.status !== 'DRAFT') loaded = null;
            else setResumed(true);
          } catch {
            /* A removed draft starts fresh. */
          }
        }
        if (!loaded) {
          const templateId = templates.some((t) => t.id === params.get('template'))
            ? params.get('template')
            : templates[0]?.id || 'pastel-dream';
          loaded = await post('/pages', { ...blank, theme: { ...blank.theme, templateId } });
        }
        if (
          stored?.id === loaded.id &&
          stored.savedAt > new Date(loaded.updatedAt).getTime() &&
          stored.data
        )
          loaded = { ...loaded, ...stored.data };
        if (!disposed.current) {
          setPage(loaded);
          setPasswordEnabled(Boolean(loaded.password || loaded.hasPassword));
          latest.current = loaded;
          setLoading(false);
        }
      } catch (e) {
        if (!disposed.current) {
          setError(e.message);
          setLoading(false);
        }
      }
    })();
    return () => {
      disposed.current = true;
    };
  }, [id]);
  function update(values) {
    setPage((p) => ({ ...p, ...values }));
    setErrors({});
  }
  function recipient(values) {
    update({ recipient: { ...page.recipient, ...values } });
  }
  function theme(values) {
    update({ theme: { ...page.theme, ...values } });
  }
  function settings(values) {
    update({ settings: { ...page.settings, ...values } });
  }
  async function saveNow() {
    const current = latest.current;
    if (!current) return;
    setSaveState('Saving');
    const payload = pagePayload(current);
    const job = saveQueue.current
      .catch(() => {})
      .then(() => patch(`/pages/${current.id}`, payload));
    saveQueue.current = job;
    try {
      const result = await job;
      if (!disposed.current) setSaveState('Saved');
      return result;
    } catch (e) {
      if (!disposed.current) setSaveState('Needs attention');
      throw e;
    }
  }
  useEffect(() => {
    if (!page || published) return;
    const { password: omittedPassword, ...safeDraft } = pagePayload(page);
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ id: page.id, data: safeDraft, savedAt: Date.now() }),
      );
    } catch {
      /* Server autosave remains available. */
    }
    if (initial.current) {
      initial.current = false;
      return;
    }
    setSaveState('Unsaved');
    const timeout = setTimeout(() => {
      saveNow().catch(() => {});
    }, 1100);
    return () => clearTimeout(timeout);
  }, [page]);
  useEffect(() => {
    const handler = (e) => {
      if (saveState === 'Unsaved' || saveState === 'Saving' || saveState === 'Needs attention') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [saveState]);
  function validateStep(s) {
    const errs = {};
    if (s === 0 && page.occasion === 'CUSTOM' && !page.customOccasionLabel.trim())
      errs.customOccasionLabel = 'Give your little occasion a name.';
    if (s === 1 && !page.recipient.name.trim()) errs.name = 'Who is this lovely page for?';
    if (s === 2 && !page.messages.some((m) => m.trim()))
      errs.messages = 'A few words from you make all the difference.';
    if (s === 2 && page.memories.some((m) => !m.title.trim()))
      errs.memories = 'Give each memory a title, or remove the empty memory.';
    if (s === 3 && !page.media.some((m) => m.type === 'image'))
      errs.media = 'Add at least one photo to bring your page to life.';
    if (s === 4 && !availableTemplates.includes(page.theme.templateId))
      errs.theme = 'Choose an available template.';
    if (
      passwordEnabled &&
      ((!page.password && !page.hasPassword) ||
        (page.password !== undefined && page.password.length < 4))
    )
      errs.password = 'Use at least 4 characters for the page password.';
    setErrors(errs);
    return !Object.keys(errs).length;
  }
  function next() {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  async function publish() {
    for (let s = 0; s < 5; s++)
      if (!validateStep(s)) {
        setStep(s);
        return;
      }
    setPublishing(true);
    try {
      await saveNow();
      const result = await post(`/pages/${page.id}/publish`);
      setPage(result);
      setPublished(result);
      localStorage.removeItem(draftKey);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        import('canvas-confetti').then(({ default: confetti }) =>
          confetti({
            particleCount: 130,
            spread: 95,
            origin: { y: 0.6 },
            colors: ['#f25441', '#e8aec1', '#e4c16e', '#8ca894'],
          }),
        );
    } catch (e) {
      toast(e.message, 'error');
      setErrors({ publish: e.message });
    } finally {
      setPublishing(false);
    }
  }
  async function aiMessage() {
    if (!page.recipient.name)
      return toast('Add their name first, so the message feels personal.', 'error');
    setAiBusy(true);
    try {
      const data = await post('/ai/message', {
        name: page.recipient.name,
        occasion: occasionLabel(page.occasion),
        language: page.language,
        relation: page.recipient.relation || '',
      });
      update({ messages: [data.message, ...page.messages.slice(1)] });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setAiBusy(false);
    }
  }
  if (loading) return <Loading text="Getting your little canvas ready…" />;
  if (error) return <ErrorState message={error} onRetry={() => location.reload()} />;
  const previewPage = {
    ...page,
    recipient: { ...page.recipient, name: page.recipient.name || 'Your favourite human' },
    messages: page.messages.some((m) => m.trim())
      ? page.messages
      : [
          'Your words go here. The inside jokes, the big feelings, the little things only you two understand.',
        ],
  };
  return (
    <>
      <div className="wizard-heading">
        <div>
          <Link className="wizard-back" to="/dashboard">
            <ChevronLeft size={15} />
            Back to my pages
          </Link>
          <h1>
            A little page.<em> All yours.</em>
          </h1>
        </div>
        <div className="wizard-header-actions">
          <span className={`autosave ${saveState === 'Needs attention' ? 'error' : ''}`}>
            {saveState === 'Saved' ? <CheckCircle2 size={15} /> : <Cloud size={15} />}
            <span>
              {saveState === 'Saved'
                ? 'All little things saved'
                : saveState === 'Saving'
                  ? 'Saving your little things…'
                  : saveState === 'Unsaved'
                    ? 'Saving shortly…'
                    : 'Saved on this device; retry server save'}
            </span>
          </span>
          <button
            className="text-link save-close"
            onClick={async () => {
              try {
                await saveNow();
                navigate('/dashboard');
              } catch (e) {
                toast(e.message, 'error');
              }
            }}
          >
            Save & close
          </button>
        </div>
      </div>
      {resumed && (
        <div className="resume-banner">
          <Heart size={15} />
          Your little work in progress was right here waiting. Pick up where you left off.
          <button className="icon-btn" onClick={() => setResumed(false)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}
      <nav className="wizard-steps" aria-label="Creation steps">
        {steps.map((label, i) => (
          <button
            key={label}
            aria-label={`Step ${i + 1}: ${label}`}
            className={`${i === step ? 'active' : ''} ${i < step ? 'complete' : ''}`}
            aria-current={i === step ? 'step' : undefined}
            onClick={() => {
              if (i <= step || validateStep(step)) setStep(i);
            }}
          >
            <span>{i < step ? <Check size={14} /> : i + 1}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </nav>
      <div className="wizard-progress">
        <span style={{ width: `${((step + 1) / 6) * 100}%` }} />
      </div>
      <div className="wizard-layout">
        <div className="wizard-form-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <span className="eyebrow">
                {
                  [
                    'FIRST, A REASON TO CELEBRATE',
                    'LET’S TALK ABOUT YOUR FAVOURITE HUMAN',
                    'THE PART ONLY YOU CAN WRITE',
                    'A FEW LITTLE PIECES OF YOUR STORY',
                    'MAKE IT FEEL LIKE THEM',
                    'A LITTLE LOOK BEFORE THE BIG FEELING',
                  ][step]
                }
              </span>
              <h2 className="step-title">
                {
                  [
                    <>
                      What’s the <em>lovely occasion?</em>
                    </>,
                    <>
                      Who’s your <em>person?</em>
                    </>,
                    <>
                      Say it <em>your way.</em>
                    </>,
                    <>
                      Bring on <em>the memories.</em>
                    </>,
                    <>
                      Find their <em>kind of lovely.</em>
                    </>,
                    <>
                      Ready to <em>make their day?</em>
                    </>,
                  ][step]
                }
              </h2>
              <p className="step-description">
                {
                  [
                    'Big milestone or a small just-because. Every reason counts.',
                    'The little details make this a page that could only be theirs.',
                    'It doesn’t have to be poetry. It just has to be you.',
                    'The candid ones. The slightly blurry ones. The ones you both love.',
                    'Three little worlds. Pick the one that feels like home to them.',
                    'A few finishing touches, and your little corner of love is ready.',
                  ][step]
                }
              </p>
              {step === 0 && (
                <>
                  <div className="occasion-options">
                    {occasions.map(([value, label, Icon, hint]) => (
                      <button
                        key={value}
                        className={`occasion-option ${page.occasion === value ? 'selected' : ''}`}
                        onClick={() => update({ occasion: value })}
                      >
                        <span className="occasion-icon">
                          <Icon size={21} strokeWidth={1.5} />
                        </span>
                        <span>
                          <strong>{label}</strong>
                          <small>{hint}</small>
                        </span>
                        {page.occasion === value && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                  {page.occasion === 'CUSTOM' && (
                    <Field label="What are we celebrating?" error={errors.customOccasionLabel}>
                      <input
                        value={page.customOccasionLabel}
                        onChange={(e) => update({ customOccasionLabel: e.target.value })}
                        maxLength={60}
                        placeholder="A new home, a brave beginning, just being you…"
                      />
                    </Field>
                  )}
                  <Field label="Their special date" hint="Optional. A little detail to remember.">
                    <input
                      type="date"
                      value={page.occasionDate?.slice(0, 10) || ''}
                      onChange={(e) => update({ occasionDate: e.target.value })}
                    />
                  </Field>
                  <div className="gentle-note">
                    <CalendarHeart size={20} />
                    <span>
                      Planning a midnight surprise? You can set a reveal time in the last step.
                    </span>
                  </div>
                </>
              )}
              {step === 1 && (
                <div className="recipient-fields">
                  <Field label="Their name *" error={errors.name}>
                    <input
                      autoFocus
                      value={page.recipient.name}
                      onChange={(e) => recipient({ name: e.target.value })}
                      maxLength={40}
                      placeholder="The star of this little story"
                    />
                  </Field>
                  <div className="two-fields">
                    <Field label="What do you call them?" hint="A nickname, just between you.">
                      <input
                        value={page.recipient.nickname || ''}
                        onChange={(e) => recipient({ nickname: e.target.value })}
                        maxLength={40}
                        placeholder="Riyu, sunshine, my person…"
                      />
                    </Field>
                    <Field label="They’re your…">
                      <input
                        value={page.recipient.relation || ''}
                        onChange={(e) => recipient({ relation: e.target.value })}
                        maxLength={60}
                        placeholder="Best friend, partner, sibling…"
                      />
                    </Field>
                  </div>
                  {page.occasion === 'BIRTHDAY' && (
                    <Field
                      label="A new age to celebrate"
                      hint="Optional. Every age is a good age for a little love."
                    >
                      <input
                        type="number"
                        min="0"
                        max="150"
                        value={page.recipient.age ?? ''}
                        onChange={(e) =>
                          recipient({
                            age:
                              e.target.value === ''
                                ? undefined
                                : Math.max(0, Math.min(150, Number(e.target.value))),
                          })
                        }
                        placeholder="23"
                      />
                    </Field>
                  )}
                  <Field label="With love, from…">
                    <input
                      value={page.from}
                      onChange={(e) => update({ from: e.target.value })}
                      maxLength={80}
                      placeholder="You, the gang, their favourite human…"
                    />
                  </Field>
                  <div className="handwritten-tip">
                    their name is already making this lovelier ♡
                  </div>
                </div>
              )}
              {step === 2 && (
                <>
                  <Field label="The language of your little world">
                    <div className="language-options">
                      {[
                        ['ENGLISH', 'English', 'From the heart'],
                        ['HINGLISH', 'Hinglish', 'Dil se, yaar'],
                        ['HINDI', 'हिन्दी', 'दिल की बात'],
                      ].map(([value, label, caption]) => (
                        <button
                          key={value}
                          className={page.language === value ? 'selected' : ''}
                          onClick={() => update({ language: value })}
                        >
                          <strong>{label}</strong>
                          <small>{caption}</small>
                          {page.language === value && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <div className="message-label">
                    <strong>Your words, their keepsake *</strong>
                    <button
                      type="button"
                      className="text-link"
                      disabled={aiBusy}
                      onClick={aiMessage}
                    >
                      <WandSparkles size={15} />
                      {aiBusy ? 'Finding the words…' : 'A little writing help'}
                    </button>
                  </div>
                  {page.messages.map((message, i) => (
                    <div className="message-field" key={i}>
                      <textarea
                        aria-label={`Personal message ${i + 1}`}
                        className={page.language === 'HINDI' ? 'hindi' : ''}
                        rows={5}
                        value={message}
                        maxLength={600}
                        onChange={(e) =>
                          update({
                            messages: page.messages.map((m, j) => (j === i ? e.target.value : m)),
                          })
                        }
                        placeholder={
                          page.language === 'HINDI'
                            ? 'आपके होने से हर दिन थोड़ा और ख़ास है…'
                            : page.language === 'HINGLISH'
                              ? 'Tu hai toh har din thoda aur special hai…'
                              : 'For the little things, the big things, and all the things only we understand…'
                        }
                      />
                      <div>
                        <span>{message.length}/600</span>
                        {page.messages.length > 1 && (
                          <button
                            className="text-link danger"
                            onClick={() =>
                              update({ messages: page.messages.filter((_, j) => i !== j) })
                            }
                          >
                            Remove message
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {errors.messages && <p className="field-error">{errors.messages}</p>}
                  {page.messages.length < 5 && (
                    <button
                      className="text-link"
                      onClick={() => update({ messages: [...page.messages, ''] })}
                    >
                      <Plus size={14} />
                      Add another little note
                    </button>
                  )}
                  <div className="memories-heading">
                    <h3>A few chapters of your story</h3>
                    <span>Optional · up to 8 memories</span>
                  </div>
                  {page.memories.map((m, i) => (
                    <div className="memory-editor" key={i}>
                      <div className="memory-editor-top">
                        <span>Memory {i + 1}</span>
                        <button
                          className="icon-btn"
                          onClick={() =>
                            update({ memories: page.memories.filter((_, j) => i !== j) })
                          }
                          aria-label="Remove memory"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <input
                        aria-label="Memory title"
                        placeholder="Give this memory a little name"
                        maxLength={80}
                        value={m.title}
                        onChange={(e) =>
                          update({
                            memories: page.memories.map((m, j) =>
                              j === i ? { ...m, title: e.target.value } : m,
                            ),
                          })
                        }
                      />
                      <div className="two-fields">
                        <input
                          aria-label="Memory date"
                          type="date"
                          value={m.date || ''}
                          onChange={(e) =>
                            update({
                              memories: page.memories.map((m, j) =>
                                j === i ? { ...m, date: e.target.value } : m,
                              ),
                            })
                          }
                        />
                        <select
                          aria-label="Memory photo"
                          value={m.mediaId || ''}
                          onChange={(e) =>
                            update({
                              memories: page.memories.map((m, j) =>
                                j === i ? { ...m, mediaId: e.target.value } : m,
                              ),
                            })
                          }
                        >
                          <option value="">Choose a photo later</option>
                          {page.media
                            .filter((m) => m.type === 'image')
                            .map((p, j) => (
                              <option value={p.id} key={p.id}>
                                {p.caption || `Photo ${j + 1}`}
                              </option>
                            ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        aria-label="Memory description"
                        placeholder="What made this moment yours?"
                        maxLength={300}
                        value={m.description || ''}
                        onChange={(e) =>
                          update({
                            memories: page.memories.map((m, j) =>
                              j === i ? { ...m, description: e.target.value } : m,
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                  {errors.memories && <p className="field-error">{errors.memories}</p>}
                  {page.memories.length < 8 && (
                    <button
                      className="btn btn-secondary"
                      onClick={() =>
                        update({
                          memories: [
                            ...page.memories,
                            { title: '', date: '', description: '', mediaId: '' },
                          ],
                        })
                      }
                    >
                      <Plus size={15} />
                      Add a memory
                    </button>
                  )}
                </>
              )}
              {step === 3 && (
                <>
                  <MediaUpload media={page.media} onChange={(media) => update({ media })} />
                  {errors.media && <p className="field-error">{errors.media}</p>}
                </>
              )}
              {step === 4 && (
                <>
                  <div className="wizard-template-grid">
                    {Object.keys(templateInfo)
                      .filter((id) => availableTemplates.includes(id))
                      .map((id) => (
                        <ThemeCard
                          key={id}
                          id={id}
                          onSelect={(templateId) =>
                            theme({
                              templateId,
                              accent: {
                                'pastel-dream': '#e56b8b',
                                'neon-night': '#dcff73',
                                'royal-gold': '#d2ae68',
                              }[templateId],
                            })
                          }
                          selected={page.theme.templateId === id}
                          compact
                        />
                      ))}
                  </div>
                  {errors.theme && <p className="field-error">{errors.theme}</p>}
                  <div className="style-fields">
                    <Field label="Their little signature colour">
                      <div className="accent-options">
                        {[
                          '#e56b8b',
                          '#f25441',
                          '#a68acb',
                          '#7f9b85',
                          '#d2ae68',
                          '#dcff73',
                          '#73dce8',
                        ].map((c) => (
                          <button
                            className={page.theme.accent === c ? 'selected' : ''}
                            key={c}
                            style={{ background: c }}
                            aria-label={`Accent ${c}`}
                            onClick={() => theme({ accent: c })}
                          >
                            {page.theme.accent === c && <Check size={16} />}
                          </button>
                        ))}
                        <input
                          type="color"
                          value={page.theme.accent}
                          onChange={(e) => theme({ accent: e.target.value })}
                          aria-label="Custom accent colour"
                        />
                      </div>
                    </Field>
                    <div className="two-fields">
                      <Field label="A soundtrack for the feeling">
                        <select
                          value={page.theme.music}
                          onChange={(e) => theme({ music: e.target.value })}
                        >
                          <option value="none">Let the words do the talking</option>
                          <option value="soft-piano">Soft piano · tender & warm</option>
                          <option value="dreamscape">Dreamscape · slow & lovely</option>
                          <option value="celebration">Celebration · bright & joyful</option>
                        </select>
                      </Field>
                      <Field label="A little type personality">
                        <select
                          value={page.theme.font || 'default'}
                          onChange={(e) => theme({ font: e.target.value })}
                        >
                          <option value="default">The template’s own voice</option>
                          <option value="handwritten">A handwritten feeling</option>
                          <option value="serif">An elegant little letter</option>
                        </select>
                      </Field>
                    </div>
                    <p className="field-hint">
                      Music starts after their first tap, with a mute button always within reach.
                    </p>
                  </div>
                </>
              )}
              {step === 5 && (
                <>
                  <div className="review-summary">
                    <span className="review-heart">♡</span>
                    <div>
                      <span>
                        {occasionLabel(page.occasion).toUpperCase()} ·{' '}
                        {page.language === 'HINDI'
                          ? 'हिन्दी'
                          : page.language === 'HINGLISH'
                            ? 'HINGLISH'
                            : 'ENGLISH'}
                      </span>
                      <h3>
                        For {page.recipient.name || 'your person'},<br />
                        <em>with all your love.</em>
                      </h3>
                      <p>
                        {page.media.filter((m) => m.type === 'image').length} photos ·{' '}
                        {page.media.filter((m) => m.type === 'video').length} videos ·{' '}
                        {templateInfo[page.theme.templateId].name}
                      </p>
                    </div>
                  </div>
                  <div className="review-options">
                    <h3>The little finishing touches</h3>
                    <Toggle
                      label="Let their people leave wishes"
                      description="A little wall of love from everyone who opens the page."
                      checked={page.settings.wishesWall}
                      onChange={(v) => settings({ wishesWall: v })}
                    />
                    <Toggle
                      label="Save the surprise for a special moment"
                      description="Keep the page locked until the date and time you choose."
                      checked={Boolean(page.revealAt)}
                      onChange={(v) =>
                        update({
                          revealAt: v ? new Date(Date.now() + 86400000).toISOString() : null,
                        })
                      }
                    />
                    {page.revealAt && (
                      <Field
                        label="The big reveal"
                        hint={`Your local time zone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`}
                      >
                        <input
                          type="datetime-local"
                          value={localDate(page.revealAt)}
                          onChange={(e) =>
                            update({
                              revealAt: e.target.value
                                ? new Date(e.target.value).toISOString()
                                : null,
                            })
                          }
                        />
                      </Field>
                    )}
                    <Toggle
                      label="A secret between you"
                      description={
                        page.hasPassword
                          ? 'This page already has a password. Enter a new one to change it.'
                          : 'Only people with the password can open this page.'
                      }
                      checked={passwordEnabled}
                      onChange={(v) => {
                        setPasswordEnabled(v);
                        if (!v) update({ password: '', hasPassword: false });
                        else if (!page.hasPassword) update({ password: '' });
                      }}
                    />
                    {passwordEnabled && (
                      <Field
                        label={
                          page.hasPassword
                            ? 'New password (leave unchanged to keep it)'
                            : 'Your page password'
                        }
                        error={errors.password}
                        hint="At least 4 characters. Share it separately with your person."
                      >
                        <input
                          type="password"
                          autoComplete="new-password"
                          value={page.password || ''}
                          onChange={(e) =>
                            update({
                              password:
                                page.hasPassword && !e.target.value ? undefined : e.target.value,
                            })
                          }
                          maxLength={100}
                          placeholder={
                            page.hasPassword ? 'Keep existing password' : 'A little secret'
                          }
                        />
                      </Field>
                    )}
                    <Toggle
                      label="Show the view count"
                      description="A small reminder of how far the love has travelled."
                      checked={page.settings.showViews}
                      onChange={(v) => settings({ showViews: v })}
                    />
                    <Toggle
                      label="Let viewers save photos"
                      description="Add a download option to the photo viewer."
                      checked={page.settings.allowDownload}
                      onChange={(v) => settings({ allowDownload: v })}
                    />
                  </div>
                  <div className="publish-note">
                    <Heart size={18} />
                    <p>You can edit your page anytime. Your lovely little link stays the same.</p>
                  </div>
                  {errors.publish && <p className="form-error">{errors.publish}</p>}
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="wizard-bottom">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ChevronLeft size={16} />
              Back
            </Button>
            <button className="mobile-preview-btn" onClick={() => setPreview(true)}>
              <Eye size={17} />
              Preview
            </button>
            {step === 5 ? (
              <Button loading={publishing} onClick={publish}>
                {page.slug ? 'Save & publish' : 'Make their day'}
                <Sparkles size={17} />
              </Button>
            ) : (
              <Button onClick={next}>
                Keep creating <Plus size={16} />
              </Button>
            )}
          </div>
        </div>
        <aside className="wizard-preview-panel">
          <div className="preview-panel-label">
            <span>
              <Eye size={15} />A LITTLE SNEAK PEEK
            </span>
            <button className="text-link" onClick={() => setPreview(true)}>
              Open preview
            </button>
          </div>
          <div className="preview-phone">
            <div className="phone-island" />
            <div className="phone-screen">
              <div className="phone-renderer">
                <WishRenderer page={previewPage} inline preview />
              </div>
            </div>
          </div>
          <div className="preview-handwriting">this is going to make their day ♡</div>
          <p className="preview-hint">
            Your page changes as you create.
            <br />
            Open the preview to feel the full experience.
          </p>
        </aside>
      </div>
      {preview && (
        <Modal
          title="Live page preview"
          onClose={() => setPreview(false)}
          className="full-preview-modal"
        >
          <WishRenderer page={previewPage} inline preview />
        </Modal>
      )}
      {published && (
        <ShareModal
          page={published}
          published
          onClose={() => {
            setPublished(null);
            navigate('/dashboard');
          }}
        />
      )}
    </>
  );
}
