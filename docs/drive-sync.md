# Google Drive thủ công — hướng dẫn kỹ thuật695

## 1. Phạm vi

Settings→Đồng bộ (dưới Tài khoản) dùng OAuth Google/Supabase và Drive REST hiện có; không connector chat/autosync. Tệp gốc OFF vẫn truyền metadata, OCR đã lưu, notes/highlights, vị trí đọc, lifecycle cùng web/favorites/learning; chỉ bỏ binary. Máy thiếu tệp giữ cả family chờ. Không tạo Blob giả/orphan native. Settings/auth/cache/drafts luôn local. Thumbnail URL portable, cache ảnh local; renderer/notify hiện có giữ nguyên.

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

691: login/signup xin identity+drive.appdata cùng lượt, verified email/appData probe trước atomic credentials. Logout/disconnect race guards giữ; không auto bind/upload. Token local50phút/no provider refresh; logout không xóa library/remote.

PREPARE kiểm owner trước network, list namespace, đề xuất dataset+nonce≤5phút. 690 trả `requiresConsent`: unbound adoption hoặc originals ON chưa duyệt cho account/dataset/epoch hiện tại. Bound metadata chạy thẳng; client cũ thiếu cờ vẫn hỏi. RUN đòi `confirmed:true` khi cần; Cancel không ghi library. Thành công ON mới lưu `keepitDriveFilesConsent` local, không sync; lỗi lưu chỉ hỏi lại. Nonce/account/scope luôn kiểm lại. 694: cả PREPARE/RUN list chỉ namespace `accountId` hiện hành (escape quote/backslash trong q); owner response/body vẫn kiểm, không tự đổi chủ/nhận gói thiếu owner. Gói ngoài namespace giữ nguyên, không tự restore/migrate. RUN list lại, tải/kiểm envelopes trước adoption, rồi capture/receive/export. Hai máy fresh cùng deterministic dataset; cloud nhiều dataset hoặc bound khác chủ failclosed.

692: appData file bất biến, chỉ GET/POST. Bốn byte big-endian header-length + JSON `{schema:3,packet,files,requires}` + Blob; packet/event schema2 không đổi. `requires` là contentHash các envelope DAG leaves hiện tại. Máy mới sắp topo trước receive; thiếu/cycle failclosed trước adoption/apply. 692 đọc envelope1/2 cũ; **cập nhật mọi profile lên692** trước sync:691 từ chối schema3.

Checkpoint `drive-transport-v1` trong replica meta v1, theo owner scope, tối đa256entries. Chỉ lưu sau verified committed events/files hoặc POST thành công; revision-CAS. Skip khi contentHash/packetId/bytes và Drive version+md5 trùng, ON còn đòi đủ local binary. Không fingerprint thì tải lại; thay fingerprint tải+SHA-256 verify. Remote listing hiện hành quyết định coverage, không ACK cũ: cloud mất gói sẽ republish history an toàn.

Delta chỉ events chưa nằm trong cloud và binary chưa có (ON); bổ sung document event/descriptor khi hydrate file. Không-change không upload. ReceiveMany capture một lần, nhận topo, apply một lần; checkpoint sau commit. Lỗi/restart retry idempotent, không rollback cả lượt. Metrics trả requests, envelope/multipart bytes, metadata bytes, phaseMs/elapsedMs; không giả speed/%.

Sau import đúng hash, ATTACH chỉ sender extension Dashboard/Documents + documentId hợp lệ, bound/current scope; recover đã-consent, không OAuth/network/upload. Warnings chỉ tính imported family; lỗi không undo file đã lưu. Khác bytes cùng tên không attach. Existing exact file được hydrate tại manual receive.689 bổ sung causal repair cho independent DOCX import khác layout và cached conflict cũ; manual sync thử lại không cần reimport/bật originals. Không xóa history hoặc ghi đè conflict thật; [library](sync-library.md). Merge không bỏ xung đột người dùng; xem [inbox](sync-inbox.md).

Progress pha/count thực; RequestId/sequence/sender guard.

## 4. Giới hạn

1000events/8MiB JSON/128MiB originals,64MiB/file; envelope≤138MiB/header≤9MiB;≤256remote packets/512MiB/lượt, request90s. Local capture/export/hash vẫn toàn history trong RAM. Chưa chunk/compaction/cleanup/full conflict UI/E2EE/account partition/subscription/autosync. OFF vẫn tải mixed envelope mới/chưa cache để đọc metadata; gói đã checkpoint thì bỏ qua. PREPARE/RUN vẫn list riêng để kiểm race. MV3 keepalive chỉ khi manual request chạy.

## 5. Xác minh

693: Giới thiệu→Xuất log xuất JSON format2/appVersion và tối đa200entries. Drive ghi PREPARE/RUN outcome, stage/reason enum, HTTP/counters/timing, validity/match booleans và row ordinal; không token/email/ID/hash/nội dung. Logger/export sanitizer chung, storage lỗi không đổi sync outcome. Hai log693: HTTP200/list.row/accountMatches=false,0body/upload. Query cũ lấy chung mọi owner làm lượt dừng;694 lọc namespace, không chứng minh owner cũ bị thiếu hay đổi ID. QA tái hiện693→694 hai HTTP profiles+cloud namespaceB; không nhập/sửa góiB/ownerless,300foreign không chạm cap, own malformed/local owner guard giữ. Hồi quy tại PROJECT. Chưa unpacked/Google thật/MV3/Firefox/ảnh/crop4×. Benchmark692 giữ delta, không phải latency Google thật.
