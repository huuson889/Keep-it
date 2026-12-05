// v3.5.804: Keepit notifications (demo: Keepit-OCR-Demo/notifications-demo-v2.html).
// The bell list lives on this device only (storage.local, 30 days, max 50) — never synced or sent anywhere.
// Each item stores i18n keys + plain variables (never note text); pages render them in the user's language.
// Desktop (OS) notifications are limited to «cards due» (9:00) and «streak about to break» (reminder hour),
// at most once a day each, never during quiet hours (22:00–7:00), and only while Settings allows them.
(() => {
  'use strict';
  const KEY = 'keepit-notices:v1', STATE = 'keepit-notices-state:v1', TICK = 'keepit-notices-tick', SNOOZE = 'keepit-notices-snooze';
  const OS_PREFIX = 'keepit-notice:', MAX = 50, DAY = 86400000, KEEP = 30 * DAY;
  const DRIVE_CONFIG = 'keepitDriveAutoV1', DRIVE_STATE = 'keepitDriveAutoStateV1', STUDY_KEY = 'keepit-study-days:v1';
  const GROUP = { due:'study', streak:'study', mile:'study', week:'study', pro:'account', quota:'account', login:'account', sync:'sync', trash:'sync', update:'keepit', tip:'keepit' };
  const SWITCH = { study:'notifyStudy', account:'notifyAccount', sync:'notifySync', keepit:'productUpdatesEnabled' };
  // Same milestones as js/shared/study-streak.js (TIERS / SMALL / MARKS).
  const TIERS = [1, 30, 100, 200, 365, 500, 1000], UPGRADES = TIERS.slice(1), SMALL = [3, 7, 10, 14, 50, 150, 250, 300, 400, 600, 700, 800, 900];
  const MARKS = [...new Set([...SMALL, ...UPGRADES])].sort((a, b) => a - b);
  const tierOf = n => { let t = 1; TIERS.forEach((min, i) => { if (n >= min) t = i + 1; }); return t; };
  const isMark = n => MARKS.includes(n) || (n > 1000 && n % 100 === 0);
  const nextMark = n => MARKS.find(m => m > n) || (Math.floor(n / 100) + 1) * 100;
  // Free-plan quotas worth a warning: [feature, daily quota, usage counters, units per quota step].
  const QUOTAS = [['ocr', 'ocr_pages_day', ['ocr'], 1], ['ai', 'ai_minutes_day', ['ai'], 60], ['lessons', 'lessons_day', ['dictation', 'shadowing'], 1], ['translate', 'translate_day', ['translate'], 1]];
  const TIPS = [['Dictation', 'dictation'], ['Review', 'review'], ['Ocr', 'documents'], ['AskAI', 'settings:askAI'], ['Sync', 'sync'], ['Shortcuts', 'settings:shortcuts']];
  // Short «what's new» line per release; other versions show the generic text.
  const NEWS = { '3.5.804':'noticeNews804' };
  const os = () => browser.notifications;   // read at call time (absent without the permission)
  const L = () => globalThis.LHN_LANGUAGES;
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monday = d => shift(d, -((d.getDay() + 6) % 7));
  function streakOf(days, now) {
    const set = new Set(days), studiedToday = set.has(dayKey(now));
    let current = 0;
    for (let d = studiedToday ? now : shift(now, -1); set.has(dayKey(d)); d = shift(d, -1)) current++;
    return { current, studiedToday };
  }
  async function settings() { try { return await globalThis.LHN_SETTINGS.get(); } catch { return { ...(globalThis.LHN_CONFIG?.DEFAULT_SETTINGS || {}) }; } }
  const allowed = (s, type) => s[SWITCH[GROUP[type]]] !== false;
  const quiet = (s, now = new Date()) => s.notifyQuiet !== false && (now.getHours() >= 22 || now.getHours() < 7);
  const valid = n => n && typeof n.id === 'string' && typeof n.key === 'string' && Object.hasOwn(GROUP, n.type) && Number.isFinite(n.at);
  async function readBox() {
    const box = (await browser.storage.local.get(KEY))[KEY], cut = Date.now() - KEEP;
    return { seenAt:Number(box?.seenAt) || 0, items:(Array.isArray(box?.items) ? box.items : []).filter(n => valid(n) && n.at > cut).slice(0, MAX) };
  }
  let queue = Promise.resolve();
  const serial = task => { const next = queue.catch(() => {}).then(task); queue = next; return next; };
  // edit(box) mutates and returns true when something changed.
  const edit = fn => serial(async () => {
    const box = await readBox(), before = JSON.stringify(box);
    await fn(box);
    box.items = box.items.slice(0, MAX);
    if (JSON.stringify(box) !== before) await browser.storage.local.set({ [KEY]:{ version:1, seenAt:box.seenAt, items:box.items } });
    return box;
  });
  // New key -> new unread item on top. Same key -> refresh its numbers quietly (no second ring), unless bump.
  async function upsert(item, { bump = false } = {}) {
    const s = await settings();
    if (!allowed(s, item.type)) return null;
    let saved = null;
    await edit(box => {
      const i = box.items.findIndex(n => n.key === item.key), old = i >= 0 ? box.items[i] : null;
      if (old && !bump) { saved = box.items[i] = { ...old, tk:item.tk, bk:item.bk, vars:item.vars || {}, action:item.action }; return; }
      if (old) box.items.splice(i, 1);
      saved = { id:old?.id || crypto.randomUUID(), type:item.type, key:item.key, tk:item.tk, bk:item.bk, vars:item.vars || {}, action:item.action || '', at:Date.now(), read:false };
      box.items.unshift(saved);
    });
    return saved;
  }
  const remove = test => edit(box => { box.items = box.items.filter(n => !test(n)); });
  const markRead = id => edit(box => { for (const n of box.items) if (id === true || n.id === id) n.read = true; });
  async function readState() { const v = (await browser.storage.local.get(STATE))[STATE]; return v && typeof v === 'object' ? v : {}; }
  const saveState = st => browser.storage.local.set({ [STATE]:st });
  function text(key, vars, lang) {
    const out = {};
    for (const [k, v] of Object.entries(vars || {})) out[k] = typeof v === 'string' && v.startsWith('@') ? L().t(v.slice(1), {}, lang) : v;
    return L().t(key, out, lang);
  }
  // ---------- desktop notifications (cards due + streak only) ----------
  async function desktop(item, { force = false } = {}) {
    const OS = os();
    if (!OS?.create || !item) return false;
    const s = await settings();
    if (s.notifyChrome === false || !allowed(s, item.type) || (!force && quiet(s))) return false;
    const lang = L().languageFor(s), id = OS_PREFIX + item.type;
    const base = { type:'basic', iconUrl:browser.runtime.getURL('assets/icons/icon-128.png'), title:text(item.tk, item.vars, lang), message:text(item.bk, item.vars, lang), priority:1 };
    const buttons = item.type === 'streak' ? [{ title:L().t('noticeActStudyOne', {}, lang) }, { title:L().t('noticeActSnooze', {}, lang) }] : [{ title:L().t('noticeActReview', {}, lang) }];
    try { await OS.create(id, { ...base, buttons }); }
    catch { try { await OS.create(id, base); } catch { return false; } }   // Firefox has no notification buttons
    return true;
  }
  const clearDesktop = type => { try { os()?.clear?.(OS_PREFIX + type)?.catch?.(() => {}); } catch { /* no notifications API */ } };
  // ---------- checks ----------
  async function study(s, st, now) {
    const today = dayKey(now), start = shift(now, 0).getTime();
    const days = await globalThis.KeepitStudyDays.get().catch(() => []);
    let cards = [];
    try { cards = await globalThis.LHN_ANNOTATIONS.getAll(); } catch { /* storage busy: next tick */ }
    const due = cards.filter(c => { const at = Number(c?.review?.dueAt) || 0; return !at || at <= Date.now(); }).length;
    const reviewedToday = cards.some(c => Number(c?.review?.reviewedAt) >= start);
    const streak = streakOf(days, now);
    // 1. cards due: one item per day, the number follows the deck; desktop at 9:00 when nothing was reviewed yet.
    await remove(n => n.type === 'due' && n.key !== 'due:' + today);
    if (due > 0) {
      const item = await upsert({ type:'due', key:'due:' + today, tk:'noticeDueTitle', bk:'noticeDueBody', vars:{ n:due, min:Math.max(1, Math.round(due / 4)) }, action:'review' });
      if (item && !reviewedToday && now.getHours() >= 9 && st.desktopDue !== today && await desktop(item)) st.desktopDue = today;
    } else await remove(n => n.key === 'due:' + today);
    if (reviewedToday) clearDesktop('due');
    // 2. streak about to break: streak ≥ 2, nothing studied today, after the reminder hour; gone once studied.
    if (streak.studiedToday) { await remove(n => n.type === 'streak'); clearDesktop('streak'); }
    else {
      await remove(n => n.type === 'streak' && n.key !== 'streak:' + today);
      const hour = Math.min(22, Math.max(18, Number(s.notifyStreakHour) || 20));
      if (streak.current >= 2 && now.getHours() >= hour) {
        const item = await upsert({ type:'streak', key:'streak:' + today, tk:'noticeStreakTitle', bk:'noticeStreakBody', vars:{ n:streak.current, h:Math.max(1, 24 - now.getHours()) }, action:'review' });
        if (item && st.desktopStreak !== today && await desktop(item)) st.desktopStreak = today;
      }
    }
    // 3. streak milestone: once per milestone (the header also celebrates it).
    const miles = Array.isArray(st.miles) ? st.miles : [];
    if (streak.studiedToday && isMark(streak.current) && !miles.includes(streak.current)) {
      const n = streak.current, up = UPGRADES.includes(n);
      await upsert({ type:'mile', key:'mile:' + n, tk:up ? 'noticeMileUpTitle' : 'noticeMileTitle', bk:up ? 'noticeMileUpBody' : 'noticeMileBody', vars:{ n, tier:'@streakTier' + tierOf(n), next:nextMark(n) }, action:'streak' });
      st.miles = [...miles, n].slice(-30);
    }
    // 4. weekly summary of last week (Mon–Sun), once a week, only when something was studied.
    const week = dayKey(monday(now));
    if (st.week !== week) {
      st.week = week;
      const from = shift(monday(now), -7), to = monday(now), set = new Set(days);
      let studied = 0;
      for (let d = from; d < to; d = shift(d, 1)) if (set.has(dayKey(d))) studied++;
      const reviewed = cards.filter(c => { const at = Number(c?.review?.reviewedAt) || 0; return at >= from.getTime() && at < to.getTime(); }).length;
      if (studied > 0) await upsert({ type:'week', key:'week:' + week, tk:'noticeWeekTitle', bk:'noticeWeekBody', vars:{ days:studied, cards:reviewed, n:streak.current }, action:'overview' });
    }
  }
  async function account(st, force) {   // force: plan/allowance now instead of every 3 h
    const auth = globalThis.LHN_AUTH;
    let who = null;
    try { who = await auth?.localIdentity(); } catch { /* signed out */ }
    if (!who) return;
    await remove(n => n.type === 'login');   // 7. signed in again
    if (!force && Date.now() - (Number(st.accountAt) || 0) < 3 * 3600000) return;
    st.accountAt = Date.now();
    const status = await globalThis.KeepitAccount?.status().catch(() => null);
    if (status?.state !== 'ready') return;
    const e = status.entitlement, plan = e.plan, name = '@usagePlanKey' + (plan === 'Ultra' ? 'B' : 'A');
    // 5. Pro/Ultra ending: 3 days before, on the last day, and once it has ended.
    const ends = Date.parse(e.endsAt || '');
    if (plan !== 'Free' && Number.isFinite(ends)) {
      const left = Math.ceil((ends - Date.now()) / DAY);
      if (left <= 1) await upsert({ type:'pro', key:'pro:today:' + e.endsAt, tk:'noticeProTodayTitle', bk:'noticeProBody', vars:{ plan:name }, action:'plan' });
      else if (left <= 3) await upsert({ type:'pro', key:'pro:soon:' + e.endsAt, tk:'noticeProSoonTitle', bk:'noticeProBody', vars:{ plan:name, n:left }, action:'plan' });
    }
    const before = st.plan;
    if (before?.plan && before.plan !== 'Free' && plan === 'Free' && before.endsAt && Date.parse(before.endsAt) <= Date.now() + 60000)
      await upsert({ type:'pro', key:'pro:ended:' + before.endsAt, tk:'noticeProEndedTitle', bk:'noticeProEndedBody', vars:{ plan:'@usagePlanKey' + (before.plan === 'Ultra' ? 'B' : 'A') }, action:'plan' });
    st.plan = { plan, endsAt:e.endsAt || null, accountId:status.accountId };
    // 6. daily allowance: at ≤ 20% left and when used up, per feature (server counts, UTC day).
    try {
      const policy = await globalThis.KeepitEntitlements?.policy();
      if (!policy?.active) return;
      const usage = (await auth.quotaRequest('usage'))?.data?.usage || {}, utc = new Date().toISOString().slice(0, 10);
      await remove(n => n.type === 'quota' && !n.key.endsWith(':' + utc));
      for (const [feature, quota, counters, unit] of QUOTAS) {
        const cap = e.quotas?.[quota];
        if (!Number.isFinite(cap) || cap <= 0) continue;
        const used = counters.reduce((sum, k) => sum + (Number(usage[k]?.day) || 0), 0) / unit, left = Math.max(0, Math.floor(cap - used));
        const vars = { feature:'@noticeFeat' + feature[0].toUpperCase() + feature.slice(1), left, max:cap };
        if (left <= 0) await upsert({ type:'quota', key:`quota:${feature}:out:${utc}`, tk:'noticeQuotaOutTitle', bk:'noticeQuotaOutBody', vars, action:'plan' });
        else if (left <= cap * 0.2) await upsert({ type:'quota', key:`quota:${feature}:low:${utc}`, tk:'noticeQuotaLowTitle', bk:'noticeQuotaLowBody', vars, action:'plan' });
      }
    } catch { /* offline or policy unavailable: try again later */ }
  }
  // 8. Drive auto-sync stopped (lost access, Drive full, needs review, or retrying for over a day); cleared once it works.
  async function drive(now) {
    const v = await browser.storage.local.get([DRIVE_CONFIG, DRIVE_STATE]), c = v[DRIVE_CONFIG], d = v[DRIVE_STATE] || {};
    const last = Math.max(Number(d.completedAt) || 0, Number(d.lastUploadAt) || 0);
    const broken = c?.enabled === true && ((d.mode === 'paused' && d.error && !['driveCancelled', 'usageSignIn'].includes(d.error)) || (d.mode === 'retry' && last && Date.now() - last > DAY));
    if (!broken) return remove(n => n.type === 'sync');
    const review = d.error === 'driveNeedsReview', today = dayKey(now);
    await remove(n => n.type === 'sync' && n.key !== 'sync:' + today);
    await upsert({ type:'sync', key:'sync:' + today, tk:review ? 'noticeSyncReviewTitle' : 'noticeSyncTitle', bk:review ? 'noticeSyncReviewBody' : 'noticeSyncBody', action:'sync' });
  }
  // 9. notes in the Trash that are purged within 2 days (once a day).
  async function trash(st, now) {
    const today = dayKey(now);
    if (st.trashDay === today) return;
    st.trashDay = today;
    const keep = (globalThis.LHN_ANNOTATIONS?.TRASH_RETAIN_DAYS || 30) * DAY;
    const items = await globalThis.LHN_ANNOTATIONS.listTrashed().catch(() => []);
    const n = items.filter(item => { const left = Number(item.deletedAt) + keep - Date.now(); return left > 0 && left <= 2 * DAY; }).length;
    if (n) await upsert({ type:'trash', key:'trash:' + today, tk:'noticeTrashTitle', bk:'noticeTrashBody', vars:{ n }, action:'trash' });
  }
  // 11. one tip a week (never in the week Keepit was installed).
  async function tip(st, now) {
    const week = dayKey(monday(now));
    if (st.tipWeek === week) return;
    st.tipWeek = week;
    const index = (Number(st.tipIndex) || 0) % TIPS.length, [name, action] = TIPS[index];
    st.tipIndex = index + 1;
    await upsert({ type:'tip', key:'tip:' + week, tk:'noticeTip' + name, bk:'noticeTip' + name + 'Body', action });
  }
  async function evaluate(accountNow) {
    const s = await settings(), st = await readState(), now = new Date();
    if (!st.init) { st.init = Date.now(); st.week = dayKey(monday(now)); st.tipWeek = st.week; }
    await remove(n => !allowed(s, n.type));
    for (const [name, task] of [['study', () => study(s, st, now)], ['account', () => account(st, accountNow)], ['sync', () => drive(now)], ['trash', () => trash(st, now)], ['tip', () => tip(st, now)]]) {
      try { await task(); } catch (error) { console.warn('Keepit notices: ' + name, error); }
    }
    await saveState(st);
  }
  let running = null, ranAt = 0, quotaAt = 0;
  // force skips the 60 s throttle (alarm, startup); accountNow also re-reads plan + allowance (after quota use).
  function check(force = false, accountNow = false) {
    if (running) return accountNow ? running.then(() => check(true, true)) : running;
    if (!force && Date.now() - ranAt < 60000) return Promise.resolve();
    ranAt = Date.now();
    running = evaluate(accountNow).catch(error => console.warn('Keepit notices', error)).finally(() => { running = null; });
    return running;
  }
  // 7. sign-in session expired (auth.js could not refresh it).
  const loginExpired = () => upsert({ type:'login', key:'login', tk:'noticeLoginTitle', bk:'noticeLoginBody', action:'login' }, { bump:true }).catch(() => {});
  // ---------- open the place a notification points to ----------
  async function open(action) {
    const page = browser.runtime.getURL('pages/dashboard.html'), url = `${page}?notice=${encodeURIComponent(action || 'overview')}`;
    const existing = (await browser.tabs.query({})).find(tab => tab.url?.split(/[?#]/, 1)[0] === page);
    if (!existing) return browser.tabs.create({ url });
    await browser.tabs.update(existing.id, { active:true });
    await browser.windows.update(existing.windowId, { focused:true }).catch(() => {});
    try { await browser.tabs.sendMessage(existing.id, { type:'OPEN_DASHBOARD_NOTICE', action }); }
    catch { await browser.tabs.update(existing.id, { url }); }
  }
  async function openDesktop(type, button = -1) {
    clearDesktop(type);
    if (type === 'streak' && button === 1) { await browser.alarms.create(SNOOZE, { delayInMinutes:60 }); return; }
    const today = dayKey(new Date()), item = (await readBox()).items.find(n => n.key === `${type}:${today}`);
    if (item) await markRead(item.id);
    await open('review');
  }
  os()?.onClicked?.addListener(id => { if (String(id).startsWith(OS_PREFIX)) void openDesktop(String(id).slice(OS_PREFIX.length)).catch(() => {}); });
  os()?.onButtonClicked?.addListener((id, button) => { if (String(id).startsWith(OS_PREFIX)) void openDesktop(String(id).slice(OS_PREFIX.length), button).catch(() => {}); });
  async function snoozed() {
    const now = new Date(), streak = streakOf(await globalThis.KeepitStudyDays.get().catch(() => []), now);
    if (streak.studiedToday || streak.current < 2) return;
    const item = (await readBox()).items.find(n => n.key === 'streak:' + dayKey(now));
    if (item) await desktop(item);
  }
  // ---------- events ----------
  browser.alarms?.onAlarm.addListener(alarm => {
    if (alarm.name === TICK) void check(true);
    else if (alarm.name === SNOOZE) void snoozed().catch(() => {});
  });
  const arm = () => browser.alarms?.create(TICK, { periodInMinutes:15 }).catch?.(() => {});
  browser.runtime.onInstalled.addListener(details => {
    arm();
    // 10. new version: once per version.
    if (details.reason !== 'update') return;
    const version = browser.runtime.getManifest().version;
    if (details.previousVersion === version) return;
    void upsert({ type:'update', key:'update:' + version, tk:'noticeUpdateTitle', bk:NEWS[version] || 'noticeUpdateBody', vars:{ v:version }, action:'about' }).catch(() => {});
  });
  browser.runtime.onStartup?.addListener(() => { arm(); void check(true); });
  browser.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[STUDY_KEY]) { ranAt = 0; void check(); }   // studied: drop «streak about to break», add milestones
    else if (changes[DRIVE_STATE]) void drive(new Date()).catch(() => {});
  });
  globalThis.LHN_SETTINGS?.subscribe?.((next, prev) => {
    if (Object.values(SWITCH).some(k => next[k] !== prev[k])) void remove(n => !allowed(next, n.type)).catch(() => {});
  });
  async function handle(message, sender) {
    if (sender?.id !== browser.runtime.id || !String(sender?.url || '').startsWith(browser.runtime.getURL(''))) return { ok:false };
    if (message.type === 'KEEPIT_NOTICES_LIST') { void check(); const box = await readBox(); return { ok:true, ...box }; }
    if (message.type === 'KEEPIT_NOTICES_READ') { await markRead(message.all === true ? true : String(message.id || '')); return { ok:true }; }
    if (message.type === 'KEEPIT_NOTICES_SEEN') { await edit(box => { box.seenAt = Math.max(box.seenAt, Date.now()); }); return { ok:true }; }
    if (message.type === 'KEEPIT_NOTICE_OPEN') { await open(String(message.action || 'overview')); return { ok:true }; }
    return { ok:false };
  }
  arm();
  globalThis.KeepitNotices = Object.freeze({ KEY, GROUP, handle, check, loginExpired, quotaUsed:() => { if (Date.now() - quotaAt < 120000) return; quotaAt = Date.now(); void check(true, true); }, _test:{ streakOf, isMark, nextMark, upsert, readBox, evaluate, desktop, openDesktop, snoozed } });
})();
