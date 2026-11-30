# Storage learning data — owner và intent local

## 1. Mục đích và phạm vi

678 nối dữ liệu học/yêu thích trong storage.local vào sổ pending local. Allowlist đúng ba key `lhnFavorites`, `lhnFavoriteNotes`, `lhnFavoriteVideos`, key `dictation:session-index:v1` và lesson `dictation:<sourceId>` theo pattern nguồn hiện có. Không settings, favorite voices, theme, shortcut, auth, cache hay UI state. Không đổi UI/Drive/OAuth.

## 2. File chính và điểm vào

- `js/core/local-data.js:LHN_LOCAL_DATA`: client `ready/get/set/remove` qua runtime `KEEPIT_LOCAL_DATA`. Writer truyền snapshot trước sửa làm base local; không fallback ghi thẳng khi lỗi.
- `js/background/storage-data.js:LHN_STORAGE_DATA`: owner/queue/Web Lock; module-load recovery, `handle/recover/set/withSync` (set/withSync dùng nội bộ Background).
- Dashboard favorite/import/lesson migration/Trash và Overlay heart/Study save/web metadata dùng client; Background wrong-word migration gọi owner trực tiếp.
- DB riêng `keepit-storage-data` v1: intents/catalog/receipts/conflicts và hai store của [local-outbox](local-outbox.md). DB nguồn annotations2/Documents5 không đổi.

## 3. Luồng chính

Owner serialize: recover pending → reconcile cần thiết → kiểm base/diff → ghi intent durable → apply storage.local → commit catalog hashes + marker/revision + receipt và xóa intent trong cùng IDB transaction. Nếu chuẩn bị thất bại không ghi source; source/finish lỗi để intent replay. Không giả storage.local và IDB atomic.

Favorites diff theo ID từng mục (page URL/note UUID/video ID hoặc URL media); thay đổi độc lập từ hai tab không thay cả mảng của nhau. Session index diff theo session ID; chỉ purge rõ ràng mới tạo delete marker. Omission do giới hạn500 không là lệnh xóa lesson. Lesson áp dụng diff field cấp trên cùng với base check; cùng field khác base thì từ chối, không chọn đồng hồ máy. Chưa merge field từ xa/nested score maps.

Baseline đọc source khi owner khởi động, chỉ lưu catalog identity/hash và marker; không rewrite source. `getKeys` lấy riêng allowlist; browser cũ không có API đó dùng get(null) để tìm key rồi bỏ ngay non-learning values, không journal chúng. onChanged chỉ bổ trợ, gom key bẩn; mỗi thao tác không quét/hash lại toàn kho. Startup/recovery explicit có full reconciliation. Journalready lỗi chỉ warn ở bước load Dashboard để giữ readonlyUI; các writer vẫn failclosed.

## 4. Hợp đồng và quy tắc cần giữ

Intent giữ tạm đúng source trước/sau để retry; hoàn tất thì xóa payload. Catalog giữ SHA-256/identity; từ680 có URLhint địnhdanh web ở catalog/marker để tombstone mới còn nguồn portable, không nội dung lesson/settings. Pending outbox không chứa nội dung. Replay kiểm source còn bằng before hoặc target; nếu bị sửa xen, giữ candidate ở conflicts, không đè dữ liệu mới, trả lỗi và giải phóng pending slot. Stale-base candidate cũng được giữ local; **chưa có UI chọn/giải quyết conflict**, không quảng bá đã tự hòa giải. Conflict payload không tự GC.

Receipt gần nhất256 operation ID/hash chống retry phản hồi thất lạc; không là dedupe vô hạn hay giao thức ACK remote. Replica DB riêng/account null; chưa account/dataset fence, portable payload/base field hashes/remote apply/transport. Mọi settings tiếp tục dùng storage.local gốc, ngoài journal. Cần đi qua owner cho mọi writer mới; không monkeypatch browser.storage. Source thay đổi trực tiếp bởi phiên cũ có reconciliation bổ trợ nhưng không hứa atomic trước writer không hợp tác.

Lesson và index còn hai intent riêng; Dashboard có reconciliation cũ từ lesson. Trash Dictation hiện purge index, không tự đổi thành purge lesson; đường Speaking/optimistic Trash lỗi còn ngoài vòng này. Web source hash32bit/URL identity và remote conflict vẫn cần thiết kế trước sync. [Pending notes](../pending-notes.md).

680: `withSync` recover/fullreconcile dưới cùng queue/WebLock trước snapshot/ACK; không mở route cho callback. [Portable batch](../sync-batch.md) dùng allowlist để đọc key học được chọn, không settings. Tombstone web cũ thiếuURL vẫn bị block, không bịa nguồn.

## 5. Kiểm tra và xác minh

QA678:136 storage checks,106 outbox regression,212 lifecycle regression,134 full Dashboard/PDF/favorite-button checks trên HTTP, real IDB/Web Locks và mocked storage/runtime. Storage mock bền qua reload, fault prepare/source/finish/partial/remove, divergent replay/stale bases/idempotency/cap/null/settings guard; exact Overlay heart và Study save bodies với bridge tổng hợp. UI1512/390 sáng/tối qua nút app, errors[]; source geometry/bar/header/route/Settings và favorite source+tombstones. Chưa native Chrome storage/worker/Firefox/CSP/quota/performance/profile/ảnh/crop4×/YouTube Nói-Chép thực; không coi fixture là nghiệm thu thiết bị hoặc đồng bộ Drive.
