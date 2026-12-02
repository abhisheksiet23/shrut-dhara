import { Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

type Preparation = 'checking' | 'ready' | 'incomplete' | 'unsupported';

const required = ['/index.html', '/content/book.json', '/fonts/NotoSerifDevanagari.ttf'];

@Injectable({ providedIn: 'root' })
export class OfflineReader {
  readonly status = signal<Preparation>('checking');
  readonly updateReady = signal(false);
  private readonly updates = inject(SwUpdate);

  constructor() {
    if (!this.updates.isEnabled || !navigator.serviceWorker || !window.caches) {
      this.status.set('unsupported');
      return;
    }

    this.updates.versionUpdates.subscribe(event => {
      if (event.type === 'VERSION_READY') {
        this.updateReady.set(true);
      }
      if (event.type === 'VERSION_INSTALLATION_FAILED') {
        void this.check();
      }
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => void this.check());
    window.addEventListener('online', () => void this.check());
    window.addEventListener('offline', () => void this.check());
    void this.check();
  }

  async check(): Promise<void> {
    if (!this.updates.isEnabled || !navigator.serviceWorker || !window.caches) {
      this.status.set('unsupported');
      return;
    }

    this.status.set('checking');
    const assets = Array.from(document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
      'script[type="module"][src], link[rel="stylesheet"][href]',
    )).map(element => element instanceof HTMLScriptElement ? element.src : element.href);

    try {
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const cacheNames = await caches.keys();
        for (const name of cacheNames.filter(name => name.endsWith(':assets:study:cache'))) {
          const cache = await caches.open(name);
          const responses = await Promise.all([...required, ...assets].map(url => cache.match(url)));
          if (navigator.serviceWorker.controller && responses.every(response => response?.ok)) {
            this.status.set('ready');
            return;
          }
        }
        await new Promise(resolve => setTimeout(resolve, 750));
      }
      this.status.set('incomplete');
    } catch {
      this.status.set('incomplete');
    }
  }
}
