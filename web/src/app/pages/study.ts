import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentService } from '../core/content.service';
import { StudyService } from '../core/study.service';

@Component({
  imports: [RouterLink],
  template: `
    <header class="page-head">
      <a class="txt" routerLink="/">← Back</a>
      <h1 lang="hi">आचारांग सूत्र</h1>
      <p>Book 1 · choose a chapter, or jump to an uddeshaka.</p>
    </header>
    @if (content.catalog(); as catalog) {
      @for (chapter of catalog.chapters; track chapter.number) {
        <section class="chap" [class.lost]="!chapter.sections.length">
          @if (chapter.sections.length) {
            <a class="chap-main" [routerLink]="['/read', chapter.sections[0].sutras[0].id]">
              <span class="chap-no">{{ chapter.number }}</span>
              <span>
                <h2 lang="hi">{{ chapter.title }}</h2>
                <p>
                  {{ chapter.sections.length }}
                  {{ chapter.sections.length === 1 ? 'uddeshaka' : 'uddeshakas' }} ·
                  {{ count(chapter) }} sutras
                </p>
              </span>
            </a>
            @if (chapter.sections.length > 1) {
              <div class="chap-udk">
                @for (section of chapter.sections; track section.number) {
                  <a
                    class="chip"
                    [class.here]="here() === section.sutras[0].chapter + '.' + section.number"
                    [routerLink]="['/read', section.sutras[0].id]"
                    ><span class="sr-only">Chapter {{ chapter.number }}, </span>Uddeshaka
                    {{ section.number }}</a
                  >
                }
              </div>
            }
          } @else {
            <div class="chap-main">
              <span class="chap-no">{{ chapter.number }}</span>
              <span>
                <h2 lang="hi">{{ chapter.title }}</h2>
                <p>{{ chapter.note ?? 'No text has survived for this chapter.' }}</p>
              </span>
            </div>
          }
        </section>
      }
      <p class="small" id="study-source">
        Units follow Jacobi’s 1884 English translation.
        <a [href]="catalog.document.source.url">Source</a>
      </p>
    } @else if (content.catalogError()) {
      <p class="field-error" role="alert">{{ content.catalogError() }}</p>
    } @else {
      <p class="small" role="status">Loading…</p>
    }
  `,
})
export class Study {
  readonly content = inject(ContentService);
  readonly study = inject(StudyService);
  here(): string {
    const saved = this.content.catalog()?.find(this.study.state().reading.sutraId);
    return saved ? `${saved.chapter}.${saved.section}` : '';
  }
  count(chapter: { sections: readonly { sutras: readonly unknown[] }[] }): number {
    return chapter.sections.reduce((total, section) => total + section.sutras.length, 0);
  }
}
