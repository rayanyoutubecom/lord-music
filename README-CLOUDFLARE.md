# LORD MUSIC — Cloudflare Pages source project

This is a **source project** for Git-connected Cloudflare Pages deployment. It is not a prebuilt static `dist` upload.

## Cloudflare Pages settings
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` (repository root)

Connect this project through GitHub/GitLab. Cloudflare will install dependencies and run the build. Do not upload this source ZIP into the drag-and-drop static assets uploader.

## D1 setup
1. Run `npx wrangler d1 create lord-music-db`.
2. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.toml`.
3. Run `npx wrangler d1 migrations apply lord-music-db --remote`.
4. Bind the D1 database as `DB` in the Pages project settings (or use the Wrangler configuration).

## Important status
The project contains an initial D1 schema and authentication API foundation. The existing React screens/content repository are not yet fully migrated from localStorage to D1; the current admin CRUD UI is not production-secure until each operation is moved behind server-side authorization. Audio uploads/streaming still require R2 integration.
