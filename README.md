# Dearly — PS13 Custom Occasion Page Generator

Dearly lets a creator turn a name, personal message, and photos into an animated occasion page with a unique link. The project uses React + Vite, Express, Node.js, and MongoDB. It is configured for local practice; external deployment is disabled.

## Team

| Member | GitHub | Primary responsibility | Roll number |
| --- | --- | --- | --- |
| Dhruv | [tyagidhruv001](https://github.com/tyagidhruv001) | Backend | Not provided |
| Vanshika | [vanshika1030](https://github.com/vanshika1030) | Motion and UI | Not provided |
| Gopal | [gopal9621](https://github.com/gopal9621) | Creator frontend | Not provided |
| Yashi Tiwari | [yashitiwari06](https://github.com/yashitiwari06) | Media and DevOps | Not provided |

## Links and delivery status

- Repository: [Btech_ICP_IB_PS13](https://github.com/vanshika1030/Btech_ICP_IB_PS13)
- Local frontend: [127.0.0.1:5173](http://127.0.0.1:5173)
- Local API: [127.0.0.1:4000/api/v1/health](http://127.0.0.1:4000/api/v1/health)
- Live deployment and demo video: not provided; this build is configured for local use.

## Stack

React, Vite, React Router, Framer Motion and CSS on the frontend; Node.js, Express, Mongoose, MongoDB, Zod, bcrypt and JWT on the backend. Media uses a local adapter by default, with an optional Cloudinary integration.

## Run locally

Requirements: Node.js 22.12+ and MongoDB Community Server (`mongod` on PATH, or installed under `C:/Program Files/MongoDB/Server`).

```powershell
npm install
npm run dev
```

Open **http://127.0.0.1:5173**. The launcher creates a local `.env` with a random signing secret, starts MongoDB if the local port is unused, seeds demo data without replacing existing work, and starts Express on 4000 plus React on 5173. Its MongoDB files live in `.data/mongodb`, uploaded files in `.data/uploads`. Stop the terminal with Ctrl+C to stop its child processes. It never stops a MongoDB instance it did not start.

If MongoDB is elsewhere, set `MONGO_URI` in `.env`. You can set `MONGOD_PATH` in your shell for a custom binary location. Initial setup downloads six demo photos; later launches use the local copies. Three tiny original instrumental WAV loops are generated locally, with no external music dependency.

```powershell
npm run check
npm test
npm run build
```

For a production build running locally (Express serves the React build and real dynamic social metadata):

```powershell
npm run build
npm start
```

Open http://127.0.0.1:4000. `npm start` changes the public origin to port 4000 for that process. Use one launcher at a time.

## Demo accounts

| Role    | Email              | Password   |
| ------- | ------------------ | ---------- |
| Creator | arjun@dearly.local | Dearly@123 |
| Admin   | admin@dearly.local | Admin@123  |

Use these only for this local demo. Signup also creates real persisted accounts.

## Sample pages

- http://127.0.0.1:5173/w/demo-pastel-dream — Birthday, English, scrapbook layout
- http://127.0.0.1:5173/w/demo-neon-night — Birthday, Hinglish, orbital neon layout
- http://127.0.0.1:5173/w/demo-royal-gold — Anniversary, English, arched photograph / letter layout

The wizard supports Hindi with Devanagari fonts and translated headings, captions, buttons, and template UI. Name/message text remains the creator’s original words. The locked public payload intentionally contains only a first name and lock metadata; the pre-unlock gate uses neutral English copy without disclosing the selected language or story.

## Features

- Real MongoDB persistence, bcrypt passwords, signed JWT httpOnly cookies, logout revocation, protected routes, server ownership and admin checks.
- Six-step wizard with step validation, server validation, localStorage recovery, debounced server autosave, desktop live phone preview and mobile preview dialog.
- Seven occasion types, custom occasion label, English / Hinglish / Hindi, 1–5 personal messages, up to 8 dated memories.
- Three separately loaded templates with distinct layouts, typography, palettes, hero animations, and gallery compositions. Shared data-driven sections are used by public pages and previews.
- Intro / tap-to-begin, three-layer parallax, typewritten messages, photo reveals and lightbox, timeline, video playback, optional original instrumental music and mute toggle, wishes wall, interactive gift finale and confetti.
- Images up to 8 MB, MP4 up to 50 MB / 60 seconds; client compression and per-file upload progress; server magic-byte validation and duration checking; reorder with pointer or keyboard, captions and deletion. 15 photos and 2 videos per page.
- Publish with collision-resistant permanent slug, QR PNG download, copy-link, WhatsApp share URL, native share / Instagram copy instructions, server-rendered social metadata and dynamic 1200×630 OG image.
- Countdown enforced by API and local media serving; hashed page passwords with short-lived, httpOnly unlock cookies. Owner previews do not count as views.
- Dashboard list, search, pagination, sorting, edit, duplicate, delete, unpublish, statuses, views and wish counts.
- Insights with actual daily views, unique visitors, wishes and owner moderation. No fabricated analytics.
- Admin statistics, paginated pages / users / wishes, page disabling and restoration, account suspension, wish moderation and deletion, template availability.
- File cleanup preserves assets still referenced by duplicates. Deleting the last referencing page removes local / Cloudinary assets.
- Reduced-motion support, lazy media, separate template chunks, responsive layouts, loading / empty / error / success states, modal focus trapping.
- Central JSON error middleware, HTML stripping, React text escaping, configured CORS, request-origin checks, Helmet, rate limits and `.env.example`.

## Local storage and cloud mode

The default `MEDIA_STORAGE=local` provides actual persistent uploads to this computer. This is an explicit local-practice accommodation to the requested offline/local setup; **the PDF’s Cloudinary/S3 requirement is not met by local filesystem storage**. The Cloudinary path is implemented but needs your account credentials before it can be exercised:

```dotenv
MEDIA_STORAGE=cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
```

Restart the app. The browser obtains a server-generated signature, uploads directly to Cloudinary, then registers verified server-fetched media metadata. API secrets never reach the browser. Demo sample imports remain local sample assets. Public Cloudinary URLs are bearer links; countdown/password gates protect API payloads, while truly private cloud media additionally needs Cloudinary authenticated delivery (not implemented). Local uploaded media is authorization-gated by Express.

## Optional AI writing

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL`, restart, then use “A little writing help” in the wizard. Without a key, the app tells you it is unconfigured and lets you write your own words. It does not fake AI output. The supplied API integration is optional and has not been verified with a paid provider key.

## API

Base URL `/api/v1`. Success `{ success: true, data }`; errors `{ success: false, error: { code, message, details? } }`. Cookie auth is consistent throughout. Lists accept `page`, `limit`, and relevant `search` / `sort` parameters.

| Method               | Endpoint                                                                            | Access                                           |
| -------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------ |
| POST                 | `/auth/register`, `/auth/login`                                                     | Public, rate limited                             |
| POST / GET           | `/auth/logout` / `/auth/me`                                                         | Authenticated                                    |
| GET                  | `/templates`, `/health`                                                             | Public                                           |
| GET / POST           | `/pages/mine` / `/pages`                                                            | Creator                                          |
| GET / PATCH / DELETE | `/pages/:id`                                                                        | Owner (admin may delete)                         |
| POST                 | `/pages/:id/publish`, `/unpublish`, `/duplicate`                                    | Owner                                            |
| GET                  | `/pages/:id/share`, `/insights`                                                     | Owner                                            |
| GET                  | `/public/pages/:slug`                                                               | Public, lock-safe payload                        |
| POST                 | `/public/pages/:slug/unlock`, `/view`                                               | Public, rate limited                             |
| GET / POST           | `/public/pages/:slug/wishes`                                                        | Unlocked page; posting limited to 3/hour/IP/page |
| DELETE               | `/pages/:id/wishes/:wishId`                                                         | Owner/admin                                      |
| POST                 | `/uploads/sign`, `/uploads/local`, `/uploads/samples`, `/media`                     | Creator                                          |
| DELETE               | `/media/:assetId`                                                                   | Asset owner, only if unreferenced                |
| GET                  | `/og/:slug.png`                                                                     | Public, locked pages use generic text            |
| GET                  | `/admin/stats`, `/admin/pages`, `/admin/users`, `/admin/wishes`, `/admin/templates` | Admin                                            |
| PATCH                | `/admin/pages/:id`, `/admin/users/:id`, `/admin/wishes/:id`, `/admin/templates/:id` | Admin                                            |
| POST                 | `/ai/message`                                                                       | Creator, optional key                            |
| POST / GET           | `/pages/:id/deploy`                                                                 | Owner; explicitly disabled in local-only mode    |

## Architecture

```text
Creator / viewer browser
        | React + Vite (studio and /w/:slug)
        v
Express API (/api/v1)  --->  MongoDB (users, pages, wishes, views)
        |
        +--> local media files (default)
        +--> Cloudinary (optional, requires credentials)
```

The React studio talks to the Express API. Express validates with Zod, authenticates with httpOnly JWT cookies, persists Mongoose documents in MongoDB, and serves authorized local media (or signs direct Cloudinary uploads). `/w/:slug` selects one lazy-loaded React template and composes shared animated sections from stored page data. The wizard reuses this exact renderer for preview. The public API removes owner IDs, password hashes and other private fields. Production Express injects OG metadata into the React HTML for shared links; the development proxy provides a crawler path too.

## Practice notes / known limits

- External deployment and automatic publishing are deliberately disabled, as requested. The app’s publish button only makes a page available **inside this local app**.
- Localhost links and QR codes point to this computer; other devices need a deliberately configured reachable origin. Social platforms cannot scrape localhost, so their actual preview fetch cannot be demonstrated from outside this machine.
- Microphone candle blowing, 3D scenes and provider deployment are optional bonuses and are not implemented. The gift-opening finale implements the interactive-finale bonus.
- A Lighthouse score of 80+ is a target, not a claimed result without measurement. Mobile and reduced-motion verification are documented in `VERIFICATION.md` after testing.
- Some HEIC decoders depend on the platform’s Sharp/libvips build. Unsupported HEIC files receive a clear JPG/PNG conversion message.
- Unique visitors use a first-party cookie, not identity tracking. Clearing cookies creates a new visitor identity. Wishes also have an IP-per-page limit to resist cookie resets.
- Views use a sliding 30-minute duplicate check plus a unique bucket index to resist concurrent duplicate requests.
- Seeded people, greetings and wishes are clearly illustrative demo content. Photos are downloaded from Unsplash; source photo IDs and URLs are in `scripts/assets.mjs`. No customer testimonials or fabricated user metrics are represented as real.
- `.env`, runtime data, dependencies and build output are excluded by `.gitignore`. Keep real service credentials out of Git.

## Suggested practice demonstration

Sign up → create a Birthday page → add a name and message → upload real photos or import sample photos → reorder and caption → preview all three themes → choose a language and music → publish → open the URL and QR → edit while keeping the slug → inspect wishes and analytics → sign into admin and moderate. Also try empty publish, wrong passwords, a future reveal, an unknown slug and another user’s page ID.

The PDF’s exam deliverables (team contributions, commit history, hosted deployment, voice-over video and mobile recording) are documentation/context for a real exam. The repository has been pushed; a hosted deployment, team demo video, and phone recording have not been supplied.
