# Supabase sync data contract

The extension continues to use IndexedDB as its local learning-data source of truth. Development build665 implements Google sign-in using Supabase Auth PKCE via Background `auth.js` (initially `browser.identity.launchWebAuthFlow`;668 uses a sized browser popup plus owned-tab navigation callbacks). Supabase session credentials live only in the separate extension-origin `KeepitAuth/credentials` IndexedDB store; Dashboard receives a sanitized profile, never credentials. Google provider tokens are discarded. Google sign-in does not grant Drive scopes or initiate any cloud-data sync. Email/password and remote profile mutation/account deletion remain unavailable. Do not run the SQL below merely to enable sign-in: the cloud shape below is a future sync contract, not an implemented service.

Build666 derives the redirect from `browser.identity.getRedirectURL()` and requires exact equality with `https://${browser.runtime.id}.chromiumapp.org/` plus a valid Chromium ID. A new installation ID no longer needs a source-code edit, but its exact URL must be registered in Supabase Redirect URLs. Foreign host/path/query/fragment/credentials/port redirects are rejected before OAuth opens. Firefox authentication remains blocked pending separate redirect/disclosure review. Do not disable PKCE or callback checks. No real browser sign-in has been accepted solely from mocked tests.

Build667 adds a public manifest.key to pin unpacked Chromium test ID `llccaghalhdccagffjggkjjfghjcphbm`. Allow `https://llccaghalhdccagffjggkjjfghjcphbm.chromiumapp.org/` once for this test line. Existing666 user confirmed Google login and persistence after Dashboard reload; switching IDs creates a separate extension origin, not a data/session migration. Keep the old extension and backups until verified. Store publication later may have another key/ID; align with the store public key and plan that transition.

Build668 keeps the same key/redirect/PKCE exchange and Supabase configuration; no separate website. It opens `windows.create` (520×680) before network, navigates the created tab to authorize, and consumes only that tab’s top-frame callback using webNavigation/tab events. Close/cancel/timeout/logout clean up. Browser-managed identity-flow UI is no longer used. Real browser popup/callback behavior remains to be verified; existing666 user login is not evidence that668 is accepted.

## Compact cloud shape

- Store each page once in `public.pages`, unique by `(user_id, url)`. This avoids repeating URL, hostname, title, and thumbnail for every highlight on that page.
- Store each highlight/note in `public.annotations`, keeping its existing UUID as the row ID and referencing the page with `page_id`.
- Keep tags as `text[]`, review state as `jsonb`, and timestamps as UTC values. Do not upload extension-only presentation state.
- Preserve deletions as `deleted_at` tombstones until the server confirms the change, so offline deletions can sync later.

The SQL setup, including owner-only row-level security policies and query indexes, is in `supabase-schema.sql`.

## Sync batching

1. Upsert changed pages first, in batches of 250, and build a local URL-to-page-ID map.
2. Upsert annotation rows in batches of 250, preserving their UUIDs.
3. Pull changes in stable `(updated_at, id)` order and store the last acknowledged cursor locally.
4. Clear a tombstone or dirty marker only after Supabase confirms the batch. Retry with the same IDs so an interrupted request is safe to repeat.

Use the Supabase publishable/anon key in the client only with authenticated sessions and the supplied RLS policies. Never place a service-role key in the extension.
