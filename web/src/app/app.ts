import { Component, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { ApplicationService } from './core/application.service';
import { StudyService } from './core/study.service';
import { SessionService } from './core/session.service';
import { UiService } from './core/ui.service';
import { Icon } from './shared/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Icon],
  templateUrl: './app.html',
})
export class App {
  readonly app = inject(ApplicationService);
  readonly study = inject(StudyService);
  readonly session = inject(SessionService);
  readonly ui = inject(UiService);
  private router = inject(Router);
  readonly url = signal('/');
  readonly reading = computed(() => /^\/read(\/|$)/.test(this.url()));
  readonly tabs = [
    { path: '/', label: 'Read', icon: 'book', match: /^\/($|study|read|acharanga)/ },
    { path: '/bookmarks', label: 'Saved', icon: 'bookmark', match: /^\/bookmarks/ },
    { path: '/settings', label: 'More', icon: 'settings', match: /^\/settings/ },
  ];

  constructor() {
    effect(() => {
      if (!this.session.owned() && /^\/(read|bookmarks)(\/|$)/.test(this.url()))
        void this.router.navigateByUrl('/');
    });
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.url.set(event.urlAfterRedirects);
        requestAnimationFrame(() =>
          document.getElementById('main')?.focus({ preventScroll: true }),
        );
        if (!event.urlAfterRedirects.startsWith('/read')) window.scrollTo(0, 0);
      }
    });
  }

  isActive(match: RegExp): boolean {
    const path = this.url().split('?')[0];
    return match.test(path === '' ? '/' : path);
  }

  skip(event: Event): void {
    event.preventDefault();
    document.getElementById('main')?.focus();
  }

  async takeControl(): Promise<void> {
    try {
      if (await this.app.useThisWindow()) this.ui.notify('This window is now active.');
    } catch (error) {
      this.ui.error(error);
    }
  }

  async retryStorage(): Promise<void> {
    await this.study.load();
  }
}
