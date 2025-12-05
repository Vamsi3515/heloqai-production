// Simple sessionStorage-backed cache with TTL (seconds)
export function getCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.value) return null;
    if (parsed.expires && Date.now() > parsed.expires) {
      sessionStorage.removeItem(key);
      return null;
    }
    return parsed.value as T;
  } catch (e) {
    console.warn('cache.getCache error', e);
    return null;
  }
}

export function setCache<T>(key: string, value: T, ttlSeconds = 300) {
  try {
    const payload = {
      value,
      expires: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    };
    sessionStorage.setItem(key, JSON.stringify(payload));
  } catch (e) {
    console.warn('cache.setCache error', e);
  }
}

export function clearCache(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch (e) {
    console.warn('cache.clearCache error', e);
  }
}
