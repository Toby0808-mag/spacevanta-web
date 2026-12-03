/**
 * CatalogPort — Internal Service Binding client for workers/catalog (env.CATALOG)
 * Zero hardcoded SKUs in workers/bundle; all product & scene facts come from env.CATALOG.
 */

function requireCatalogBinding(env) {
  if (!env.CATALOG || typeof env.CATALOG.fetch !== 'function') {
    throw new Error('CATALOG_SERVICE_BINDING_MISSING');
  }
  return env.CATALOG;
}

export async function resolveSkusFromCatalog(env, { market, skus, season, sv_season, testMonth }) {
  const binding = requireCatalogBinding(env);
  const resp = await binding.fetch('https://catalog.internal/internal/resolve-skus', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ market, skus, season, sv_season, testMonth })
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_RESOLVE_HTTP_${resp.status}`);
  }
  return resp.json();
}

export async function fetchScenesFromCatalog(env, urlParams, singleSlug = null) {
  const binding = requireCatalogBinding(env);
  const qs = urlParams.toString();
  const path = singleSlug
    ? `/internal/resolve-scene/${encodeURIComponent(singleSlug)}`
    : '/internal/scenes';
  const resp = await binding.fetch(`https://catalog.internal${path}${qs ? '?' + qs : ''}`, {
    method: 'GET'
  });
  if (!resp.ok && resp.status !== 404) {
    throw new Error(`CATALOG_SCENES_HTTP_${resp.status}`);
  }
  return resp.json();
}

export async function fetchBundlePoolFromCatalog(env, urlParams) {
  const binding = requireCatalogBinding(env);
  const qs = urlParams.toString();
  const resp = await binding.fetch(`https://catalog.internal/catalog/bundle-pool${qs ? '?' + qs : ''}`, {
    method: 'GET'
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_POOL_HTTP_${resp.status}`);
  }
  return resp.json();
}

export async function fetchDiscountEntitledPoolFromCatalog(env) {
  const binding = requireCatalogBinding(env);
  const resp = await binding.fetch('https://catalog.internal/internal/discount-entitled-pool', {
    method: 'GET'
  });
  if (!resp.ok) {
    throw new Error(`CATALOG_DISCOUNT_POOL_HTTP_${resp.status}`);
  }
  return resp.json();
}
