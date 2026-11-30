# Google Drive thủ công — hướng dẫn kỹ thuật692

## 1. Phạm vi

Settings dùng OAuth Google/Supabase và Drive REST hiện có; không connector chat/autosync. Tệp gốc OFF vẫn truyền metadata, OCR đã lưu, notes/highlights, vị trí đọc, lifecycle cùng web/favorites/learning; chỉ bỏ binary. Máy thiếu tệp giữ cả family chờ. Không tạo Blob giả/orphan native. Settings/auth/cache/drafts luôn local. Thumbnail URL portable, cache ảnh local; renderer/notify hiện có giữ nguyên.

## 2. Điểm vào

| File | Vai trò |
|---|---|
| `js/background/auth.js` | OAuth identity+appData một lượt, atomic credentials, cùng SupabaseID/email. |
| `js/background/drive-sync.js` | PREPARE/RUN/CANCEL Dashboard-only, immutable REST; ATTACH local-only. |
| `js/dashboard/drive-sync.js` | Card/dialog cũ, consent, status và progress có requestId/sequence. |
| `js/background/sync-library.js` | Capture/receive/export/recover, family waiting/conflict. |
| `js/dashboard/documents-store.js` | Import commit/notify rồi gọi ATTACH ngoài source lock. |

Nhãn chỉ `languages.js`; CSS chỉ animation progress/reduced-motion.

## 3. Luồng và định dạng

691 login/signup luôn xin `openid email profile drive.appdata` cùng lượt, không checkbox. Verify `/user`, email Drive và GET appData giới hạn1ID trước atomic session+Drive records trong KeepitAuth. Thiếu/deny scope hoặc lỗi storage không để nửa login. Generation/driveStamp chặn callback sau logout/disconnect. AUTH_CHANGED chỉ phát sau commit để card tự chuyển Sync now. Không bind/upload; reconnect cho phiên cũ/hết hạn giữ kiểm cùng tài khoản. Token local50phút, không provider refresh; logout/disconnect không xóa library/remote.

PREPARE kiểm owner trước network, list namespace, đề xuất dataset+nonce≤5phút. 690 trả `requiresConsent`: unbound adoption hoặc originals ON chưa duyệt cho account/dataset/epoch hiện tại. Bound metadata chạy thẳng; client cũ thiếu cờ vẫn hỏi. RUN đòi `confirmed:true` khi cần; Cancel không ghi library. Thành công ON mới lưu `keepitDriveFilesConsent` local, không sync; lỗi lưu chỉ hỏi lại. Nonce/account/scope luôn kiểm lại. RUN list lại, tải/kiểm envelopes trước adoption, rồi capture/receive/export. Hai máy fresh cùng deterministic dataset; cloud nhiều dataset hoặc bound khác chủ failclosed.

692: appData file bất biến, chỉ GET/POST. Bốn byte big-endian header-length + JSON `{schema:3,packet,files,requires}` + Blob; packet/event schema2 không đổi. `requires` là contentHash các envelope DAG leaves hiện tại. Máy mới sắp topo trước receive; thiếu/cycle failclosed trước adoption/apply. 692 đọc envelope1/2 cũ; **cập nhật mọi profile lên692** trước sync:691 từ chối schema3.

Checkpoint `drive-transport-v1` trong replica meta v1, theo owner scope, tối đa256entries. Chỉ lưu sau verified committed events/files hoặc POST thành công; revision-CAS. Skip khi contentHash/packetId/bytes và Drive version+md5 trùng, ON còn đòi đủ local binary. Không fingerprint thì tải lại; thay fingerprint tải+SHA-256 verify. Remote listing hiện hành quyết định coverage, không ACK cũ: cloud mất gói sẽ republish history an toàn.

Delta chỉ events chưa nằm trong cloud và binary chưa có (ON); bổ sung document event/descriptor khi hydrate file. Không-change không upload. ReceiveMany capture một lần, nhận topo, apply một lần; checkpoint sau commit. Lỗi/restart retry idempotent, không rollback cả lượt. Metrics trả requests, envelope/multipart bytes, metadata bytes, phaseMs/elapsedMs; không giả speed/%.

Sau import đúng hash, ATTACH chỉ sender extension Dashboard/Documents + documentId hợp lệ, bound/current scope; recover đã-consent, không OAuth/network/upload. Warnings chỉ tính imported family; lỗi không undo file đã lưu. Khác bytes cùng tên không attach. Existing exact file được hydrate tại manual receive.689 bổ sung causal repair cho independent DOCX import khác layout và cached conflict cũ; manual sync thử lại không cần reimport/bật originals. Không xóa history hoặc ghi đè conflict thật; [library](sync-library.md). Merge không bỏ xung đột người dùng; xem [inbox](sync-inbox.md).

Progress thực: checking → downloading gói n/N → merging n/N → preparing → uploading. Tổng chưa biết dùng indeterminate; không giả byte%, speed hoặc overall%. RequestId/sequence/sender guard bỏ stale progress; hoàn tất/lỗi/auth change ẩn track.

## 4. Giới hạn

1000events/8MiB JSON/128MiB originals,64MiB/file; envelope≤138MiB/header≤9MiB;≤256remote packets/512MiB/lượt, request90s. Local capture/export/hash vẫn toàn history trong RAM. Chưa chunk/compaction/cleanup/full conflict UI/E2EE/account partition/subscription/autosync. OFF vẫn tải mixed envelope mới/chưa cache để đọc metadata; gói đã checkpoint thì bỏ qua. PREPARE/RUN vẫn list riêng để kiểm race. MV3 keepalive chỉ khi manual request chạy.

## 5. Xác minh

QA692 dùng production modules/IDB/WebLocks qua HTTP, OAuth/runtime/Drive giả lập. Benchmark30notes+~2MiB PDF,20ms/request: no-change download2,175,788→0/upload77,530→0bytes; edit upload78,200→1,001bytes; receive2,331,518→1,001bytes. Không phải latency Google thật. Kiểm upgrade691, cold dependency, reload, concurrent edits, upload uncertain, abort checkpoint, corruption và missing dependency; tổng tại PROJECT/release-validation. Chưa assistant unpacked/MV3 termination/Firefox/ảnh1512/390 sáng-tối/crop4×/hai thiết bị thật. Không dùng HTTP làm native acceptance.
