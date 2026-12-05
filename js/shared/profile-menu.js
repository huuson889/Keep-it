// One account-menu definition for Dashboard and home; public avatar also serves the Keepit tools sheet.
(() => {
  "use strict";
  const guest = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
  const escape = v => String(v || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const name = p => String(p?.displayName || p?.username || p?.email?.split("@")[0] || "").trim();
  const avatar = p => !p ? guest : (/^data:image\/(png|jpeg|webp);base64,/.test(p.avatarDataUrl || "") ? `<img src="${escape(p.avatarDataUrl)}" alt="">` : escape(Array.from(name(p) || "?")[0].toLocaleUpperCase()));
  // Shared badge presentation only; existing USAGE_STATUS decides entitlement and plan.
  function plan(id,t) {
    const plans = {free:["usagePlanFree",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3zm0 2.18l6 2.25v4.57c0 4.54-3.2 8.91-6 10.08-2.8-1.17-6-5.54-6-10.08V6.43l6-2.25z" fill="currentColor"></path></svg>'],trial:["usagePlanTrial",'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.2 2.3a.6.6 0 0 1 1.05.5L12.9 10h6.3a.6.6 0 0 1 .46.98l-8.86 10.7a.6.6 0 0 1-1.05-.5L11.1 14H4.8a.6.6 0 0 1-.46-.98z"/></svg>'],keyA:["usagePlanKeyA",'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.2 2.3a.6.6 0 0 1 1.05.5L12.9 10h6.3a.6.6 0 0 1 .46.98l-8.86 10.7a.6.6 0 0 1-1.05-.5L11.1 14H4.8a.6.6 0 0 1-.46-.98z"/></svg>'],keyB:["usagePlanKeyB",'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.6 7.4a.8.8 0 0 1 1.26-.83l4.3 3.3 3.15-5.3a.8.8 0 0 1 1.38 0l3.15 5.3 4.3-3.3a.8.8 0 0 1 1.26.83l-2.1 10.1a1.2 1.2 0 0 1-1.18.95H5.88a1.2 1.2 0 0 1-1.18-.95z"/></svg>']};
    plans.pro=plans.keyA;plans.ultra=plans.keyB;plans.unknown=["accountUnknown",plans.free[1]];
    id = Object.hasOwn(plans,id) ? id : "free"; const [key,svg] = plans[id];
    return {id,key,svg,html:svg+`<span data-i18n="${key}">${escape(t(key))}</span>`};
  }
  const markup = () => `<div id="profileMenu" class="dashboard-avatar-popover" hidden>
        <div class="dashboard-avatar-identity kp-account-plan is-guest">
          <div class="dashboard-avatar-identity-copy"><strong id="profilePopoverName">Bạn</strong><span id="profilePopoverStatus" data-i18n="profileSignInToSync">Đăng nhập để đồng bộ</span><span id="profilePopoverEmail" hidden></span></div>
          <span id="profileMenuPlan" class="kp-plan-badge" data-plan="free"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3zm0 2.18l6 2.25v4.57c0 4.54-3.2 8.91-6 10.08-2.8-1.17-6-5.54-6-10.08V6.43l6-2.25z" fill="currentColor"/></svg><span data-i18n="usagePlanFree">Miễn phí</span></span>
        </div>
        <div class="dashboard-avatar-options">
          <a href="#" class="dashboard-avatar-item" data-profile-menu-action="account"><span class="dashboard-avatar-menu-icon" data-settings-menu-icon="account">${globalThis.LHN_ICONS.profile("account")}</span><span data-i18n="profileItemAccount">Hồ sơ cá nhân</span></a>
          
          <button id="profileAppearanceToggle" class="dashboard-avatar-item" type="button" data-profile-menu-action="appearance"><span class="dashboard-avatar-menu-icon" data-settings-menu-icon="appearance">${globalThis.LHN_ICONS.profile("appearance")}</span><span data-i18n="appearance">Giao diện</span></button>
          <a href="#" class="dashboard-avatar-item" data-profile-menu-action="shortcuts"><span class="dashboard-avatar-menu-icon" data-settings-menu-icon="shortcuts">${globalThis.LHN_ICONS.profile("shortcuts")}</span><span data-i18n="keyboardShortcuts">Phím tắt</span></a>
          <a id="profileMenuSyncItem" data-profile-menu-action="backup" href="#" class="dashboard-avatar-item" hidden><span class="dashboard-avatar-menu-icon" data-settings-menu-icon="backup">${globalThis.LHN_ICONS.profile("backup")}</span><span data-i18n="profileItemSync">Đồng bộ dữ liệu</span></a>
          <a id="profileMenuHelpItem" href="#" class="dashboard-avatar-item" data-profile-menu-action="about" hidden><span class="dashboard-avatar-menu-icon" data-settings-menu-icon="about">${globalThis.LHN_ICONS.profile("about")}</span><span data-i18n="profileItemHelp">Trợ giúp &amp; Phản hồi</span></a>
        </div>
        <div class="dashboard-avatar-logout"><a id="profileMenuLogoutAction" href="#" class="dashboard-avatar-item" data-profile-menu-action="logout" hidden><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
  <polyline points="16 17 21 12 16 7" />
  <line x1="21" x2="9" y1="12" y2="12" /></svg><span data-i18n="profileLogout">Đăng xuất</span></a><button id="profileMenuGuestLogin" class="dashboard-avatar-item dashboard-avatar-guest-login" type="button" data-profile-menu-action="login"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/></svg><span data-i18n="profileLogin">Đăng nhập</span></button></div>
      </div>`;
  const bell = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';
  const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const trigger = () => `<div class="kp-header-actions kp-account-plan is-guest"><style>${LHN_THEME.css(".kp-header-actions")}</style>
    ${globalThis.LHN_STUDY_STREAK?.markup() || ""}<button id="headerNotificationsToggle" class="kp-header-icon" type="button" aria-haspopup="dialog" aria-controls="headerNotifications" aria-expanded="false">${bell}<span class="kp-header-unread" aria-hidden="true"></span></button>
    <button id="headerThemeToggle" class="kp-header-icon" type="button" aria-pressed="false"></button>
    <span id="headerProfilePlan" class="kp-plan-badge kp-header-plan" data-plan="free"></span>
    <button id="dashboardHeaderProfileToggle" class="dashboard-header-profile-toggle" type="button" aria-haspopup="true" aria-controls="profileMenu" aria-expanded="false"><span id="dashboardHeaderProfileAvatar" class="profile-avatar profile-avatar-guest kp-account-avatar">${guest}</span></button>
    <section id="headerNotifications" class="kp-notifications" popover="auto" role="dialog" aria-labelledby="headerNotificationsTitle">
      <div class="kp-notice-heading"><strong id="headerNotificationsTitle"></strong><button type="button" class="kp-header-icon" data-notice-settings>${globalThis.LHN_ICONS.render("settings")}</button></div>
      <div class="kp-notice-tools"><div role="group"><button type="button" data-notice-filter="all"></button><button type="button" data-notice-filter="unread"></button></div><button type="button" data-notice-readall></button></div>
      <div class="kp-notice-list"></div>
    </section>${globalThis.LHN_STUDY_STREAK?.panelMarkup() || ""}</div>`;

  const identityBindings = new WeakSet();
  function render(root, profile, t) {
    const menu = root.querySelector("#profileMenu"); if (!menu) return;
    for (const el of menu.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
    root.querySelector("#profilePopoverName").textContent = profile ? name(profile) : t("profileGuest");
    const email = root.querySelector("#profilePopoverEmail"); email.textContent = profile?.email || ""; email.hidden = !profile?.email;
    root.querySelector("#profilePopoverStatus").hidden = !!profile;
    const identity = menu.querySelector(".dashboard-avatar-identity");
    for (const card of root.querySelectorAll(".kp-account-plan")) card.classList.toggle("is-guest", !profile);
    for (const [key, value] of Object.entries({ role:"button", tabindex:"0", "aria-haspopup":"dialog", "aria-label":t("profileLogin"), "data-profile-menu-action":"login" })) {
      if (profile) identity.removeAttribute(key); else identity.setAttribute(key, value);
    }
    if (!identityBindings.has(identity)) {
      identityBindings.add(identity);
      identity.addEventListener("keydown", event => {
        if (event.target === identity && identity.dataset.profileMenuAction === "login" && ["Enter", " "].includes(event.key)) {
          event.preventDefault(); identity.click();
        }
      });
    }
    for (const id of ["profileMenuSyncItem","profileMenuHelpItem","profileMenuLogoutAction"]) root.querySelector("#"+id).hidden = !profile;
    root.querySelector("#profileMenuGuestLogin").hidden = !!profile;
    for (const el of root.querySelectorAll("#dashboardHeaderProfileAvatar, #profileMenuToggleAvatar")) { el.innerHTML = avatar(profile); el.classList.toggle("profile-avatar-guest", !profile); }
    const button = root.querySelector("#dashboardHeaderProfileToggle"); if (button) { button.title = t("profileMenuToggleTitle"); button.setAttribute("aria-label", t("profileMenuToggleTitle")); }
  }
  function updatePlan(root, id, t) {
    const badge = plan(id,t);
    for (const card of root.querySelectorAll(".kp-account-plan")) card.dataset.plan = badge.id;
    for (const el of root.querySelectorAll('#profileMenuPlan, #headerProfilePlan')) {
      el.dataset.plan = badge.id; el.innerHTML = badge.html; el.setAttribute('aria-label', t(badge.key));
    }
  }
  function syncHeaderTheme(root, dark, t) {
    const bellButton = root.querySelector('#headerNotificationsToggle');
    if (bellButton) { bellButton.title = t('notifications'); bellButton.setAttribute('aria-label', `${t('notifications')} · ${bellButton.querySelector('.kp-header-unread')?.textContent || '0'}`); }
    const button = root.querySelector('#headerThemeToggle'); if (!button) return;
    const label = t(dark ? 'popupLightMode' : 'popupDarkMode');
    button.innerHTML = dark ? sun : moon; button.title = label;
    button.setAttribute('aria-label', label); button.setAttribute('aria-pressed', String(dark));
  }
  // v3.5.804: real notifications from js/background/notifications.js (demo: notifications-demo-v2). Items carry i18n keys
  // and plain numbers only; this device keeps them (30 days, max 50). One icon per type in the accent tile.
  const NOTICE_GROUP = { due:'Study', streak:'Study', mile:'Study', week:'Study', pro:'Account', quota:'Account', login:'Account', sync:'Sync', trash:'Sync', update:'Keepit', tip:'Keepit' };
  const NOTICE_ICON = {
    due:'<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    streak:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    mile:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    week:'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    pro:'<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/>',
    quota:'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    login:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    sync:'<path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/>',
    trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    update:'<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    tip:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'
  };
  const NOTICE_KEY = 'keepit-notices:v1';
  const noticeIcon = type => NOTICE_ICON[type] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${NOTICE_ICON[type]}</svg>` : bell;
  function attachHeader(root, {t, isDark, toggleTheme, openSettings, beforeOpen = () => {}, openReview = () => globalThis.LHN_DASHBOARD_START_REVIEW?.()}) {
    const button = root.querySelector('#headerNotificationsToggle'), panel = root.querySelector('#headerNotifications'), theme = root.querySelector('#headerThemeToggle');
    if (!button || !panel || !theme) return () => {};
    let filter = 'all', disposed = false, placeFrame = 0, items = [], seenAt = 0;
    // v3.5.796: study streak left of the bell (extension pages only; see study-streak.js).
    const streak = globalThis.LHN_STUDY_STREAK?.attach(root, { t, openReview, onOpen:() => { close(); beforeOpen(); } }) || { close() {}, dispose() {} };
    // t() of the Home page takes no variables: fill {n} here; "@key" values are i18n keys (tier, plan, feature names).
    const fill = (key, vars = {}) => String(t(key)).replace(/\{(\w+)\}/g, (_, k) => { const v = vars?.[k]; return v == null ? '' : typeof v === 'string' && v.startsWith('@') ? t(v.slice(1)) : String(v); });
    const ago = at => {
      const sec = Math.min(0, Math.round((at - Date.now()) / 1000)), abs = Math.abs(sec);
      try {
        const format = new Intl.RelativeTimeFormat(t('noticeLocale'), { numeric:'auto' });
        if (abs < 60) return format.format(0, 'second');
        for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) if (abs >= size) return format.format(Math.round(sec / size), unit);
      } catch { /* very old engines */ }
      return new Date(at).toLocaleString();
    };
    const close = (focus = false) => {
      cancelAnimationFrame(placeFrame); placeFrame = 0;
      if (panel.matches(':popover-open')) panel.hidePopover();
      panel.hidden = true; button.setAttribute('aria-expanded','false');
      if (focus) button.focus({preventScroll:true});
    };
    const ring = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const count = button.querySelector('.kp-header-unread');
      for (const [el, cls, ms] of [[button,'is-ringing',950],[count,'is-bump',550]]) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }
    };
    // The bell rings once for unread items newer than the last ring (page open or while open), only in a visible tab.
    const maybeRing = () => {
      if (disposed || document.visibilityState !== 'visible' || !items.some(n => !n.read && n.at > seenAt)) return;
      seenAt = Date.now(); ring();
      LHN_MESSAGING.sendMessage({ type:'KEEPIT_NOTICES_SEEN' }).catch(() => {});
    };
    const paint = () => {
      const unread = items.filter(n => !n.read).length;
      button.title = t('notifications'); button.setAttribute('aria-label', `${t('notifications')} · ${unread}`);
      const count = button.querySelector('.kp-header-unread'); count.textContent = unread > 9 ? '9+' : unread; count.hidden = unread === 0;
      panel.querySelector('#headerNotificationsTitle').textContent = t('notifications');
      const settings = panel.querySelector('[data-notice-settings]'), label = t('settings') + ': ' + t('notifications'); settings.title = label; settings.setAttribute('aria-label',label);
      for (const el of panel.querySelectorAll('[data-notice-filter]')) {
        el.textContent = t(el.dataset.noticeFilter === 'all' ? 'headerNoticeAll' : 'headerNoticeUnread');
        el.setAttribute('aria-pressed', String(el.dataset.noticeFilter === filter));
      }
      panel.querySelector('[role=group]').setAttribute('aria-label',t('notifications'));
      const all = panel.querySelector('[data-notice-readall]'); all.textContent = t('headerNoticeReadAll'); all.disabled = unread === 0;
      const visible = items.filter(n => filter === 'all' || !n.read), none = filter === 'all' ? 'headerNoticeEmptyAll' : 'headerNoticeEmpty';
      panel.querySelector('.kp-notice-list').innerHTML = visible.length ? visible.map(n => `<button type="button" class="kp-notice-item ${n.read ? '' : 'is-unread'}" data-notice-id="${escape(n.id)}"><span class="kp-notice-symbol" aria-hidden="true">${noticeIcon(n.type)}</span><span><strong>${escape(fill(n.tk, n.vars))}</strong><span>${escape(fill(n.bk, n.vars))}</span><small>${escape(ago(n.at))} · ${escape(t('noticeGroup' + (NOTICE_GROUP[n.type] || 'Keepit')))}</small></span><i aria-hidden="true"></i></button>`).join('') : `<div class="kp-notice-empty" role="status">${bell}<strong>${escape(t(none))}</strong><span>${escape(t(none + 'Help'))}</span></div>`;
    };
    const load = box => {
      if (disposed) return;
      items = (Array.isArray(box?.items) ? box.items : []).filter(n => n && typeof n.id === 'string' && Object.hasOwn(NOTICE_GROUP, n.type));
      seenAt = Math.max(seenAt, Number(box?.seenAt) || 0);
      paint(); maybeRing();
    };
    const stored = (changes, area) => { if (area === 'local' && changes[NOTICE_KEY]) load(changes[NOTICE_KEY].newValue); };
    const refresh = () => { if (document.visibilityState !== 'visible') return; LHN_MESSAGING.sendMessage({ type:'KEEPIT_NOTICES_LIST' }).then(r => { if (r?.ok) load(r); }).catch(() => {}); };
    // Where an item leads: the Dashboard handles it in place; Home opens the streak here or asks the background to open the Dashboard.
    const go = action => {
      if (!action) return;
      if (typeof globalThis.LHN_DASHBOARD_NOTICE === 'function') { globalThis.LHN_DASHBOARD_NOTICE(action); return; }
      const fire = root.querySelector('#headerStreakToggle');
      if (action === 'streak' && fire && !fire.hidden) { fire.click(); return; }
      LHN_MESSAGING.sendMessage({ type:'KEEPIT_NOTICE_OPEN', action }).catch(() => {});
    };
    const content = root.querySelector('#dashboardScroller') || root.host || document.documentElement;
    const anchor = button.closest('#dashboardSharedTopbar,.home-profile-row') || button;
    const viewport = window.visualViewport;
    const place = () => {
      if (disposed || panel.hidden) return;
      const gap = 12, box = button.getBoundingClientRect(), area = content.getBoundingClientRect();
      const viewLeft = viewport?.offsetLeft || 0, viewTop = viewport?.offsetTop || 0;
      const viewWidth = viewport?.width || document.documentElement.clientWidth, viewHeight = viewport?.height || innerHeight;
      const left = Math.max(viewLeft, area.left), right = Math.min(viewLeft + viewWidth, area.right);
      const width = Math.max(0, Math.min(288, right - left - gap * 2)); // v3.5.800: = streak popover width
      panel.style.width = width + 'px';
      const x = matchMedia('(orientation: portrait)').matches ? (left + right - width) / 2 : box.right - width;
      panel.style.left = Math.max(left + gap, Math.min(x, right - gap - width)) + 'px';
      const css = getComputedStyle(panel);
      const controlsHeight = panel.querySelector('.kp-notice-heading').offsetHeight + panel.querySelector('.kp-notice-tools').offsetHeight
        + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth);
      const top = Math.max(viewTop + gap, Math.min(anchor.getBoundingClientRect().bottom + 8,
        viewTop + viewHeight - gap - Math.min(controlsHeight + 44, Math.max(0, viewHeight - gap * 2))));
      panel.style.top = top + 'px';
      panel.style.maxHeight = Math.max(0, viewTop + viewHeight - gap - top) + 'px';
    };
    const resize = () => {
      cancelAnimationFrame(placeFrame);
      placeFrame = requestAnimationFrame(() => { placeFrame = 0; place(); });
    };
    const geometryObserver = new ResizeObserver(resize);
    geometryObserver.observe(content); geometryObserver.observe(anchor);
    const open = event => {
      if (!panel.hidden) { close(); return; }
      beforeOpen(); streak.close(); paint(); panel.hidden = false;
      if (typeof panel.showPopover === 'function') panel.showPopover();
      place(); button.setAttribute('aria-expanded','true');
      if (event.detail === 0) panel.querySelector('[data-notice-settings]').focus({preventScroll:true});
    };
    const click = event => {
      const target = event.target.closest('[data-notice-settings],[data-notice-filter],[data-notice-readall],[data-notice-id]'); if (!target) return;
      if (target.hasAttribute('data-notice-settings')) { close(); openSettings(); return; }
      if (target.dataset.noticeFilter) filter = target.dataset.noticeFilter;
      if (target.hasAttribute('data-notice-readall')) { items.forEach(n => { n.read = true; }); LHN_MESSAGING.sendMessage({ type:'KEEPIT_NOTICES_READ', all:true }).catch(() => {}); }
      if (target.dataset.noticeId) {
        const item = items.find(n => n.id === target.dataset.noticeId); if (!item) return;
        item.read = true; paint(); close();
        LHN_MESSAGING.sendMessage({ type:'KEEPIT_NOTICES_READ', id:item.id }).catch(() => {});
        go(item.action); return;
      }
      paint();
      if (!target.isConnected) (panel.querySelector(`[data-notice-id="${target.dataset.noticeId}"]`) || panel.querySelector('[data-notice-filter]')).focus({preventScroll:true});
    };
    const themeClick = async () => {
      close(); streak.close(); theme.disabled = true;
      try { await toggleTheme(); }
      catch (error) { console.warn('Could not save header theme',error); theme.title = t('headerThemeError'); }
      finally { if (!disposed) { theme.disabled = false; syncHeaderTheme(root,isDark(),t); } }
    };
    const outside = event => {
      const path = event.composedPath();
      if (event.currentTarget === document && root.host && path.includes(root.host)) return;
      if (!path.includes(panel) && !path.includes(button)) close();
    };
    const key = event => { if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); close(true); } };
    const scroll = event => { if (!event.composedPath().includes(panel)) close(); };
    const toggle = event => { if (event.newState === 'closed' && !panel.matches(':popover-open')) { panel.hidden = true; button.setAttribute('aria-expanded','false'); } };
    const avatar = () => { close(); streak.close(); };
    button.addEventListener('click',open); panel.addEventListener('click',click); panel.addEventListener('toggle',toggle); theme.addEventListener('click',themeClick);
    const profile = root.querySelector('#dashboardHeaderProfileToggle'); profile?.addEventListener('click',avatar);
    root.addEventListener('pointerdown',outside); root.addEventListener('keydown',key); root.addEventListener('scroll',scroll,true);
    if (root !== document) { document.addEventListener('pointerdown',outside); document.addEventListener('keydown',key); }
    window.addEventListener('resize',resize);
    viewport?.addEventListener('resize',resize); viewport?.addEventListener('scroll',resize);
    panel.hidden = true; syncHeaderTheme(root,isDark(),t); paint();
    const visibility = () => { refresh(); maybeRing(); };
    browser.storage.onChanged.addListener(stored); document.addEventListener('visibilitychange', visibility); refresh();
    return () => { disposed = true;close();streak.dispose();browser.storage.onChanged.removeListener(stored);document.removeEventListener('visibilitychange',visibility);geometryObserver.disconnect();viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',resize);button.removeEventListener('click',open);panel.removeEventListener('click',click);panel.removeEventListener('toggle',toggle);theme.removeEventListener('click',themeClick);profile?.removeEventListener('click',avatar);root.removeEventListener('pointerdown',outside);root.removeEventListener('keydown',key);root.removeEventListener('scroll',scroll,true);if(root!==document){document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);}window.removeEventListener('resize',resize); };
  }
  function attachHome(root, {t, notify}) {
    const menu = root.querySelector("#profileMenu"), button = root.querySelector("#dashboardHeaderProfileToggle");
    let revision = 0, disposed = false, refreshTimer=null;
    const close = (focus = false) => { clearTimeout(refreshTimer);refreshTimer=null;menu.hidden = true; button.setAttribute("aria-expanded", "false"); if (focus) button.focus(); };
    const badgeFor=id=>updatePlan(root,id,t);
    const disposeHeader = attachHeader(root, { t, isDark:() => root.querySelector(".dev")?.classList.contains("dark"), toggleTheme:async () => { const saved = await LHN_SETTINGS.get(); await LHN_SETTINGS.save({ ...saved, sidebarTheme:root.querySelector(".dev")?.classList.contains("dark") ? "light" : "dark" }); }, openSettings:() => { void LHN_MESSAGING.sendMessage({type:"OPEN_DASHBOARD_SETTINGS",settingsTab:"notifications"}); }, beforeOpen:close });
    async function refresh() {
      const stamp = ++revision;
      try { const [r,usage] = await Promise.all([LHN_MESSAGING.sendMessage({type:"KEEPIT_AUTH_STATUS"}),LHN_MESSAGING.sendMessage({type:"USAGE_STATUS"}).catch(()=>null)]); if (!disposed && stamp === revision && r?.ok) { render(root,r.profile,t); badgeFor(r.profile ? (usage?.state==='ready'&&usage.accountId===r.profile.id ? usage.planId : "unknown") : "free"); clearTimeout(refreshTimer);if(r.profile&&!menu.hidden&&document.visibilityState==="visible"&&navigator.onLine!==false)refreshTimer=setTimeout(()=>void refresh(),Math.max(1000,Math.min(300000,Number.isFinite(usage?.refreshAfterMs)?usage.refreshAfterMs:300000))); } } catch { if(!disposed&&stamp===revision)badgeFor("unknown"); }
    }
    button.addEventListener("click", event => {
      event.stopPropagation(); const open = menu.hidden; close(); if (!open) return;
      menu.hidden = false; button.setAttribute("aria-expanded","true");
      const r = button.getBoundingClientRect(), gap = 12, width = menu.offsetWidth;
      const top = Math.max(gap, Math.min(r.bottom + 8, innerHeight - gap - 80));
      menu.style.setProperty("--profile-menu-top",top+"px"); menu.style.setProperty("--profile-menu-left",Math.max(gap, Math.min(r.right-width,innerWidth-gap-width))+"px");
      menu.style.setProperty("--profile-menu-max-height",Math.max(0,innerHeight-top-gap)+"px");
      if (!event.detail) menu.querySelector("[data-profile-menu-action]")?.focus();
      void refresh();
    });
    menu.addEventListener("click", async event => {
      const action = event.target.closest("[data-profile-menu-action]")?.dataset.profileMenuAction; if (!action) return;
      event.preventDefault(); close();
      if (action === "logout") {
        ++revision;
        try { const r = await LHN_MESSAGING.sendMessage({type:"KEEPIT_AUTH_SIGN_OUT"}); if (disposed) return; if (r?.ok) { render(root,null,t); badgeFor("free"); notify(t(r.revoked === false ? "authSignedOutLocal" : "kpSignedOut")); } else notify(t(r?.error || "authFailed")); } catch { if (!disposed) notify(t("authNetwork")); }
      } else if (action === "login") void LHN_MESSAGING.sendMessage({type:"OPEN_DASHBOARD_ACCOUNT"});
      else void LHN_MESSAGING.sendMessage({type:"OPEN_DASHBOARD_SETTINGS",settingsTab:action});
    });
    const outside = event => {
      const path = event.composedPath();
      // Outside a closed ShadowRoot, the path hides the menu/button behind its host.
      // Internal pointer events are classified at the root, not again at document.
      if (event.currentTarget === document && path.includes(root.host)) return;
      if (!path.includes(button) && !path.includes(menu)) close();
    };
    const key = event => { if (event.key === "Escape" && !menu.hidden) { event.preventDefault(); close(true); } };
    const changed = (message,sender) => { if (message?.type === "KEEPIT_AUTH_CHANGED") { badgeFor("unknown");void refresh(); } else if(message?.type==='KEEPIT_PLAN_CHANGED'&&sender?.id===browser.runtime.id&&(!sender.url||sender.url===browser.runtime.getURL('js/background/background.js'))){void refresh();} };
    const visible = () => { clearTimeout(refreshTimer);refreshTimer=null;if (document.visibilityState === "visible") void refresh(); };
    const resize = () => close();
    document.addEventListener("pointerdown",outside); root.addEventListener("pointerdown",outside); root.addEventListener("keydown",key); window.addEventListener("resize",resize); window.addEventListener("scroll",close,{passive:true}); window.addEventListener("blur",close); document.addEventListener("visibilitychange",visible);
    LHN_MESSAGING.onMessage.addListener(changed);
    render(root,null,t); void refresh();
    return () => { disposed = true;disposeHeader();clearTimeout(refreshTimer); ++revision; document.removeEventListener("pointerdown",outside); root.removeEventListener("pointerdown",outside); root.removeEventListener("keydown",key); window.removeEventListener("resize",resize); window.removeEventListener("scroll",close); window.removeEventListener("blur",close); document.removeEventListener("visibilitychange",visible); LHN_MESSAGING.onMessage.removeListener(changed); };
  }
  globalThis.LHN_PROFILE_MENU = Object.freeze({markup,trigger,render,avatar,name,plan,updatePlan,syncHeaderTheme,attachHeader,attachHome});
  const mount = document.getElementById("profileMenuMount"); if (mount) mount.outerHTML = markup();
  const header = document.getElementById("profileHeaderMount"); if (header) header.outerHTML = trigger();
})();
