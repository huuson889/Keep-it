// Local dirty-entity index only. No transport, account binding, remote apply or ACK.
// The source write and its marker MUST share this IndexedDB transaction.
(() => {
  'use strict';
  const STATE = 'keepit-sync-state', OUTBOX = 'keepit-sync-outbox';
  const scopes = new WeakMap();
  function upgrade(db, tx) {
    for (const name of [STATE, OUTBOX]) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath:'key' });
    const r = tx.objectStore(STATE).get(['$', 'replica']);
    r.onsuccess = () => { if (!r.result) tx.objectStore(STATE).put({ key:['$', 'replica'], replicaId:crypto.randomUUID(), schema:1, accountId:null }); };
  }
  function stores(names) { return [...new Set([...(Array.isArray(names) ? names : [names]), STATE, OUTBOX])]; }
  function mark(tx, entityType, entityId, { deleted = false, parentId = null } = {}) {
    if (typeof entityId !== 'string' || !entityId) throw new Error('Invalid local outbox identity');
    let scope = scopes.get(tx);
    if (!scope) {
      scope = { rows:new Map(), replica:null }; scopes.set(tx, scope);
      const identity = tx.objectStore(STATE).get(['$', 'replica']);
      identity.onsuccess = () => { if (!identity.result?.replicaId) { tx.abort(); return; } scope.replica = identity.result.replicaId; };
    }
    const key = [entityType, entityId], token = JSON.stringify(key);
    let entry = scope.rows.get(token);
    const apply = row => {
      const revision = (entry.state?.revision || 0) + 1;
      if (!Number.isSafeInteger(revision)) { tx.abort(); return; }
      const opId = crypto.randomUUID();
      const state = { key, schema:1, replicaId:scope.replica, accountId:null, entityType, entityId, parentId:row.deleted && row.parentId === null ? (entry.state?.parentId || null) : row.parentId,
        revision, opId, previousOpId:entry.state?.opId || null, deleted:row.deleted,
        lastDeletedRevision:row.deleted ? revision : (entry.state?.lastDeletedRevision || null) };
      const pending = { ...state, baseRevision:entry.pending?.baseRevision ?? (entry.state?.revision || 0), operation:row.deleted ? 'delete' : 'upsert', updatedAt:Date.now() };
      tx.objectStore(STATE).put(state); tx.objectStore(OUTBOX).put(pending);
      entry.state = state; entry.pending = pending;
    };
    if (!entry) {
      entry = { ready:false, queue:[], state:null, pending:null }; scope.rows.set(token, entry);
      const state = tx.objectStore(STATE).get(key), pending = tx.objectStore(OUTBOX).get(key);
      pending.onsuccess = () => {
        entry.state = state.result; entry.pending = pending.result; entry.ready = true;
        for (const row of entry.queue) apply(row);
        entry.queue.length = 0;
      };
    }
    const row = { deleted:Boolean(deleted), parentId:typeof parentId === 'string' ? parentId : null };
    if (entry.ready) apply(row); else entry.queue.push(row);
  }
  function seed(tx, storeName, entityType, parent = null) {
    const r = tx.objectStore(storeName).openCursor();
    r.onsuccess = () => {
      const cursor = r.result; if (!cursor) return;
      mark(tx, entityType, cursor.value.id, { parentId:typeof parent === 'function' ? parent(cursor.value) : parent ? cursor.value[parent] : null }); cursor.continue();
    };
  }
  globalThis.KeepitLocalOutbox = Object.freeze({ STATE, OUTBOX, upgrade, stores, mark, seed });
})();
