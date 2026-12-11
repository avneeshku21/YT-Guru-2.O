/**
 * Simple in-memory TTL cache.
 * Used to reduce YouTube API quota consumption.
 * Each search query is cached for `ttlMs` milliseconds (default 30 minutes).
 */
class Cache {
  constructor(ttlMs = 30 * 60 * 1000) {
    this.store = new Map()
    this.ttl   = ttlMs
  }

  set(key, value) {
    this.store.set(key, { value, expiresAt: Date.now() + this.ttl })
  }

  get(key) {
    const item = this.store.get(key)
    if (!item) return null
    if (Date.now() > item.expiresAt) {
      this.store.delete(key)
      return null
    }
    return item.value
  }

  delete(key) {
    this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }

  get size() {
    return this.store.size
  }
}

// Single shared instance – one cache for the whole process
export const searchCache = new Cache(30 * 60 * 1000)   // 30 min
export const detailCache = new Cache(60 * 60 * 1000)   // 60 min
