# Local outbox — chỉ mục thay đổi cục bộ

## 1. Mục đích và phạm vi

677 bắt đầu A0c: đánh dấu entity bẩn trong IndexedDB, chưa là engine đồng bộ. Phạm vi: annotation (nội dung và review lưu trong note), document metadata/file dependency, notes cũ và OCR đã lưu. Từ678, dữ liệu học/yêu thích storage.local có [owner adapter](storage-data.md) riêng; mọi settings/credentials/cache ngoài phạm vi. Không đổi giao diện, không transport hay cấp quyền Drive.

## 2. File chính và điểm vào

- `js/core/local-outbox.js:KeepitLocalOutbox`: `upgrade`, `stores`, `mark`, `seed`.
- `js/background/annotations.js`: transaction writer/migration/cursor/parent lifecycle.
- `js/dashboard/documents-store.js`: import/metadata/OCR/legacy notes và purge/Undo.
- Nạp helper trước annotations trong cả background importScripts và manifest.scripts; trước documents-store trong Dashboard/Documents HTML.

## 3. Luồng chính

Mỗi DB nguồn có thêm `keepit-sync-state` và `keepit-sync-outbox`, keyPath `key`, khóa entity `[entityType, entityId]`. Annotations v1→2; Documents v4→5. Upgrade seed marker cho dữ liệu cũ bằng cursor, không rewrite source/blob. Library chưa dùng không bị tạo/upgrade chỉ bởi recovery read. Purged document headers cũ được seed dấu xóa; không dựng bản ghi xóa từ snapshot thiếu.

Transaction nguồn mở cả hai store mới. Mọi write tương ứng gọi mark trong cùng transaction: lỗi nguồn hoặc journal đều abort tất cả. Mỗi entity có local revision tăng, opId mới, previousOpId và lastDeletedRevision. Nhiều mark cùng key trong một transaction dùng hàng đợi, không đọc revision cũ rồi ghi đè nhau. Outbox gộp thành một marker mới nhất; baseRevision giữ mốc local trước lần pending đầu. Đây không phải remote/base revision cho merge.

Soft-delete là upsert của record có deletedAt/parent marker; hard-delete để tombstone. Undo ghi upsert revision mới, giữ lastDeletedRevision. Replay annotation saga không đánh dấu lại khi source đã ở đúng trạng thái. Journal lifecycle675 vẫn điều phối hai DB riêng, không có transaction atomic xuyên DB.

## 4. Hợp đồng và quy tắc cần giữ

Marker chỉ có identity/parent/operation/revisions và timestamp chẩn đoán, không payload/file/cache/settings/token. File gốc vẫn ở files, OCR vẫn ở ocr; không nhân đôi binary. Translation cache và thumbnail-only patch không tạo marker. Timestamp không quyết định thắng thua.

Replica ID là UUID riêng từng DB, **không phải device/dataset/account identity toàn app**; accountId luôn null, chưa tự gán dữ liệu cho tài khoản đăng nhập. Tombstone không tự GC. Không có API ACK/drain/clear, không upload/pull/remote apply; không coi marker là immutable operation log hay snapshot khôi phục. Future sender phải recover saga và chụp source+revision cùng read transaction, lọc payload portable/cache/URL; cần thiết kế ACK có revision fence, field bases/conflicts và account binding trước khi bật mạng.679 có [guard nội bộ](../sync-scope.md) riêng; chưa caller/UI bind, không stamp hay sửa các marker accountnull hiện có. Không hydrate marker đang có lifecycle pending.

## 5. Kiểm tra và xác minh

QA677 ngoài source:106 outbox checks,212 lifecycle regression,108 full Dashboard/PDF viewer checks trên HTTP+real IndexedDB/Web Locks, browser API/protocol/top-frame adapters. Outbox có old DB migration,1200row seed/upgrade abort+retry, source/outbox abort, coalescing/duplicate key/concurrent writes, purge/Undo/OCR/cache exclusion, actual context reload và second context. Settings mock nguyên vẹn. Viewer1512/390 sáng-tối qua nút app, open/Back/route/Settings/bar/errors[] đạt; không phải ảnh extension unpacked/CSP/worker/Firefox/profile/hiệu năng/quota. Không dùng các số này để tuyên bố hoàn tất pha A hoặc đồng bộ toàn bộ.
