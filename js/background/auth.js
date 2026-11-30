// Google sign-in through Supabase. Only Background owns credentials; callers receive a profile, never tokens.
(() => {
  const BASE = 'https://drpfvxmcxgwlfpotnebh.supabase.co';
  const KEY = 'sb_publishable_76Ao67snoLxIvvarO5PNqA_2nK3QRbV';
  const DB = 'KeepitAuth', STORE = 'credentials';
  let generation = 0, loginFlight = null, refreshFlight = null, writeQueue = Promise.resolve();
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
    const job = writeQueue.catch(() => {}).then(() => {
      if (epoch !== generation) throw fail('authCancelled');
      return transaction('readwrite', store => session ? store.put(session, 'supabase') : store.delete('supabase'));
    });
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
  async function login() {
    if (!browser.identity?.launchWebAuthFlow || !browser.identity?.getRedirectURL) throw fail('authUnsupported');
    const epoch = generation;
    const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
    const redirect = browser.identity.getRedirectURL();
    // Accept only this installation's Chromium identity callback, never an arbitrary redirect.
    // Supabase independently requires this exact URL in its server-side Redirect URLs.
    if (!/^[a-p]{32}$/.test(browser.runtime.id) || redirect !== `https://${browser.runtime.id}.chromiumapp.org/`) throw fail('authRedirect');
    const url = new URL(BASE + '/auth/v1/authorize');
    for (const [key,value] of Object.entries({ provider:'google', redirect_to:redirect, code_challenge:challenge, code_challenge_method:'s256', scopes:'openid email profile', prompt:'select_account' })) url.searchParams.set(key,value);
    let returned;
    try { returned = await browser.identity.launchWebAuthFlow({ url:url.href, interactive:true }); }
    catch { throw fail('authCancelled'); }
    if (epoch !== generation) throw fail('authCancelled');
    let callback; try { callback = new URL(returned); } catch { throw fail('authFailed'); }
    const expected = new URL(redirect);
    if (callback.protocol !== expected.protocol || callback.host !== expected.host || callback.pathname !== expected.pathname || callback.username || callback.password || callback.hash) throw fail('authFailed');
    if (callback.searchParams.has('error')) throw fail('authCancelled');
    const code = callback.searchParams.get('code');
    if (!code || callback.searchParams.getAll('code').length !== 1) throw fail('authFailed');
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
    const epoch = ++generation, session = await read();
    await write(null, epoch); notify();
    let revoked = true;
    if (session?.access) { try { await request('logout?scope=local', {}, session.access); } catch { revoked = false; } }
    return { profile:null, revoked };
  }
  function notify() { browser.runtime.sendMessage({ type:'KEEPIT_AUTH_CHANGED' }).catch(() => {}); }
  async function handle(message, sender) {
    if (!['KEEPIT_AUTH_STATUS','KEEPIT_AUTH_GOOGLE','KEEPIT_AUTH_SIGN_OUT'].includes(message?.type)) return;
    if (sender?.id !== browser.runtime.id || typeof sender.url !== 'string' || sender.url.split(/[?#]/, 1)[0] !== browser.runtime.getURL('pages/dashboard.html')) return { ok:false, error:'authForbidden' };
    try {
      let value;
      if (message.type === 'KEEPIT_AUTH_STATUS') value = await status();
      else if (message.type === 'KEEPIT_AUTH_SIGN_OUT') value = await logout();
      else {
        if (!loginFlight) {
          const flight = login(); loginFlight = flight;
          flight.finally(() => { if (loginFlight === flight) loginFlight = null; }).catch(() => {});
        }
        value = await loginFlight;
      }
      return { ok:true, ...value };
    } catch (error) { return { ok:false, error:error.authCode || 'authFailed', ...(error.authCode === 'authRedirect' ? { redirect:browser.identity.getRedirectURL() } : {}) }; }
  }
  globalThis.LHN_AUTH = Object.freeze({ handle });
})();
