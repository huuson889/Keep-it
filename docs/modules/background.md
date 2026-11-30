# Background — Hướng dẫn kỹ thuật

## 1. Mục đích và phạm vi

Background điều phối runtime messages cho annotation, usage, TTS, cache, YouTube và mở Dashboard. Toàn bộ AI panel nằm trong [Ask AI](ask-ai.md) (`js/ask-ai/service.js`); Background chỉ nạp service đó và chuyển message AI cho nó.

## 2. File chính và điểm vào

| File | Điểm vào/symbol | Vai trò |
|---|---|---|
| [`manifest.json`](../../manifest.json) | `background` | Chromium `service_worker`; Firefox `scripts` theo thứ tự. |
| [`js/background/background.js`](../../js/background/background.js) | `LHN_MESSAGING.onMessage` | Router, `onInstalled`/`onStartup`, TTS, Dashboard, highlight. |
| [`js/background/auth.js`](../../js/background/auth.js) | `LHN_AUTH.handle/localIdentity/isIdentityCurrent` | Google/Supabase PKCE; identity nội bộ không token/mạng, [guard](../sync-scope.md). |
| [`js/background/annotations.js`](../../js/background/annotations.js) | `LHN_ANNOTATIONS` | IndexedDB annotations, review, import/export, change notify. |
| [`js/background/sync-batch.js`](../../js/background/sync-batch.js) | `KeepitSyncBatch.prepare/acknowledge` | Snapshot thật/offer/ACK nộibộ680, [contract](../sync-batch.md), không runtime route/network. |
| [`js/background/sync-scope.js`](../../js/background/sync-scope.js) | `KeepitSyncScope` | Internal unbound dataset/CAS/contexts, không runtime route/UI/Drive; [contract](../sync-scope.md). |
| [`js/background/storage-data.js`](../../js/background/storage-data.js) | `LHN_STORAGE_DATA` | Owner intent/replay storage học/yêu thích, [contract](storage-data.md), không Drive. |
| [`js/background/document-lifecycle.js`](../../js/background/document-lifecycle.js), [`js/dashboard/documents-store.js`](../../js/dashboard/documents-store.js) | `LHN_DOCUMENT_LIFECYCLE` / document journal | Local cross-DB saga, shared lock, durable replay, JSON Undo token; không Drive. |
| [`js/background/usage-limits.js`](../../js/background/usage-limits.js) | `LHN_USAGE_LIMITS.create` | Usage trial/key. |
| [`js/ask-ai/service.js`](../../js/ask-ai/service.js) | `handleAskAIMessage` | Message AI panel (xem Ask AI). |

## 3. Luồng chính

1. Chromium `importScripts` core, translate, annotations, usage, `ask-ai/providers.js`, `ask-ai/prompt-format.js`, `ask-ai/service.js`; Firefox nạp đúng danh sách đó qua `background.scripts`. `onInstalled` gọi `cleanupAskAIStorage`, `onStartup` gọi `clearExpiredAILinkPending`.
2. `onInstalled` dọn request AI hết hạn, khởi tạo usage, cấu hình DNR AI, đăng ký context menu và reset thống kê Dictation cũ; `onStartup` dọn request và cấu hình lại.
3. Router kiểm tra message theo thứ tự cố định; type trong `ASK_AI_MESSAGE_TYPES` được chuyển cho `handleAskAIMessage` tại đúng vị trí cũ, kết quả không xử lý thì đi tiếp.
4. Annotation messages (`ADD`, `UPDATE`, `DELETE`, `IMPORT`…) gọi `LHN_ANNOTATIONS` và phát `ANNOTATIONS_CHANGED`.
5. `FETCH_TTS_AUDIO` trả audio base64; Chromium thêm DNR 9001 đặt Referer cho Google TTS.

## 4. Hợp đồng và quy tắc cần giữ

-678: helper outbox → storage-data owner trước router; KEEPIT_LOCAL_DATA là runtime route riêng, không đưa vào DOM viewer callback. Sender exactDashboard hoặc content topframeHTTP(S) đúng extensionID; keys allowlist. Intent/source/catalog+outbox completion, queued WebLock và startup/onChanged recovery; pending diverged giữ candidate, nooverwrite. Settings không journal; [contract](storage-data.md).

-677: nạp `core/local-outbox.js` trước annotations ở cả importScripts/manifest. Annotations v2/Documents v5 thêm pending/state stores; source+marker atomic trong từng DB, saga675 vẫn liênDB nhiều transaction. Seed baseline không rewrite dữ liệu. Chỉ mục local unbound/coalesced, không payload/ACK/network; storage.local học/yêu thích chưa nối. Xem [local-outbox](local-outbox.md);106outbox/212lifecycle/108viewerHTTPchecks đạt, chưa native.

- 675: `documents-store.js`+`document-lifecycle.js` nạp sau annotations, trước router ở Chromium importScripts/Firefox background.scripts. `KEEPIT_DOCUMENT_LIFECYCLE` chỉ sender.id hiện tại + exact bundled Dashboard/Documents path/host/scheme, không nhận content/remote. Router auth673 đứng trước và giữ nguyên. Web Lock serialize lifecycle + annotation APIs; document write tx cũng chặn pending. DB4 thêm local `lifecycle` header/snapshot; prepare document+journal atomic, annotations tx riêng, finish ack. Recovery roll-forward idempotent khi worker nạp/annotation access, không giả atomic xuyên DB. Child ownership marker tách deletedAt riêng; raw helpers chỉ coordinator dùng, API thường chặn sửa/chuyển ownership/restore/purge dưới parenttrashed/purged. TTL6s/timer best-effort+lazy cleanup, header/revision local giữ lại; chưa full outbox/account fence/remote sync. WebLocks thiếu thì cross-DB từ chối nhưng notes/import local cơ bản giữ được nếu không pending. 212 HTTP/real IDB/locks/reload tests PASS0FAIL/errors[], chưa MV3 worker/native CSP/quota/Firefox/ảnh.

- 672: callback đúng owned tab/top-frame được kiểm URL/code trước khi `tabs.update` sang `pages/auth-completing.html` không query/hash. Guard bắt một lần; update thất bại báo authPopup, đóng window. Sau update mới đổi code/verify; ACK670 giữ nguyên. HTML/CSS/`js/pages/auth-completing.js` chỉ hiển thị, dùng settings/i18n/theme chung, không đọc callback/DB hay gửi auth/network; CSP connect-src none. Không website/DNS/config mới.

- 673: sau verified token/user/DB, login trả profile và finally đóng owned Google window, không completionId/completedPopup/ACK/fallback1.5s. Dashboard đã ẩn form ngay lúc click, không còn phối hợp hai cửa sổ. Focus API vẫn chỉ owned Dashboard; duplicate GOOGLE join flight để chặn popup trùng, UI673 disabled không gọi FOCUS. Cancel/error/timeout/logout vẫn dọn flow.

- 669: login nhận sender.tab.windowId từ runtime sender đã kiểm; đọc windows.get của cửa sổ đó, thiếu windowId thì getLastFocused normal. Tính left/top căn giữa, giữ tọa độ âm, thu nhỏ popup khi parent nhỏ hơn520×680. Bounds lỗi/không hợp lệ dùng vị trí mặc định để không chặn login. Sau await local bounds kiểm generation/settled trước create, tránh orphan khi logout. Không chờ crypto/network để mở.

- 668: Google mở `windows.create` popup520×680/about:blank trước crypto/network, `tabs.update` sang Supabase authorize. Thêm `webNavigation`; listener đăng ký đồng bộ (before/commit/error) và tabs.onUpdated, chỉ nhận tabId popup + top frame + hostname callback của ID hiện tại. Callback vẫn kiểm scheme/host/path/userinfo/fragment và code đơn trước token exchange. Không thay web/bridge hoặc load remote JS vào extension. Window/tab close, timeout5phút và logout hủy; final đóng đúng window và dọn timers. `windows.get` mỗi20s giữ worker Chrome110+ hoạt động trong lúc flow; worker restart/crash không khôi phục verifier, phải thử lại.

- Auth665–668: redirect lấy từ identity, phải đúng HTTPS root `<runtime.id>.chromiumapp.org/` và ID Chromium hợp lệ; không khóa ID cài đặt cũ. Supabase vẫn cần cho phép URL chính xác. Firefox auth chưa bật. Thêm quyền `identity`. `KEEPIT_AUTH_STATUS/GOOGLE/SIGN_OUT` chỉ từ đúng URL Dashboard của extension; không nhận từ content/URL giả. Không trả token qua message. PKCE verifier chỉ RAM; callback phải đúng scheme/host/path, không userinfo/fragment, đổi code rồi kiểm `/user` trước khi lưu. Supabase session ở DB riêng `KeepitAuth`, không browser.storage hay kho export. Refresh coalesced; generation + write queue ngăn đăng xuất rồi callback cũ hồi sinh phiên. Lỗi mạng giữ credentials để retry, không báo session hết hạn là đang đăng nhập. Không ghi raw exception/token vào log, không Drive/provider tokens.

- `onInstalled` thêm `arena.ai` một lần vào `lhnSettings.disabledWebsites` và đặt `lhnArenaDisabledSeeded`; giữ mục đã có, người dùng xóa sau đó không bị thêm lại.

- Event listener phải đăng ký đồng bộ khi worker nạp; `service.js` nạp trước `background.js` và chỉ dùng `CONFIG` lúc được gọi.
- Message AI không thêm `await` trước nhánh xử lý, để `sidePanel.open()` vẫn nằm trong user gesture.
- Không đọc page body/title/clipboard hoặc credential của trang web. Ngoại lệ Auth665 chỉ sở hữu Supabase session riêng và thêm quyền identity; không mở rộng DNR scope.
- ArrayBuffer không qua được message Chrome; giữ chuyển base64.

## 5. Kiểm tra và xác minh

- 673:456 Background VM/fake IndexedDB/mock assertions PASS: không ticket/timer/ACK, tự close sau verify, không close sớm khi user đang chờ, callback672/centering/duplicate/session/logout regressions.675 Dashboard HTTP/mock assertions PASS; chưa native Google/OS/ảnh extension.

- 672:460 Background VM/mock assertions PASS;272 local-page HTTP/mock assertions PASS (520×680/390×600/844×390 × en/vi/ko × light/dark), errors[]. Chưa native redirect/error-flash/OS/ảnh extension; cần người dùng kiểm đăng nhập thực.

- 670:386 service assertions VM/fake IndexedDB/mock APIs PASS, gồm delayed verification/ack ticket/wrong-sender/replay/fallback/focus/minimized/early focus và hồi quy669.122 HTTP Dashboard assertions PASS1512/390 sáng-tối/mock Background: form display:none trước ACK, busy click refocus, mở lại style bình thường, errors[]. Chưa extension670 thật/OS focus/timing/Google callback.

- 669:319 assertions VM/fake IndexedDB/mock APIs PASS, gồm bounds sender/fallback, centering, monitor tọa độ âm/lệch, parent nhỏ/invalid/missing và logout khi chờ bounds; chưa Chrome/Windows geometry thật.

- 668:230 assertions production auth trong VM/fake IndexedDB/mock windows/tabs/navigation/HTTP PASS; kiểm create trước crypto/mạng, callback filter, close/retry/timeout/duplicate/logout và session cũ. Chưa Chrome popup thật/Google callback/hardware timing; không dùng mock làm bằng chứng latency/UI.

- 666:111 assertions production auth qua VM/fake IndexedDB/mock identity+HTTP PASS, gồm ID cài mới và redirect độc hại. Chưa OAuth thật/unpacked; UI không đổi.

- Đã chạy (ngoài repo): VM nạp background theo manifest trước/sau khi tách Ask AI — cùng 11 listener, cùng kết quả router, `sidePanel.open` gọi đồng bộ.
- Đề xuất: QA Chromium/Firefox cho highlight/annotation, TTS, mở Dashboard và AI panel sau khi worker restart.
- v3.5.166: `OPEN_HOME` (thanh Keepit ☰ → Trang chủ): `tabs.update(sender.tab.id, {url})` với `about:home` (Firefox, có `runtime.getBrowserInfo`) hoặc `chrome://newtab/` (Chromium/Edge) → `{ok}`; không đọc/lưu/gửi dữ liệu.
