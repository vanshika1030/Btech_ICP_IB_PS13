# PS13 — Prompt log and practice playbook

This document separates requests recorded in this session from **adapted practice prompts** based on the supplied four-role brief. The practice prompts are not a verbatim history of prompts run or evidence that a particular teammate ran them. The brief mentions Next.js, TypeScript, Tailwind and DOMPurify; the actual implementation uses React/Vite, JavaScript, CSS, Express, Mongoose, Zod, server-side text cleaning and React escaping. See README.md and SPEC.md for the implemented stack and limitations.

## Requests recorded in this session

1. **Understand PS13:** Read the supplied PDF and explain the problem, requirements and what to build. **Result:** An overview of the generator, roles, priorities and flow.
2. **Build locally:** Build the project end to end with a distinctive interface and run it locally. **Result:** A local implementation and verification pass.
3. **Stack constraint:** Use the MERN stack only. **Result:** React/Vite, Express, Node.js and MongoDB were used.
4. **Improve documentation:** Use the supplied four-role brief and PDF to improve this log and the README. **Result:** The updated prompt guide and setup documentation.

## Adapted practice prompts

These suggested prompts follow the supplied brief and the actual codebase. Result notes identify where to inspect the current implementation; they do not claim that each prompt was run separately.

### Backend lead

1. **Models and indexes:** “Read SPEC.md. Define Mongoose models for users, pages, templates, assets, wishes and page views. Add indexes for unique emails, slugs, owners and pages; keep fields compatible with the wizard.” **Inspect:** server/models.js.
2. **Validation and authentication:** “Use Zod to validate inputs. Implement registration, login, logout, bcrypt hashes, JWT httpOnly cookies, session revocation, auth rate limits and server-side role checks with consistent errors.” **Inspect:** server/validation.js, server/services.js and server/app.js.
3. **Creator lifecycle:** “Build owner-scoped draft creation, partial update, paginated listing, duplication, publishing, unpublishing and deletion. Validate required fields and generate a collision-resistant permanent slug.” **Inspect:** page routes in server/app.js.
4. **Public access and engagement:** “Return only lock information before reveal; verify a short-lived token for password-protected pages. Add wishes, visitor view counting and admin moderation without exposing password hashes or owner email.” **Inspect:** public/admin routes and server/services.js.

### Motion and UI lead

5. **Language copy:** “Provide English, Hinglish and Hindi template copy, load a Devanagari font, and preserve the creator's original messages.” **Inspect:** src/lib/locales.js and index.html.
6. **Reusable story sections:** “Build an intro, parallax hero, typewriter message, timeline, gallery/lightbox, video, wishes and confetti finale. Respect reduced-motion preferences and use transform/opacity where practical.” **Inspect:** src/wish/sections.jsx and src/wish/WishRenderer.jsx.
7. **Three visual worlds:** “Create Pastel Dream, Neon Night and Royal Gold with distinct compositions, palettes, typography and animation. Load the chosen template dynamically and reuse it for live preview.” **Inspect:** src/wish/templates/ and src/wish/wish.css.
8. **Recipient experience:** “Connect /w/:slug to the public API, including countdown/password gates, intro interaction, music control, wishes, loading and unavailable states. Support a 360px viewport.” **Inspect:** src/pages/PublicWish.jsx and src/wish/.

### Creator frontend lead

9. **Account and studio shell:** “Build signup/login forms and a protected creator studio with reusable controls, navigation and loading, empty and error states; connect them to Express.” **Inspect:** src/pages/Auth.jsx, src/components/Studio.jsx and src/lib/context.jsx.
10. **Six-step wizard:** “Implement Occasion, Recipient, Words & Language, Media, Style and Review. Validate steps, save drafts locally and on the server, and preview the actual template in a desktop phone frame and mobile modal.” **Inspect:** src/pages/Wizard.jsx.
11. **Management screens:** “Create the dashboard with page status, search, sort, edit, duplicate, unpublish and delete. Add insights, a template gallery, landing page and admin moderation UI.” **Inspect:** src/pages/ and src/components/ThemeCard.jsx.

### Media, sharing and DevOps

12. **Upload pipeline:** “Add signed browser-to-Cloudinary uploads and verified media registration, plus an explicit local storage adapter for practice. Enforce limits for images and MP4 videos.” **Inspect:** upload routes in server/app.js. Cloudinary requires credentials and has not been verified here.
13. **Media editor:** “Compress supported images in the browser, show upload progress, and allow ordering, captions and removal. Explain unsupported or oversized files clearly.” **Inspect:** src/components/MediaUpload.jsx.
14. **Share kit and preview:** “Generate a permanent local URL, downloadable QR PNG, copy link and WhatsApp/native sharing. Add dynamic Open Graph metadata and an image using the first photo when safe.” **Inspect:** src/components/ShareModal.jsx and the publish/share/OG routes in server/app.js.
15. **Local setup and verification:** “Document configuration, seed accounts, sample pages and run commands. Test authorization, uploads, publishing, locked content, analytics and moderation. Do not claim a Lighthouse score or deployment without verification.” **Inspect:** README.md, VERIFICATION.md, tests/app.test.js and scripts/.

## Optional work

AI message suggestions need OPENAI_API_KEY and have not been verified against a provider account. Cloudinary needs credentials; local files are the default and public Cloudinary URLs are not protected media. Automatic external deployment is deliberately disabled for this local-practice build. Treat these as limitations rather than completed provider demonstrations.
