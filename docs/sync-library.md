# Nhận vào thư viện — Hướng dẫn kỹ thuật

## 1. Mục đích và phạm vi

682 nối replica với nguồn qua API nội bộ;683 thêm nhận Trash/Restore/purge/Undo theo nhóm tài liệu. Caller Drive687 ở [drive-sync](drive-sync.md); library không giữ token/network hoặc scheduler. Toàn lộ trình đã được cho làm nhưng chưa hoàn tất; nghiệm thu native và hai thiết bị còn mở.

## 2. File chính và điểm vào

| File | Điểm vào/symbol | Vai trò |
|---|---|---|
| `js/background/sync-library.js` | `KeepitSyncLibrary` | capture/receive/export/recover/state/resolve/close. |
| `js/background/sync-sources.js` | `withSources/commitFamily` | Snapshot, preflight, group source plan. |
| `js/core/sync-native.js` | `KeepitSyncNative` | IDs/fields/lists và owned URL máy nhận. |
| `js/dashboard/documents-store.js` | `lifecycle.prepareIncoming/finish` | Documents plan+pending journal atomic, DB6. |
| `js/background/document-lifecycle.js` | `applyIncoming/recover` | Dùng coordinator/saga hiện có, không engine thứ hai. |
| `js/background/annotations.js` | `_documents.apply` | Annotation phase CAS/idempotent checkpoints. |
| `js/core/local-outbox.js`, `js/background/storage-data.js` | `receive`, withSync capability | Native revision/checkpoint và learning intent. |

## 3. Luồng chính

1. Context bind/current qua scope679. Global library lock→storage owner lock→lifecycle lock; init/migrate owners ngoài locks. Không tự nhận/chuyển account.
2. Capture local thành events durable với native opId/revision/replica và parents từ checkpoint đã áp dụng. Sửa khi conflict nối nhánh local, không lấy remote head làm base hoặc resolve ngầm.
3. Inbox kiểm schema/hash/binary/base. Group gồm parent và mọi child projection/native member; có conflict thì giữ nguyên toàn nhóm local, kể cả parent/OCR clean. Thiếu parent/child hoặc marker không nhất quán thì block.
4. Clean group tạo native targets: annotation marker parentTrash phải khớp parent, giữ deletedAt/review riêng của note, OCR/legacy notes/file không mất khi Trash. Owned URL dùng sourceKey máy nhận. Document deletedAt:null khi Restore được schema chấp nhận.
5. Transaction Documents ghi source/file/notes/OCR/checkpoints + journal pending; annotation transaction compare-before/checkpoint CAS hoặc nhận biết target đã áp dụng; finish chuyển done và bỏ payload replay. Cùng coordinator recovery khi load/annotation access; không transaction xuyên DB.
6. Native Undo vẫn TTL6s/add-only. Incoming có thay đổi thực được chấp nhận thay opId header nên token cũ vô hiệu; không mang token/TTL sang máy khác. Restore nhân quả lấy binary từ replica, giữ field riêng máy từ snapshot Undo còn tồn tại nhưng chỉ với record được yêu cầu rõ ràng. Không hồi sinh note xóa riêng.
7. Learning/favorites vẫn owner intent/replay; ordinary annotations không sở hữu document vẫn commit từng entity. Retry/recover tiếp từ replica và checkpoints, không cần gói RAM cũ.

## 4. Hợp đồng và quy tắc cần giữ

- Documents nâng DB5→6 để fence coordinator cũ trước protocol journal mới; không thêm store/reseed/rewrite source. Annotations2/storage1 không đổi. Không hạ bản khi còn pending; kiểm migration giữ blob/revision/Undo.
- STATE checkpoint `$incoming` chứa scope/library/heads/portable JSON, không binary/token/settings. Incoming đổi source tăng revision, không tạo echo; local event bị thay pending đã bền trong replica, không cloud ACK. Không-change/duplicate chỉ cập nhật checkpoint, không hủy Undo hợp lệ.
- Sau prepare commit, replay hoàn tất plan đã nhận dù logout, không nhận request mới hoặc đổi account. Guard context trước commit không là auth-source transaction chung. Journal lưu raw annotation before/target tạm; raw writer diverged thì fail closed, không overwrite.
- Inbox chỉ cho giữ lịch sử delete/edit có parent/file đã xác minh; không cho áp orphan. Conflict một child fence cả family tới khi mọi conflict được giải quyết. `resolve` đòi exact heads; chưa conflict UI.
- Invalid sourceKey/webhash alias/untracked/unsupported/thiếu phụ thuộc vẫn block và giữ candidate. Chưa mọi migration hoặc trường hợp parent bị xóa local khi child remote chưa từng apply. Favorites không cap loại dữ liệu; unknown/cache native fields không export.
- Bounds681:1000events/8MiB JSON/128MiB files/64MiB file/10000receipts/depth256/heads64; fail closed. Chưa delta/compaction/GC/streaming/quota benchmark. Hash không sender authentication; raw/noncooperative writers còn giới hạn.

## 5. Kiểm tra và xác minh

QA683 ngoài source: production modules/schema thật, real IDB/WebLocks/page reload, browser/auth/storage mocks trên HTTP. Family tests gồm migration5→6, Trash/Restore/local Undo/remote restore, nhiều child conflicts, private fields, token supersession và faults prepare/annotations/finish. Errors được giữ qua reload, không chỉ kiểm trang cuối. Kết quả/regressions tại PROJECT/release-validation.

Chưa unpacked/MV3 termination/Firefox/ảnh1512/390/crop4×/hai thiết bị/Drive; HTTP không thay nghiệm thu native. Chưa UI/caller/transport.
