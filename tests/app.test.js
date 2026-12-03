import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import app from '../server/app.js';
import { config } from '../server/config.js';
import { User, Page, Asset, Template, Wish, PageView } from '../server/models.js';
import { mp4Duration } from '../server/services.js';

const dbName = `dearly_test_${process.pid}_${Date.now()}`;
let creator, stranger, admin, creatorId, pageId, asset, slug;
before(async () => {
  await mongoose.connect(config.mongoUri, { dbName, serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Page.init(), Asset.init(), Template.init(), PageView.init()]);
  await Template.create({ id: 'pastel-dream', name: 'Pastel Dream', isActive: true });
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.local',
    passwordHash: await bcrypt.hash('Admin@123', 10),
    role: 'ADMIN',
  });
  creator = request.agent(app);
  stranger = request.agent(app);
  admin = request.agent(app);
});
after(async () => {
  for (const a of await Asset.find({ storage: 'local' }))
    if (a.file) await fs.unlink(path.join(config.uploads, path.basename(a.file))).catch(() => {});
  assert.ok(mongoose.connection.name.startsWith('dearly_test_'));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('accounts: real registration, duplicate rejection, authentication and safe output', async () => {
  const response = await creator
    .post('/api/v1/auth/register')
    .send({ name: 'Test Creator', email: 'creator@test.local', password: 'Practice@123' })
    .expect(201);
  creatorId = response.body.data.id;
  assert.equal(response.body.data.passwordHash, undefined);
  assert.match(response.headers['set-cookie'][0], /HttpOnly/);
  await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Another', email: 'creator@test.local', password: 'Practice@123' })
    .expect(409);
  await stranger
    .post('/api/v1/auth/register')
    .send({ name: 'Other Creator', email: 'other@test.local', password: 'Practice@123' })
    .expect(201);
  await admin
    .post('/api/v1/auth/login')
    .send({ email: 'admin@test.local', password: 'Admin@123' })
    .expect(200);
  await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'creator@test.local', password: 'Wrong@123' })
    .expect(401);
  const u = await User.findById(creatorId).select('+passwordHash');
  assert.notEqual(u.passwordHash, 'Practice@123');
  assert.match(u.passwordHash, /^\$2/);
});
test('drafts: persisted data, ownership, validation, and protected admin routes', async () => {
  await request(app).post('/api/v1/pages').send({}).expect(401);
  const response = await creator
    .post('/api/v1/pages')
    .send({ recipient: { name: 'Mira' }, messages: ['A little <b>love</b> from the test studio.'] })
    .expect(201);
  pageId = response.body.data.id;
  assert.equal(response.body.data.messages[0], 'A little love from the test studio.');
  await stranger.get(`/api/v1/pages/${pageId}`).expect(403);
  await stranger.patch(`/api/v1/pages/${pageId}`).send({ from: 'Not yours' }).expect(403);
  await creator.patch(`/api/v1/pages/${pageId}`).send({ ownerId: 'bad' }).expect(400);
  await creator.post(`/api/v1/pages/${pageId}/publish`).send({}).expect(400);
  await creator.get('/api/v1/admin/stats').expect(403);
  await request(app)
    .patch(`/api/v1/pages/${pageId}`)
    .set('Origin', 'https://untrusted.example')
    .send({ from: 'bad' })
    .expect(403);
});
test('media: real image decoding, file-type enforcement and ownership validation', async () => {
  const png = await sharp({
    create: { width: 300, height: 200, channels: 3, background: '#dfb0ae' },
  })
    .png()
    .toBuffer();
  await request(app).post('/api/v1/uploads/local').attach('file', png, 'memory.png').expect(401);
  await creator
    .post('/api/v1/uploads/local')
    .attach('file', Buffer.from('not an image'), { filename: 'fake.png', contentType: 'image/png' })
    .expect(400);
  const response = await creator
    .post('/api/v1/uploads/local')
    .attach('file', png, 'memory.png')
    .expect(201);
  asset = response.body.data;
  assert.equal(asset.w, 300);
  assert.equal(asset.h, 200);
  assert.equal(asset.mime, 'image/webp');
  await request(app).get(asset.url).expect(403);
  await creator
    .get(asset.url)
    .expect(200)
    .expect('Content-Type', /image\/webp/);
  const foreign = await stranger
    .post('/api/v1/pages')
    .send({ media: [{ id: asset.id }] })
    .expect(400);
  assert.equal(foreign.body.success, false);
  await creator
    .patch(`/api/v1/pages/${pageId}`)
    .send({ media: [{ id: asset.id, caption: 'First little memory', order: 0 }] })
    .expect(200);
});
test('publishing: permanent slug, downloadable QR, safe public data and real OG image', async () => {
  const response = await creator.post(`/api/v1/pages/${pageId}/publish`).send({}).expect(200);
  slug = response.body.data.slug;
  assert.match(slug, /^mira-birthday-/);
  assert.match(response.body.data.qrCode, /^data:image\/png;base64,/);
  const response2 = await request(app).get(`/api/v1/public/pages/${slug}`).expect(200);
  assert.equal(response2.body.data.ownerId, undefined);
  assert.equal(response2.body.data.passwordHash, undefined);
  assert.equal(response2.body.data.recipient.name, 'Mira');
  const og = await request(app)
    .get(`/api/v1/og/${slug}.png`)
    .expect(200)
    .expect('Content-Type', /image\/png/);
  const meta = await sharp(og.body).metadata();
  assert.equal(meta.width, 1200);
  assert.equal(meta.height, 630);
  const bot = await request(app).get(`/w/${slug}`).set('User-Agent', 'WhatsApp/2.0').expect(200);
  assert.match(bot.text, /property="og:title"/);
  assert.match(bot.text, /Mira/);
  await creator
    .patch(`/api/v1/pages/${pageId}`)
    .send({ recipient: { name: 'Mira Updated' } })
    .expect(200);
  const updated = await creator.post(`/api/v1/pages/${pageId}/publish`).send({}).expect(200);
  assert.equal(updated.body.data.slug, slug);
  await request(app).get(asset.url).expect(200);
});
test('analytics: count visitors once per 30 minutes and exclude owner previews', async () => {
  const visitor = request.agent(app);
  assert.equal(
    (await visitor.post(`/api/v1/public/pages/${slug}/view`).send({}).expect(200)).body.data
      .counted,
    true,
  );
  assert.equal(
    (await visitor.post(`/api/v1/public/pages/${slug}/view`).send({}).expect(200)).body.data
      .counted,
    false,
  );
  assert.equal(
    (await creator.post(`/api/v1/public/pages/${slug}/view`).send({}).expect(200)).body.data
      .counted,
    false,
  );
  const insights = (await creator.get(`/api/v1/pages/${pageId}/insights`).expect(200)).body.data;
  assert.equal(insights.page.stats.views, 1);
  assert.equal(insights.page.stats.uniqueViews, 1);
  assert.equal(insights.daily.length, 14);
});
test('countdowns and passwords: API, media and metadata protect unrevealed content', async () => {
  await creator
    .patch(`/api/v1/pages/${pageId}`)
    .send({ revealAt: new Date(Date.now() + 3600000).toISOString(), password: 'OurSecret' })
    .expect(200);
  const locked = (await request(app).get(`/api/v1/public/pages/${slug}`).expect(200)).body.data;
  assert.equal(locked.locked, true);
  assert.equal(locked.messages, undefined);
  assert.equal(locked.media, undefined);
  assert.equal(locked.recipient.name, 'Mira');
  await request(app).get(asset.url).expect(403);
  await stranger
    .post(`/api/v1/public/pages/${slug}/unlock`)
    .send({ password: 'OurSecret' })
    .expect(403);
  const bot = await request(app).get(`/w/${slug}`).set('User-Agent', 'WhatsApp').expect(200);
  assert.doesNotMatch(bot.text, /Mira Updated/);
  await creator.patch(`/api/v1/pages/${pageId}`).send({ revealAt: null }).expect(200);
  const visitor = request.agent(app);
  await visitor.post(`/api/v1/public/pages/${slug}/unlock`).send({ password: 'wrong' }).expect(401);
  await visitor
    .post(`/api/v1/public/pages/${slug}/unlock`)
    .send({ password: 'OurSecret' })
    .expect(200);
  assert.equal(
    (await visitor.get(`/api/v1/public/pages/${slug}`).expect(200)).body.data.locked,
    false,
  );
  await visitor.get(asset.url).expect(200);
  const saved = await Page.findById(pageId).select('+passwordHash');
  assert.match(saved.passwordHash, /^\$2/);
  await creator.patch(`/api/v1/pages/${pageId}`).send({ password: '' }).expect(200);
});
test('wishes: real persistence, sanitisation, owner moderation and rate limits', async () => {
  const visitor = request.agent(app);
  await visitor
    .post(`/api/v1/public/pages/${slug}/wishes`)
    .send({ name: 'Friend', message: 'Happy birthday, fuck you.', emoji: '🎉' })
    .expect(400);
  const response = await visitor
    .post(`/api/v1/public/pages/${slug}/wishes`)
    .send({ name: 'A Friend', message: '<b>All the love!</b>', emoji: '🌷' })
    .expect(201);
  assert.equal(response.body.data.message, 'All the love!');
  assert.equal(response.body.data.visitorHash, undefined);
  const wishId = response.body.data._id;
  await visitor
    .post(`/api/v1/public/pages/${slug}/wishes`)
    .send({ name: 'Another friend', message: 'A lovely day.', emoji: '♥' })
    .expect(201);
  await visitor
    .post(`/api/v1/public/pages/${slug}/wishes`)
    .send({ name: 'Too many', message: 'No spam.', emoji: '♥' })
    .expect(429);
  await stranger.delete(`/api/v1/pages/${pageId}/wishes/${wishId}`).expect(403);
  await creator.delete(`/api/v1/pages/${pageId}/wishes/${wishId}`).expect(200);
  assert.equal(await Wish.countDocuments({ pageId }), 1);
});
test('page lifecycle and moderation: duplicate, unpublish, restore and referenced-asset cleanup', async () => {
  const duplicate = (await creator.post(`/api/v1/pages/${pageId}/duplicate`).send({}).expect(201))
    .body.data;
  assert.equal(duplicate.status, 'DRAFT');
  assert.equal(duplicate.slug, undefined);
  await creator.post(`/api/v1/pages/${pageId}/unpublish`).send({}).expect(200);
  await request(app).get(`/api/v1/public/pages/${slug}`).expect(404);
  await creator.post(`/api/v1/pages/${pageId}/publish`).send({}).expect(200);
  await admin.patch(`/api/v1/admin/pages/${pageId}`).send({ disabled: true }).expect(200);
  await request(app).get(`/api/v1/public/pages/${slug}`).expect(404);
  await creator
    .patch(`/api/v1/pages/${pageId}`)
    .send({ from: 'Cannot evade moderation' })
    .expect(403);
  await admin.patch(`/api/v1/admin/pages/${pageId}`).send({ disabled: false }).expect(200);
  await request(app).get(`/api/v1/public/pages/${slug}`).expect(200);
  const stats = (await admin.get('/api/v1/admin/stats').expect(200)).body.data;
  assert.equal(stats.users, 3);
  assert.equal(stats.pages, 2);
  for (const endpoint of ['users', 'pages', 'wishes', 'templates'])
    await admin.get(`/api/v1/admin/${endpoint}`).expect(200);
  await creator.delete(`/api/v1/pages/${pageId}`).expect(200);
  assert.ok(await Asset.exists({ id: asset.id }));
  await creator.delete(`/api/v1/pages/${duplicate.id}`).expect(200);
  assert.equal(await Asset.exists({ id: asset.id }), null);
});
test('logout revokes copied sessions and deployment remains disabled', async () => {
  const login = await creator
    .post('/api/v1/auth/login')
    .send({ email: 'creator@test.local', password: 'Practice@123' })
    .expect(200);
  const cookie = login.headers['set-cookie']
    .find((c) => c.startsWith('dearly_session='))
    .split(';')[0];
  const p = (await creator.post('/api/v1/pages').send({}).expect(201)).body.data;
  const response = await creator.post(`/api/v1/pages/${p.id}/deploy`).send({}).expect(409);
  assert.equal(response.body.error.code, 'LOCAL_ONLY');
  await creator.post('/api/v1/auth/logout').send({}).expect(200);
  await request(app).get('/api/v1/auth/me').set('Cookie', cookie).expect(401);
});
test('unknown public slugs preserve the friendly React 404 screen in production', async () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const response = await request(app)
      .get('/w/a-page-that-does-not-exist')
      .expect(404)
      .expect('Content-Type', /text\/html/);
    assert.match(response.text, /id="root"/);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});
test('MP4 movie-header parser enforces trustworthy duration without client metadata', () => {
  const movie = Buffer.alloc(28);
  movie.writeUInt32BE(28, 0);
  movie.write('mvhd', 4);
  movie.writeUInt32BE(1000, 20);
  movie.writeUInt32BE(45000, 24);
  const moov = Buffer.alloc(36);
  moov.writeUInt32BE(36, 0);
  moov.write('moov', 4);
  movie.copy(moov, 8);
  assert.equal(mp4Duration(moov), 45);
  assert.equal(mp4Duration(Buffer.from('not an mp4')), null);
});
