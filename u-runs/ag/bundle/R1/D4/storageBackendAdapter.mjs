/**
 * SpaceVanta U1-bundle-R1 · D4 Sandbox Prototype:
 * Cloudflare Multi-Backend Asset Adapter (Workers Assets / R2 Custom Domain / KV Pointer)
 * - Hot-switches storage backend via config/manifest ONLY (zero changes to global caller code).
 * - Strictly enforces KV Five Bans (price, inventory, shipping, idempotency, order NEVER enter KV).
 * - Enforces <= 3000ms abort timeout & immediate V-P5 2D Poster circuit-breaker on failure/offline.
 * - Zero touch on checkout* routes or protected-data.json.
 */

export const KV_FIVE_BANS_PATTERN = /(price|pricing|inventory|stock|shipping|freight|eta|idempotency|idem|order|checkout|cart_commit)/i;

export class KvFiveBansViolationError extends Error {
  constructor(key) {
    super(`KV_FIVE_BANS_VIOLATION: key "${key}" is strictly forbidden in Cloudflare KV (must route to D1).`);
    this.name = "KvFiveBansViolationError";
    this.key = key;
  }
}

export function assertKvSafeKey(key) {
  if (KV_FIVE_BANS_PATTERN.test(String(key || ""))) {
    throw new KvFiveBansViolationError(key);
  }
  return true;
}

export class MultiBackendAssetAdapter {
  constructor(config = {}) {
    this.backends = config.backends || {
      workers_assets: "/public/sv-models/bundle",
      r2_custom: "https://assets.spacevanta.com/m/bundle",
      kv_pointer: "/kv-manifest/bundle"
    };
    this.activeBackend = config.activeBackend || "workers_assets";
    this.timeoutMs = config.timeoutMs || 3000;
    this.posterFallback = config.posterFallback || "/public/bundle-mother/poster-tray-1600.png";
    this.fetchImpl = config.fetchImpl || globalThis.fetch.bind(globalThis);
  }

  /** Hot-switch active backend without changing any caller code */
  switchBackend(name) {
    if (!this.backends[name]) throw new Error(`Unknown backend: ${name}`);
    this.activeBackend = name;
    return this.activeBackend;
  }

  /** KV read guard: strictly rejects any KV Five Bans key */
  async readKvConfigPointer(kvKey, opts = {}) {
    assertKvSafeKey(kvKey);
    if (opts.svKvOff) {
      return { ok: false, bypassed: true, reason: "sv_kv_off" };
    }
    const base = this.backends.kv_pointer.replace(/\/$/, "");
    const res = await this._fetchWithTimeout(`${base}/${encodeURIComponent(kvKey)}`, opts.timeoutMs);
    if (!res.ok) return { ok: false, reason: `kv_http_${res.status}` };
    const data = await res.json();
    // Double-check payload keys don't smuggle forbidden commercial data
    for (const k of Object.keys(data || {})) {
      assertKvSafeKey(k);
    }
    return { ok: true, data };
  }

  async _fetchWithTimeout(url, timeoutMs = this.timeoutMs) {
    const ctl = new AbortController();
    const t0 = performance.now();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await this.fetchImpl(url, { signal: ctl.signal });
      clearTimeout(timer);
      res._elapsedMs = Number((performance.now() - t0).toFixed(2));
      return res;
    } catch (err) {
      clearTimeout(timer);
      err._elapsedMs = Number((performance.now() - t0).toFixed(2));
      throw err;
    }
  }

  /**
   * Unified caller entry point: identical call signature across Workers Assets, R2, and KV pointer.
   * On timeout / HTTP error / offline, deterministically trips V-P5 Poster circuit-breaker.
   */
  async loadBundleAsset(logicalAssetKey = "child_tray_lod0", opts = {}) {
    const tStart = performance.now();
    try {
      let targetUrl = "";
      let resolvedVia = this.activeBackend;

      if (this.activeBackend === "kv_pointer") {
        assertKvSafeKey(logicalAssetKey);
        if (opts.svKvOff) {
          // Graceful bypass directly to workers_assets when ?sv_kv=off
          resolvedVia = "workers_assets_kv_bypass";
          targetUrl = `${this.backends.workers_assets.replace(/\/$/, "")}/${logicalAssetKey}.glb`;
        } else {
          const kvRes = await this.readKvConfigPointer(`manifest_${logicalAssetKey}`, opts);
          if (!kvRes.ok) {
            return this._vp5Trip(resolvedVia, kvRes.reason, tStart);
          }
          targetUrl = kvRes.data.glbUrl;
        }
      } else {
        const base = this.backends[this.activeBackend].replace(/\/$/, "");
        targetUrl = `${base}/${logicalAssetKey}.glb`;
      }

      const res = await this._fetchWithTimeout(targetUrl, opts.timeoutMs);
      if (!res.ok) {
        return this._vp5Trip(resolvedVia, `http_${res.status}`, tStart);
      }
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 12) {
        return this._vp5Trip(resolvedVia, "corrupt_glb_header", tStart);
      }
      const elapsedMs = Number((performance.now() - tStart).toFixed(2));
      return {
        ok: true,
        backend: resolvedVia,
        url: targetUrl,
        bytes: buf.byteLength,
        elapsedMs,
        cacheControl: res.headers.get("cache-control") || "",
        etag: res.headers.get("etag") || "",
        vp5Fallback: false
      };
    } catch (err) {
      const reason = err && err.name === "AbortError" ? "timeout_circuit_open" : (err?.message || "network_offline");
      return this._vp5Trip(this.activeBackend, reason, tStart);
    }
  }

  _vp5Trip(backend, reason, tStart) {
    return {
      ok: false,
      backend,
      level: "L1_VP5",
      reason,
      elapsedMs: Number((performance.now() - tStart).toFixed(2)),
      vp5Fallback: true,
      posterUrl: this.posterFallback,
      zeroSpinner: true,
      zeroWhiteScreen: true
    };
  }
}
