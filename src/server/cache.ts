interface Entry<T> {
  value: T;
  expires: number;
}

export class Cache<T> {
  private entries = new Map<string, Entry<T>>();
  private pending = new Map<string, Promise<T>>();

  constructor(
    private ttl: number,
    private maxEntries = 1000,
    private now = Date.now,
    private report: (event: 'hit' | 'miss' | 'coalesced' | 'fallback') => void = () => {},
  ) {}

  async get(key: string, load: () => Promise<T>, fallback?: (value: T) => T): Promise<T> {
    const entry = this.entries.get(key);
    if (entry) {
      this.entries.delete(key);
      this.entries.set(key, entry);
      if (entry.expires > this.now()) {
        this.report('hit');
        return entry.value;
      }
    }
    const pending = this.pending.get(key);
    if (pending) {
      this.report('coalesced');
      return pending;
    }
    this.report('miss');
    const task = Promise.resolve()
      .then(load)
      .then((value) => {
        this.entries.delete(key);
        this.entries.set(key, { value, expires: this.now() + this.ttl });
        while (this.entries.size > this.maxEntries)
          this.entries.delete(this.entries.keys().next().value!);
        return value;
      })
      .catch((error: unknown) => {
        if (entry && fallback) {
          this.report('fallback');
          return fallback(entry.value);
        }
        throw error;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, task);
    return task;
  }
}
