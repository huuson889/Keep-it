# Nhận vào thư viện — Hướng dẫn kỹ thuật

## 1. Mục đích và phạm vi

682 nối replica681 với kho nguồn thật bằng API nội bộ gọi rõ ràng. Không production caller/runtime route, UI mới, tự bind/adopt tài khoản, lịch gửi hoặc mạng. Toàn lộ trình đã được user cho làm; bản này chỉ hoàn thành chặng adapter nguồn, chưa hoàn thành đồng bộ Drive.

## 2. File chính và điểm vào

| File | Điểm vào/symbol | Vai trò |
|---|---|---|
| `js/background/sync-library.js` | `KeepitSyncLibrary.open(context)` | capture/receive/export/recover/state/resolve/close. |
| `js/background/sync-sources.js` | `KeepitSyncSources.withSources` | Snapshot, guard và commit vào DB nguồn. |
| `js/core/sync-native.js` | `KeepitSyncNative` | Portable/native IDs, fields, lists và URL tài liệu. |
| `js/core/local-outbox.js` | `receive` | Source-state/checkpoint CAS trong transaction caller. |
| `js/background/storage-data.js` | `withSync` callback capability | Incoming intent/replay/catalog học/yêu thích. |

## 3. Luồng chính

1. Context phải bind/current qua scope679. `open` chỉ mở replica `library`; thao tác dùng global library WebLock, storage owner lock rồi document lifecycle lock. Khởi tạo/migrate qua owners trước lock, không đổi schema nguồn.
2. Snapshot source+state/checkpoint; project/hash binary, phát hiện alias/untracked/foreign checkpoint. Capture thay đổi local thành causal events với opId/replica/revision nguồn, parents từ checkpoint đã áp dụng, không lấy head remote mới làm base giả.
3. Events local bền trong replica trước cập nhật checkpoint capture. Receive kiểm schema/hash/binary/base qua681. Local edit khi đang conflict tạo nhánh mới nối nhánh local trước, không resolve ngầm.
4. Projection clean mới được áp dụng: child-delete trước parent-delete; parent-upsert trước child-upsert. Source+revision+checkpoint IDB cùng transaction; giữ unknown/device-only fields, dựng annotation URL theo installation/sourceKey của máy nhận. Blob được kiểm lại.
5. Storage dùng owner intent durable, compare before/target, catalog/checkpoint completion cùng IDB transaction. Auth đổi trước apply thì quarantine, không ghi source; nếu source đã là target có thể finish metadata. Divergence giữ candidate, không overwrite.
6. Retry/recover đọc replica bền và checkpoint nguồn; không cần gói RAM cũ. `resolve(key,record,expectedHeads,context)` đòi conflict thực và exact heads, ghi resolution event trước apply. Chưa conflict UI.

## 4. Hợp đồng và quy tắc cần giữ

- Checkpoint `['$incoming',type,nativeId]` chứa scope/library/heads/portable record trong STATE cũ; thêm bản JSON base, không Blob/token/settings. Chỉ một library binding, checkpoint khác account/dataset bị từ chối, không partition/ẩn/đổi chủ dữ liệu.
- Capture không thay source/revision/pending. Incoming làm đổi source thì tăng native revision và xóa pending cũ chỉ sau khi local events đã bền trong replica. Đây không là cloud ACK: history đầy đủ vẫn được export. Incoming mới không tạo pending/echo; local edit sau nhận vẫn được capture.
- Favorites cập nhật đúng member, không thay cả tập hoặc áp cap loại dữ liệu. Web URL portable→native hash32 giữ tương thích app; collision/alias block thay vì overwrite. Thumbnail/cache/unknown native fields giữ khi update, không export.
- Remote document Trash/Undo transitions, parent trashed/ownership, invalid sourceKey, thiếu children hoặc unsupported source bị chặn, candidate còn trong replica. Hard purge đủ children và causal restore an toàn có native lifecycle header. Chưa thay toàn bộ coordinator675 hoặc giải quyết mọi legacy case.
- Không transaction xuyên DB/storage/auth; có thể apply một phần rồi tiếp tục. Lỗi nguồn dừng hoặc trả blocked, không báo mọi mục hoàn tất. Noncooperative/raw writers còn giới hạn. Owner intent cũ có thể quarantine khi auth hết hạn; retry context hợp lệ mới xét lại.
- Thừa hưởng giới hạn681:1000events/8MiB JSON/128MiB files/64MiB file/10000receipts/depth256/heads64. Snapshot/hash toàn kho vào RAM, chưa delta/compaction/GC/streaming/quota benchmark. Hash không sender authentication.

## 5. Kiểm tra và xác minh

QA ngoài source `qa-keepit-682`: modules thật, DB/schema nguồn thật, WebLocks/reload/second handle; browser/storage/auth giả lập trên HTTP. Số cuối tại PROJECT/release-validation. Có merge/conflict/delete/resolve/restore,9entity kinds, file/OCR/owned URL, aliases, source/checkpoint abort, storage replay/auth quarantine và chống echo.

Chưa unpacked extension/MV3 termination/Firefox/ảnh1512/390/crop4×/hai thiết bị/Drive. Chưa UI/account opt-in/caller/transport. Không dùng HTTP thay nghiệm thu native hoặc dùng kết nối Drive trong chat làm quyền extension.
