# Keepit - Hồ sơ dự án

## 1. Trạng thái hiện tại
- **3.5.673 — click Google ẩn form Keepit ngay:** không đợi thành công; các nút đăng nhập Dashboard yêu cầu hiện “Đang đăng nhập…” + disabled/aria-busy cho tới kết thúc, giữ qua settings/menu/ngôn ngữ redraw. User đổi quyết định từ “Quay lại Google” sang disabled; không UI refocus.
- Verified token/user/DB → Background đóng owned Google window trực tiếp; đã bỏ completionId/completedPopup/ACK/fallback1.5s. Cancel/close không mở lại form; error thật toast Dashboard, nút khôi phục; success hiện tài khoản. Giữ Google-only671/kính, callback local-page672, căn giữa669/key/ID/quyền/PKCE/kho học liệu.
- QA673:456 Background VM/mock +675 Dashboard HTTP/mock assertions PASS1512×900/390×844/844×390 sáng/tối nút app, en/vi/ko, errors[]. Đã nhìn pending qua browser HTTP; chưa native Chrome/Google/OS/ảnh extension4×; không coi mocks là nghiệm thu thực.
- Local chỉ giữ ZIP673 sau kiểm CRC/manifest/allbytes rồi xóa672; source/ảnh upload mới giữ nguyên. Git metadata/quyền ghi đã xóa, chưa commit/push; Firefox auth chưa bật, legal vẫn dự thảo.

## 2. Việc đang mở / Tiếp theo (sửa đè)
### OCR — chặn nghiệm thu
- Cần người dùng thử bản 3.5.660: sidebar/popup, cuộn OCR và scan/khung trên PDF gây lỗi trong extension thật; HTTP đã đo nhưng chưa có nghiệm thu bằng ảnh/video extension.
- Cần môi trường unpacked thật để kiểm CSP/worker/model/permission; Chrome công cụ hiện chặn chrome://extensions.
- Cần PNG extension634 1512/390 sáng/tối, crop 4× và so pixel/trạng thái với demo; mới có DOM/số đo HTTP. Kiểm lại hai lỗi HTTP Documents/OCR trong môi trường extension thật.
- Kiểm profile/thiết bị/tệp thực, PDF xoay/mật khẩu/lớn/hỏng, clipboard, note anchors cũ/mới, dịch/TTS/AI và fidelity Office phức tạp và picker/OS drag extension634; người dùng đã xác nhận632 kéo thả bình thường, không còn coi632 là lỗi chặn. Mẫu ảnh Việt/Hàn tổng hợp đã chạy; Hàn còn lỗi đọc giống demo trên cùng byte PNG.
- Bản test được đóng gói theo xác nhận của người dùng; chỉ nâng trạng thái nghiệm thu sau khi kiểm đủ unpacked/ảnh, không dùng phép đo HTTP thay ảnh/pixel.
### Cần người dùng xác nhận
- 651: thử cuộn Tổng quan lặp lại trên thiết bị thật;652vệtxanhPDFđượcngườidùngkhen/xácnhận,songchưaQAOSclipboard/unpacked.
- ScrollTàiliệu641: thửHome→Documents,resize/cuộnđáy,mở/đóngfile trên extensionthật;HTTPđãcoframeđúnglibrary,chưaunpacked/ảnhpixel.
- 644thayquyếtđịnhđáy640:Keepitoverlaymọitabkhôngđẩyfooter,cầnuserxácnhậnextensionthật;chưahardware/crop4×.
- Nền638: kiểm tab Tài liệu đồng bộ vùng trên khi đổi tab/theme trên extension thật; HTTP đã đối chiếu màu, chưa ảnhcrop4×.
- Chú thích636: kiểm hover/chạm/kéo, sáng-tối và vị trí trên extension thật; HTTP mới là kiểm UI có fixture, chưa ảnh/crop4×.
- DOCX658 đã được người dùng xác nhận; tiếp tục kiểm font/layout phức tạp, chọn chữ + notes cũ/mới, dịch/TTS/AI trên extension thật; HTTP đã qua nhưng chưa có ảnh/crop4×/CSP/OS drop.
- Home/dashboard: giữ hay tắt popup giới thiệu thanh; Documents 3.5.503: thử lại mở/nhập/bôi đen để đóng lỗi 3.5.483–502; kéo-thả: xác nhận lại 3.5.491+.
### Tiếp theo
- Auth673: thử Google thực: click ẩn form ngay, nút Dashboard yêu cầu disabled/Đang đăng nhập, cancel/error/retry/success direct-close, callback672 không DNS error/flash; reload/logout/offline/worker và ảnh extension thật còn thiếu.671UI/669căn giữa/666login-reload user đã xác nhận. Email ẩn/chưa nối; Drive chưa làm, xem docs/pending-notes.md.
- Speaking vào danh sách Thùng rác sau Dictation; Documents Batch 3 bỏ VIEWPORT/đo cao, thêm OPEN_RESULT và chuyển entry sang dashboard.
### Các việc mở cũ khác
- Kiểm Documents 3.5.597–611, UI 3.5.593, popup 3.5.586 và Dictation thực; giữ toàn bộ điều kiện cũ tại `docs/pending-notes.md`.
- Highlight ẩn/điều hướng ↑↓ chưa triển khai; LICENSE/PRIVACY chưa đủ điều kiện phát hành công khai.

## 3. Ràng buộc & quyết định
- **Áp dụng demo:** chỉ giữ bố cục/luồng đã duyệt. Reader, chọn chữ, Ghi chú, từ điển và Hỏi AI phải dùng module UI/controller/dữ liệu hiện có của app, theo cài đặt chung; không bê các công cụ mô phỏng thành bộ riêng.
- Giữ nguyên UI, layout, văn bản hiện có. Chỉ thêm mới khi được yêu cầu.
- Khi phát hiện tên file/đường dẫn sai hoặc không nhất quán, báo người dùng và nêu rõ phạm vi trước khi sửa; nếu chỉ yêu cầu đổi tên, giữ nguyên logic bên trong.
- Mọi API dùng browser.* (đã có polyfill).
- Chromium dùng `side_panel`/`sidePanel`; Firefox build qua `scripts/build_firefox.py` bỏ các key Chrome-only và dùng `sidebar_action`. Popup và Dashboard giữ entry hiện tại.
- Thư mục nguồn là nguồn duy nhất; Firefox manifest là build output bên ngoài repo; zip do Arena đóng gói vào D:\Keepit.
- AGENTS.md và PROJECT.md nằm trong zip và được commit vào Git. Trước khi nộp store, người dùng tự xóa hai file này khỏi zip.
- Thay đổi lớn nêu rõ trong commit message.
- Khoảng trắng dưới thanh trên Claude (Chromium) là header riêng của Claude; người dùng chọn không xử lý.
- Tuyệt đối không đặt ZIP, test, log, file tạm trong `Keep-it`; test chỉ chạy ngoài repo.

## 4. Cấu trúc và kiến trúc dự án

Auth665–673: callback đúng owned tab/top-frame được kiểm trước tabs.update bundled `pages/auth-completing.html` không code/query/hash; trang display-only (`js/pages/auth-completing.js`, `css/pages/auth-completing.css`) dùng settings/i18n/theme, không auth/network; update thành công mới tiếp tục verify.  Google-only UI từ671 (email/register giữ source, ẩn/inert); 673 click→UI immediate close + disabled pending guest entries→Background verify/store→đóng Google window trực tiếp; bỏ ticket/ACK/fallback670, không UI FOCUS; popup căn giữa parent từ669; windows popup520×680 + owned-tab webNavigation/tab callback từ668 (không hosted bridge); manifest.key cố định ID unpacked Chromium từ667; redirect hiện tại khớp runtime.id, không khóa ID cũ; Supabase allowlist độc lập. Dashboard form/Account656–660 → core/messaging → Background `auth.js:LHN_AUTH` → Supabase authorize(PKCE)/owned popup navigation callback/token/user. Credential chỉ DB riêng KeepitAuth, UI nhận profile tối thiểu. Không nối kho học liệu/cloud/Drive hoặc chạy SQL sync. `settings-ui.js:drive({authOnly:true})` bỏ qua mô phỏng. Chi tiết docs/modules/background.md và dashboard.md.

DOCX: `documents-renderers.office()` → parser local `vendor/office/docx-preview-keepit.mjs` + `documents-docx.mjs:createDocxLayout`; secure detached DOM/CSS → measurement/layout → app `.para/.en`. Xem `docs/documents.md` cho lifecycle/guard/limits.

Chú thích Loại từ: `js/word-class/legend.js:LHN_WORD_CLASS_LEGEND.create` dùng chung cho `page.js` và `documents.js`; owner giữ tokens/đóng-mở/settings, component giữ shadow UI/tooltip/drag/storage. Documents thêm bounds dưới vBar và ResizeObserver.

### 4.1. Bản đồ file
```text
Keepit - Test/
├── manifest.json                  # Manifest source cho Chromium
├── scripts/
│   └── build_firefox.py           # Tạo Firefox build, bỏ permission/key Chrome-only (không dùng cho phát hành từ v3.5.136: một ZIP chung)
├── pages/
│   ├── ai-panel.html               # AI panel chung (Chromium side panel + Firefox sidebar): toolbar + provider iframe + lớp phủ đăng nhập
│   ├── auth-completing.html       # Trạng thái hoàn tất Google cục bộ, không nhận callback/credential
│   ├── dashboard.html             # Giao diện Dashboard (Overview/Dictation/Highlights & Notes, sidebar và ô tìm Settings)
│   ├── highlights-notes.html      # Bản HTML độc lập của giao diện Highlights & Notes
│   ├── dictation-stats-popup.html # Popup thống kê Dictation trong iframe cục bộ
│   └── popup.html                 # Popup toolbar
├── js/
│   ├── core/                      # defaults, browser-polyfill, config, languages, messaging, settings, cache, shortcuts
│   ├── background/                # background.js (entry, router; nạp ask-ai/service.js), annotations, usage-limits
│   ├── ask-ai/                    # AI panel ChatGPT/Gemini/Claude (Grok ẩn)
│   │   ├── providers.js           # Registry + selector/URL theo AI, panelRoute/planPanelNavigation, pickSelectedProvider
│   │   ├── service.js             # Background AI: panel lifecycle, provider, mapping, link, Alt+X, DNR 9002
│   │   ├── prompt-format.js       # Nhãn + URL + prompt formatting (background + trang AI)
│   │   ├── toolbar.js             # Toolbar AI panel: source link, tabs, auto-send
│   │   ├── panel/panel.js         # Panel controller chung (iframe cả hai trình duyệt, Chat mới, lớp phủ đăng nhập)
│   │   └── page/                  # composer.js (editor bridge), send-flow.js (send/link/mapping), chatgpt-link-marker.js, grok-google-auth.js
│   ├── content/                   # Page interaction content scripts
│   │   ├── sidebar.js             # Page sidebar tabs and search tools
│   │   ├── keepit-bar.js          # Thanh Keepit + ☰ mọi thiết bị: cuộn ẩn/hiện, vuốt thanh lùi/tới/sang tab, cử chỉ trang (vuốt trái dịch đoạn, chạm 2 ngón dịch trang), nhấn giữ bôi chữ; nhãn ở languages.js (bar_<tên>)
│   │   ├── keepit-bar-css.js      # CSS thanh + ☰ (LHN_BAR_CSS), màu kính qua var(--kp-…)
│   │   └── note-composer.js       # Note form and record normalization
│   ├── reader/                    # bilingual-reader, reader-css (CSS Reader), TTS engine, reader voice flags
│   ├── translate/                 # translate (chạy nền), dictionary, study translation
│   ├── dashboard/                 # Dashboard routes, settings, account, backup, stats; responsive-nav.js = điều hướng điện thoại/tablet
│   ├── overlay/                   # Shared Video/Web overlay, Study engine/activities and View modes
│   │   ├── overlay-controller.js  # Lifecycle, source/activity routing and bootstrap
│   │   ├── ui/                    # Giao diện overlay (demo v18): overlay-ui.js, overlay-css.js (nhãn: khoá `ov_*` trong languages.js)
│   │   ├── source/                # YouTube captions/timing and Reader cues
│   │   ├── study/                 # study-score, learning-rules, session-index (chấm điểm, luật, chỉ mục cho Dashboard)
│   │   ├── overlay-engine.js      # Cài đặt, chế độ xem/phụ đề, hàng đợi dịch phụ đề, yêu thích (từ view/ cũ, v3.5.195)
│   ├── popup/                     # popup.js (entry)
│   └── shared/                    # theme-tokens (màu kính sáng/tối --kp-…), custom-font, icons, search (LHN_INDEX_SEARCH + LHN_SEARCH), heart-effects (tim Overlay/Từ điển), sheet-kit, selection-toolbar, site-icons, thumbnails
├── css/
│   ├── content/                   # CSS của content script
│   ├── dashboard/                 # CSS Dashboard; `overview.css` cho Overview, `dictation.css` cho route Dictation, `responsive.css` cho điện thoại/tablet (nạp cuối)
│   ├── popup/                     # CSS popup toolbar
│   └── shared/                    # theme tokens, theme và flags
├── assets/
│   ├── icons/                     # Biểu tượng extension
│   ├── images/                    # Ảnh đóng gói (web-thumbnail-lofi.webp, ảnh mặc định thẻ nguồn web; khai trong web_accessible_resources)
│   └── fonts/                     # Font cục bộ
├── vendor/readability/            # Mozilla Readability cho Alt+R/Alt+A
├── licenses/                      # Văn bản giấy phép bên thứ ba
├── docs/
│   ├── INDEX.md                   # Mục lục tài liệu kỹ thuật nội bộ
│   ├── modules/                   # Hướng dẫn cho từng module first-party cấp cao nhất trong js/
│   ├── changelog/                 # Nhật ký cũ (chuyển nguyên văn từ PROJECT.md), chỉ đọc khi cần tra lịch sử
│   └── supabase/                  # SUPABASE_SYNC.md + supabase-schema.sql (cloud chưa nối)
├── DATA-INVENTORY.md, STORE-LISTING.md  # Nội bộ: bảng kê dữ liệu, nội dung cửa hàng (bỏ khỏi ZIP phát hành)
└── AGENTS.md, PROJECT.md, README.md, OPT-ARENA.md, PRIVACY-POLICY.md, THIRD_PARTY_NOTICES.md
```

`manifest.json` ở gốc repo dùng chung Chromium và Firefox (khóa của trình duyệt kia bị bỏ qua; `browser_specific_settings.gecko` giữ id, Firefox ≥147 và `data_collection_permissions`); phát hành một ZIP chung. `scripts/build_firefox.py` vẫn còn nhưng không dùng cho phát hành. Thứ tự script trong manifest và HTML là thứ tự nạp cần giữ.

Có 6 entry `content_scripts`: base `document_start`/`all_frames` nạp browser API/messaging/font; app chính chạy `document_idle` ở top frame; `grok-google-auth.js` chỉ kiểm tra frame `accounts.google.com` cùng ancestor origins; ChatGPT link marker chạy sớm; một entry `document_start` trên host ChatGPT/Gemini/Claude nạp `providers.js`, `prompt-format.js`, `toolbar.js`, `page/composer.js` (editor bridge); một entry `document_idle` nạp `page/send-flow.js` (pipeline Send/link/mapping chung: chèn URL lúc Send, chỉ submit khi Keepit auto-send được opt-in, báo mapping sau confirmed send). Firefox panel toolbar chỉ hiện khi marker hợp lệ và sidebar đang mở. Generic fill không tự submit và không lưu/restore composer draft.

### Tài liệu cục bộ

- `pages/documents.html`/`documents.css` chỉ giữ thư viện và original-file surfaces; không còn `#player`, `#sel`, `#dict`, Notes/AI pane riêng.
- Danh sách bố cục và zoom viewer dùng `LHN_ICONS.createFlowSelect` trên select gốc, menu tự giới hạn theo vùng hiển thị và rộng theo nội dung; iframe Dashboard cho phép viewer toàn màn hình; phím mũi tên trong điều khiển không kích hoạt phím tắt đọc. Cài đặt Tài liệu ở dashboard và viewer đồng bộ qua `lhnDocumentsFlow`/`lhnDocumentsPager`/`lhnDocumentsCompactTop`; viewer giữ grid trang gốc riêng với chế độ Đọc. Viewer gửi ngữ cảnh một trang khi mở cài đặt, không đổi giá trị flow đã lưu; icon Cài đặt dùng `LHN_ICONS`.
- `documents.js` + `documents-context.js` cung cấp source identity/blocks/page anchors/layout cho `content.js` và `bilingual-reader.js` gốc; adapter lấy queue block theo target double-click, đặt speaker trên overlay không scale theo cuối paragraph và ánh xạ hover PDF spans về icon tương ứng. Web không có host phải giữ đường cũ; Source URL chỉ owned Dashboard document UUID.
- Blob/metadata/progress ở `keepit-documents`. Notes/Flashcards mới ở annotations chung; legacy v314 migration giữ nội dung/ngày/anchor, idempotent và không tái tạo note đã xóa. JSON backup có Notes nhưng không blob; import rewrite đúng owned extension origin.
- `LHN_SELECTION_TOOLBAR.installTouchSelectionBridge` là bridge touch duy nhất. `LHN_SIDEBAR.attachTouchSheet` dùng chung setup grow/scroll/drag. `js/ask-ai/sheet.js` là AI sheet đã chuyển nguyên component từ web bar, dùng cho web và Documents; parent Dashboard chuyển message top-frame cho source active.
- `LHN_READER_API` chỉ facade của Reader gốc: không queue/UI khác; host cung cấp chữ tệp/chuyển trang/vị trí native card, pager nhường khi bar mở. AI dùng native panel/sheet và Send policy hiện có, không upload/read toàn bộ file tự động.
- Floating selection anchor: Documents context.selectionRects(range) optional cung cấp glyph-only rects cho Original PDF; content positionTranslateIcon dùng hook hoặc raw Range fallback, không sửa selection source.
- Thumbnail: renderer thumbnail(page,bounds) raster PDF/text Office theo backing resolution; library mặc định960×1320, ảnh không upscale. documents.js quản lý lazy cache-version2/queue upgrade và rail theo DPR/resize/scroll, không schema migration.
- Gợi ý theo tệp/trang: OCR controller gộp officeHint/imageHint vào notice/bulb chung, không còn vBanner strip trong viewer. Body OCR chỉ hiện khi needsOcr; CTA Office là Thu gọn, CTA ảnh/PDF thiếu chữ là Nhận dạng chữ; hint/reset có gate selectedFile đúng ID.
- Nhãn loại tệp Documents dùng `fileLabel(type)` → `LHN_ICONS.render(file-kind-*)`; bốn glyph option3 demo v5 dùng chung cho thư viện/viewer/import, token màu scoped trong documents.css. Viewer gọi `fileLabel(type,true)` chỉ hiện icon với aria-label/title; supported types giữ pills chữ622.
- Trash `dashboard-trash.js` dùng chung `file-kind-pdf/docx/pptx/image`; `file-kind-web/note/dictation/speak` là SVG B từ demo v1. `trash.css` giữ ô34px và icon22px, màu scoped; note lấy `kind` thay vì annotation `type`. Không thêm Speaking store hoặc thay luồng khôi phục/xoá.
- Documents main sheet đặt Dịch/Đọc to ở footer cố định cạnh Cài đặt qua `LHN_DOCUMENTS_MAIN_ACTIONS`; callbacks chia sẻ handler với viewer topbar. Điều khiển Ẩn/Hiện thanh không hiện riêng ở sheet này. OCR là tile trong lưới Công cụ, dùng facade `ocr/ocrAvailable/ocrLabel/ocrOn` gọi nút native; chỉ có khi viewer đang mở. Sáu glyph `tool-*` chia sẻ từ `LHN_ICONS` với toolbar.
- Renderer/vendored licences/giới hạn v314 giữ nguyên; details ở `docs/documents.md` và trang module tương ứng.

### 4.2. Luồng tương tác giữa các module
```text
Popup ── yêu cầu mở Dashboard / gửi thao tác tab ──┐
Dashboard ── annotations, bilingual translate, usage ┤
Content ── annotations, highlight, mở Dashboard ─────┼──> core/messaging
Reader ── bilingual translate / nhận diện ngôn ngữ ──┤         │
TTS engine ── tải audio Google TTS ──────────────────┘         ▼
                                                     Background service worker
                                                       ├── Translate + cache
                                                       ├── Google TTS + audio cache
                                                       ├── Annotations + IndexedDB
                                                       ├── Usage limits
                                                       └── mở tab/đi tới highlight

Reader ── Readability ──> chọn nội dung chính của trang
Content ── Highlighter / Note Composer / Highlight Sidebar ──> giao diện trên trang
AI panel toolbar ── provider selection per window + last choice ──> Background session/local state ──> provider iframe trong pages/ai-panel.html (Chromium + Firefox)
Content/commands ── OPEN_AI_PANEL / Alt+X / context menu ──> `ask-ai/service.js` lấy exact tab URL + selection tường minh; AI đang chọn quyết định key mapping; prompt giống nhau cho mọi AI; draft không có URL tới lúc Send; `page/composer.js` điền, `page/send-flow.js` gửi/chèn URL/báo `AI_LINK_RESULT`.
Content/commands ── AI provider route workflow ──> Background exact-URL mapping lookup for ChatGPT/Gemini/Claude. Auto-send defaults off for new installs and honors saved explicit preferences. Gemini/Claude drafts keep the URL absent until send; every manual Send, including mapped-source and hand-typed prompts, adds localized label + exact current URL only after stable exact-editor verification. Failed verification sends nothing and cannot save a mapping; successful mapping requires confirmed send. URL-only and page-complete source events refresh the selected provider context; mapped context routes in Chromium/Firefox and unmapped context returns to provider start. User-written prompts are never auto-sent and their bodies are not persisted. Opt-in explicit Keepit auto-send uses `?q=` for ChatGPT; Gemini/Claude use the shared send flow. Same URL: Alt+X only reopens and focuses the composer when explicitly invoked; Ask AI on a mapped source sends only the selection + instruction (same for all three). No passive prompt/send; no page body/title/clipboard; legacy clipboard/body-text path remains unused.
Content selection ── generic page ──> popup/dictionary unchanged; video overlay ── primary transcript only ──> translation/Full Dict
Dashboard ── Overview / Dictation / Highlights & Notes (LR) / Documents / Flashcards / Settings / Account / Backup ──> giao diện quản lý
Browser PDF tab (`file:`/HTTP(S) `.pdf`, kể cả URL nguồn bọc trong viewer) ──> Background đặt badge `PDF` + inject iframe overlay (20px dưới viewer bar) và action popup card ──> X thu icon/mở lại; cả hai CTA gửi `OPEN_DASHBOARD_DOCUMENTS` với source URL ──> Dashboard Documents fetch/import/mở PDF; local file cần Allow access to file URLs và picker fallback; không redirect tab
Documents main sheet ── `doc:translate` / `doc:read` / `doc:ocr` ──> `LHN_DOCUMENTS_MAIN_ACTIONS` ──> same `setPanel('translation')` / `startNativeReader()` / native OCR button used by viewer topbar
Dictation title observer ──> debounced session-index title update ──> popup bridge storage listener ──> live `context-source` refresh; popup fixed-height body scrolls at 3px
Dictation detailed-stats button ──> same-origin popup bridge ──> local Dictation schema v3 (per-attempt category + example context) ──> approved v7 global / critical / per-web views
Highlights & Notes + Dictation stats popup ──> shared/site-icons.js (LHN_SITE_ICONS) ──> origin-based browser.storage.local favicon cache
Overlay Web + YouTube title bar ──> shared/site-icons.js (LHN_SITE_ICONS) ──> same origin favicon, 22×22 toolbar slot
Dictation YouTube/Web + Dashboard Dictation + Highlights & Notes sources ──> shared/thumbnails.js (LHN_THUMBNAILS) ──> shared URL/fallback/load logic
Dashboard sidebar: mặc định mở 220px; nút pin chuyển 220px/56px trong flex layout để vùng nội dung trượt theo; nút pin hiện khi hover lúc menu thu gọn, avatar popover và hai nút theme giữ luồng hiện có
Dashboard shared header648: avatar32px chung renderer/sidebar; một `#profileMenu` cũ, `toggleDashboardProfileMenu` chọn anchorheader/sidebar. Headerportalbody/fixed/clampviewport, resize/cuộn/đổitabđóng;Settings plan.set đồngbộnhãnSVGgóitrongmenu,649dùngchungCSSbadgeSettingsởbênphảiidentity/thaycloud. Khôngthêmaccountstore/menu/authhandlerkhác.
Dashboard Settings ── ô tìm (`initSettingsSearch`) ──> shared/search (`LHN_INDEX_SEARCH`, debounce 200 ms)
                      └──> chỉ bật/tắt class tạm (`is-searching`, `has-search-match`, `settings-search-hidden`)
                           trên hàng/nhóm/tab và bọc kết quả trong `mark.lhn-search-match` (cùng kiểu tô sáng Dashboard/sidebar);
                           không đổi `hidden` hay state; Esc, đổi tab, đóng hộp thoại thì gỡ mark và xóa class
Dashboard Settings (`dualSubtitlesShortcut` Alt+E / `dictationShortcut` Alt+F) ── storage ──> Content keydown ── `lhn-youtube-dual-subtitles-toggle` / `lhn-youtube-dictation-toggle` ──> `js/overlay/overlay-controller.js` ──> shared overlay cho YouTube hoặc Web
`lhnSettings.language` storage change ──> `refreshSubtitleLanguageSettings` ──> overlay labels + open Dictation labels
Reader (`LHN_READER_MAIN_SOURCE.getTextBlocks({forceRefresh:true})`) ──> `js/overlay/source/web.js` (`sourceType: web`) ──> content-hash sentence cues: same-document memory snapshot + `WEB_STUDY_CUE_CACHE_GET/SAVE/TOUCH` (7-day sliding TTL) ──> lazy `LHN_TTS`/`BILINGUAL_TRANSLATE` existing caches + `LHN_THUMBNAILS` ──> Overlay/Study Dictation UI/engine; reload/URL change refreshes Reader source, unchanged source can reuse persistent cues; YouTube cache stays separate. `view/cc-mode.js` applies cue-language default (same→primary; different/unknown→bilingual; manual choice wins). Reader stop/start exclusivity, shortcuts, controls and Ambient behavior unchanged
Web TTS (`source/web.js`) ──> `overlay-controller.js` playback controls (`startWebTtsInViewMode`, `syncReadingAudioControls`; từ `study/shadowing/shadowing.js`, v3.5.196) ──> existing `LHN_TTS` chunk callbacks + retained Audio/SpeechSynthesis handle; live speed update and same-position Pause/Play; YouTube and Reader consumers unchanged
Video source (`js/overlay/source/video.js`: `state.allCues`, `sourceLanguage`, video-specific transcript/cache) ──> `overlay-controller.js` / View
  └── `overlay-controller.js` (`LHN_OVERLAY_API`, `LHN_STUDY` activity routing; `LHN_DICTATION` compatibility alias) ──> tab Nói/Chép của `unified/unified-ui.js` (panel Study cũ đã xoá ở v3.5.196)
                                  ├── BILINGUAL_TRANSLATE → câu VI chỉ sau khi đúng
                                  └── browser.storage.local → solved / notes / bản dịch theo source+câu + thống kê từ sai theo video/từ/vị trí
Popup / Reader (chọn giọng) / Dashboard Settings (chọn ngôn ngữ, ô tìm) ── dùng chung ──> shared/search
```

Sidebar trang giữ tab Highlight; Alt+X mở/toggle browser-native AI panel; Hỏi AI mở hoặc giữ panel mở. Provider selection lưu theo window trong `storage.session` và lựa chọn gần nhất trong `storage.local`, đọc qua `pickSelectedProvider` chung; visible tabs chỉ là ChatGPT, Gemini, Claude, còn Grok hidden nhưng registry/auth code không bị xóa. Chromium giữ provider trong iframe; Firefox dùng sidebar native và chuyển provider top-level. Gemini/Claude dùng exact source→conversation mapping, localized prompt, URL injection lúc Send trên source chưa map (gồm prompt tự gõ; source đã map không thêm URL như ChatGPT) và shared opt-in auto-send cho explicit Keepit actions. ChatGPT/Gemini/Claude dùng một pipeline: iframe `page/composer.js` báo `KEEPIT_AI_PANEL_CONVERSATION`, `panel/panel.js` áp `planPanelNavigation()` stay/reload/load, route session (`AI_PANEL_ROUTE_CONTEXT`) mở lại đúng chat cho cả ba AI. User-written prompts không bao giờ auto-send; mapping chỉ sau confirmed send. Riêng ChatGPT chỉ khác ở dữ liệu `?q=` + early marker. Grok embedded sign-in legacy handler chỉ giữ origin validation; không hiện Grok tab/button. Không đọc page body/title/clipboard, không lưu/khôi phục unsent draft. Tab/source context đổi dùng debounce 2 giây; đóng panel hủy timer/request. Không dùng global last-chat URL. Toolbar geometry giữ nguyên; auto-send hiện với ChatGPT/Gemini/Claude. DNR rule 9002 chỉ nhắm subframe trên allowlist provider; không thêm Google auth vào DNR. Manifest không cấp clipboard permission.

Các mũi tên qua `core/messaging` là runtime messages. Settings giao diện được đọc/ghi trực tiếp qua `browser.storage`; không phải mọi luồng đều đi qua Background. Trong Dashboard, `dashboard.js` điều phối Overview, Dictation và Highlights & Notes dưới một `#dashboardScroller`, shared theme và topbar; mỗi route giữ content/logic riêng, vị trí cuộn được lưu độc lập theo tab và restore cùng route cuối sau reload. Highlights & Notes chạy trong cùng document qua event bus nội bộ, nhận snapshot annotations/favorites từ Dashboard; mọi ghi/xuất/review/action quay lại handler hiện có, không thêm API/backend hoặc nguồn lưu annotation thứ hai. Dictation dùng route `dictation`; phiên và tiến độ lấy từ `js/overlay/study/shared/session-index.js`, được đối soát với record thật `dictation:<sourceId>` để phục hồi mục thiếu; YouTube/Web sessions giữ source ID và URL tương ứng, thống kê lỗi đọc từ dữ liệu đã lưu, còn tab hiển thị empty state khi chưa có dữ liệu. Hai route dự phòng Grammar/Library và code riêng chỉ phục vụ chúng đã bị xóa; các route còn lại không đổi.

### OCR responsive — module trình bày dùng chung

`ocr-controller.mjs` giữ engine/state, nhập `ocr-controls.mjs` (mặt nhập số trên input gốc + createFlowSelect, danh sách đầu ra) và `documents-sheets.mjs` (sheet/portal/grip/scrim/cử chỉ/rail dọc). `documents.js` vẫn sở hữu docking, điều hướng, bản dịch, rail ngang và các công cụ thật. `documents-responsive.css` chỉ trình bày các mặt đã duyệt, dùng token chung `theme-tokens.js`. Không có engine, viewer hay storage giả. `drafts` trong OCR controller chỉ là Map theo trang của tài liệu đang mở, xóa khi reset/chuyển tệp; không ghi store trước Áp dụng.

### OCR clean rebuild — ranh giới module mới

`documents.js` → getter host `KeepitOcrDocumentHost` → `ocr-controller.mjs`; canvas dùng `ocrCanvas` trên renderer hiện tại, không viewer/file-store song song. `vendor/ocr` chứa Tesseract worker/core/data, preprocessing demo và PDF exporter deps. `ocr-localize.mjs` dùng catalogue `languages.js`; theme theo setting app. Store `ocr` trong DB Documents v3; purge theo index document. Lớp `.para`/`.en` quay lại controller app. CSS demo scope dưới `.keepitOcr`; chặn root ẩn bắt pointer, reset xung đột `.row`/`.vbanner`, thanh viewer dọc cao 52px theo demo. Không bê toolbar/Reader/Notes giả của demo. Tesseract retry trang lỗi một lần rồi đi tiếp; kết quả một phần đếm đúng lượt hiện tại. Đóng tài liệu đợi PDF export cleanup và chặn tải muộn; ảnh OCR tối đa 16 megapixel. Harness, bằng chứng và script tạm ngoài source. Từ 3.5.615: `.layer` chữ vẫn ở native page units; `.ocrVisualSurface` giãn kích thước và inverse-scale theo `--source-scale` để scan/word/hover/region được vẽ bằng display pixels. `.ocrWordBox` lấy rect chuẩn hóa, không outline text span đã transform; không style nested `.en`. Overlay reset padding/min-width của `.paper` app. Reverse hover khớp cụm geometry/text trước fallback offset để không sai sau vùng append. Từ 3.5.616: host `goTo` riêng OCR truyền `smooth` vào `setPage`; `scrollToPage` giữ đích tạm trong hai flow cuộn, bỏ lệnh trùng cùng đích/pixel, retarget khi resize đổi hình học. Scroll observer không đổi current về trang đi ngang qua; input người dùng nhả đích. `sizePages` không gán scrollTop đè native animation. Điều hướng khác và kiểu xem rời giữ mặc định auto.

### Office trực tiếp — ranh giới renderer630

`documents-renderers.js` sở hữu PDF/DOCX/ảnh và preflight ZIP, lazy-import `documents-pptx.mjs` cho PPTX. Module nhận ZIP đã kiểm, hooks và callback attachBlocks, trả contract pages/render/thumbnail/dispose cũ. XML→SVG/chữ do first-party tạo bằng DOM API, không nới sanitizer của HTML Office. Metadata/text order và render dùng cùng traversal; images theo relationship từng part, cache có giới hạn. `documents.js`, context, Reader, tools, annotation store và OCR không bị thay renderer/UI giả. Font Pangolin có face riêng và OFL trong licenses. Giới hạn/fidelity/anchor cũ xem docs/documents.md.

### UI vùng kéo thả632 — lấy nguồn630 trực tiếp

`watchDashboardDocumentDropUi` trong dashboard.js chỉ observe trạng thái gốc, clone nội dung sang bản sao trình bày inert/pointer-events:none và đo header/sidebar/viewport. Không adopt/move/drop target gốc và không nhận drag/drop/FileList. documents.js cùng toàn bộ renderer/store/HTML/i18n giữ nguyên byte630. CSS chỉ ẩn paint gốc khi có mirror, giữ node/event path; trong fullscreen hiển thị gốc. Không đưa pipeline xử lý tệp631 vào bản632. Baseline/audit chi tiết ngoài app: `/home/user/qa-keepit-632/baseline630.json`.

## 5. Nhật ký

Nhật ký cũ: `docs/changelog/ocr-clean-base-history.md`.

**2026-11-26 | v3.5.673 | Arena sửa:**

- Tóm tắt: theo user đơn giản hóa và chốt “Đang đăng nhập…” disabled (không “Quay lại Google”): click Google ẩn form tức thì trước gửi request, xóa password trong RAM fields; busy guard không reopen/focus/trùng.3guest entries Dashboard + Google ẩn disabled/aria-busy, nhãn en/vi/ko đồng bộ sau menu/settings/translation redraw. Cancel/close giữ form đóng và khôi phục nút; error thật toast Dashboard; success hiện profile. Background bỏ completedPopup/completionId/CLOSE_POPUP ACK và timeout1.5s, finally close owned window sau verify/store hoặc error. Giữ PKCE/session/callback local-page672/căn giữa/key/quyền/Google-only email “ẩn không bỏ”/kính/dữ liệu; focus defense trong service chỉ giữ cho request trùng, UI không gọi.
- File: js/dashboard/dashboard.js, js/background/auth.js, js/core/languages.js (authSigningIn×3), manifest673, README/PROJECT, docs/modules/background.md, docs/modules/dashboard.md, docs/google-auth-test.md; rotate history30. ZIP đầy đủ vendor từ672; chỉ xóa672 sau CRC/manifest/allbytes673. Không source/upload deletion, không commit/push do metadata/quyền ghi đã xóa.
- Kiểm tra:456 Background production VM/fake IndexedDB/mock assertions PASS (direct-close/no-ticket/no-ACK/no1.5s/verified-user gate và PKCE/storage/geometry/callback672/cancel/logout/duplicate regressions).675 production Dashboard HTTP/mock PASS1512×900/390×844/844×390 sáng/tối bằng nút app, en/vi/ko, errors[]: form hidden đồng bộ trước dispatch, disabled/pending3guest entries qua redraw, no-reopen/no-focus/no-ACK/no-duplicate, pending cancel và retry, error toast, profile/old local data/Google-only IDs/legal/computed glass. Browser HTTP click/view pending disabled đã xem; syntax3JS/manifest-onlyversion/i18n×3/ZIP byte+CRC kiểm trước giao. Chưa native extension/Google/OS timing/CSP/ảnh1512+390/crop4×, không coi HTTP/mock là nghiệm thu.

**2026-11-26 | v3.5.672 | Arena sửa:**

- Tóm tắt: sửa popup ở callback chromiumapp hiện DNS error sau Google success. Callback owned tab/top-frame được kiểm URL/code trước, callbackCaptured chống lặp, tabs.update ngay sang bundled auth-completing không query/hash/code/token; update được chấp nhận rồi mới token/user/DB verify. Thất bại chuyển trang thì authPopup/đóng đúng window. Giữ close-ticket ACK/fallback/focus670, bounds669, Google-only671/kính, manifest key/quyền/config và kho học liệu. Trang cục bộ thụ động có status/spinner/reduced-motion, en/vi/ko/theme chung, không đọc callback/DB/gửi auth/network; không website/DNS/Supabase change.
- File: js/background/auth.js, pages/auth-completing.html, css/pages/auth-completing.css, js/pages/auth-completing.js, js/core/languages.js (2keys×3), manifest672, README/PROJECT, docs/modules/background.md, docs/google-auth-test.md; rotate history30. ZIP đủ vendor từ671; chỉ xóa ZIP671 sau kiểm672, giữ ảnh upload mới/source. Không commit/push vì metadata/quyền ghi đã bị xóa.
- Kiểm tra:460 Background production VM/fake IndexedDB/mock assertions PASS (callback trùng/no-secret local URL/navigation fail/cancel race/invalid callback trước transition và hồi quy PKCE/session/ACK/focus);272 local-page HTTP/mock PASS520×680/390×600/844×390 ×3language ×light/dark (i18n/theme/title/resources/overflow/status/no-auth/CSP/live settings/errors[]);495 Dashboard HTTP/mock regression PASS1512×900/390×844/844×390 sáng/tối nút app,3language, errors[]. Harness UTF-8 thiếu ban đầu đã sửa header ngoài source và chạy lại; không vá runtime. Node syntax/resources/i18n/ZIP CRC/allbytes kiểm trước giao. Chưa native Google callback/chặn DNS flash/OS/CSP extension/ảnh1512+390/crop4×; không tuyên bố nghiệm thu bằng mocks.

**2026-11-26 | v3.5.671 | Arena sửa:**

- Tóm tắt: theo user “ẩn không bỏ”, thêm Google-only presentation, giữ toàn bộ email/password/eye/checkbox/register IDs và handlers; class scoped + inert ẩn email group/divider/submit/switches, focus Google. Di chuyển error/legal ra ngoài nhóm bị ẩn, thêm no-sync note và consent text với hai legal links không checkbox hiển thị. Giữ blur24/saturate1.6/alpha.78 và toàn bộ auth/background/session/key/quyền670. Full legal page sửa thông tin auth mẫu sai thành Google/Supabase, bỏ các khẳng định không có server/profile/password lưu thô; vẫn ghi draft/review/contact chưa xong.
- File: pages/dashboard.html, js/shared/auth-popup.js, js/dashboard/dashboard.js, css/dashboard/settings.css, js/core/languages.js (en/vi/ko), pages/legal.html, manifest671, README/PROJECT, docs/modules/dashboard.md và docs/google-auth-test.md; rotate history30. Chỉ giữ ZIP mới nhất sau kiểm, không sửa kho học liệu/OCR hoặc thêm auth network.
- Kiểm tra:495 production Dashboard HTTP/mock Background assertions PASS1512×900/390×844/844×390, sáng/tối bằng nút app,3ngôn ngữ, errors[]. Giữ ID nodes, hidden/inert/no-hidden-focus, no-checkbox notice đúng dưới nút, legal panel/full link hash/noopener, no overflow/computed glass, cancel/refocus/success ACK/reopen/old local data.386 production auth service mocks rerun PASS; syntax3JS/i18n17keys×3 và ZIP byte checks. Đã xem browser HTTP màn ngang thấp; chưa unpacked/ảnh1512+390/crop4×/Google/OS671; không coi mock là nghiệm thu. Chưa commit/push vì metadata/quyền ghi bị xóa.

**2026-11-26 | v3.5.670 | Arena sửa:**

- Tóm tắt: theo user, phối hợp đóng success và refocus popup. Bỏ close tại callback sớm; chỉ sau token+/user/DB verified trả completionId random. Dashboard ẩn form bằng close({immediate:true}) (tắt display transition riêng lần success) rồi ACK ticket đóng Google window; fallback1.5s/UI mất, wrong/replayed ACK không đóng flow khác. Nút Google khi busy gửi FOCUS; active tab/restore minimized/focused existing popup, duplicate GOOGLE join flight + focus, không login trùng. Giữ bounds/key/ID/quyền/PKCE/session/local data; không đổi CSS/HTML/kính hoặc flow đóng bình thường.
- File: js/background/auth.js, js/dashboard/dashboard.js, js/shared/auth-popup.js, manifest670, README/PROJECT, docs/modules/background.md, docs/modules/dashboard.md, docs/google-auth-test.md; rotate history30. Không secrets/new permissions/web/Drive.
- Kiểm tra:386 production service assertions VM/fake IndexedDB/mock APIs PASS (verification/ACK tickets/foreign/replay/fallback/logout/focus/minimized/early-create và hồi quy669);122 Dashboard HTTP assertions1512/390 sáng/tối/mock Background PASS, errors[]. Lượt đầu UI chỉ ra discrete display-transition còn giữ form, sửa transition override riêng success và chạy lại PASS; mở lại khôi phục styles/old data bảo toàn. Syntax3JS/ZIP byte checks riêng. Chưa native extension670/OS focus/ảnh/timing/Google callback; không coi mocks thành nghiệm thu. Không commit/push do metadata/quyền ghi đã bị xóa theo cleanup.

**2026-11-26 | v3.5.669 | Arena sửa:**

- Tóm tắt: chỉ căn giữa popup Google theo bounds cửa sổ sender đã kiểm; thiếu sender windowId dùng last-focused normal. Giữ tọa độ âm khi đa màn hình, thu nhỏ nếu parent nhỏ hơn520×680; lỗi bounds fallback vị trí browser, không chặn login. Local lookup trước create, không chờ crypto/network; kiểm generation/settled sau lookup tránh orphan khi logout. Không đổi key/ID/quyền/PKCE/callback/session/UI/data.
- File: js/background/auth.js (login parentWindowId + tính bounds), manifest669, README/PROJECT, docs/modules/background.md và docs/google-auth-test.md; rotate history30. Không HTML/CSS/OCR/renderer khác.
- Kiểm tra:319 assertions production auth VM/fake IndexedDB/mock APIs PASS, gồm center desktop/restored/offset/negative monitor/small parent/invalid bounds/sender window/logout-during-bounds và hồi quy668. Harness late-create cập nhật để chờ local bounds trước khi mô phỏng logout, không sửa production né test. Syntax/ZIP byte checks riêng. Chưa Chrome/Windows geometry thật/ảnh/click latency/Google callback669; chưa commit/push do metadata/quyền ghi bị xóa theo cleanup.

**2026-11-26 | v3.5.668 | Arena sửa:**

- Tóm tắt: theo yêu cầu popup nhỏ/mở sớm không website riêng, thay launchWebAuthFlow bằng windows.create popup520×680/about:blank trước crypto/network rồi tabs.update Supabase→Google. Nhận callback webNavigation before/commit/error + tab URL chỉ đúng popup tab/top-frame/hostname; giữ scheme/host/path/userinfo/fragment/code check và PKCE + /user. Close/tab-remove/timeout5phút/logout hủy; keepalive windows.get20s trong flow, dọn timers và đóng đúng window. Giữ key/ID667, session/local data và toàn bộ Dashboard UI/kính/scroll.
- File: js/background/auth.js, manifest668 + webNavigation, authPopup/authTimeout/support text en/vi/ko, README/PROJECT, privacy/data inventory, docs/modules/background.md, docs/google-auth-test.md, docs/supabase/SUPABASE_SYNC.md. Không web/remote JS/secret/provider tokens hoặc Drive; không sửa renderer/controller khác.
- Kiểm tra:230 assertions production auth trong VM/fake IndexedDB/mock windows/tabs/navigation/HTTP PASS; create trước crypto/network,520×680, callback đúng tab/frame, callback giả/đúp, retry/close/timeout/late-create/logout và session-refresh/logout races. Syntax2JS/i18n14keys×3 và ZIP byte checks riêng. Không extension668 thật/Google callback/ảnh/OS/hardware latency hoặc timing thực tế; user666 login/reload xác nhận riêng, không suy sang668. Chưa commit/push vì metadata/quyền ghi bị xóa theo cleanup.

**2026-11-26 | v3.5.667 | Arena sửa:**

- Tóm tắt: theo lựa chọn miễn phí, thêm public RSA SPKI manifest.key cố định ID bản unpacked `llccaghalhdccagffjggkjjfghjcphbm`, Supabase redirect `https://llccaghalhdccagffjggkjjfghjcphbm.chromiumapp.org/`. Private key chỉ tạo trong RAM rồi bỏ, không ghi source/gói/disk; không CRX/signing pipeline. Giữ public key qua cập nhật; store sau này căn chỉnh key mục store, không xóa tùy ý. Không sửa auth/runtime/UI hoặc learning storage.
- File: manifest667, README, PROJECT, docs/google-auth-test.md, docs/supabase/SUPABASE_SYNC.md; rotate history30. Ghi nhận người dùng xác nhận666 real Google login + reload còn phiên sau sửa secret. Chuyển ID không tự chuyển dữ liệu: giữ bản cũ/backup/original docs, cài folder riêng, kiểm data rồi tắt bản cũ.
- Kiểm tra: public SPKI parse/ID SHA256 nibble và ZIP byte checks; chạy hồi quy production auth mock với ID667. Chưa nạp extension667/Google thật/ảnh/OS/migration; xác nhận666 không đại diện667. Không commit/push do metadata/quyền ghi bị xóa theo cleanup.

**2026-11-26 | v3.5.666 | Arena sửa:**

- Tóm tắt: sửa lỗi665 khóa cứng ID cũ khiến cài mới không mở Google dù URL mới đã thêm Supabase. Lấy redirect từ identity và chỉ nhận HTTPS root khớp runtime.id Chromium hợp lệ; server vẫn yêu cầu allowlist URL chính xác. Không thay PKCE/callback/session/sender, không mở redirect tùy ý hoặc bật Firefox auth. Giữ nguyên UI/kính/scroll và dữ liệu local; sửa thông báo unsupported redirect đủ en/vi/ko.
- File: js/background/auth.js, js/core/languages.js, manifest666, README, PROJECT, docs/modules/background.md, docs/supabase/SUPABASE_SYNC.md, docs/google-auth-test.md. ZIP666 riêng, giữ665; không Git metadata/secret/tests trong gói.
- Kiểm tra:111 auth assertions PASS bằng VM/fake IndexedDB/mock identity+HTTP gồm ID mới, sai host/scheme/path/query/fragment/userinfo/port, PKCE/restart/refresh/logout races. Syntax2JS và i18n parity PASS; đối chiếu byte gói với665 để đảm bảo UI/runtime khác nguyên vẹn.94 UI assertions là lần665, không chạy lại. Chưa real Google/unpacked/OS/Firefox/ảnh4×; chưa commit/push vì metadata/quyền ghi đã bị xóa theo cleanup.

**2026-11-26 | v3.5.665 | Arena sửa:**

- Tóm tắt: sau cấu hình Google OAuth+Supabase/redirect do người dùng xác nhận, nối Google login thật qua REST PKCE, identity permission, exact callback validation, /user verification, dedicated IndexedDB session/refresh/local+server logout. Owned Dashboard sender allowlist, chỉ trả sanitized profile; generation/write queue hủy callback/refresh cũ sau logout. Provider token không lưu, không Drive scopes; notes/docs/settings và saved-demo-profile không gán/xóa/upload. Giữ Account/form HTML/CSS, ngắt email/Drive giả, remote edit/delete disabled rõ ràng. Không sửa kính/scroll663–664 hoặc bất kỳ renderer/OCR/store nào.
- File: mới `js/background/auth.js`; load/router background và manifest665, Dashboard auth handlers, settings-ui authOnly gate, i18n en/vi/ko, privacy/data inventory, PROJECT/module guides/Supabase contract. Không secret/service_role/Google secret; chỉ project URL/publishable key công khai. QA/scripts/assets tham chiếu trong cache ngoài gói, không tích lũy archive ZIP trùng.
- Kiểm tra: API settings project thật trả Google enabled;68 service assertions PASS với fake-indexeddb/mock HTTP+identity (PKCE/callback/sender/token filtering/restart/refresh/coalescing/cancel/logout races/offline) và94 Dashboard HTTP mock-Background assertions PASS1512/390 sáng/tối (form/eyes/cancel/busy, original Account, dữ liệu cũ/signout/reload, không Drive mẫu), errors[]. Syntax5JS/cấu hình/i18n/pack kiểm riêng. Chưa tự đăng nhập Google bằng tài khoản người dùng; chưa unpacked/CSP/OS/Firefox/4×/realOAuth. Cần người dùng cập nhật đúng folder cũ/Reload rồi thử; metadata+key đã bị xóa theo cleanup, chưa push GitHub. Không coi mock thành nghiệm thu hay cloud backup.

**2026-11-26 | v3.5.664 | Arena sửa:**

- Tóm tắt: theo ảnh38/39 chỉ sửa UI nền vùng tìm kiếm sticky trong Cài đặt: bỏ màu phủ --kp-band khi kp-scrolled (light/dark), giữ transparent để không thành dải đặc; giữ nguyên backdrop blur20/saturate1.4 và mask fade có sẵn. Không đổi ô nhập, hình học/padding/sticky/cuộn, kính chính hoặc bất kỳ JS nào. Guard thanh Keepit663 giữ nguyên.
- File: `css/dashboard/settings.css` sửa hai khai báo background scrolled, bỏ token --kp-band không còn dùng và cập nhật chú thích; manifest664, PROJECT/module Dashboard. Chuyển nguyên bản ghi631 sang archive giữ30mục. ZIP664 riêng, không thay663 hoặc tái tạo661/662.
- Kiểm tra:284check A/B CSS663/664 PASS trên Dashboard thật qua HTTP/API/protocol shim với1512/390 sáng/tối; baseline1512 tái hiện dải màu,390 ô tìm được chuyển ra ngoài cột theo native responsive và giữ nguyên vật liệu. Kiểm cuộn0/60/80/240/500, transparent fixed, blur/mask cũ và kích thước input/main glass/JS không đổi; kết quả trong báo cáo664. Chưa unpacked/CSP/ảnh4×/OS/cảm ứng/GPU/độ mượt; không tuyên bố nghiệm thu extension. Quyền ghi GitHub đang thiếu; local commit/gói không phải xác nhận push.

**2026-11-26 | v3.5.663 | Arena sửa:**

- Tóm tắt: sửa lỗi ảnh37 — cuộn Cài đặt làm thanh Keepit phía sau ẩn/hiện. Handler capture `onScroll` trước đây coi container cao ít nhất nửa viewport là nội dung trang, nên cả sidebar/content của Cài đặt bị nhận nhầm. Thêm một guard chỉ trên Dashboard để bỏ qua cuộn trong `#dashboardSettingsDialog` trước mọi cập nhật scroller/delta/lastTop/bar/nút lên đầu/checkOverlap. Không chặn event, không thay tương tác Settings hoặc cuộn trang ngoài. Không sửa kính mờ/Account/DOCX, không tuyên bố giảm lag.
- File: đúng một dòng runtime trong `js/content/keepit-bar.js`, manifest663, PROJECT và hợp đồng module Content. Toàn bộ runtime/assets khác giữ nguyên660. Không dùng lại số bản đã hủy, không tạo lại ZIP đã xóa. Chuyển nguyên bản ghi630 sang archive để giữ30mục.
- Kiểm tra: node syntax/diff;27check controller với hàm production trích nguyên văn, baseline660 tái hiện nhận nhầm, fixed không đổi state/scroller/lastTop gián tiếp/RAF, giữ page delta/ẩn-hiện và web không bị filter theo ID. Browser HTTP nạp Dashboard/bar thật, API/protocol shim:83check PASS, errors[], sáng/tối, thanh ẩn/hiện, sidebar/content cuộn lên/xuống không đổi bar/nút lên đầu; đóng Settings rồi cuộn trang vẫn hoạt động. Dùng scroller trang bổ sung chỉ trong QA cho hồi quy; không sửa production DOM. Chưa unpacked/CSP/390/cảm ứng/4×/OS/hardware; không khẳng định ảnh hoặc hiệu năng extension. Đóng gói/hash và trạng thái push trong báo cáo riêng; quyền ghi GitHub đang bị từ chối.

**2026-11-26 | v3.5.660 | Arena sửa:**

- Tóm tắt: người dùng xác nhận tab Tài khoản657 bị thay sai; khôi phục nguyên section/template và nhánh render từ656, không dựng UI mới. Bỏ preview Account/email-provider/Drive summary/Sync chèn vào657–659, CSS/controller liên quan; đầy đủ ảnh hồ sơ/tên/username/email/Google linked/đăng xuất/vùngxóa. Bỏ ép displayName review cố định để native đổi tên có hiệu lực. Giữ luồng auth+optionalDrive659 và DOCX658; profile review edit chỉRAM, bảo vệ savedlocalprofile; avatar async/undo không chạy sang phiên khác.
- File: `pages/dashboard.html`, `js/dashboard/dashboard.js`, `js/dashboard/settings-ui.js`, `css/dashboard/settings.css`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`; chuyển nguyên bản ghi629 sang archive giữ30mục.
- Kiểm tra: 204check A/B với mã656 thật:1512/390×sáng/tối×vi/en/ko,guest/signedin markup exact,computedstyle+geometry mọi node Account khớp,đủhàng/nút,đổitên/username/email,avatar dialog,deleteaccordion/confirmcancel,logout/savedprofile bảo toàn;47check native auth/optionalDrive659 hồi quy390vi+sauđóavatar import/remove/undo/logoutguard,savedprofile không đổi,errors[]. Toànsection HTML+nhánhrender Account nguyênbyte656,17file Documents/DOCX nguyênbyte659/658,509ID unique/khôngthêmnhãn,221asset hash đúng;node syntax2JS/git diff --check,10workspace tests PASS. Đã nhìn browserHTTP1280 Account phục hồi; chưa ảnhextension/crop4×. ZIP/source/hash kiểm riêng sau đóng gói. Không khẳng định pixel/unpacked/CSP/ảnhextension/crop4×/OS/device acceptance; chưa có backend Google/Drive hoặc backup thật.

**2026-11-26 | v3.5.659 | Arena sửa:**

- Tóm tắt: áp dụng demo v4 đã duyệt, khôi phục form đăng nhập/đăng ký gốc657 đã bỏ qua. Email→Google chooser→Drive grant; Google→basic profile→Enable/Later→Drive grant dùng lại identity hoặc đổi tài khoản. Để sau/từ chối giữ Keepit; link RAM nhớ qua logout, Autooff/reconnect, cài mới kiểm/khôi phục remote trước merge/upload, tệp gốc mặc định tắt. Sáu kịch bản review, offline/conflict, hủy khi đổi tab/đóng/logout/pagehide; Account email/provider/Drive summary. Một notice review rõ ràng, không auth/network/backup thật; localprofile cũ không bị ghi đè bởi phiên thử. Giữ nguyên DOCX658 và tính năng không liên quan.
- File: `pages/dashboard.html`, `css/dashboard/settings.css`, `js/dashboard/dashboard.js`, `js/dashboard/settings-ui.js`, `js/core/languages.js`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`; lưu nguyên bản ghi628 vào changelog giữ30mục. Form/shared validator/eyes/terms giữ handler hiện có; nội dung privacy/terms khớp RAM.
- Kiểm tra: 492 check nativeDashboard HTTP+APIfixture trên12tổhợp1512/390×sáng/tối×vi/en/ko;11check guestSync→formgốc/khôngloginlần2/đổitàikhoản/đóngSettings/logoutcancel/giữlink/optionaloriginals/disconnectcancel,errors[]. Geometry modal/form sau animation nằm trongviewport; progress rgb(120,99,223);17file Documents/DOCX nguyên byte658,221asset hash đúng;53flowkeys đủ3ngônngữ,HTMLrefs đúng/khôngthêmduplicateID (SignOut trùng template có sẵn). Node syntax3JS/git diff --check,10workspace unit tests; ZIP/source/hash kiểm riêng sau đóng gói. HTTP fixture không phải unpacked hay bằng chứng Google auth/backup; chưa ảnhextension1512/390/crop4×/CSP/OS/hardware/cài lại2thiếtbị thật. Harness đã sửa boot chờ responsive-nav và chờ hết animation trước đo; không sửa app để né kết quả test.

**2026-11-26 | v3.5.658 | Arena sửa:**

- Tóm tắt: tái hiện HR cùng byte mẫu; auto1200/240=5 bị v4 dựng thành line-height795px, đẩy HR/REPORT khỏi bìa xanh xuống nội dung. Chỉ xấp xỉ1.2 như v1 khi auto>1.2 và linebox vượt cả khung/chữ thường; giữ exact/atLeast/auto còn vừa. Không dispatch theo file/hash hoặc bê worker v1 vào app; giữ selectable HTML/width/tracking/wrap. Không sửa Drive/Reader/tools/store/CSS/parser.
- File: `js/dashboard/documents-docx.mjs`, `manifest.json`, `PROJECT.md`, `docs/documents.md`; chuyển nguyên bản ghi627 sang archive để giữ30mục.
- Kiểm tra:84check HTTP actualrenderer trước/sau5DOCX (HR4/Annual5/Book3/Small6/Weekly3) + fixture6kiểu giãn dòng; chữ/count/remount/Range-selection,4mẫu khác geometry trang1 nguyên vẹn. Worker v1 thật đối chiếu enhanced:true; native Documents yHR-30.82/REPORT97.96 giống worker trên cùng môi trường (font bounding box không phải mép mực).14check nativecontroller+API/protocolshim import/tênđổi/trùng/chọnchữ/page2→1/Gốc→Đọc→Gốc/1280-390 sáng-tối; errors[]. Harness ban đầu Blob khác realm, phép đo Range chứa inlinebox và stable-worker flagfalse gây kết quả sai; đã sửa harness, không sửa app né test. Node syntax/git diff --check sạch;221asset hash đúng,10/10 workspace tests. ZIP kiểm manifest/entry/hash riêng sau đóng gói. Chưaunpacked/CSP/ảnh/crop4×/device/OSpicker/notes/translateTTS-AI thật/pixel acceptance.635 chỉ là mốc tích hợp, chưa tái hiện visually bản635 riêng.

**2026-11-26 | v3.5.657 | Arena sửa:**

- Tóm tắt: theo lựa chọn mô phỏng qua ask_user, nối native Dashboard Sign in (Account/menu/header/openAccount/Google nút cũ) với chooser mẫu ban.demo@example.com→consent Bật đồng bộ/Để sau. Chọn mẫu chỉ tạo phiên RAM, không tự kết nối; Later/đóng giữ phiên nhưng Driveoff. Enable dùng native Backup tab, mở detail đúng portrait, chạy ngay một luồng; lần đầu hiển thị kiểm tra backup cũ/khôi phục sample trước phases cũ. Sync/menuSync tái dùng phiên, không picker lặp; tệp gốc mặc địnhoff. Disconnect giữ phiên, Signout reset phiên+Drive/timer. Template Account mẫu đọc-only có notice, giữ nguyên guest/signed-in template cũ; không ghi/xóa hồ sơ local trước đó, reload bỏ sample và phục hồi localprofile nếu có. UI nav preference tabcuối vẫn hoạt động bình thường; không OAuth/Drive/realdata.
- File: `pages/dashboard.html`, `css/dashboard/settings.css` (chỉ thêm consent/session styles, Drive656 block nguyên byte), `js/dashboard/settings-ui.js`, `js/dashboard/dashboard.js` (bridge/native entry/session render/navigation), `js/core/languages.js`10keys×3, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`, `docs/pending-notes.md`.
- Kiểm tra:567 HTTP checks actualDashboardSettings/API/protocol/topframeshim;5width1512/994/650/390/283×760 sáng/tối×vi/en/ko chooser/consent translated/focus/fit/noOverflow/cancel/Later/reuse/samplelabels/storageequal/signout,3lang Enable/firstremotecheck/samplerestore/options/filesphase/disconnect/staletimer/menu/nativeexport/import/reload/noOAuthrequests/errors[].115 thêm18mobilecases650/390/283×2theme×3lang consent→nativeBackupdetail/title/progress/completion,headerclosedSettings/cancelpendingconsent/preservedseedlocalprofile→sample→signout→reload. Trustedpointer994dark SignIn/Escape/reopen/sample/Enable và browserviewconsent/progress. Node syntax/gitdiffcheck;6521nhãn cũkhôngđổi+30nhãnmới;Backup panel/Drive656CSS/oldauthmarkup+sharedauth/localaccountmodule/defaults/settings/backup/overview/documents/bar/icons/logo byte-exact. QA reload shim ban đầu reset RAM storage, đã sửa backing sessionStorage chỉ trong harness và chạy lại; không đưa shim vào app. Chưaunpacked/CSP/PNGcrop4×/pixel/device/nativeDrive; không claim backup thật hay UI acceptance từ HTTP.

**2026-11-26 | v3.5.656 | Arena sửa:**

- Tóm tắt: sau ảnh31/32 và yêu cầu làm đúng demo, dựng lại Drive block từ markup/rules demo v2. Thêm account-row flex bao cả account/disconnect, avatar G/B32px, status grid5px/dot7px (neutral/busy/green done), Sync tách class action chung để giữ nền tím/theme, progress track/fill DIV4px cùng ARIA. Scope CSS riêng để không bị global button/form/heading/theme ghi đè; dùng typography/padding/material demo. Giữ nhãn simulation, không thay nội dung thành báo backup thật; không thêm conflict flow ngoài yêu cầu. Modal655 và local Xuất/Nhập không đổi.
- File: `pages/dashboard.html`, `css/dashboard/settings.css`, `js/dashboard/settings-ui.js` (chỉ render avatar/dot/fill+ARIA), `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`.
- Kiểm tra: 1921/1921 A/B HTTP computed styles+hình học card/account/disconnect/status/dot/Sync/SVG ở disconnected/completed; 600/600 intro/logo/title/options/row/text/switch/scope style và kích thước; 460/460 hồi quy modal/chọn sample/progress/auto/files/disconnect/cancel/tabcancel/staletimer/storageequal/localexport/import/errors[]. Ma trận5width1512/994/650/390/283×760, sáng/tối, vi/en/ko. Demo reference dùng nguyên source, harness chuẩn hóa card/section width, text/lang và tải cùng Inter (offline demo không font-face; app có Inter GoogleFonts sẵn); không so toàn cửa sổ/layout parent. Live browser view994sáng thấy completedB/disconnectcùnghàng/núttím/dotxanh. Byte-exact ngoàiBackupHTML, modal655, local/options/scope/disclosure markup, backup/defaults/settings/i18n/overview/documents/bar/icons/logo; simulationlogic unchanged except visual render; manifest chỉversion; node/gitdiffcheck. Chưaunpacked/CSP/PNGcrop4×/pixel/device/OSpicker/realDrive; không claim extension/pixel acceptance.

**2026-11-26 | v3.5.655 | Arena sửa:**

- Tóm tắt: sửa hai lệch so với demo v2 được người dùng chỉ ra: progress native xanh→ép appearance:none/track/value tím brand Chromium+khai báo Firefox; modalconnect bỏ styleauthglass400, dùng demo510px/padding24/radius18/nềnđặc light#f4f4f9/dark#232329/avatarB32px, tiêu đề khôngsuffix, tài khoản mẫu/email2dòng, footer cấpquyền/khôngnhậpmậtkhẩu. Disclosuremôphỏng vẫntrênmodalvàcard;nativefocus/Escape/backdropvàluồng654khôngđổi;portraitsheetnhưdemo.
- File: `css/dashboard/settings.css`, `pages/dashboard.html`, `js/core/languages.js` vi/en/ko, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`;controller/backup/localexportimport/defaults/quyềnmanifestkhôngđổi.
- Kiểm tra:91progressHTTPchecks5width×2theme(active/explicitnativeCSSOM/tokenpurple/geometry/completion/overflow/errors;Firefoxchỉsourcekhôngruntime);460modal+regressionHTTPchecks5width×2theme×3lang(size/material/avatar/footer/focus/overflow/nativebuttons) vàconnect/progress/options/files/disconnect/tabcancel/storageequal/import/export/errors. Thấyvàđãsửacontaminationglobalformgrid14px→scopedblock,gap0,buttonfont400. Chưaunpacked/CSP/PNGcrop4×/pixel/device/OAuthDrive;khôngclaimpixel-identicalvớiảnhngườidùng.

**2026-11-26 | v3.5.654 | Arena sửa:**

- Tóm tắt: người dùng yêu cầu bấm như demo và chọn phương án mô phỏng qua ask_user. Bật Sync mở native modal tài khoản mẫu ban.demo@example.com, progress3phase(+files), toggleauto/tệpgốc, confirm/canceldisconnect. Nhãn mô phỏng luôn hiển thị/cảprogress/success;khôngGooglelogin/Drive/network/userdata/storage. StateRAM,khôngautoscheduler;busylock,timercancelđổitab/đóngSettings/pagehide;giữXuất/Nhập thật.
- File: `pages/dashboard.html`, `css/dashboard/settings.css`, `js/dashboard/settings-ui.js` (tái dùng init/sync previews), `js/core/languages.js` vi/en/ko, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`, `docs/pending-notes.md`.
- Kiểm tra:340/340 actualDashboardSettings HTTP/API/protocol/topframeshim,5size1512/994/650/390/283×760 sáng/tối ×3lang modalfit/focus/disclosure/localbuttonstyle/markup;3langsampleconnect/progress/repeatclicklock/options/filesphase/canceldisconnect/disconnect/tabcancel/staletimer/storageequal;nativeexportoptions/importhandler/errors[]. Trustedpointer994darkSync/modal/Escape/reopen/sampleclick. Sourceexistingpreviewsbyte-exacttrừinit/syncwiring;controllers/backup/defaults/settings/PDF/overview/bar/icons/logo byte-exact;manifestchỉversion;node/gitdiffcheck. Chưaunpacked/CSP/PNGcrop4×/pixel/device/OSpicker/OAuthDrive;hoàntấtmôphỏngkhôngcónghĩasaolưuthật.

**2026-11-26 | v3.5.653 | Arena sửa:**

- Tóm tắt: tích hợp UI demo Google Drive v2 đã duyệt vào tab Sao lưu hiện có; đúng PNG Drive offline, card account/status, một nút Đồng bộ và hai công tắc. Chỉ UI: disabled/off, hiển thị chưa triển khai và nhắc xuất cục bộ; không tài khoản giả/giả success/timer demo/OAuth/network/storage. Xuất/Nhập native nguyên markup/handlers. Dịch vi/en/ko; không tạo tab mới.
- File: `pages/dashboard.html`, `css/dashboard/settings.css`, `assets/icons/google-drive.png`, `js/core/languages.js`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`, `docs/pending-notes.md`.
- Kiểm tra:571/571 actualDashboardSettings HTTP/API/protocol/topframeshim,1512/994/650/390/283×760 sáng/tối ×vi/en/ko:route/overflow/material/labels/logo/disabled/localexportmarkup-style-options/importhandler/privacyreachable/errors[]. Manual994dark trustedpointer mở menuXuất. Source ngoài Backupbyte-exact,controllers/backup/settings/defaults/overview/PDFCSS/bar/icons byte-exact,manifest chỉversion,logo byte-exactdemo;nodecheck/gitdiffcheck. Chưaunpacked/CSP/PNGcrop4×/pixel/device;chưaOSfilepicker/import-exportfileendtoend/OAuth/Drive/sync;khôngtuyênbốđồngbộhoạtđộng.

**2026-11-26 | v3.5.652 | Arena sửa:**

- Tóm tắt: theo yêu cầu bỏ vệt xanh bên mép PDF khi chọn chữ. Tái hiện bằng PDF.js vendored/CSS thực/PDF tổng hợp: BR hasEOL absolute không tọa độ sinh hộp chọn x=mép trang. Ẩn BR hết vệt nhưng mất newline nên loại; chỉ BR::selection transparent không đủ. Thêm parent `.pdfTextLayer::selection{background:transparent}`, giữ span/.en::selection tím và BR trong DOM; không đổi JS/renderer/toolbar/dữ liệu.
- File: `css/dashboard/documents.css`, `manifest.json`, `PROJECT.md`, `docs/documents.md`.
- Kiểm tra:177/177 actualDocuments HTTP/API/protocol/topframeshim, native fileinput/import/store/render PDF fixture,1512/994/390/283×696 sáng/tối; chọn nhiều dòng xuôi/ngược/một dòng, selectedtextbyte-equalbaseline(4newlinegiữ),BRcount/displaygiữ,rangegeometrykhôngđổi,purpleselectiongiữ,parenttransparent,deselect/errors[]. Browser994dark nhìn thấy hết vệt xanh, chữ tím vẫn chọn, trusted pointer drag kiểm hiển thị. CSSexactonlyruleaddition/gitdiffcheck;khôngđổiJSnhưngchưatestactionDịch/AIexternal/ghiannotationendtoend. Chưaunpacked/CSP/PNGcrop4×/pixel/OSclipboard/userPDF/hardware;khôngdùngHTTPthaynghiệmthuextension.

**2026-11-26 | v3.5.651 | Arena sửa:**

- Tóm tắt: xử lý báo cáo Tổng quan luôn giật khi vuốt sau tải, các tab khác bình thường. Chẩn đoán A/B trên cùng Dashboard sau reveal ổn định: bỏ blur cải thiện, bỏ riêng will-change/transform không cải thiện; chỉ bỏ 4 khai báo backdrop-filter blur16/saturate180% của card sáng/tối. Giữ opacity/màu/border/shadow/reveal, header/todaycard/Keepitbar glass, icon650 và các route/controller.
- File: `css/dashboard/overview.css`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`.
- Kiểm tra:171/171 actualDashboard HTTP/API/protocol/topframeshim,5size1512/994/650/390/283×696 sáng/tối:10cardblur→0, cardgeometry/materialkhácthuộctínhblurkhôngđổi,headerblur12/todaycardblur5/barstylegiữ,1outerroot/scrollđầuđáy/footerinvariant/reveal/routes/errors[]. Manual994 chuột trusted20events xuốngđáy793/lênđầu0/errors[]. Chẩnđoán12lượtCSSon/off; đo product/baseline6lượt3vòngđảothứtự:354framemỗinhánh,frame>25ms43→10,>40ms12→0; p95mỗilượtbảnmới16.8ms vs33.3–50msbảncũ. ChỉlàsandboxrAFvớiHTTPemptydata,khôngđồngnghĩaFPSthiếtbị. SourceexactCSSonly4linesdeleted/gitdiffcheck. Chưaunpacked/CSP/PNGcrop4×/pixel/hardware/useracceptance.

**2026-11-26 | v3.5.650 | Arena sửa:**

- Tóm tắt: userảnh26muốncáciconTổngquanbằngiconMởbảngquảnlý. Chỉthayglyph`nav-overview`trongsharediconsbằng4rect7×7/rx1đúngSVGnútpopup`#dashboard`;sidebarDashboard,KeepitbarDashboard/Homevàfallbacknavtựđọctừnguồnchung. KhôngđổiiconDashboardtoolkhác,khôngCSS/size/stroke/color/label/handler/layout/storage/auth.
- File: `js/shared/icons.js`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`;chuyểnnguyênvănbảnghi619sanghistorygiữ30mục. Diffcủasharediconsxácnhậnchỉglyphnav-overviewđổi,cácglyphkhácnguyênbyte;popup/barcontrollers/responsivenav/header/menuplan/Notes/Documentsgiữnguyênbyte.
- Kiểm tra:122/122actualDashboard+Home+barHTTP/API/protocol/topframeshim,5size1512/994/650/390/283×696sángtối. FetchSVGpopupthậtđốichiếustructuralrectattributes4vịtrísidebar/fallback/Dashboardbar/Homebar;baseline649khácđúng,650khớp. Soexactcomputedwidth/height/stroke/fill/display/padding/margin/radiustrước-sau,các5navglyphkhácgiữnguyên. Clickbar/fallback/sidebarvẫnvềOverview,errors[];khôngtestHomeAPIopenrealtabvìshim.
- Kiểm tra:trustedpointer994darkclicksidebarTổngquan→routeOverview,đãxembrowsercảsidebar/bar4ôđều. `qa-keepit-650/ui-final.json`, `pointer-overview.json`, `preserved.json`ngoàiapp;node/diffchecks. Chưaextensionunpacked/CSP/device/PNGcrop4×,khôngcoiHTTPshimlànghiệmthuảnhextension.

**2026-11-26 | v3.5.649 | Arena sửa:**

- Tóm tắt: theo ảnh25, bỏ cloud ở đầu menu tài khoản và chuyển nhãn gói sang vị trí bên phải cloud cũ, không còn dưới email. Dùng cùng mộtmenu648choheader/sidebar, khôngclone. Giữ mục Đồng bộ dữ liệu và các accountactions;khôngđổiauth/license/storage.
- File: `pages/dashboard.html` di chuyển badge thành sibling identitycopy, `.kp-plan-badge` và SVGshield mặcđịnh; `dashboard.js` xóa rendercloud/noderefs, đánhdấuguestidentity; `settings-ui.js` PLAN.set renderSVG+labelmenu giốngSettings; `css/dashboard/settings.css` mởrộngchínhselectorbadgeSettingssangidentitymenu(kểcảguest/free/trial/Pro/Ultra/dark),khôngchéppalette/ruleriêng. `dashboard.css` xóa CSScloud/nhãnmenu cũ; manifest/PROJECT/module docs. Chuyểnnguyênvănbảnghi618sanghistorygiữ30mục.
- Kiểm tra:654/654 actualDashboardHTTP/API/protocol/topframeshim.5size1512/994/650/390/283×696sángtối,80biếnthểkháchfree/signedfree/trial/keyA/keyB×header/sidebar(trênphonekhôngtestsidebarẩn). MỗibiếnthểbắtcloudDOM/CSSnodekhôngcòn,badgeparent/vịtríbênphảicănggiữahàng,soexactcomputedstylesvàSVG/labelvớiSettings,height21/viewport/authactions/toggle;en-vi-ko vẫnSVG/actionsettings/errors[]. Profile/planhookschỉserverresponse,khôngauth/license/storageacceptance.
- Kiểm tra: trustedpointer994dark mởheader→menu nhãnbênphải/tênemailkhôngcloud, bấmsidebar→cùngmenuvịtrímới;browserviewđãxem,mẫusốđobadgeCSSkhớpSettings. `qa-keepit-649/ui-final.json`, `pointer-header.json`, `pointer-sidebar.json`, `preserved.json`ngoàiapp. Node/diffcheck;Notes647/responsivenav/CSS/layout/bar/Documents/accountstoregiữnguyênbyte. Chưaextensionunpacked/CSP/device/PNGcrop4×/realprofile/license.

**2026-11-26 | v3.5.648 | Arena sửa:**

- Tóm tắt: userảnh24 và chốt chỉavatar32 trênheader,nhãmgóitrongmenu. Bỏheaderlocaldatapill/logicstatus/CSSriêng;thêmavataricon-onlycótitle/ariaen-vi-ko,syncchungrenderProfileMenuvớisidebar(ảnh/chữcái/khách). GiữnguyênexportAllslot/menu và dữliệuthuộctab;≤360pxchỉẩnnhãnDữliệuKeepittrangNotesđểkhôngtràn,khôngẩnexportbutton.
- Tóm tắt: mộtmenu`#profileMenu`cũ,khôngclone;headeropenportalbody/fixed,dướiavatar,clampleft/top/heightvàscrollmenu;sidebarrestoreparent/anchorcũ. ARIAexpandedđồngbộhaibutton;clickngoài/Escape/route/scroll/resize/blurđóng;keyboardopenfocusaction,Escapereturntrigger. Export/avatarđónglẫnnhau. Menu hiệntên/email/góithựctừSettingsplancontroller;kháchMiễnphí,khônghardcodeKeepitPro,khôngđổiauth/license/schema/storage.
- File: `pages/dashboard.html`, `js/dashboard/dashboard.js`, `js/dashboard/settings-ui.js`, `css/dashboard/dashboard.css`, `overview.css`, `responsive.css`, manifest/PROJECT/module docs. Headerclassavatar táidùngmaterial/img/glyphsidebar;khôngđổiNotes647/ownernoteactions/CRUD/keepitbar/Documents/responsivenav. Chuyểnnguyênvănbảnghi617sanghistorygiữ30mục. Userđãxácnhậnlayout645tốt,gỡpendingtrùng.
- Kiểm tra:709/709actualDashboardHTTP/API/protocol/topframeshim5tab×5size1512×900,994/650/390/283×696sángtối:avatar32/noheaderpill/icononly/label/viewport/guestfree/signedinitial/image/removeimage/menuidentityplan/action/aria/Escape/clickoutside/route/sidebar/headerheight/retainedexport4formats/en-vi-ko/scroll/resize/errors[]. 25/25bổsung trênsourcecuối4size:export↔avatarmutualclose/keyboardfocus/Escape/nativeauthpopup(no submit).247/247Notes647hồiquychạyvớisource648. Header709chạytrước3bổsungmenuintegration,25checksaunàychạysourcecuối. Profile/planhookschỉappendserverresponseđểkiểmpresentation,khônglogin/license/storageacceptance.
- Kiểm tra: trustedpointer390HTTPclickavatar→menuhiệnHusonQA/email/Miễnphí,khôngtên/planngoàiheader;Escape→Enterreopen. LượtQAđầubắtwidth31.85dođangreveal,đãđợianimationsettle(khôngsửaapp);lượtkếbắtNotes283tràn18pxđãsửaresponsivehideinfobadgenarrow. Reports`qa-keepit-648/header-matrix.json`, `menu-integration.json`, `notes-regression-247.json`, `pointer-observed.json`, `preserved.json`ngoàiapp. Node/diffchecks;chưaextensionunpacked/CSP/device/PNGcrop4×/realauth. FixturekhôngcommitZIP.

**2026-11-26 | v3.5.647 | Arena sửa:**

- Tóm tắt: user ảnh22–23 sửa yêu cầu bộ lọc; màu chỉ có số lượng, bỏ mẫu/tổng. Yêu thích và màu là lựa chọn loại trừ nhau, không giao hai điều kiện như646; active/aria-pressed đồng nhất. Chọn Yêu thích clear màu; chọn màu/Tất cả clear Yêu thích; chọn nguồn reset về Tất cả, cả nhánh snapshot/toolbar tự đổi selection. Snapshot cùng nguồn không reset. Thay ký tự♥ bằng SVGheart cùngmodule, dùng classlucidesmall13px có sẵn, không CSSmới/không đổi icon khác.
- File: `js/dashboard/highlights-notes.js`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`; chuyển nguyên văn bản ghi615 cũ sang history đã thực hiện646, lần647 chuyển616 để giữ30bản ghi. Layout/cuộn645/barfooter644/sourceCSS642/Documents/Dashboardowner/CRUD/storage/Settings nguyênbyte.
- Kiểm tra:247/247 actualDashboardHTTP/API/protocol/top-frame shim,650/283/1238×696 và800×1100 sáng/tối. Baseline646 tái hiện2active/favoritequa trang/fraction/textheart;647 countsonly/exclusiveactive/notesđúngmàuhoặcfavorite/resetmàu+favoritekhiđổinguồn/snapshotcùngnguồngiữ/khácnguồnreset/globalpagefavorite/localemptykhôngmấtnguồn/real37→0→37/Back/en-vi-ko/errors[]. Lượtđầuharnessclickselectorallkhôngscopechọnnhầmnútngoàinotes,đãlưufailurevàscope#noteColorFilters,khôngsửaappvìlỗiharness.
- Kiểm tra: pointer thật650dark chọnĐỏ3→Yêuthích2 chỉfavoriteactive,hiện2notekhácmàu;Back→nguồnB tựTấtcả1/favorite0khôngactive;đãxembrowserHTTP. Artifacts `qa-keepit-647/ui-final.json`, `pointer-favorite-replaces-red.json`, `pointer-source-reset.json`, `preserved.json` ngoàiapp;SHA2JSONgốc/copynguyênbyte,chỉQA/khôngcommitZIP. Node/diffchecks;chưaunpacked/CSP/device/crop4×/importer/storageacceptance.

**2026-11-26 | v3.5.646 | Arena sửa:**

- Tóm tắt: sửa lỗi ảnh19–21; ♥ Yêu thích trong hàng màu là bộ lọc notes cục bộ giống màu, không phải lọc trang. Gỡ `favoriteNotes` khỏi `filteredRecords()` và `favoriteVideoPages()`; màu/♥ gọi `refreshSelectedNotes()` chỉ render selected notes. Giữ giao màu+favorite trong `renderSelected()`, empty cục bộ khi0kết quả, header/URL/metadata/selection/library không mất; global page favorites không đổi.
- File: `js/dashboard/highlights-notes.js`, `manifest.json`, `PROJECT.md`, `docs/modules/dashboard.md`. Không sửa CSS/layout645 đã được user xác nhận, bar/footer644, Documents, Dashboard owner/CRUD/storage/Settings.
- Kiểm tra: 227/227 actual Dashboard HTTP+API/protocol/top-frame shim, 650/283/1238×696 và800×1100 sáng/tối. Baseline645 tái hiện mất nguồn khi♥0;646 giữ source DOM identity,37→0→37, không mutation khi lọc; hai nguồn/6notes màu giao favorite, snapshot0, toolbar page favorites/video0notes, bỏ favorite cuối, Back, en/vi/ko/errors[]. Test optimistic bỏ favorite cuối chặn bridge fixture từ shim trước owner (ID không trong DB), rồi inject authoritative snapshot; không gọi đây là storage acceptance. Harness đầu chặn bridge quá muộn gây owner gửi snapshotDB rỗng, đã lưu failure và sửa shim QA, không sửa app vì lỗi harness.
- Kiểm tra: pointer browser thật650 bật♥0 vẫn ByeTOEIC/URL/37metadata/chip/library1, tắt khôi phục37 không Back; `qa-keepit-646/ui-final.json`, `pointer-empty.json`, `pointer-restored.json`, `preserved.json` ngoài app. SHA2uploadgốc/copy nguyên byte; responsive645/bar644/Dashboard/Documents/sourceCSS giữ nguyên. `node --check`, `git diff --check`; chưa unpacked/CSP/device/ảnhpixel4×, JSON injection không phải importer. Dữ liệu riêng không commit/ZIP.

**2026-11-26 | v3.5.645 | Arena sửa:**

- Userảnh17:Backlộtrênngangpháheader do644thêmclassicon-button(ruleIDdisplayinline-flexthắng.rn-backdisplaynone). Guard`#dashboardHighlightsNotesView #notesHeader > .rn-back`displaynone!important,chỉportraitbody.rn-hn-detailshowgrid!important. Khôngbỏstyleicon/Backdọc.
- Userảnh18:ý"vuốtlêntrêncủatabGhi chúgiốngTrangnguồn"làcầnintro/stats/search/topbarvẫnởtrênchitiết;644chỉsửaouter-scrollnhưngvẫnhideupperlàsaiý. Gỡẩn4upperkhốivàdetailrootgrid2hàng/workspacehàng1/footerhàng2,giữgridnormalintro1/stats2/toolbar3/workspace4/footer5.ChỉswapSource/Notes;openanchortớiworkspacedướisharedheader,chophépcuộnlênĐẦUTABvẫndetail,Backrestorelistpos.
- Giữ644baroverlayfootermọitabkhôngdịch,notesouterpage/observer,khôngđổisource642/landscapecolumns/Docs641/CRUD/Settings. Phạmvi2logicfiles+manifest/docs. QA645:184/184HTTP/API/protocolshim,6viewport1238/994/696vuông/650/283×696và800×1100,sángtối,3dataempty/1/37notes. Backẩnsource/ngang/empty,showchỉdetaildọc;upperrowsgiữcontentY(trừstickyportal),mởworkspacekèmscrollclampởpagebottomkhionenotengắn,scrolltop0thấyintro/statsvẫndetail,searchreachable/filter0/clear,37lastnote,footercontentYinvariantbarfold/show,Backrestore/rotate,errors[]. QAassertanchor≤topbar+50đượcchỉnhđểchấpnhậnpagebottomclampởsinglenote;khôngthêmpaddinggiảvàoroot.
- PointerHTTP650real37notes18trustedwheel:clickdetail→vuốtlênstats→đầutab(pageTop0,introY91,all4upperdisplayed,bodyvẫnrn-hn-detail)→cuộnxuốngsearchthấyởtrênnotespanelkhôngBack. ui-final.json,pointer-stats-in-detail.json,pointer-tab-top-in-detail.json,pointer-search-above-detail.jsonởqa645. SHA2uploadgốcnguyênbyte;keepit-bar644/dashboard641/highlightsNotesJS+CSS642byteunchanged. Chưaunpacked/CSP/device/crop4×;privateJSONchỉcopylocalQA.

**2026-11-26 | v3.5.644 | Arena sửa:**

- Userảnh14/15/16vàchốtfooterMỌITAB:barẩnhiệnkhôngđẩyfooter,nestedscrollNotesdetailkhócchịu/phảivuốttranggiốngchưabấmvào. GỡtoànbộsyncDashboardBottom/clearancevar/gắnheightvớibar/preservebottomlastTop;baroverlaykhônglayoutsideeffect,scrollpadding/paddingphoneKeepit0cốđịnh. KhôngchỉváfooterNotes. Fallbackrnnavgiữreserve72cốđịnhvìkhôngphảiKeepitbar.
- DọcNotesdetailroot/workspace/panel/cardlistheightauto,notesListoverflowvisible/flexnone,header/filtercuộncùngouterdashboardScroller. Giữwraptitle643 vàgridautofit,Backdùngicon-buttonchungthaynềnbluegeneric;khôngđổisource642/ngang/CRUD/storage/Settings. NotesrevealrootdashboardScrollertheoviewportđúngkhicuộntrang;ngangvẫntínhnotesListclipping.
- QA644:201/201global(1baseline+200checks5routeOverview/Dictation/Notes/Documents/Trash×650/283/518/994×sángtối),actualbarfold/show/repeatedfold;scrollHeight/rootheight/padding/footercontentYinvariant.Trashkhôngcófooterđượcđoshell,Documentsđofooteriframe;tail1200pxQAngoàimainđểđiềukhiểnbartrênshortview,khôngđổiapp.76/76detail(baseline643nestedscroll+real1/37notes),650/283/518×696và800×1100sángtối;outerheadercuộnkhuất/vềtop,lastnotereveal/backsourceposition/grid-list/empty,errors[]. InitassertscrollHeight==clientHeightbắtvisualrevealtransform+5pxtrênoverflowvisible,khôngphảinestedscroll;đổitiêuchíđúngoverflowvisible+scrollTop0vàthửcuộnouter,cũngbỏoverflowhiddennotespanelđểfocuskhôngtạoinnerscrollcontainer. Global201phầnpassedđượclưuriêngtrướcrundetail76.
- PointerHTTP650real37notes:54trustedwheel,cảtrangcuộn0→2592→0,cardlisttop0,headerY17→-2575→17;barshid→bbarfootercontentY3254.4375,height3288,pad0khôngđổi,errors[].global-201.json,detail-final.json,pointer-folded/shown/top.jsonởqa644;JSONgốcSHAnguyênbyte,chỉcopylocalQA/khôngGitHub/package.Chưaunpacked/CSP/device/crop4×.

**2026-11-26 | v3.5.643 | Arena sửa:**

- User650×696: Trangnguồn642đẹp, bấmchi tiết headerbịcắtvàkhungnotesngắn. Repro642titley=-2/header17..108/metabottom126; headerflexco91pxgiữakhung456. Chỉportraitdetail: gridheaderback/actions hàng1/sourceinfohàng2fullwidth,flexnone,URLellipsis/meta/titlewrap; cardgridauto-fitmin240giữcôngtắcgrid/list, khôngéphaicộthẹp. Detailfullviewporttrừclearancebar/fallback;notesflexscroll/footerđáy;backkhôiphụcscrollnguồn.
- Fixture650×950bắtlỗimới: notesList>=nửaheightđượcthanhKeepitcoilàmain;thanhfoldđổiclearance→viewportnotesgiãn/clampscroll→lastTopcũcoilàcuộnlên→barhiệnlại vànotechótbịkhuất. Thêmnotes-onlypreservebottom/re-readlastToptrongsync/onScroll;giữđường640Dashboardscroller/webkhôngđổi.
- Phạmvi:responsive.css,responsive-nav.js,keepit-bar.js(notesdetailintegration),manifest,docs. CSSnguồn642,highlights-notes.js,Documents641giữnguyên;khôngCRUD/storage/Settings/PHONE/RAIL.
- QA:401/401focusedChromiumHTTP+API/protocol/topframeshim:650/641/518/283×696,800×1100,650×950,sángtối,longtitle/clippingbaseline,sourcegeometryexact,header/buttons/filtersnotoverlap,fillviewport,internalbottomstable/grid-list/colorfilter/Back/Enter/rotation;2realJSON(1+37annotations)192checksriêng:exactcount,reachlastnote,noouterjump,exportmenu,back.18/18smoke:omitKeepitbarJSfixturechỉserver→fallback283/rail650/footer,5routevàDocumentsframe1125=ceil1124.906.162/162Documents641rerun:resize/bottom/theme/route/idle/growfixture/importDOCX/viewer/filter;errorsparent/child[]. KhôngcoiHTTPshimgiốngunpacked/CSP/device/crop4×.
- PointerHTTP650:longtitleđủ3dòngsauclick;dùng37notethật40trustedwheel→lastnotefullyvisible,notesListscrollTop2573=max2573,barfoldbottom0/panel636,headergiữy,backvềnguồn,errors[]. Artifactui-final-401.json,smoke-18.json,documents-regression-162.json,pointer-long-title.json,pointer-user37-bottom/back.jsontrongqa643. LượtQAđầusettingsthemecậpnhậttrướcsnapshotbịinitxóafixture→đợiloadrồiinject;khôngphảilỗiapp. Lượt950bắtbarfeedbackthậtđãfix;khôngchỉnớiassertion.2fileuploadđốichiếuSHAnguyênbyte,chỉcopylocalQA/khôngGitHub/package.

**2026-11-26 | v3.5.642 | Arena sửa:**

- Tóm tắt: bỏ minimum650 và stacked panels dưới680 của Highlights & Notes; ngang hai cột co giãn bằng cao, dọc cao>rộng dùng list→detail nhất quán. Workspace clamp360–560px theo100dvh-240px. Nguồn rỗng/lọc không kết quả hiện thông báo dịch sẵn, giữa vùng thoáng; note list rỗng không chiếm khoảng trước empty state. Giữ cuộn bên trong và notes detail display:flex; footer detail luôn sau workspace.
- Phạm vi: CSS embedded/responsive, controller Notes trong responsive-nav, renderSources, manifest và docs. Không đổi shared PHONE/RAIL, Settings, Documents641/Keepitbar640, storage hay CRUD.
- Kiểm tra:209/209ChromiumHTTPactualDashboard+API/protocol/topframeshim,8viewport1238×696/641×696/518×696/283×696/800×1100/994×696/696×696/518×400,sángtối,rỗng/150fixture/filteredempty/nhãnen-vi-ko/list→detail→back/Enter/xoayngang;notesoverflowauto,sourceoverflowauto,equalheight,footerdướidetail,errors[]. MediaorientationportraitcònbaoquátvuôngnênNotesdùngaspect-ratio<1/1đúngquyướccao>rộng;Settingskhôngđổi. Pointer641bấmnguồn,cuộn8wheelsteps từhighlight29→9 (chờrevealhiện),header/panelkhôngdiđộng,backvềlist,errors[]. Bắtfooterauto-placementnhảylêntrướcworkspacekhiẩncácpanelđầu,đãđặtgrid-row1workspace/2footerchỉdetail. TestfootercầnscopetrongH&NthayvìfooterOverviewẩn. Documents641/bar640sourcebyte-identical. KhôngcoiHTTPshimlànghiệmthuunpacked/CSP/thiếtbị/crop4×.

