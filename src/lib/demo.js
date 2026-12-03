export const demoPhotos = Array.from({ length: 6 }, (_, i) => ({
  id: `demo-${i + 1}`,
  type: 'image',
  url: `/demo/photo-${i + 1}.webp`,
  w: 1200,
  h: 1500,
  caption: [
    'The kind of days I want to keep.',
    'Same people. A hundred new stories.',
    'A little sunshine, a lot of us.',
    'The best seat is next to you.',
    'Our favourite kind of celebration.',
    'Here’s to all the days ahead.',
  ][i],
  order: i,
}));
export function demoPage(templateId = 'pastel-dream') {
  const royal = templateId === 'royal-gold',
    neon = templateId === 'neon-night';
  return {
    id: 'preview',
    status: 'PUBLISHED',
    occasion: royal ? 'ANNIVERSARY' : 'BIRTHDAY',
    occasionDate: '2026-12-14',
    recipient: {
      name: royal ? 'Aisha & Kabir' : neon ? 'Aarav' : 'Riya',
      nickname: royal ? '' : neon ? 'Aarav' : 'Riyu',
      relation: royal ? 'My forever person' : 'My favourite human',
      age: 23,
    },
    from: royal ? 'Your forever person' : 'Arjun & your favourite people',
    language: neon ? 'HINGLISH' : 'ENGLISH',
    messages: [
      royal
        ? 'Somewhere between our first hello and a thousand ordinary Tuesdays, you became my favourite part of every day. Here’s to the life we’re making, one small, beautiful moment at a time.'
        : neon
          ? 'Tu sirf dost nahi, meri har favourite memory ka permanent member hai. Har boring din ko adventure banane ke liye, har chhoti jeet pe sabse zyada chillane ke liye — thank you. Iss saal duniya ki saari khushiyan tere naam!'
          : 'For the spontaneous plans, the conversations that last until 2am, and the way you make even ordinary days feel like something worth remembering. I hope this year is as kind, bright, and wonderfully you as you deserve.',
    ],
    memories: [
      {
        title: 'The first of many',
        date: '2023-08-12',
        description: 'One hello. A whole new favourite chapter.',
        mediaId: 'demo-1',
      },
      {
        title: 'Our little escape',
        date: '2025-03-21',
        description: 'No perfect plans. Just the perfect company.',
        mediaId: 'demo-3',
      },
      {
        title: 'All the little in-betweens',
        date: '2026-09-10',
        description: 'Turns out the ordinary days were the best ones.',
        mediaId: 'demo-2',
      },
    ],
    media: royal ? [demoPhotos[3], demoPhotos[2], demoPhotos[0], demoPhotos[4]] : demoPhotos,
    theme: {
      templateId,
      accent: royal ? '#d2ae68' : neon ? '#dcff73' : '#e56b8b',
      font: 'default',
      music: 'soft-piano',
      decorations: [],
    },
    settings: { wishesWall: true, showViews: false },
    stats: { views: 0, uniqueViews: 0, wishes: 0 },
  };
}
