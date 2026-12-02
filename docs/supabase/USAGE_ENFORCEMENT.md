# Quyền và hạn mức theo gói — 3.5.727

## Phạm vi

- Dùng catalog Free/Pro/Ultra và entitlement của SQL001–003 hiện có. Không sửa số hạn mức/giá/quà/connection/callback Auth/Drive.
- Free không đồng bộ; UI728 khóa/làm mờ cả hai tùy chọn kể cả preference đang ON, không tự xóa preference. Pro đồng bộ dữ liệu nhưng không tệp gốc; Ultra cả hai. Chặn tại transport trước prepare/run, nhận/merge và upload; scheduler kiểm quyền, không xóa dữ liệu hoặc tắt preference âm thầm. Đang Pro mà preference tệp gốc vẫn ON sẽ được yêu cầu tắt tệp gốc, không tự đổi preference khi refresh. Sau explicit login, defaults714 chỉ bật phần gói cho phép. OFF của user không bị foreground bật lại.
- PDF: OCR exporter và xuất PDF phụ đề đều giữ chỗ/chốt trước download/print; đóng popup trong khi đợi admission thì hủy trước render/charge. Một yêu cầu tạo bản xuất là một lượt; hệ thống không biết người dùng có bấm Print/Save trong hộp thoại hệ điều hành hay không.
- OCR: một trang trong batch là một lượt, retries nội bộ không tính thêm. Một đợt nhận dạng nhiều vùng cùng trang là một lượt. Không tính sửa chữ bằng tay/xem kết quả cũ. Lỗi engine nhả hold; quota/network denial dừng batch, giữ kết quả đã xử lý.
- Bài học: Dictation/Shadowing tính riêng, mỗi nguồn/mode/ngày UTC một lượt, mở lại cùng ngày không trừ thêm. Kiểm độ dài toàn bài; bài dài hơn `lesson_max_minutes` bị từ chối, không tự cắt hay xóa tiến độ. View/xem nội dung cũ không trừ lượt.
- Dịch: đường Bilingual/Reader/Overlay/Study/Dictionary translation đều qua proxy khi policy active, đếm Unicode code points của chữ thực gửi; chunk/cache/dedupe giữ hoạt động. Cache đã có không phát sinh lượt server. Không dùng lỗi quota làm cớ fallback ra provider trực tiếp. Định nghĩa từ điển, IPA và phát hiện ngôn ngữ không phải dịch văn bản tính quota.
- TTS online Google qua proxy khi active, cache không tính thêm. Giọng đọc offline của hệ điều hành và audio có sẵn không phải dịch vụ TTS online tính quota.
- **Chấm AI bằng dịch vụ AI chưa có trong sản phẩm.** Không tự tạo provider/key/model/giá mới; request `ai` không được Edge chấp nhận từ client. Ledger đã có đơn vị giây và cap phút/ngân sách quà cho endpoint AI tin cậy trong tương lai. Hỏi AI panel và chấm chuỗi transcript của trình duyệt không bị gán nhầm thành phút AI.

## Server và an toàn

`004_usage_enforcement.sql` cài trên project hiện có sau003, **mặc định tắt**. Tạo policy, private RLS ledger, public readiness/usage aggregate/local reserve-settle, service-role-only online reserve/settle/replay. Không chạy lại001–003/bootstrap.

- Account advisory lock dùng cùng lock với grant/claim; kiểm tổng held chưa hết hạn + committed trong transaction. Bucket ngày/tháng UTC từ đồng hồ server. Null cap là unlimited; không reset lượng đã dùng khi đổi gói.
- Hold15phút; failed local work có cancel; expired hold không commit được. Committed không thể bị client refund. Quà còn cap toàn entitlement cho dịch/TTS/AI, không tăng ngân sách paid bằng stacking.
- Edge `keepit-usage` xác minh JWT qua `/auth/v1/user`, email confirmed; user ID từ verified user, không từ body. Server tự đếm ký tự và gọi fixed provider; không nhận amount/URL/service-role key từ client. Chỉ service role chốt online work. Provider fail thì cancel; commit không rõ kết quả thì không refund mù.
- Online request IDs được giữ theo account/content trong RAM worker để retry có thể replay, nhưng không cam kết exactly-once qua worker chết trước khi client giữ được kết quả. Client cache đọc lại không trừ. Không tự retry bằng request ID mới khi commit mơ hồ.
- Ledger chỉ lưu fingerprint/metadata cho thao tác local; online success có thể lưu bản dịch/audio để replay tối đa24giờ qua API, private service-only. Kết quả cũ được xóa cơ hội ở reservation kế tiếp của account. Cần scheduled cleanup nếu muốn giới hạn thời gian lưu vật lý chặt, xem gói triển khai. Không log token/nội dung provider.
- Client chỉ gọi route allowlist, bearer trong private Auth IDB; local ticket ràng account/session + URL/tab/frame/document. Logout/switch chặn ticket cũ. Không có counter local làm nguồn quyết định.

## Đăng nhập, offline, rollout

User chọn: khi policy active, thao tác có quota cần đăng nhập; mất mạng/server không xác nhận thì tạm dừng. Đọc/chỉnh tài liệu, notes và kết quả/cache đã có vẫn local. Không fail-open bằng quyền paid cache cũ. Admin hạ gói/expiry không xóa local/Drive.

Policy inactive (hoặc RPC chưa tồn tại với mã PostgREST PGRST202) giữ hành vi cũ và UI ghi chưa kích hoạt; không gọi đó là đã enforce. Lỗi mạng không được suy ra inactive. Migration, function và extension phải được triển khai trước activation. SQL004/Edge chưa được agent áp dụng hosted.

## Triển khai

Gói `Keepit-Backend-Enforcement-004.zip` chứa migration004, `keepit-usage/index.ts`, activation/rollback và README. Dùng cùng Supabase project. Edge chỉ cần các biến Supabase built-in; không thêm service-role key vào extension/chat. Giữ các secret Google/Drive hiện có, không redeploy drive-connection/drive-token-refresh.

Thứ tự:004(disabled) → deploy Edge → cập nhật extension cùngID → kiểm policy pending → activation → kiểm Free/Pro/Ultra và dịch/TTS/OCR/PDF/bài học thật. Nếu có lỗi: rollback chỉ tắt policy; không xóa ledger/dữ liệu/grants. Không upload lại web Admin0.2.8.

## Ranh giới xác minh

- SQLWASM kiểm migration thật/quota/role/idempotency/gift/expiry; production Edge factory được test với JWT/RPC/provider giả lập; Chromium HTTP chạy Dashboard/Documents/Auth/realIDB và OCR/PDF entrypoints, Tesseract giả lập. Native unpacked1512/390 sáng-tối+4×/hostedJWT/Google/TTS thật chưa nghiệm thu.
- Không phải DRM: OCR/PDF/playback chạy trên máy của chủ dữ liệu; một client đã sửa mã có thể bỏ qua UI/khai báo local work. Server chỉ kiểm admission, không chứng minh được số trang CPU thực sự xử lý. Google Drive là của người dùng; token/grant đã cấp và bản extension cũ không bị migration này thu hồi. Muốn bảo đảm chi phí API tuyệt đối, mọi API trả phí phải thực thi ở endpoint server tin cậy, như proxy online mới; không tin client tự báo phút AI.

## Metadata tiết kiệm730 (không cần migration/deploy mới)
Không Realtime/socket hay tín hiệu Admin mới: user chấp nhận trễ để ưu tiên chi phí. Catalog/policy display cacheRAM5phút và singleflight, cachecatalog không vượt knownexpiry; cùng snapshot cập nhật badge và quyềnUI. Accountdisplay lỗi passive backoff60s, forcedrefresh/claim bypass; workerrestart có thể mấtRAMcache. Dashboard poll30s bị bỏ: một timer theo TTL khi Settings/menu visible, knownexpiry mộtlần trên Dashboardvisible; hidden/offline không timerbadge. Home menu chỉ cótimer khi mở. Usage totals chỉ fetch khi Upgrade visible.
Cache này không phải quyền thực thi: Sync accountfresh, localquota RPC reserve/settle và online trustedproxy vẫn online; cachedinactive phải verify mới trước bypass. Actualsync scheduler/Drive traffic vẫn giữ, chỉ pausedrights retry giãn5phút qua STATE để không checkFree30s/lần. Muốn thấy ngay Admingrant/rollback dùng Làm mới gói/reload; thanh toán chưa có checkout, flow thanh toán sau này phải gọi refresh sau xác nhận server. Không đo chi phí/hóađơn hosted từ số PASS mock.
