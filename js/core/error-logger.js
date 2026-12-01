(function initLhnErrorLogger() {
  if (globalThis.LHN_ERROR_LOGGER) return;

  const STORAGE_KEY = "lhnDiagnosticErrorLogV1";
  const MAX_ENTRIES = 200;
  let writeQueue = Promise.resolve();

  function componentName() {
    if (typeof document === "undefined") return "background";
    try {
      const path = new URL(location.href).pathname;
      if (path.endsWith("/dashboard.html")) return "dashboard";
      if (path.endsWith("/popup.html")) return "popup";
    } catch {}
    return "content";
  }

  function errorCode(values, severity) {
    const hint = values.map(value => {
      if (typeof value === "string") return value;
      if (value && typeof value === "object") return `${value.name || ""} ${value.message || ""}`;
      return "";
    }).join(" ").toLowerCase();
    if (/mymemory/.test(hint)) return "translation.mymemory";
    if (/google.?translate|translate\.googleapis/.test(hint)) return "translation.google";
    if (/translate|translation|dictionary/.test(hint)) return "translation";
    if (/tts|speech|speak|voice/.test(hint)) return "speech";
    if (/storage|cache|persist|save|read|write/.test(hint)) return "storage";
    if (/highlight|annotation|note/.test(hint)) return "notes";
    return severity === "error" ? "app.error" : "app.warning";
  }

  function appVersion() {
    try { return browser.runtime.getManifest().version; } catch { return null; }
  }

  function safeAuthDiagnostic(value) {
    if (!value || typeof value !== "object") return null;
    const stages = ["start", "popup", "tab", "authorize", "navigation", "callback", "exchange", "user", "drive", "persist", "complete"];
    const outcomes = ["pending", "observed", "ok", "authUnsupported", "authRedirect", "authPopup", "authTimeout", "authCancelled", "authFailed", "authNetwork", "authExpired", "authStorage", "scope-signed-out", "driveBusy", "driveAccount", "drivePermission", "driveExpired", "driveNetwork"];
    if (!stages.includes(value.stage)) return null;
    const clean = { operation:"login", stage:value.stage, outcome:outcomes.includes(value.outcome) ? value.outcome : "other" };
    // Public installation ID only; never accept a supplied URL, even from stored log data.
    if (typeof value.extensionId === "string" && /^[a-p]{32}$/.test(value.extensionId)) {
      clean.extensionId = value.extensionId;
      clean.expectedRedirect = `https://${value.extensionId}.chromiumapp.org/`;
    }
    if (["edge", "chrome", "firefox", "other"].includes(value.browserFamily)) clean.browserFamily = value.browserFamily;
    if (["google", "supabase", "expected-callback", "other-callback", "localhost", "other"].includes(value.target)) clean.target = value.target;
    for (const key of ["mobile", "reconnect", "redirectMatchesId", "navigationFailed", "hasRefreshToken"])
      if (typeof value[key] === "boolean") clean[key] = value[key];
    if (Number.isSafeInteger(value.httpStatus) && value.httpStatus >= 100 && value.httpStatus <= 599) clean.httpStatus = value.httpStatus;
    return clean;
  }

  function safeDiagnostic(value) {
    if (!value || typeof value !== "object") return null;
    const operations = ["prepare", "run", "refresh"];
    const stages = ["access", "listing", "checkpoint", "downloading", "decoding", "dependencies", "binding", "receiving", "exporting", "delta", "encoding", "uploading"];
    const reasons = ["list.response", "list.row", "envelope.size", "envelope.hash", "header.length", "header.json", "header.fields", "dependency.fields", "packet.hash", "binary.fields", "binary.descriptor", "binary.hash", "envelope.trailing", "list.duplicate", "dependency.missing", "dependency.cycle", "delta.original", "input.files", "upload.response", "auth.drive-missing", "auth.refresh-missing", "auth.refresh-http", "auth.refresh-network", "auth.refresh-response", "auth.refresh-verify", "auth.refresh-ok"];
    const outcomes = ["ok", "driveFormat", "driveExpired", "driveQuota", "driveRate", "drivePermission", "driveNetwork", "driveDataset", "driveLimit", "driveConsent", "driveFailed", "scope-account-mismatch", "scope-signed-out", "authExpired", "authCancelled", "driveAccount"];
    if (!operations.includes(value.operation) || !stages.includes(value.stage)) return null;
    const clean = { operation:value.operation, stage:value.stage, outcome:outcomes.includes(value.outcome) ? value.outcome : "other" };
    if (reasons.includes(value.reason)) clean.reason = value.reason;
    for (const name of ["automatic", "namespaceFiltered", "hasAccount", "validAccount", "hasFiles", "incompleteSearch", "includeFiles", "validId", "hasProperties", "accountMatches", "validDataset", "validPacket", "validHash", "validSize", "datasetMatches", "epochMatches", "packetMatches"]) {
      if (typeof value[name] === "boolean") clean[name] = value[name];
    }
    for (const name of ["page", "row", "remotePackets", "pendingPackets", "downloaded", "cached", "httpStatus", "envelopeSchema", "packetSchema", "events", "binaries", "requires", "requests", "downloadBytes", "downloadPackets", "uploadBytes", "listBytes", "elapsedMs"]) {
      if (Number.isSafeInteger(value[name]) && value[name] >= 0 && value[name] <= Number.MAX_SAFE_INTEGER) clean[name] = value[name];
    }
    if (value.phaseMs && typeof value.phaseMs === "object") {
      clean.phaseMs = {};
      for (const name of ["checking", "downloading", "merging", "preparing", "uploading"]) {
        if (Number.isFinite(value.phaseMs[name]) && value.phaseMs[name] >= 0) clean.phaseMs[name] = Math.min(86400000, Math.round(value.phaseMs[name]));
      }
    }
    return clean;
  }

  function safeEntry(entry) {
    const allowedComponents = new Set(["background", "content", "dashboard", "popup"]);
    const allowedSeverities = new Set(["error", "warning", "info"]);
    const allowedCodes = new Set(["translation.mymemory", "translation.google", "translation", "speech", "storage", "notes", "app.error", "app.warning", "sync.drive", "auth.google"]);
    if (!entry || !allowedComponents.has(entry.component) || !allowedSeverities.has(entry.severity) || !allowedCodes.has(entry.code)) return null;
    if (entry.severity === "info" && !["sync.drive", "auth.google"].includes(entry.code)) return null;
    const timestamp = typeof entry.timestamp === "string" && Number.isFinite(Date.parse(entry.timestamp)) ? new Date(entry.timestamp).toISOString() : new Date().toISOString();
    const clean = { timestamp, component: entry.component, severity: entry.severity, code: entry.code };
    if (typeof entry.appVersion === "string" && /^\d{1,5}(?:\.\d{1,5}){1,3}$/.test(entry.appVersion)) clean.appVersion = entry.appVersion;
    if (entry.code === "sync.drive") {
      const diagnostic = safeDiagnostic(entry.diagnostic);
      if (!diagnostic) return null;
      clean.diagnostic = diagnostic;
    }
    if (entry.code === "auth.google") {
      const diagnostic = safeAuthDiagnostic(entry.diagnostic);
      if (!diagnostic) return null;
      clean.diagnostic = diagnostic;
    }
    return clean;
  }

  async function exportData() {
    await writeQueue;
    const stored = await browser.storage.local.get(STORAGE_KEY);
    const entries = Array.isArray(stored[STORAGE_KEY]) ? stored[STORAGE_KEY].slice(-MAX_ENTRIES).map(safeEntry).filter(Boolean) : [];
    return { formatVersion:2, appVersion:appVersion(), exportedAt:new Date().toISOString(), entries };
  }

  function append(entry) {
    const clean = safeEntry({ ...entry, appVersion:appVersion() });
    if (!clean || !globalThis.browser?.storage?.local) return Promise.resolve();
    writeQueue = writeQueue.then(async () => {
      try {
        const stored = await browser.storage.local.get(STORAGE_KEY);
        const entries = Array.isArray(stored[STORAGE_KEY]) ? stored[STORAGE_KEY].slice(-MAX_ENTRIES).map(safeEntry).filter(Boolean) : [];
        entries.push(clean);
        await browser.storage.local.set({ [STORAGE_KEY]: entries.slice(-MAX_ENTRIES) });
      } catch {}
    }).catch(() => {});
    return writeQueue;
  }

  function record(values, severity) {
    const entry = { component: componentName(), severity, code: errorCode(values, severity) };
    if (entry.component === "background") {
      void append(entry);
      return;
    }
    try { void LHN_MESSAGING.sendMessage({ type: "LHN_ERROR_LOG", entry }).catch(() => {}); } catch {}
  }

  globalThis.LHN_ERROR_LOGGER = { append, exportData };

  for (const severity of ["error", "warning"]) {
    const method = severity === "error" ? "error" : "warn";
    const original = console[method].bind(console);
    console[method] = (...values) => {
      try { record(values, severity); } catch {}
      return original(...values);
    };
  }

  if (componentName() !== "content") {
    globalThis.addEventListener?.("error", event => { if (event?.error || event?.message) record([event.error || event.message], "error"); });
    globalThis.addEventListener?.("unhandledrejection", event => { if (event?.reason) record([event.reason], "error"); });
  }
})();
