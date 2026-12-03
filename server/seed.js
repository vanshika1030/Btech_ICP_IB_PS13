import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { connectDatabase, User, Page, Asset, Template, Wish } from './models.js';
import { prepareAssets } from '../scripts/assets.mjs';
import { demoPage } from '../src/lib/demo.js';

export async function seed() {
  await prepareAssets();
  if (mongoose.connection.readyState !== 1) await connectDatabase(config.mongoUri);
  const creator = await User.findOneAndUpdate(
    { email: 'arjun@dearly.local' },
    {
      $setOnInsert: {
        name: 'Arjun Sharma',
        passwordHash: await bcrypt.hash('Dearly@123', 12),
        role: 'USER',
      },
    },
    { upsert: true, new: true },
  );
  await User.findOneAndUpdate(
    { email: 'admin@dearly.local' },
    {
      $setOnInsert: {
        name: 'Dearly Admin',
        passwordHash: await bcrypt.hash('Admin@123', 12),
        role: 'ADMIN',
      },
    },
    { upsert: true, new: true },
  );
  const templates = [
    {
      id: 'pastel-dream',
      name: 'Pastel Dream',
      description: 'Soft paper, little polaroids, and feelings worth keeping.',
      defaultPalette: ['#f1bbce', '#f8e8cf', '#a3bca7'],
      fonts: ['DM Serif Display', 'Caveat'],
    },
    {
      id: 'neon-night',
      name: 'Neon Night',
      description: 'An electric little universe for your favourite main character.',
      defaultPalette: ['#27133f', '#dcff73', '#bc8cf2'],
      fonts: ['Space Grotesk'],
    },
    {
      id: 'royal-gold',
      name: 'Royal Gold',
      description: 'A timeless letter to the love of your life.',
      defaultPalette: ['#273c35', '#d2ae68', '#f3e9cf'],
      fonts: ['Playfair Display'],
    },
  ];
  for (const t of templates) {
    await Template.updateOne(
      { id: t.id },
      {
        $setOnInsert: {
          ...t,
          isActive: true,
          supportedOccasions: [
            'BIRTHDAY',
            'ANNIVERSARY',
            'WEDDING',
            'FAREWELL',
            'CONGRATS',
            'FRIENDSHIP',
            'CUSTOM',
          ],
        },
      },
      { upsert: true },
    );
    const demo = demoPage(t.id),
      slug = `demo-${t.id}`;
    if (await Page.exists({ slug })) continue;
    for (const m of demo.media)
      await Asset.updateOne(
        { id: m.id },
        { $setOnInsert: { ...m, ownerId: creator.id, storage: 'demo' } },
        { upsert: true },
      );
    const { id, ...values } = demo;
    const page = await Page.create({
      ...values,
      slug,
      ownerId: creator.id,
      publishedAt: new Date(),
    });
    const wishes =
      t.id === 'neon-night'
        ? [
            {
              name: 'Ananya',
              message: 'Happy birthday superstar! Iss baar party teri taraf se 🎉',
              emoji: '🎉',
            },
            {
              name: 'Dev',
              message: 'Toh next adventure kab hai? Have the best day, legend!',
              emoji: '✨',
            },
          ]
        : [
            {
              name: 'Meera',
              message:
                'Here’s to more sunsets, spontaneous plans, and your kind of magic. All the love!',
              emoji: '🌷',
            },
            {
              name: 'Dev',
              message: 'Life is a little more fun with you in it. Have the loveliest day!',
              emoji: '🎉',
            },
          ];
    await Wish.insertMany(wishes.map((w) => ({ ...w, pageId: page.id, visitorHash: 'seed' })));
    page.stats.wishes = wishes.length;
    await page.save();
  }
  console.log('Demo studio ready: three templates, birthday + anniversary, English + Hinglish.');
  await mongoose.disconnect();
}
if (process.argv[1] === import.meta.filename) await seed();
