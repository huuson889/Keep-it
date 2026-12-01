# Background — Hướng dẫn kỹ thuật

## 1. Mục đích và phạm vi

Background điều phối runtime messages, annotations, usage, TTS, cache, YouTube, Dashboard và Auth. AI panel thuộc [Ask AI](ask-ai.md). Drive700 dùng transport thủ công và scheduler auto opt-in, nhận theo nhóm tài liệu qua coordinator hiện có.

## 2. File chính và điểm vào

| File | Điểm vào/symbol | Vai trò |
|---|---|---|
| `js/background/background.js`, `manifest.json` | Router/importScripts/background.scripts | Entry Chromium/Firefox, listeners, startup, TTS. |
| `js/background/drive-auto-sync.js`, `drive-sync.js` | `KeepitDriveAuto`, `KeepitDriveSync` | [Alarms/opt-in/batching/backoff và transport dùng chung](../drive-sync.md). |
| `js/background/auth.js` | `LHN_AUTH` | PKCE/session/identity; [vault721 enabled](../supabase/DRIVE_CONNECTION.md) + encrypted grant/CAS/one consent retry, bỏ4client probes lặp; user xác nhận deploy, [refresh707](../supabase/DRIVE_REFRESH.md), [Auth](../google-auth-test.md). |
| `js/background/annotations.js` | `LHN_ANNOTATIONS` | IDB annotations/review/import/export/notify. |
| `js/background/sync-library.js`, `sync-sources.js` | `KeepitSyncLibrary`, `KeepitSyncSources` | Adapter nguồn683; [contract](../sync-library.md), caller là transport Drive. |
| `js/background/sync-inbox.js` | `KeepitSyncInbox.open` | Replica riêng681; [contract](../sync-inbox.md). |
| `js/background/sync-batch.js`, `sync-scope.js` | `KeepitSyncBatch`, `KeepitSyncScope` | [Snapshot/offer/ACK](../sync-batch.md) và [unbound scope/CAS/context](../sync-scope.md). |
| `js/background/storage-data.js` | `LHN_STORAGE_DATA` | Intent/replay học/yêu thích; [contract](storage-data.md). |
| `js/background/document-lifecycle.js`, `js/dashboard/documents-store.js` | Lifecycle coordinator | Cross-DB saga local/incoming683, DB6 protocol fence; [library](../sync-library.md). |
| `js/background/usage-limits.js` | `LHN_USAGE_LIMITS.create` | Trial/key. |
| `js/ask-ai/service.js` | `handleAskAIMessage` | AI message dispatch. |

## 3. Luồng chính

1. Chromium importScripts và Firefox background.scripts nạp cùng thứ tự; outbox trước annotations/Documents/storage, Auth trước scope, payload/batch trước merge/inbox. Listeners đăng ký đồng bộ.
2. Installed/startup dọn AI request hết hạn, cấu hình DNR/context menu/usage; storage/lifecycle recovery theo owner. Inbox/library không tự mở DB/chạy job.
3. Router giữ vị trí Auth/AI; AI dispatch không await trước user gesture. Annotation thay đổi phát `ANNOTATIONS_CHANGED`.
4. TTS trả base64 vì Chrome message không hỗ trợ ArrayBuffer; Chromium DNR9001 đặt Referer Google TTS.
5. Sync prepare/ACK và isolated receive chỉ được gọi rõ ràng qua API; chưa runtime route/scheduler/caller production hoặc upload; library API682 có live apply khi gọi rõ ràng.

## 4. Hợp đồng và quy tắc cần giữ

- Lifecycle sender exact bundled Dashboard/Documents + extensionID, không content. Shared WebLock/transaction pending guard; journal prepare→annotations→finish/replay, không atomic xuyên DB. Child ownership marker riêng; chặn sửa/restore/purge child dưới parenttrash. Undo TTL6s, timer best-effort+lazy cleanup. Thiếu WebLocks thì cross-DB fail closed.
- Outbox source+marker cùng transaction từng DB, không copy payload. Storage owner allowlisted học/yêu thích, sender đúng Dashboard/content topframeHTTP(S); durable intent/source/catalog/completion, divergent candidates giữ lại. Settings không journal. Xem contracts thay vì coi pending là đã sync.
- Auth721: `CLOUD_DRIVE_CONNECTION=true` sau user xác nhận720 SQL/secrets/Edge+JWT OFF (ảnh43). login select_account→Edge store/access (server verify Google sub/email/appData)→client validate response/lifetime→atomic local short access only; bỏ4Google probes trùng trước/sau Edge ở cloud path, không bỏ xác thực server hay báo login sớm; thiếu/invalid grant428 mới retry consent một lần cùng verified account. Token707 còn local tự migrate trước access. Logout không gọi server disconnect; disconnect tombstone/CAS+revoke, local clear/Auto stop trước network; networkfail không consent. Không service-role/key trong extension.
- Auth691 chỉ bundled Dashboard; Google login/signup xin identity+drive.appdata cùng lượt, không checkbox. Verify `/user`+email Drive+appData read probe trước atomic hai credential records; AUTH_CHANGED sau commit. Deny/missing token/storage fail không tạo nửa login; logout/disconnect stamps chặn callback muộn. Không bind/upload/autosync. Reconnect cho grant cũ/hết hạn vẫn cùng account. Token không qua message. Redirect HTTPS root runtimeID.chromiumapp.org, Supabase allowlist riêng; Firefox Auth chưa bật. PKCE verifier RAM; callback owned-tab/top-frame/scheme/host/path/code đơn, không userinfo/fragment. Kiểm `/user` trước lưu DB `KeepitAuth` riêng, không export/storage.local/provider tokens. Refresh coalesced/generation/write queue chặn callback cũ sau logout; lỗi mạng giữ credential để retry, không báo login sai.
- Popup mở about:blank trước crypto/network, căn giữa sender-window hoặc last-focused, giữ tọa độ âm/thu nhỏ dưới520×680; lookup lỗi dùng browser placement. Owned callback chuyển bundled auth-completing display-only trước verify; sau verified DB/profile tự đóng Google window, không ACKticket/fallback. Duplicate join flight; close/timeout5phút/logout hủy;20s presence check không phục hồi verifier sau worker crash.
- Scope không partition/ẩn/đổi chủ live data. Library683 nhóm parent/children, conflict fence toàn nhóm; journal prepare→annotation CAS/replay→finish dùng coordinator cũ, chấp nhận Trash/Restore/causal Undo, invalidates token cũ khi thay state. Chưa auth-source transaction; alias/legacy thiếu dependency vẫn block. Hash không sender authentication; settings local.
- Không đọc body/title/clipboard/credentials website hoặc mở rộng DNR. Arena disabledWebsites seed một lần, không thêm lại sau user xóa. OPEN_HOME dùng tabs.update about:home/chrome:newtab, không lưu dữ liệu.

## 5. Kiểm tra và xác minh

681: production-module HTTP tests với real IDB/WebLocks/replica/iframe/reload, API/auth/storage mocks; kết quả tại PROJECT/release-validation. Hồi quy batch/scope/storage/outbox/lifecycle/viewer chạy riêng.

Lịch sử Auth665–673 VM/mock và router11listeners nằm PROJECT/changelog, không là native acceptance. Chưa native Google/MV3 termination/Firefox/quota/latency/ảnh1512/390/crop4×/Drive. Cần QA unpacked cho login/callback/OS placement/restart, highlight/TTS/Dashboard/AI; không dùng HTTP/mock chứng minh UI hoặc tốc độ thật.
