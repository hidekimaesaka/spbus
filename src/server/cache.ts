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
  ) {}

  async get(key: string, load: () => Promise<T>, fallback?: (value: T) => T): Promise<T> {
    const entry = this.entries.get(key);
    if (entry) {
      this.entries.delete(key);
      this.entries.set(key, entry);
      if (entry.expires > this.now()) return entry.value;
    }
    const pending = this.pending.get(key);
    if (pending) return pending;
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
        if (entry && fallback) return fallback(entry.value);
        throw error;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, task);
    return task;
  }
}
