# Google Auth666 — test handoff

This is a development integration, not proof of a completed live login. Existing Account/auth HTML and CSS are reused. The browser's Google OAuth window replaces the sample-account picker. Email/password UI is retained but its submit action reports not connected; Drive simulation is disabled. Account remote edit/delete controls are disabled rather than falsely saving a local-only change.

## Verification performed
- Public Supabase `/auth/v1/settings` request with the supplied publishable key returned Google enabled, email enabled, signup allowed. This does NOT validate the Google secret, consent/redirect configuration or a completed login.
- 111 assertions on production Background auth code with fake IndexedDB + mocked identity/HTTP: new/current installation IDs, redirect rejection before network, sender allowlist, PKCE challenge/verifier pairing, callback shape rejection, token exchange + separate verified user, sanitized responses, discarded Google tokens, persistent session across worker-context restart, refresh coalescing/rotation/invalid-token handling, cancellation/failure preservation, offline logout and pending-login/pending-refresh logout races.
- Previous665 verification (not rerun for666):94 assertions on production Dashboard with mocked Background/API through HTTP frames1512/390 light/dark: original form/eyes, Google request/cancel/busy, no duplicate flow, original Account template, read-only unsupported remote actions, no sample Drive consent, signout/restore and untouched old saved profile; collected page errors empty.
- Syntax5JS and12 auth translation keys × en/vi/ko checked. UI tests use fixtures, not a real Google identity. The isolated browser rejects `chrome://extensions/`; no second browser launched.

## On-device test
1. Export a local data backup before testing. Do not uninstall Keepit or clear browser/extension data.
2. Replace extension files in the existing unpacked folder, then Reload in the browser extension manager. Approve the new identity permission if requested.
3. Check the current extension ID in the extension manager. Register its exact `https://<current-extension-id>.chromiumapp.org/` URL in Supabase Redirect URLs. Build666 derives this URL from the current installation, not an old hardcoded ID; a fresh installation works with a new registered ID. Do not change the Google Cloud callback away from the Supabase `/auth/v1/callback` URL.
4. Open Account → Sign in → Continue with Google; a real Google window should open. Test cancel, then sign in using the configured Google test user.
5. Reload the Dashboard/browser and verify the session restores; sign out and verify old notes/documents/favorites/settings still exist. No Drive consent/sync/backup success should appear.
6. Report any error without sharing auth codes, access/refresh tokens or secrets. A new ID requires registering its new URL in Supabase, not changing Keepit source. Firefox remains unsupported for authentication pending separate redirect/disclosure configuration.

Not verified: live Google consent/token exchange in an unpacked browser, actual worker suspension during OAuth, real token expiry, Chrome/Firefox OS behavior, touch device, screenshots/crop4x, local account-edit/delete or data/cloud/Drive sync. No performance claim. Source metadata/write key were deleted in the user-authorized cleanup, so this local ZIP is not a verified GitHub publication.
