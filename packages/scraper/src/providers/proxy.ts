export class ProxyManager {
  private static proxies: string[] = [];
  private static currentIndex = 0;

  static {
    // Load proxies from environment if provided
    const proxyEnv = process.env.PROXIES;
    if (proxyEnv) {
      this.proxies = proxyEnv.split(',').map(p => p.trim());
    }
    
    // Fallback to single PROXY_URL
    const singleProxy = process.env.PROXY_URL;
    if (this.proxies.length === 0 && singleProxy) {
      this.proxies = [singleProxy];
    }
  }

  /**
   * Returns the next proxy in a round-robin fashion.
   */
  public static getNext(): string | undefined {
    if (this.proxies.length === 0) return undefined;
    
    const proxy = this.proxies[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
    return proxy;
  }

  /**
   * Forces a specific proxy list for the current session.
   */
  public static setProxies(list: string[]): void {
    this.proxies = list;
    this.currentIndex = 0;
  }
}
