const CLOUD_STATE_KEY = 'expense_hub_cloud_state';
const SYNC_CONFIG_KEY = 'expense_hub_gist_sync_config';
const GIST_FILENAME = 'app_cloud_db.json';
const GIST_API_BASE = 'https://api.github.com/gists';

export const CURRENT_APP_VERSION_CODE = 3;
export const VERSION_JSON_URL =
  'https://raw.githubusercontent.com/Reazul94/expense-loan-ledger/main/version.json';

/**
 * Fetch version.json from GitHub to check for newer APK releases.
 */
export async function checkAppUpdate() {
  const res = await fetch(`${VERSION_JSON_URL}?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return {
    ...data,
    hasUpdate: Number(data.versionCode || 0) > CURRENT_APP_VERSION_CODE,
  };
}

let isSyncing = false;

/**
 * Read sync configuration from localStorage.
 * @returns {{ token: string, gistId: string, autoSync: boolean, lastSyncedAt: string|null }}
 */
export function getSyncConfig() {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_KEY);
    if (!raw) return { token: '', gistId: '', autoSync: true, lastSyncedAt: null };
    const parsed = JSON.parse(raw);
    return {
      token: parsed.token || '',
      gistId: parsed.gistId || '',
      autoSync: parsed.autoSync !== false,
      lastSyncedAt: parsed.lastSyncedAt || null,
    };
  } catch {
    return { token: '', gistId: '', autoSync: true, lastSyncedAt: null };
  }
}

/**
 * Persist sync configuration to localStorage.
 */
export function saveSyncConfig(config) {
  const current = getSyncConfig();
  const next = {
    token: config.token !== undefined ? config.token.trim() : current.token,
    gistId: config.gistId !== undefined ? config.gistId.trim() : current.gistId,
    autoSync: config.autoSync !== undefined ? config.autoSync : current.autoSync,
    lastSyncedAt: config.lastSyncedAt !== undefined ? config.lastSyncedAt : current.lastSyncedAt,
  };
  localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(next));
  return next;
}

/**
 * Clear sync configuration (Disconnect).
 */
export function clearSyncConfig() {
  localStorage.removeItem(SYNC_CONFIG_KEY);
}

/**
 * Collect all app data from localStorage into a single JSON snapshot.
 */
export function collectLocalAppData() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem('expense_hub_users') || '[]');
  } catch {
    users = [];
  }

  const allUserData = {};
  if (Array.isArray(users)) {
    users.forEach((u) => {
      if (!u || !u.mobile) return;
      try {
        allUserData[u.mobile] = {
          expenses: JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_expenses`) || '[]'),
          loans: JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_loans`) || '[]'),
          incomes: JSON.parse(localStorage.getItem(`expense_hub_${u.mobile}_incomes`) || '{}'),
        };
      } catch {
        allUserData[u.mobile] = { expenses: [], loans: [], incomes: {} };
      }
    });
  }

  return {
    users,
    allUserData,
    lang: localStorage.getItem('expense_hub_lang') || 'en',
    theme: localStorage.getItem('expense_hub_theme') || 'dark',
  };
}

/**
 * Read the stored cloud state JSON from localStorage (with updatedAt).
 * If none exists yet, builds one with epoch timestamp so remote wins on first connect if remote exists.
 */
export function getLocalCloudState() {
  try {
    const raw = localStorage.getItem(CLOUD_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...collectLocalAppData(),
          ...parsed,
          updatedAt: parsed.updatedAt || new Date(0).toISOString(),
        };
      }
    }
  } catch {
    // ignore parse errors
  }

  const data = collectLocalAppData();
  const hasExistingData =
    data.users.length > 0 || Object.keys(data.allUserData).length > 0;
  return {
    updatedAt: hasExistingData ? new Date().toISOString() : new Date(0).toISOString(),
    ...data,
  };
}

/**
 * Save a fresh snapshot of local app state with an updated ISO timestamp.
 * Called on every local edit.
 */
export function touchLocalCloudState() {
  const state = {
    updatedAt: new Date().toISOString(),
    ...collectLocalAppData(),
  };
  localStorage.setItem(CLOUD_STATE_KEY, JSON.stringify(state));
  return state;
}

/**
 * Apply remote state to localStorage without bumping updatedAt or triggering sync.
 */
export function applyRemoteCloudState(remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return;

  if (Array.isArray(remoteState.users)) {
    localStorage.setItem('expense_hub_users', JSON.stringify(remoteState.users));
  }

  if (remoteState.allUserData && typeof remoteState.allUserData === 'object') {
    Object.entries(remoteState.allUserData).forEach(([mobile, userData]) => {
      if (!userData) return;
      localStorage.setItem(
        `expense_hub_${mobile}_expenses`,
        JSON.stringify(Array.isArray(userData.expenses) ? userData.expenses : [])
      );
      localStorage.setItem(
        `expense_hub_${mobile}_loans`,
        JSON.stringify(Array.isArray(userData.loans) ? userData.loans : [])
      );
      localStorage.setItem(
        `expense_hub_${mobile}_incomes`,
        JSON.stringify(userData.incomes && typeof userData.incomes === 'object' ? userData.incomes : {})
      );
    });
  }

  if (remoteState.lang) {
    localStorage.setItem('expense_hub_lang', remoteState.lang);
  }
  if (remoteState.theme) {
    localStorage.setItem('expense_hub_theme', remoteState.theme);
  }

  // Also refresh current_user if their profile was updated
  try {
    const rawCurrent = localStorage.getItem('expense_hub_current_user');
    if (rawCurrent && Array.isArray(remoteState.users)) {
      const current = JSON.parse(rawCurrent);
      const matched = remoteState.users.find((u) => u.mobile === current.mobile);
      if (matched) {
        localStorage.setItem('expense_hub_current_user', JSON.stringify(matched));
      }
    }
  } catch {
    // ignore
  }

  localStorage.setItem(CLOUD_STATE_KEY, JSON.stringify(remoteState));
}

function buildHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
}

/**
 * Synchronize localStorage app state with a GitHub Secret Gist.
 * @param {boolean} manual - Whether triggered manually by user action.
 * @param {{ onStatus?: (status: { state: string, message: string, lastSyncedAt?: string }) => void, onRemoteApplied?: (remoteState: object) => void }} callbacks
 */
export async function syncWithGitHubGist(manual = false, callbacks = {}) {
  const { onStatus, onRemoteApplied } = callbacks;
  const config = getSyncConfig();

  if (!config.token) {
    if (manual && onStatus) {
      onStatus({ state: 'error', message: 'GitHub Personal Access Token is required.' });
    }
    return { ok: false, reason: 'no_token' };
  }

  if (!manual && config.autoSync === false) {
    return { ok: false, reason: 'auto_sync_disabled' };
  }

  if (isSyncing) {
    return { ok: false, reason: 'locked' };
  }

  isSyncing = true;
  if (onStatus) {
    onStatus({ state: 'syncing', message: 'Syncing...' });
  }

  const headers = buildHeaders(config.token);

  try {
    let gistId = config.gistId;

    // 1. If gistId is empty, search user's gists for app_cloud_db.json
    if (!gistId) {
      const listRes = await fetch(`${GIST_API_BASE}?per_page=30`, { headers });
      if (!listRes.ok) {
        throw new Error(`GitHub API error (${listRes.status})`);
      }
      const gists = await listRes.json();
      const matched = Array.isArray(gists)
        ? gists.find((g) => g.files && g.files[GIST_FILENAME])
        : null;
      if (matched) {
        gistId = matched.id;
        saveSyncConfig({ gistId });
      }
    }

    const localState = getLocalCloudState();

    // 2. If gist exists, compare timestamps
    if (gistId) {
      const getRes = await fetch(`${GIST_API_BASE}/${gistId}`, { headers });
      if (!getRes.ok) {
        throw new Error(`Failed to fetch Gist (${getRes.status})`);
      }
      const gistData = await getRes.json();
      const fileObj = gistData.files && gistData.files[GIST_FILENAME];

      let remoteState = null;
      if (fileObj && fileObj.content) {
        try {
          remoteState = JSON.parse(fileObj.content);
        } catch {
          remoteState = null;
        }
      }

      const rTime = remoteState && remoteState.updatedAt ? Date.parse(remoteState.updatedAt) || 0 : 0;
      const lTime = localState && localState.updatedAt ? Date.parse(localState.updatedAt) || 0 : 0;

      if (rTime > lTime) {
        applyRemoteCloudState(remoteState);
        const nowIso = new Date().toISOString();
        saveSyncConfig({ gistId, lastSyncedAt: nowIso });
        if (onRemoteApplied) onRemoteApplied(remoteState);
        if (onStatus) {
          onStatus({ state: 'synced', message: `Last synced: ${new Date(nowIso).toLocaleTimeString()}`, lastSyncedAt: nowIso });
        }
        return { ok: true, direction: 'pull', gistId };
      } else if (lTime > rTime) {
        const patchRes = await fetch(`${GIST_API_BASE}/${gistId}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            files: {
              [GIST_FILENAME]: {
                content: JSON.stringify(localState, null, 2),
              },
            },
          }),
        });
        if (!patchRes.ok) {
          throw new Error(`Failed to update Gist (${patchRes.status})`);
        }
        const nowIso = new Date().toISOString();
        saveSyncConfig({ gistId, lastSyncedAt: nowIso });
        if (onStatus) {
          onStatus({ state: 'synced', message: `Last synced: ${new Date(nowIso).toLocaleTimeString()}`, lastSyncedAt: nowIso });
        }
        return { ok: true, direction: 'push', gistId };
      } else {
        const nowIso = new Date().toISOString();
        saveSyncConfig({ gistId, lastSyncedAt: nowIso });
        if (onStatus) {
          onStatus({
            state: 'synced',
            message: manual ? 'Already up to date' : `Last synced: ${new Date(nowIso).toLocaleTimeString()}`,
            lastSyncedAt: nowIso,
          });
        }
        return { ok: true, direction: 'noop', gistId };
      }
    }

    // 3. No gist exists yet — create a private Secret Gist
    const stateToCreate =
      Date.parse(localState.updatedAt) > 0 ? localState : touchLocalCloudState();

    const createRes = await fetch(GIST_API_BASE, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        description: 'WalletLedger Hub Cloud DB (Auto-Sync)',
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(stateToCreate, null, 2),
          },
        },
      }),
    });

    if (!createRes.ok) {
      throw new Error(`Failed to create Gist (${createRes.status})`);
    }

    const created = await createRes.json();
    const nowIso = new Date().toISOString();
    saveSyncConfig({ gistId: created.id, lastSyncedAt: nowIso });

    if (onStatus) {
      onStatus({
        state: 'synced',
        message: `Last synced: ${new Date(nowIso).toLocaleTimeString()}`,
        lastSyncedAt: nowIso,
      });
    }
    return { ok: true, direction: 'created', gistId: created.id };
  } catch (err) {
    if (onStatus) {
      onStatus({ state: 'error', message: err.message || 'Sync failed' });
    }
    return { ok: false, error: err.message };
  } finally {
    isSyncing = false;
  }
}
