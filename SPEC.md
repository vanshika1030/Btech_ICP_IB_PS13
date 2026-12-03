# PS13 implementation map

## Product

Dearly is a data-driven MERN generator for public occasion greetings. Creators compose a story in a six-step React wizard; Express validates, authenticates and persists it in MongoDB; a stable `/w/:slug` route renders one of three lazy-loaded templates. The same renderer drives the wizard preview.

## Requirement traceability

| PDF IDs                | Implementation                                                                                                                                                          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-1, AUTH-2         | `server/app.js`, `services.js`, `models.js`; `Auth.jsx`, protected studio/admin routes                                                                                  |
| FORM-1, FORM-2, FORM-3 | `Wizard.jsx`; step validation, local recovery without passwords, serial server autosave, shared phone/full preview                                                      |
| LANG-1                 | `src/lib/locales.js`, Devanagari fonts; creator text is preserved rather than automatically translated                                                                  |
| LANG-2                 | Optional `/ai/message` integration; needs a server API key                                                                                                              |
| MEDIA-1, MEDIA-2       | `MediaUpload.jsx`; signed Cloudinary path and explicit local-practice storage adapter; compression, progress, ordering, captions, server validation                     |
| TPL-1, TPL-2           | `src/wish/templates`, `wish.css`; scrapbook, orbital neon, royal letter; occasion-specific floating decorations                                                         |
| GEN-1, GEN-2, GEN-3    | Publish/share routes, `ShareModal.jsx`, permanent slug, QR PNG, share links, dynamic OG image/meta                                                                      |
| PAGE-1, PAGE-2         | `WishRenderer.jsx`, three templates and shared sections; intro, parallax, message, gallery, timeline, videos, music, Lenis, confetti                                    |
| PAGE-3, PAGE-4         | `publicPage` / `hasViewAccess`; no story payload before time/password gate; local media protected too                                                                   |
| PAGE-5                 | Wishes CRUD, IP/page rate limit, basic profanity filter, owner/admin moderation                                                                                         |
| PAGE-6                 | Tap-to-open gift finale with animated lid, heart reveal and confetti                                                                                                    |
| DASH-1, DASH-2         | Dashboard CRUD/search/filter/sort/pagination and actual per-page insights                                                                                               |
| ADM-1                  | Admin pages/users/wishes/templates/stats with backend role enforcement                                                                                                  |
| PERF-1                 | Dynamic template imports, lazy media, compressed/resized local photos, reduced motion, transform/opacity scroll effects; Lighthouse target not claimed without an audit |
| DEPLOY-1               | Intentionally disabled by the user's local-only instruction; no external site registration, commits, pushes or deployment                                               |

## Database

- `users`: unique email, bcrypt hash, role, active state, token revocation version.
- `pages`: owner, unique permanent slug, publication status, occasion/date/reveal, recipient, sender, language, messages, memories, media references, theme/settings, password hash, counters.
- `assets`: verified ownership, media metadata, storage adapter/file or Cloudinary public ID.
- `templates`: active availability and metadata for each visual system.
- `wishes`: page, name/message/emoji, hashed visitor identifier and moderation state.
- `pageviews`: page, hashed visitor ID, unique time bucket and timestamp.

## Local-only deviations and unverified external dependencies

The default uses persistent local media instead of the PDF's required cloud storage, because no Cloudinary/S3 account credentials were provided. Cloudinary code is supplied and configuration is documented, but external-provider behaviour needs a real configured account to verify. Optional AI writing similarly needs a key. External deployment is prohibited by the user's instruction. Microphone/3D bonuses and an exam video/team commit history are not fabricated or implemented. See README and VERIFICATION for concrete results and limitations.
