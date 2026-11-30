// Google sign-in through Supabase. Only Background owns credentials; callers receive a profile, never tokens.
(() => {
  const BASE = 'https://drpfvxmcxgwlfpotnebh.supabase.co';
  const KEY = 'sb_publishable_76Ao67snoLxIvvarO5PNqA_2nK3QRbV';
  const DB = 'KeepitAuth', STORE = 'credentials';
  let identityEpoch = crypto.randomUUID(), identityBlocked = false;
  let generation = 0, loginFlight = null, refreshFlight = null, writeQueue = Promise.resolve(), popupFlow = null;
  const fail = code => Object.assign(new Error(code), { authCode:code });
  function transaction(mode, operation) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(STORE);
      open.onerror = () => reject(fail('authStorage'));
      open.onsuccess = () => {
        const db = open.result, tx = db.transaction(STORE, mode), request = operation(tx.objectStore(STORE));
        tx.oncomplete = () => { const result = request?.result; db.close(); resolve(result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(fail('authStorage')); };
      };
    });
  }
  const read = () => transaction('readonly', store => store.get('supabase'));
  function write(session, epoch) {
    const stamp = identityEpoch = crypto.randomUUID();
    identityBlocked = true;
    const job = writeQueue.catch(() => {}).then(() => {
      if (epoch !== generation) throw fail('authCancelled');
      return transaction('readwrite', store => session ? store.put(session, 'supabase') : store.delete('supabase'));
    }).then(value => { if (stamp === identityEpoch) identityBlocked = false; return value; });
    writeQueue = job; return job;
  }
  async function request(path, body, access) {
    const abort = new AbortController(), timer = setTimeout(() => abort.abort(), 15000);
    try {
      const response = await fetch(BASE + '/auth/v1/' + path, {
        method:body === undefined ? 'GET' : 'POST', credentials:'omit', cache:'no-store', redirect:'error',
        headers:{ apikey:KEY, 'Content-Type':'application/json', ...(access ? { Authorization:'Bearer ' + access } : {}) },
        body:body === undefined ? undefined : JSON.stringify(body), signal:abort.signal
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw Object.assign(fail(response.status === 400 || response.status === 401 || response.status === 403 ? 'authExpired' : 'authNetwork'), { status:response.status });
      return data;
    } catch (error) { if (error.authCode) throw error; throw fail('authNetwork'); }
    finally { clearTimeout(timer); }
  }
  function profile(user) {
    if (!user?.id || typeof user.email !== 'string' || !user.email) throw fail('authFailed');
    const meta = user.user_metadata || {};
    return { id:user.id, email:user.email, username:user.email.split('@')[0], displayName:String(meta.full_name || meta.name || user.email.split('@')[0]).slice(0, 200), provider:'google' };
  }
  async function verifiedSession(data) {
    if (!data?.access_token || !data.refresh_token || (!Number.isFinite(Number(data.expires_in)) || Number(data.expires_in) <= 0)) throw fail('authFailed');
    const user = await request('user', undefined, data.access_token);
    // Deliberately discard Google's provider_token/provider_refresh_token: no Drive access or upload.
    return { access:data.access_token, refresh:data.refresh_token, expires:Date.now() + Number(data.expires_in) * 1000, profile:profile(user) };
  }
  const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function closePopup(flow) {
    if (Number.isInteger(flow.windowId) && !flow.closed) {
      flow.closed = true;
      browser.windows.remove(flow.windowId).catch(() => {});
    }
  }
  async function focusPopup(flow) {
    if (!flow) return { focused:false };
    await flow.ready;
    if (flow.closed || flow.epoch !== generation || !Number.isInteger(flow.windowId)) return { focused:false };
    try {
      const window = await browser.windows.get(flow.windowId);
      if (flow.closed || flow.epoch !== generation) return { focused:false };
      await browser.tabs.update(flow.tabId, { active:true });
      await browser.windows.update(flow.windowId, { ...(window.state === 'minimized' ? { state:'normal' } : {}), focused:true });
      return { focused:true };
    } catch { return { focused:false }; }
  }
  function popupNavigation(details) {
    const flow = popupFlow;
    if (!flow || flow.settled || flow.callbackCaptured || flow.epoch !== generation || details.tabId !== flow.tabId || details.frameId !== 0) return;
    let url; try { url = new URL(details.url); } catch { return; }
    if (url.hostname !== flow.host) return;
    try { callbackCode(details.url, flow.redirect); }
    catch (error) { flow.finish(error); return; }
    flow.callbackCaptured = true;
    // Interrupt the network-only chromiumapp URL. Never forward its code/query to the local page.
    browser.tabs.update(flow.tabId, { url:browser.runtime.getURL('pages/auth-completing.html') }).then(
      () => flow.finish(null, details.url),
      () => flow.finish(fail('authPopup'))
    );
  }
  // Register synchronously: only the owned login tab's top-frame callback is consumed.
  if (browser.webNavigation) {
    const filter = { url:[{ hostSuffix:'.chromiumapp.org' }] };
    browser.webNavigation.onBeforeNavigate.addListener(popupNavigation, filter);
    browser.webNavigation.onCommitted.addListener(popupNavigation, filter);
    // A chromiumapp callback may fail to load without launchWebAuthFlow intercepting it.
    browser.webNavigation.onErrorOccurred.addListener(popupNavigation, filter);
  }
  browser.tabs?.onUpdated?.addListener((tabId, change) => {
    if (change.url) popupNavigation({ tabId, frameId:0, url:change.url });
  });
  browser.tabs?.onRemoved?.addListener(tabId => {
    if (popupFlow?.tabId === tabId) popupFlow.finish(fail('authCancelled'));
  });
  browser.windows?.onRemoved?.addListener(windowId => {
    if (popupFlow?.windowId === windowId) popupFlow.finish(fail('authCancelled'));
  });
  async function login(parentWindowId) {
    if (!browser.identity?.getRedirectURL || !browser.windows?.create || !browser.windows?.get || !browser.windows?.remove || !browser.tabs?.update || !browser.webNavigation) throw fail('authUnsupported');
    const epoch = generation;
    const redirect = browser.identity.getRedirectURL();
    // Supabase still independently requires this exact URL in Redirect URLs.
    if (!/^[a-p]{32}$/.test(browser.runtime.id) || redirect !== `https://${browser.runtime.id}.chromiumapp.org/`) throw fail('authRedirect');
    let resolve, reject;
    const returned = new Promise((yes, no) => { resolve = yes; reject = no; });
    returned.catch(() => {});
    const flow = { epoch, redirect, host:new URL(redirect).hostname, settled:false,
      finish(error, url) {
        if (flow.settled) return;
        flow.settled = true;
        if (error) reject(error); else resolve(url);
      }
    };
    let windowReady;
    flow.ready = new Promise(resolve => { windowReady = resolve; });
    popupFlow = flow;
    const timeout = setTimeout(() => flow.finish(fail('authTimeout')), 300000);
    let keepAlive;
    try {
      // Resolve the caller's browser window locally; never wait for crypto/network to open.
      let parent;
      try {
        parent = Number.isInteger(parentWindowId) && parentWindowId >= 0
          ? await browser.windows.get(parentWindowId)
          : await browser.windows.getLastFocused({ windowTypes:['normal'] });
      } catch { /* Missing window bounds must not prevent sign-in. */ }
      if (epoch !== generation || flow.settled) throw fail('authCancelled');
      const options = { url:'about:blank', type:'popup', width:520, height:680, focused:true };
      if (parent && ['left','top','width','height'].every(key => Number.isFinite(parent[key])) && parent.width > 0 && parent.height > 0) {
        options.width = Math.min(options.width, Math.round(parent.width));
        options.height = Math.min(options.height, Math.round(parent.height));
        // Preserve negative screen coordinates for monitors left/above the primary display.
        options.left = Math.round(parent.left + (parent.width - options.width) / 2);
        options.top = Math.round(parent.top + (parent.height - options.height) / 2);
      }
      const window = await browser.windows.create(options);
      flow.windowId = window?.id; flow.tabId = window?.tabs?.[0]?.id;
      windowReady();
      if (!Number.isInteger(flow.windowId) || !Number.isInteger(flow.tabId)) throw fail('authPopup');
      if (epoch !== generation || flow.settled) throw fail('authCancelled');
      // Chrome110+: extension API activity resets the MV3 worker idle timer while login is open.
      keepAlive = setInterval(() => {
        browser.windows.get(flow.windowId).catch(() => flow.finish(fail('authCancelled')));
      }, 20000);
      const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
      const challenge = base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
      if (epoch !== generation || flow.settled) throw fail('authCancelled');
      const url = new URL(BASE + '/auth/v1/authorize');
      for (const [key,value] of Object.entries({ provider:'google', redirect_to:redirect, code_challenge:challenge, code_challenge_method:'s256', scopes:'openid email profile', prompt:'select_account' })) url.searchParams.set(key,value);
      await browser.tabs.update(flow.tabId, { url:url.href });
      const callbackURL = await returned;
      const result = await completeLogin(callbackURL, redirect, verifier, epoch);
      if (epoch !== generation) throw fail('authCancelled');
      return result;
    } catch (error) { throw error.authCode ? error : fail('authPopup'); }
    finally {
      clearTimeout(timeout); clearInterval(keepAlive);
      windowReady();
      flow.settled = true;
      if (popupFlow === flow) popupFlow = null;
      closePopup(flow);
    }
  }
  function callbackCode(returned, redirect) {
    let callback; try { callback = new URL(returned); } catch { throw fail('authFailed'); }
    const expected = new URL(redirect);
    if (callback.protocol !== expected.protocol || callback.host !== expected.host || callback.pathname !== expected.pathname || callback.username || callback.password || callback.hash) throw fail('authFailed');
    if (callback.searchParams.has('error')) throw fail('authCancelled');
    const code = callback.searchParams.get('code');
    if (!code || callback.searchParams.getAll('code').length !== 1) throw fail('authFailed');
    return code;
  }
  async function completeLogin(returned, redirect, verifier, epoch) {
    if (epoch !== generation) throw fail('authCancelled');
    const code = callbackCode(returned, redirect);
    const data = await request('token?grant_type=pkce', { auth_code:code, code_verifier:verifier });
    const session = await verifiedSession(data);
    await write(session, epoch);
    if (epoch !== generation) throw fail('authCancelled');
    notify(); return { profile:session.profile };
  }
  async function status() {
    const epoch = generation;
    await writeQueue.catch(() => {});
    const session = await read();
    if (epoch !== generation || !session) return { profile:null };
    if (session.expires > Date.now() + 60000) return { profile:session.profile };
    if (!refreshFlight) {
      const refresh = (async () => {
        try {
          const fresh = await verifiedSession(await request('token?grant_type=refresh_token', { refresh_token:session.refresh }));
          await write(fresh, epoch);
          return { profile:epoch === generation ? fresh.profile : null };
        } catch (error) {
          if (epoch !== generation) return { profile:null };
          if (error.authCode === 'authExpired') { await write(null, epoch); notify(); return { profile:null }; }
          // Offline keeps credentials for a later retry, but does not report an expired session as signed in.
          throw error;
        }
      })();
      refreshFlight = refresh; refresh.finally(() => { if (refreshFlight === refresh) refreshFlight = null; }).catch(() => {});
    }
    return refreshFlight;
  }
  async function logout() {
    identityBlocked = true;
    identityEpoch = crypto.randomUUID();
    const epoch = ++generation;
    popupFlow?.finish(fail('authCancelled'));
    const session = await read();
    await write(null, epoch); notify();
    let revoked = true;
    if (session?.access) { try { await request('logout?scope=local', {}, session.access); } catch { revoked = false; } }
    return { profile:null, revoked };
  }
  // Background-only identity view. Never returns credentials or performs network refresh.
  async function localIdentity() {
    const pending = writeQueue, stamp = identityEpoch;
    await pending.catch(() => {});
    const session = await read();
    if (identityBlocked || pending !== writeQueue || stamp !== identityEpoch || !session?.profile?.id || !Number.isFinite(session.expires) || session.expires <= Date.now()) return null;
    return { accountId:session.profile.id, expiresAt:session.expires, sessionEpoch:stamp };
  }
  function isIdentityCurrent(identity) {
    return !identityBlocked && identity?.sessionEpoch === identityEpoch && Number.isFinite(identity.expiresAt) && identity.expiresAt > Date.now();
  }
  function notify() { browser.runtime.sendMessage({ type:'KEEPIT_AUTH_CHANGED' }).catch(() => {}); }
  async function handle(message, sender) {
    if (!['KEEPIT_AUTH_STATUS','KEEPIT_AUTH_GOOGLE','KEEPIT_AUTH_SIGN_OUT','KEEPIT_AUTH_FOCUS'].includes(message?.type)) return;
    if (sender?.id !== browser.runtime.id || typeof sender.url !== 'string' || sender.url.split(/[?#]/, 1)[0] !== browser.runtime.getURL('pages/dashboard.html')) return { ok:false, error:'authForbidden' };
    try {
      let value;
      if (message.type === 'KEEPIT_AUTH_FOCUS') value = await focusPopup(popupFlow);
      else if (message.type === 'KEEPIT_AUTH_STATUS') value = await status();
      else if (message.type === 'KEEPIT_AUTH_SIGN_OUT') value = await logout();
      else {
        if (!loginFlight) {
          const flight = login(sender.tab?.windowId); loginFlight = flight;
          flight.finally(() => { if (loginFlight === flight) loginFlight = null; }).catch(() => {});
        } else { void focusPopup(popupFlow); }
        value = await loginFlight;
      }
      return { ok:true, ...value };
    } catch (error) { return { ok:false, error:error.authCode || 'authFailed', ...(error.authCode === 'authRedirect' ? { redirect:browser.identity.getRedirectURL() } : {}) }; }
  }
  globalThis.LHN_AUTH = Object.freeze({ handle, localIdentity, isIdentityCurrent });
})();
