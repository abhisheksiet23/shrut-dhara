import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../core/content.service';
import { StudyService } from '../core/study.service';
import { FIRST_SUTRA_ID } from '../core/study-catalog';
import { Icon } from '../shared/icon';

@Component({
  imports: [RouterLink, Icon],
  template: `
    <header class="page-head">
      <span class="eyebrow" lang="hi">श्रुतधारा</span>
      <h1>Read at your own pace</h1>
      <p>Hindi meaning, sutra by sutra, with the original Prakrit where it is available.</p>
    </header>
    @if (content.catalogError()) {
      <p class="field-error" role="alert">{{ content.catalogError() }}</p>
    }
    @if (saved(); as sutra) {
      <a class="continue" style="text-decoration:none" [routerLink]="['/read', sutra.id]">
        <div class="where">
          {{ started() ? 'Continue' : 'Begin' }} · Chapter {{ sutra.chapter }} · Uddeshaka
          {{ sutra.section }} · Sutra {{ sutra.reference }}
        </div>
        <blockquote lang="hi">{{ sutra.meaning }}</blockquote>
        <span class="btn"
          >{{ started() ? 'Continue reading' : 'Start reading' }}<app-icon name="arrow"
        /></span>
      </a>
    }
    <h2 class="sec-label">Library</h2>
    <a class="book-card" routerLink="/study">
      <h2 lang="hi">आचारांग सूत्र</h2>
      <p>
        Book 1 · {{ content.catalog()?.chapters?.length ?? 9 }} chapters ·
        {{ content.catalog()?.sutras?.length ?? 283 }} sutras
      </p>
    </a>
    <p class="small" style="margin-top:18px">
      Chapters from Book 2 have short audio introductions under
      <a routerLink="/acharanga">chapter introductions</a>.
    </p>
  `,
})
export class Home {
  readonly content = inject(ContentService);
  readonly study = inject(StudyService);
  readonly saved = computed(() => {
    const catalog = this.content.catalog();
    if (!catalog) return null;
    return catalog.find(this.study.state().reading.sutraId) ?? catalog.find(FIRST_SUTRA_ID);
  });
  readonly started = computed(() => this.study.state().reading.sutraId !== FIRST_SUTRA_ID);
}
