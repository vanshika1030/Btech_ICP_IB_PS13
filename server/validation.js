import { z } from 'zod';

export const clean = (value) =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .trim();
const text = (max, min = 0) => z.string().transform(clean).pipe(z.string().min(min).max(max));
export const occasions = [
  'BIRTHDAY',
  'ANNIVERSARY',
  'WEDDING',
  'FAREWELL',
  'CONGRATS',
  'FRIENDSHIP',
  'CUSTOM',
];
const date = z
  .union([
    z.string().datetime({ offset: true }),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    z.literal(''),
    z.null(),
  ])
  .optional();
export const patchSchema = z
  .object({
    occasion: z.enum(occasions).optional(),
    customOccasionLabel: text(60).optional(),
    occasionDate: date,
    revealAt: date,
    recipient: z
      .object({
        name: text(40),
        nickname: text(40).optional(),
        relation: text(60).optional(),
        age: z.number().int().min(0).max(150).nullable().optional(),
      })
      .optional(),
    from: text(80).optional(),
    language: z.enum(['ENGLISH', 'HINGLISH', 'HINDI']).optional(),
    messages: z.array(text(600)).min(1).max(5).optional(),
    memories: z
      .array(
        z.object({
          title: text(80),
          date: text(20).optional(),
          description: text(300).optional(),
          mediaId: text(80).optional(),
        }),
      )
      .max(8)
      .optional(),
    media: z
      .array(
        z.object({
          id: text(80, 1),
          caption: text(150).optional(),
          order: z.number().int().min(0).max(16).optional(),
        }),
      )
      .max(17)
      .optional(),
    theme: z
      .object({
        templateId: z.enum(['pastel-dream', 'neon-night', 'royal-gold']),
        accent: z
          .string()
          .regex(/^#[0-9a-fA-F]{6}$/)
          .optional(),
        font: z.enum(['default', 'handwritten', 'serif']).optional(),
        music: z.enum(['none', 'soft-piano', 'dreamscape', 'celebration']).optional(),
        decorations: z
          .array(z.enum(['balloons', 'hearts', 'sparkles', 'petals']))
          .max(4)
          .optional(),
      })
      .optional(),
    settings: z
      .object({
        wishesWall: z.boolean().optional(),
        showViews: z.boolean().optional(),
        allowDownload: z.boolean().optional(),
      })
      .optional(),
    password: z.union([z.literal(''), z.string().min(4).max(100)]).optional(),
  })
  .strict();

export const authSchema = z.object({
  email: z
    .email()
    .max(120)
    .transform((v) => v.toLowerCase().trim()),
  password: z.string().min(8).max(100),
});
export const registerSchema = authSchema.extend({ name: text(60, 2) });
export const wishSchema = z.object({
  name: text(40, 1),
  message: text(280, 1),
  emoji: z.enum(['♥', '🎉', '✨', '🎂', '🌷', '🥂']).default('♥'),
});
export function validate(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const e = new Error(result.error.issues[0]?.message || 'Please check the form.');
    e.status = 400;
    e.code = 'VALIDATION_ERROR';
    e.details = result.error.issues.map((i) => ({ path: i.path.join('.'), issue: i.message }));
    throw e;
  }
  return result.data;
}
export function publishErrors(page) {
  const errors = [];
  if (!page.recipient?.name?.trim())
    errors.push({ path: 'recipient.name', issue: 'Add the recipient’s name.' });
  if (!page.messages?.some((m) => m.trim()))
    errors.push({ path: 'messages', issue: 'Write at least one message.' });
  if (!page.media?.some((m) => m.type === 'image'))
    errors.push({ path: 'media', issue: 'Add at least one photo.' });
  if (page.occasion === 'CUSTOM' && !page.customOccasionLabel?.trim())
    errors.push({ path: 'customOccasionLabel', issue: 'Give your occasion a name.' });
  if (page.memories?.some((m) => !m.title?.trim()))
    errors.push({ path: 'memories', issue: 'Give each memory a title.' });
  return errors;
}
