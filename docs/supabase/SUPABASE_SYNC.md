# Supabase sync data contract

The extension continues to use IndexedDB as its local learning-data source of truth. Development build665 implements Google sign-in using Supabase Auth PKCE via Background `auth.js` and `browser.identity.launchWebAuthFlow`. Supabase session credentials live only in the separate extension-origin `KeepitAuth/credentials` IndexedDB store; Dashboard receives a sanitized profile, never credentials. Google provider tokens are discarded. Google sign-in does not grant Drive scopes or initiate any cloud-data sync. Email/password and remote profile mutation/account deletion remain unavailable. Do not run the SQL below merely to enable sign-in: the cloud shape below is a future sync contract, not an implemented service.

The test redirect allowlist in `auth.js` currently permits the user-configured Chromium ID only. Update the existing extension folder and reload to keep that ID. A different Chromium ID or Firefox needs its actual `identity.getRedirectURL()` registered in Supabase and the public redirect configuration updated; do not disable PKCE or nonce checks to work around configuration. Firefox auth collection declarations must be reviewed before enabling live authentication there. No real browser sign-in has been accepted solely from mocked tests.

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
