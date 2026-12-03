export class ApiError extends Error {
  constructor(message, status, details, code) {
    super(message);
    this.status = status;
    this.details = details;
    this.code = code;
  }
}
export async function api(path, options = {}) {
  const response = await fetch(`/api/v1${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
    body:
      options.body && !(options.body instanceof FormData)
        ? JSON.stringify(options.body)
        : options.body,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.success)
    throw new ApiError(
      body.error?.message || 'Couldn’t connect. Please try again.',
      response.status,
      body.error?.details,
      body.error?.code,
    );
  return body.data;
}
export const post = (path, body = {}) => api(path, { method: 'POST', body });
export const patch = (path, body) => api(path, { method: 'PATCH', body });
export const del = (path) => api(path, { method: 'DELETE' });
export function download(url, name) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
export const dateLabel = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'No date set';
export const occasionLabel = (value) =>
  ({
    BIRTHDAY: 'Birthday',
    ANNIVERSARY: 'Anniversary',
    WEDDING: 'Wedding',
    FAREWELL: 'Farewell',
    CONGRATS: 'Congratulations',
    FRIENDSHIP: 'Friendship',
    CUSTOM: 'Just because',
  })[value] || value;
export function assetUrl(media, width = 1200) {
  if (!media) return '';
  return media.url?.includes('res.cloudinary.com') && media.type !== 'video'
    ? media.url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`)
    : media.url;
}
export const templateInfo = {
  'pastel-dream': {
    name: 'Pastel Dream',
    mood: 'For your softest feelings',
    palette: ['#f1bbce', '#f8e8cf', '#a3bca7'],
    tag: 'Soft & sentimental',
  },
  'neon-night': {
    name: 'Neon Night',
    mood: 'For the life of your party',
    palette: ['#27133f', '#e3ff6b', '#bc8cf2'],
    tag: 'Loud & lovely',
  },
  'royal-gold': {
    name: 'Royal Gold',
    mood: 'For a love that is timeless',
    palette: ['#273c35', '#d2ae68', '#f3e9cf'],
    tag: 'Elegant & intimate',
  },
};
export function pagePayload(page) {
  const keys = [
    'occasion',
    'customOccasionLabel',
    'occasionDate',
    'revealAt',
    'recipient',
    'from',
    'language',
    'messages',
    'memories',
    'theme',
    'settings',
  ];
  const payload = Object.fromEntries(
    keys.filter((k) => page[k] !== undefined).map((k) => [k, page[k]]),
  );
  payload.recipient = Object.fromEntries(
    Object.entries(payload.recipient || {}).filter(([k]) =>
      ['name', 'nickname', 'relation', 'age'].includes(k),
    ),
  );
  if (payload.recipient.age === '' || payload.recipient.age === null) delete payload.recipient.age;
  payload.media = page.media.map((m, i) => ({ id: m.id, caption: m.caption || '', order: i }));
  payload.memories = (page.memories || []).map(({ title, date, description, mediaId }) => ({
    title,
    date,
    description,
    mediaId,
  }));
  payload.theme = Object.fromEntries(
    Object.entries(payload.theme || {}).filter(([k]) =>
      ['templateId', 'accent', 'font', 'music', 'decorations'].includes(k),
    ),
  );
  payload.settings = Object.fromEntries(
    Object.entries(payload.settings || {}).filter(([k]) =>
      ['wishesWall', 'showViews', 'allowDownload'].includes(k),
    ),
  );
  if (page.password !== undefined) payload.password = page.password;
  return payload;
}
