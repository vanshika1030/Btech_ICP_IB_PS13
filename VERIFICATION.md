# Verification — local PS13 practice app

Date: 3 December 2026 (Asia/Kolkata).

## API and database checks

`npm test`: **11 tests passed, 0 failed**, using a uniquely named temporary MongoDB test database. Test cleanup verifies the database name starts with `dearly_test_`; it never drops the application's database. The production unknown-slug route also preserves the friendly React 404 screen.

Verified real account registration/login, unique email rejection, bcrypt storage, httpOnly sessions, ownership and role checks, server validation and HTML stripping, image decoding/type rejection, media ownership, publishing and stable slugs, QR PNG data, 1200×630 dynamic OG output with photo support, crawler metadata, sliding 30-minute view deduplication, owner-preview exclusion, countdown/private-media protection, password hashing/unlock, wish validation/rate limiting/moderation, duplicate/unpublish/delete, reference-aware asset cleanup, admin listing/disabling/restoration, logout revocation, and the local-only deployment guard. MP4 duration parsing is checked independently of client-supplied metadata.

`npm run check`: passed Node syntax checks.

## Build check

`npm run build`: passed with Vite 7.3.8. The three greeting templates, wizard, admin, insights, confetti and smooth-scroll library are split into separate chunks. React, Express, Node and MongoDB are the application stack; there is no Next.js dependency.

## Browser checks

Exercised the local app using its rendered UI:

- Landing page, login, creator dashboard, draft restoration and all six wizard steps.
- Entered a recipient and message, imported actual persistent sample image assets, added a caption, switched template and soundtrack, reviewed and published a new greeting.
- Verified the success dialog, QR generation, share controls and final `127.0.0.1` greeting URL.
- Reopened the newly generated public page after a server restart; its local images decoded successfully through the authenticated media routes.
- Reviewed Pastel Dream, Neon Night/Hinglish and Royal Gold/Anniversary in narrow viewports.
- At a 360px-wide browser viewport, the final generated page's measured `scrollWidth` and `clientWidth` both equalled 345px (15px taken by the desktop browser scrollbar): **no horizontal overflow**.
- Opened the surprise intro, used the music mute toggle, and opened the gift finale; the revealed message appeared.
- Opened all admin sections: pages, people, wishes/moderation and templates. Destructive moderation behaviour is tested in the isolated API suite rather than against live practice pages.
- Fixed a React warning when switching admin tabs by removing stale rows before a new collection loads.
- Restored the normal viewport and left the creator studio available.

## Boundaries of verification

- Cloudinary signed upload/registration and optional AI writing are implemented but **not exercised with external credentials**. Local uploads are the working default; this is a documented deviation from the PDF's cloud-storage requirement.
- External hosting, commits, pushes and deployments were not performed. Public messaging services cannot fetch a localhost social preview; metadata and OG image responses were verified locally instead.
- A Lighthouse mobile score and a measured 60fps trace are not claimed. Lazy loading, reduced-motion branches, optimized local images, transform-based parallax and split bundles are implemented; a formal performance audit remains useful.
- The original music toggle was exercised. Video upload limits/duration validation are implemented and the MP4 parser is tested, but the browser walkthrough used photos rather than a real uploaded video.
- No team demo video, phone recording, microphone candle feature, 3D scene or fabricated commit history was produced.
