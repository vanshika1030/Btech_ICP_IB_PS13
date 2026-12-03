import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import slugify from 'slugify';
import { nanoid } from 'nanoid';
import { v2 as cloudinary } from 'cloudinary';
import { Asset, Page, User } from './models.js';
import { config } from './config.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});
export { cloudinary };
export function fail(status, message, code = 'REQUEST_ERROR', details) {
  const error = new Error(message);
  Object.assign(error, { status, code, details });
  throw error;
}
export function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}
export const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.secure, path: '/' };
export function signIn(res, user) {
  const token = jwt.sign({ sub: user.id, version: user.tokenVersion || 0 }, config.jwtSecret, {
    expiresIn: '7d',
  });
  res.cookie('dearly_session', token, { ...cookieOptions, maxAge: 7 * 86400000 });
  return publicUser(user);
}
export function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
  };
}
export async function optionalAuth(req, _res, next) {
  try {
    const token = req.cookies?.dearly_session || req.headers.authorization?.replace(/^Bearer /, '');
    if (token) {
      const payload = jwt.verify(token, config.jwtSecret);
      const user = await User.findById(payload.sub).select('+tokenVersion');
      if (user?.isActive && user.tokenVersion === payload.version) req.user = user;
    }
  } catch {
    /* Expired/invalid sessions are handled by protected routes. */
  }
  next();
}
export function auth(req, _res, next) {
  if (!req.user)
    return next(
      Object.assign(new Error('Please sign in to continue.'), {
        status: 401,
        code: 'UNAUTHENTICATED',
      }),
    );
  next();
}
export function admin(req, _res, next) {
  if (req.user?.role !== 'ADMIN')
    return next(Object.assign(new Error('Administrator access required.'), { status: 403 }));
  next();
}
export async function ownedPage(req) {
  if (!/^[a-f0-9]{24}$/i.test(req.params.id)) fail(404, 'This page could not be found.');
  const page = await Page.findById(req.params.id).select('+passwordHash');
  if (!page) fail(404, 'This page could not be found.');
  if (String(page.ownerId) !== req.user.id) fail(403, 'This page belongs to another creator.');
  return page;
}
export function pageJSON(doc, owner = false) {
  const p = doc.toObject ? doc.toObject() : { ...doc };
  p.id = String(p._id);
  delete p._id;
  p.hasPassword = Boolean(p.passwordHash);
  delete p.passwordHash;
  if (p.status === 'SCHEDULED' && new Date(p.revealAt) <= new Date()) p.status = 'PUBLISHED';
  p.url = p.slug ? `${config.appUrl}/w/${p.slug}` : null;
  p.thumbnailUrl = p.media?.find((m) => m.type === 'image')?.url;
  p.ogImageUrl = p.slug ? `${config.appUrl}/api/v1/og/${p.slug}.png` : null;
  if (!owner) {
    delete p.ownerId;
    delete p.updatedAt;
  }
  return p;
}
export async function applyPagePatch(page, values, userId) {
  const { password, media, ...fields } = values;
  for (const [key, value] of Object.entries(fields)) {
    if (['occasionDate', 'revealAt'].includes(key)) page[key] = value || null;
    else if (['settings', 'theme'].includes(key))
      page[key] = { ...page[key]?.toObject?.(), ...value };
    else page[key] = value;
  }
  if (media) {
    if (new Set(media.map((m) => m.id)).size !== media.length)
      fail(400, 'The same photo cannot be added twice.');
    const assets = await Asset.find({ id: { $in: media.map((m) => m.id) }, ownerId: userId });
    if (assets.length !== media.length)
      fail(400, 'Some media is unavailable or belongs to another creator.');
    page.media = media.map((m, i) => {
      const a = assets.find((a) => a.id === m.id);
      return {
        id: a.id,
        type: a.type,
        url: a.url,
        publicId: a.publicId,
        w: a.w,
        h: a.h,
        duration: a.duration,
        caption: m.caption || '',
        order: i,
      };
    });
    if (
      page.media.filter((m) => m.type === 'image').length > 15 ||
      page.media.filter((m) => m.type === 'video').length > 2
    )
      fail(400, 'Use up to 15 photos and 2 videos.');
  }
  if (password !== undefined)
    page.passwordHash = password ? await bcrypt.hash(password, 12) : undefined;
  if (page.status === 'PUBLISHED' || page.status === 'SCHEDULED')
    page.status = page.revealAt > new Date() ? 'SCHEDULED' : 'PUBLISHED';
  return page;
}
export async function makeSlug(page) {
  const base =
    slugify(
      `${page.recipient.name}-${page.occasion === 'CUSTOM' ? page.customOccasionLabel : page.occasion}`,
      { lower: true, strict: true },
    ).slice(0, 70) || 'a-little-surprise';
  let slug;
  do {
    slug = `${base}-${nanoid(6).toLowerCase()}`;
  } while (await Page.exists({ slug }));
  return slug;
}
export async function publicPage(slug) {
  const page = await Page.findOne({ slug, status: { $in: ['PUBLISHED', 'SCHEDULED'] } }).select(
    '+passwordHash',
  );
  if (!page) fail(404, 'This little page is unavailable.', 'PAGE_UNAVAILABLE');
  return page;
}
export function hasViewAccess(req, page) {
  if (page.revealAt && page.revealAt > new Date()) return false;
  if (!page.passwordHash) return true;
  try {
    const payload = jwt.verify(req.cookies?.[`dearly_view_${page.id}`] || '', config.jwtSecret);
    return (
      payload.pageId === page.id &&
      payload.hash === createHash('sha256').update(page.passwordHash).digest('hex').slice(0, 20)
    );
  } catch {
    return false;
  }
}
export function requireView(req, page) {
  if (!hasViewAccess(req, page)) fail(403, 'This surprise is locked.', 'PAGE_LOCKED');
}
export function visitorHash(req, res) {
  let id = req.cookies?.dearly_visitor;
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
    id = randomUUID();
    res.cookie('dearly_visitor', id, { ...cookieOptions, maxAge: 365 * 86400000 });
  }
  return createHash('sha256').update(`${config.jwtSecret}:${id}`).digest('hex');
}
export async function deleteUnusedAssets(assets) {
  for (const media of assets) {
    if (await Page.exists({ 'media.id': media.id })) continue;
    const a = await Asset.findOne({ id: media.id });
    if (!a) continue;
    try {
      if (a.storage === 'cloudinary')
        await cloudinary.uploader.destroy(a.publicId, { resource_type: a.type });
      else if (a.file)
        await fs.unlink(path.join(config.uploads, path.basename(a.file))).catch(() => {});
      await a.deleteOne();
    } catch (e) {
      console.error('Asset cleanup deferred:', a.id, e.message);
    }
  }
}
// ISO BMFF movie header duration, read independently from untrusted client metadata.
export function mp4Duration(buffer) {
  function walk(start, end) {
    for (let p = start; p + 8 <= end;) {
      let size = buffer.readUInt32BE(p);
      const type = buffer.toString('ascii', p + 4, p + 8);
      let header = 8;
      if (size === 1) {
        if (p + 16 > end) break;
        size = Number(buffer.readBigUInt64BE(p + 8));
        header = 16;
      }
      if (!size) size = end - p;
      if (size < header || p + size > end) break;
      if (type === 'mvhd') {
        const b = p + header;
        const v1 = buffer[b] === 1;
        const offset = b + (v1 ? 20 : 12);
        if (offset + (v1 ? 12 : 8) > p + size) return null;
        const scale = buffer.readUInt32BE(offset);
        const duration = v1
          ? Number(buffer.readBigUInt64BE(offset + 4))
          : buffer.readUInt32BE(offset + 4);
        return scale ? duration / scale : null;
      }
      if (type === 'moov') {
        const result = walk(p + header, p + size);
        if (result !== null) return result;
      }
      p += size;
    }
    return null;
  }
  return walk(0, buffer.length);
}
