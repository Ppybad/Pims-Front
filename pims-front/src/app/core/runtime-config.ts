// Simple runtime config loader that reads from assets/env-config.json
export interface RuntimeConfig { backendUrl: string }

let _config: RuntimeConfig | undefined;

export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  if (_config) return _config;
  try {
    const resp = await fetch('/assets/env-config.json');
    if (!resp.ok) throw new Error('no env');
    const json = await resp.json();
    // ensure shape
    _config = { backendUrl: String(json.backendUrl || json.BACKEND_URL || '') };
  } catch (e) {
    _config = { backendUrl: '' };
  }
  return _config as RuntimeConfig;
}

export async function getBackendBaseUrl(): Promise<string> {
  if (!_config) await loadRuntimeConfig();
  return (_config && _config.backendUrl) ? _config.backendUrl : '';
}
