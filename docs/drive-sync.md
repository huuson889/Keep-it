# Google Drive sync — hướng dẫn kỹ thuật705

## 1. Phạm vi

Settings→Đồng bộ dưới Tài khoản dùng Google/Supabase+Drive REST. Manual giữ nguyên; auto698 là trial mặc định OFF/từng máy, giữ backend owner/merge guards. Tệp gốc OFF vẫn truyền metadata, OCR đã lưu, notes/highlights, progress/lifecycle/web/favorites/learning; chỉ bỏ binary. Thiếu original giữ cả family chờ, không tạo Blob giả/orphan. Settings/auth/cache/drafts/auto-config/cache ảnh local; thumbnail URL portable.

## 2. Điểm vào

| File | Vai trò |
|---|---|
| `background/auth.js` | Identity+appData một OAuth, atomic credentials, token không qua UI. |
| `background/drive-sync.js` | Manual PREPARE/RUN/CANCEL/ATTACH; internal automatic dùng cùng transport/busy gate. |
| `background/drive-auto-sync.js` | Alarms, grant local, batching/retry/pause; không OAuth/implicit consent. |
| `dashboard/drive-sync.js` | Card/direct-sync/manual progress và toggle/status auto qua messages/storage events. |
| `core/local-outbox.js` | DIRTY không payload sau transaction complete, không phát khi abort; scheduling lỗi không ảnh hưởng commit. |
| `background/sync-library.js` | Capture/receive/export/recover/family waiting/conflict. |

Đường dẫn trong bảng thuộc `js/`; nhãn chỉ `languages.js`, thêm permission `alarms`. Cùng module/order qua Chromium importScripts và Firefox background.scripts; chưa nghiệm thu Firefox Auth.

## 3. Luồng và định dạng

691: identity+drive.appdata một lượt, verified email/appData trước atomic credentials. Sign-in không bind/upload; logout/disconnect guards giữ. 700 xin access_type=offline, giữ provider refresh nếu có trong KeepitAuth/drive. Gần hết hạn gọi authenticated same-project Edge Function, verify email/appData lại, save với epoch/generation fence/singleflight; không client secret trong extension. Same-account login giữ refresh cũ nếu Google không cấp mới. Cần [triển khai riêng](supabase/DRIVE_REFRESH.md); chưa deploy/grant vẫn reconnect, không gia hạn giả. Đăng xuất không xóa library/remote.

Manual PREPARE kiểm local owner trước network, list namespace, dataset+nonce≤5phút. Adoption unbound hoặc originals ON chưa duyệt cho account/dataset/epoch vẫn đòi RUN confirmed:true ở backend. UI703 coi click Sync now/bật Auto là chấp thuận, chuyển thẳng PREPARE→RUN không mở hộp Đồng bộ ngay; không tự chạy lúc login/mở card. ON thành công mới lưu `keepitDriveFilesConsent` local. RUN kiểm lại nonce/account/scope/list, verify envelopes trước adoption/apply. Fresh cùng deterministic dataset; nhiều dataset/sai chủ failclosed.694 lọc accountId ở cả hai list (escape quote/backslash); response/body owner fences vẫn giữ. Không sửa/nhận/gán lại gói thiếu/khác owner.

Auto: `keepitDriveAutoV1` lưu schema/enabled/accountId/datasetId/datasetEpoch; `keepitDriveAutoStateV1` lưu mode/error/sequence/dirtyAt/nextAt/failures/completedAt. AUTO_STATUS/SET chỉ Dashboard đúng sender; DIRTY Dashboard/Documents hoặc internal. SET cần bound/current identity/Drive access/matching originals approval. UI tái dùng setAutomatic: driveConsent→execute/PREPARE→RUN→SET lại nếu sạch; lỗi/review giữOFF. autoRequested704 hiển thịON/OFF ngay, giữ qua progress/storage, finally/auth-change xóa pending.

705 đổi originals khi AutoON: UI giữ intentON/khóa controls→SET(false,waitForIdle:true)→lưu preference→setAutomatic(true). Handler đợi flight cũ sau setEnabled(false), ngoài serial queue để flight cleanup không deadlock. Hủy old grant trước đổi preference; backend không tự duyệt originals trong alarm. Approval thiếu chạy execute không dialog, thành công mới resume; lỗi giữOFF/lựa chọn đã lưu, storage lỗi trả lựa chọn trước. AutoOFF chỉ lưu preference, khôngtransfer. Không OAuth/đổi owner/guard bypass.

DIRTY gom30giây, tối đa120giây từ edit đầu; sau upload tự động có minimum gap120giây để giảm số gói mới; sequence giữ edit trong lượt để lên lượt tiếp. FOREGROUND từ Dashboard/Documents visible+focused kiểm trên mở/quay lại và heartbeat30s. Scheduler rate-limit bền theo lastAttemptAt/completedAt30s, chỉ accelerate clean scheduled; không dirty/retry/pause/initial enable hoặc thêm consent. Alarm periodic2phút nền/dự phòng missed wake. One-shot theo deadline bền vững; mọi worker load/startup dựng lại missing alarms, không mở network ngay.701 rút deadline poll sạch cũ còn tối đa2phút; giữ nguyên dirty/retry deadlines. Thời gian thực do browser/sleep quyết định, đóng browser không chạy. Chỉ một flight scheduler và busy gate transport, giữ gate xuyên prepare+run; proposal manual chưa hết hạn được ưu tiên. Auto chỉ bound, requiresConsent=false, RUN confirmed:false, không auto adopt/duyệt originals.

Mạng/rate retry1/2/4/8/16/32/60phút, tối đa60; edit không rút ngắn backoff. Busy đợi60giây. Lỗi access/owner/format/dataset/quota/limit/consent hoặc conflict/blocked pause, xóa alarms; sửa bằng manual rồi off/on để resume. Missing originals không tự biến thành consent. Config/files changes invalidates active guard; fence abort request và checks trước bước tiếp. Tắt/đăng xuất/ngắt kết nối dừng lịch; đã commit giữ nguyên, không whole-run rollback. Không background OAuth hoặc tự xin quyền mới.

692: immutable GET/POST appData, không patch/delete. Envelope4byte big-endian header-length+JSON `{schema:3,packet,files,requires}`+Blob, packet/event schema2. `requires` là contentHash DAG leaves; topo trước receive, missing/cycle failclosed. Đọc envelope1/2 cũ,691 không đọcschema3. Checkpoint `drive-transport-v1` replica meta v1≤256entries theo scope, ghi sau commit/POST; revision-CAS. Skip khi hash/packetId/bytes+version/md5 khớp, ON đòi đủ local binary. Không fingerprint hoặc đổi thì tải+verify. Listing hiện hành quyết định coverage, mất cloud packet thì republish an toàn.

Delta chỉ events/binary mới; hydrate document event/descriptor. Không-change không upload. 700 exchange(packets) capture/receive/apply/export cùng source snapshot/locks; checkpoint sau commit; retry/restart idempotent. ATTACH chỉ Dashboard/Documents/documentId hợp lệ, bound/current, local-only replay; không OAuth/network/upload, lỗi không undo import. Original exact-hash mới attach; repair689 giữ genuine conflicts, không xóa history. [Library](sync-library.md).

699 UI chọn latest manual/auto completedAt, bảo vệ stale fetch bằng autoRevision; running/retry/paused/dirty/waiting không bị success cũ che. Dot semantic ok xanh, attention/busy vàng, lỗi đỏ, neutral xám; palette chung sáng-tối.703 bỏ riêng hộp xác nhận sync, giữ Connect/Disconnect và Google OAuth, không đổi transport/guards.

## 4. Giới hạn

1000events/8MiB JSON/128MiB originals,64MiB/file; envelope≤138MiB/header≤9MiB,≤256remote packets/512MiB/lượt, request90s. Source snapshot chỉ một lần/lượt Drive, Blob hash WeakMap theo đúng Blob bất biến; thay Blob vẫn hash lại, không cache theo ID/size. Tránh một export lặp khi không hydrate. Vẫn full-history RAM, có thể chạm cap: pause chứ không compaction/cleanup. Gap upload chỉ giảm phát sinh, không giảm số gói đã có. Chưa chunk/full conflict UI/E2EE/account partition/subscription. OFF vẫn tải mixed envelope mới để đọc metadata. PREPARE/RUN list riêng để race-check. Keepalive chỉ trong transfer, không giữ worker chạy liên tục. Giữ backup riêng.

## 5. Xác minh

Giới thiệu→Xuất log format2/appVersion/ring200, không clear. Drive PREPARE/RUN stage/reason/outcome/HTTP/counters/timing, thêm boolean automatic698; scheduler preflight lỗi cũng log an toàn. Không token/email/ID/hash/content/URL/stack. Sanitizer kép; logger lỗi không đổi outcome.693 owner-mismatch và694 query filter giữ tại history.

QA698: VM clock/alarms scheduler; production transport/auth/IDB/WebLocks trên hai HTTP origins+mock REST; UI1512/390 sáng-tối en/vi/ko; fault/retry/reload/concurrent conflicts/consent/account fences và manual regressions tại PROJECT. Chưa native unpacked/Google/MV3/Firefox/ảnh/crop4×; simulated alarm deadlines không chứng minh chạy đúng giờ trên browser thật. User xác nhận manual694/auto698/UI699 cơ bản.700 cần nghiệm thu Google refresh sau deploy, active/sleep timing và native regression; mocks không thay deploy.
