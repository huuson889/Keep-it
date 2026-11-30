# Google Drive thủ công — hướng dẫn kỹ thuật691

## 1. Phạm vi

Settings dùng OAuth Google/Supabase và Drive REST hiện có; không connector chat/autosync. Tệp gốc OFF vẫn truyền metadata, OCR đã lưu, notes/highlights, vị trí đọc, lifecycle cùng web/favorites/learning; chỉ bỏ binary. Máy thiếu tệp giữ cả family chờ. Không tạo Blob giả/orphan native. Settings/auth/cache/drafts luôn local. Sync thumbnail chỉ URL HTTP(S) không credential, không binary cache. Notes lấy cache local; thiếu ảnh gửi `KEEPIT_DOCUMENTS_THUMBNAILS` tới iframe đã warm-up. Iframe kiểm parent/origin, đợi boot, dùng queue renderer cũ tuần tự/no-password; `Store.patch` thumbnail-only không đánh outbox. Broadcast cập nhật card tại chỗ, giữ selection/scroll. Thiếu original giữ fallback, có file sau notify sẽ thử lại; không mở viewer hay thêm engine.

## 2. Điểm vào

| File | Vai trò |
|---|---|
| `js/background/auth.js` | OAuth identity+appData một lượt, atomic credentials, cùng SupabaseID/email. |
| `js/background/drive-sync.js` | PREPARE/RUN/CANCEL Dashboard-only, immutable REST; ATTACH local-only. |
| `js/dashboard/drive-sync.js` | Card/dialog cũ, consent, status và progress có requestId/sequence. |
| `js/background/sync-library.js` | Capture/receive/export/recover, family waiting/conflict. |
| `js/dashboard/documents-store.js` | Import commit/notify rồi gọi ATTACH ngoài source lock. |

Không đổi permissions/key/DB version. Nhãn en/vi/ko chỉ `languages.js`; CSS chỉ animation progress/reduced-motion.

## 3. Luồng và định dạng

691 login/signup luôn xin `openid email profile drive.appdata` cùng lượt, không checkbox. Verify `/user`, email Drive và GET appData giới hạn1ID trước atomic session+Drive records trong KeepitAuth. Thiếu/deny scope hoặc lỗi storage không để nửa login. Generation/driveStamp chặn callback sau logout/disconnect. AUTH_CHANGED chỉ phát sau commit để card tự chuyển Sync now. Không bind/upload; reconnect cho phiên cũ/hết hạn giữ kiểm cùng tài khoản. Token local50phút, không provider refresh; logout/disconnect không xóa library/remote.

PREPARE kiểm owner trước network, list namespace, đề xuất dataset+nonce≤5phút. 690 trả `requiresConsent`: unbound adoption hoặc originals ON chưa duyệt cho account/dataset/epoch hiện tại. Bound metadata chạy thẳng; client cũ thiếu cờ vẫn hỏi. RUN đòi `confirmed:true` khi cần; Cancel không ghi library. Thành công ON mới lưu `keepitDriveFilesConsent` local, không sync; lỗi lưu chỉ hỏi lại. Nonce/account/scope luôn kiểm lại. RUN list lại, tải/kiểm envelopes trước adoption, rồi capture/receive/export. Hai máy fresh cùng deterministic dataset; cloud nhiều dataset hoặc bound khác chủ failclosed.

appData file bất biến `keepit-<packetId>.bin`, appProperties protocol/account/dataset/packetId/contentHash; chỉ GET/POST. Bốn byte big-endian header-length + JSON `{schema:2,packet,files:[{sha256,bytes}]}` + Blob nối tiếp. Packet schema2 chứa TOÀN events/descriptors, envelope có thể thiếu binary. Schema1 cũ vẫn đòi đủ binary. Kiểm envelope hash/size, từng binary hash kể cả OFF; inbox kiểm canonical/schema/DAG/base/scope. OFF bỏ binary khi áp dụng/xuất, không lọc document events.

Dedup remote/upload theo contentHash, không packetId: cùng metadata có thể được bổ sung binary sau. Pull/capture/export union không overwrite remote. Receive một phần rồi lỗi không rollback toàn lượt; retry idempotent. Conflicts/blocked và waiting báo riêng.

Sau import đúng hash, ATTACH chỉ sender extension Dashboard/Documents + documentId hợp lệ, bound/current scope; recover đã-consent, không OAuth/network/upload. Warnings chỉ tính imported family; lỗi không undo file đã lưu. Khác bytes cùng tên không attach. Existing exact file được hydrate tại manual receive.689 bổ sung causal repair cho independent DOCX import khác layout và cached conflict cũ; manual sync thử lại không cần reimport/bật originals. Không xóa history hoặc ghi đè conflict thật; [library](sync-library.md). Merge không bỏ xung đột người dùng; xem [inbox](sync-inbox.md).

Progress thực: checking → downloading gói n/N → merging n/N → preparing → uploading. Tổng chưa biết dùng indeterminate; không giả byte%, speed hoặc overall%. RequestId/sequence/sender guard bỏ stale progress; hoàn tất/lỗi/auth change ẩn track.

## 4. Giới hạn

1000events/8MiB JSON/128MiB files/library,64MiB/file; bundle≤138MiB/header≤9MiB;≤256packets/512MiB/lượt, request90s. Toàn DAG/snapshots tích lũy; chưa delta/chunk/compaction/cleanup/full conflict UI/E2EE. OFF vẫn tải cả legacy/full envelope để đọc metadata, chưa selective download. Hash toàn RAM, chưa benchmark scale/latency/quota. MV3 keepalive chỉ khi manual request đang chạy; không scheduler.

## 5. Xác minh

User xác nhận690 OK; không yêu cầu cấu hình lại. QA691 kiểm combined OAuth, partial grant, atomic rollback/restart, account switch và logout/disconnect race bằng production auth/IDB cùng Dashboard HTTP1512/390 sáng-tối, provider/runtime/REST tổng hợp. Hồi quy Word thật/thumbnail/consent/notes/OCR/lifecycle: số tại PROJECT/release-validation. Chưa assistant unpacked/MV3 termination/Firefox/ảnh1512/390 sáng-tối/crop4×/hai thiết bị thật. Không dùng mock làm native acceptance.
