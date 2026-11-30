# Google Drive thủ công — hướng dẫn kỹ thuật687

## 1. Phạm vi

Nút thật trong Settings dùng OAuth Google/Supabase hiện có và Drive REST; không dùng connector chat. Không tự đồng bộ. Settings/auth/cache/drafts không vào payload. Tệp gốc mặc định tắt: chỉ web annotations, favorites, learning; bật mới gửi/nhận toàn nhóm Documents/OCR/notes/file. Chưa metadata-only/lazy-download. Gói cũ có thể phải tải cả binary dù phía nhận tắt files.

## 2. Điểm vào

| File | Vai trò |
|---|---|
| `js/background/auth.js` | PKCE popup riêng xin appData scope; xác minh cùng Supabase ID và email Drive; credential owner. |
| `js/background/drive-sync.js` | Dashboard-only PREPARE/RUN/CANCEL, REST, immutable bundle. |
| `js/dashboard/drive-sync.js` | Controller card/dialog cũ, consent riêng kết nối/merge, status/error. |
| `js/background/sync-scope.js` | Proposal targetDatasetId chỉ khi unbound; confirm CAS, không đổi owner. |
| `js/background/sync-library.js` | Causal source capture/receive/export và family lifecycle hiện có. |

Load transport sau library, controller trước settings-ui; cả service worker/Firefox scripts. Nhãn chỉ `languages.js`, en/vi/ko; không CSS/permission/key/DB version mới.

## 3. Luồng và định dạng

Connect yêu cầu Keepit login trước, xin riêng `drive.appdata` qua Supabase provider đã cấu hình; không upload/bind. Token Google chỉ trong `KeepitAuth/credentials/drive`, không trả UI, không storage.local/export; không giữ provider refresh token. Hạn bảo thủ50phút, hết hạn/401/403 yêu cầu reconnect; disconnect xóa token, không thu hồi Google consent hoặc xóa data. Logout xóa token và invalidate context; login không tự gán owner.

PREPARE list appData metadata, kiểm owner trước network, kiểm dataset, tạo nonce/proposal RAM≤5phút. UI giải thích phạm vi/tài khoản/adoption/xóa/giữ conflicts; Cancel không ghi library. RUN list lại, tải/check envelopes rồi mới confirm unbound/capture context và receive. Hai máy fresh dùng dataset UUID suy ra từ account; máy unbound chọn dataset cloud duy nhất; nhiều/different dataset failclosed. Không rebind library đã có chủ.

Drive giữ file bất biến `keepit-<packetId>.bin`, appProperties đánh dấu protocol/account/dataset/packetId/contentHash; chỉ GET và POST, không PATCH/DELETE. Bốn byte big-endian header-length + JSON `{schema:1,packet,files:[{sha256,bytes}]}` + các Blob nối tiếp. Inbox schema2 kiểm DAG/hash/binary. Bản lọc files-off giữ toàn lịch sử từng entity thường và rehash packet; không gửi từng mảnh document family.

Mỗi lượt pull snapshots, capture local trước receive, export union, upload nếu packet chưa có. Gửi đồng thời không ghi đè snapshot của nhau; mất response có thể tạo bản trùng vô hại. Thay đổi phát sinh sau capture chờ lượt sau. Conflicts/candidates durable, cả family bị giữ; status không báo clean success khi còn blocked. Không ACK giả theo timestamp; không sửa marker nguồn bằng Drive response.

## 4. Cấu hình và giới hạn

Cùng Google Cloud project của provider Supabase: bật Google Drive API, khai báo scope appData, test-user/audience và callback/redirect hiện có. Không cần client secret mới trong extension. Chưa kiểm cấu hình thực của project từ workspace.

Giới hạn nền hiện tại:1000events/8MiB JSON/128MiB files mỗi library; bundle≤138MiB/header≤9MiB; mỗi lượt≤256packets/512MiB, request90s. Export toàn DAG, chưa compaction/delta/chunk/cleanup; snapshots tăng quota. Bound/error giữ data, không reset tự động. Nhận một phần rồi lỗi không rollback toàn lượt; retry idempotent. Abort khi auth đổi là best-effort, không thể thu hồi byte server đã nhận. Không E2EE/khôi phục-version UI. Không hứa production-scale hoặc native Firefox/mobile OAuth.

## 5. Xác minh

QA687 ngoài source: production Auth/scope/library/transport với IDB/WebLocks thật, hai HTTP origins riêng và OAuth/Drive REST giả lập; controller với DOM/CSS app hiện có. Kết quả cuối trong PROJECT. Chưa dùng tài khoản Google thật, native MV3 termination, extension screenshots1512/390 sáng-tối/crop4×, hai thiết bị thật, quota/latency thực. Không coi HTTP/mock là native acceptance.
