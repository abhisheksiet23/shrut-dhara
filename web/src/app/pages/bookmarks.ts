import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StudyService } from '../core/study.service';
import { UiService } from '../core/ui.service';
import { Bookmark } from '../core/models';
import { Icon } from '../shared/icon';
import { ContentService } from '../core/content.service';

@Component({
  imports: [RouterLink, Icon],
  template: `
    <header class="page-head">
      <h1>Saved</h1>
      <p>Sutras you marked to come back to.</p>
    </header>
    @for (bookmark of study.state().bookmarks; track bookmark.sutraId) {
      <div class="row">
        @if (content.catalog()?.find(bookmark.sutraId); as sutra) {
          <a class="main" [routerLink]="['/read', sutra.id]">
            <b>Chapter {{ sutra.chapter }} · Uddeshaka {{ sutra.section }} · Sutra {{ sutra.reference }}</b>
            <span lang="hi">{{ sutra.meaning }}</span>
          </a>
        } @else {
          <div class="main"><b>{{ bookmark.title }}</b><span class="small">This saved reference is unavailable.</span></div>
        }
        <button
          class="ibtn"
          [attr.aria-label]="'Remove saved: ' + bookmark.title"
          (click)="remove(bookmark)"
        >
          <app-icon name="close" />
        </button>
      </div>
    } @empty {
      <div class="empty">
        <app-icon name="bookmark" />
        <h2>Nothing saved yet</h2>
        <p>Tap the small bookmark beside a sutra number while reading.</p>
        <a class="btn" routerLink="/study">Choose a chapter</a>
      </div>
    }
  `,
})
export class Bookmarks {
  readonly study = inject(StudyService);
  readonly content = inject(ContentService);
  private ui = inject(UiService);

  async remove(bookmark: Bookmark): Promise<void> {
    try {
      await this.study.toggleBookmark(bookmark.sutraId, bookmark.title, bookmark.revision);
      this.ui.notify('Removed from Saved.');
    } catch (error) {
      this.ui.error(error);
    }
  }
}
