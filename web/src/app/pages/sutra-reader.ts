import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApplicationService } from '../core/application.service';
import { ContentService } from '../core/content.service';
import { StudyService } from '../core/study.service';
import { SessionService } from '../core/session.service';
import { UiService } from '../core/ui.service';
import { FIRST_SUTRA_ID, StudyChapter } from '../core/study-catalog';
import { StudyNavigationService } from '../core/study-navigation.service';
import { Icon } from '../shared/icon';
import { Preferences } from '../shared/preferences';

/** Height of the reading bar: a sutra counts as "current" once it reaches this line. */
const TOP_LINE = 72;

/**
 * One chapter on one page. Each sutra snaps to the top of the screen, and the saved
 * place follows that snap, so "Continue" returns to the sutra you were looking at.
 */
@Component({
  imports: [RouterLink, Icon, Preferences],
  template: `
    <div [class.chrome-off]="hidden()">
      <header class="rbar">
        <a class="ibtn" routerLink="/study" aria-label="All chapters"><app-icon name="back" /></a>
        <h1 class="ttl" lang="hi">{{ chapter()?.title ?? 'आचारांग' }}</h1>
        <button class="ibtn" aria-label="Text and colour" (click)="open(textSheet)">
          <span aria-hidden="true" style="font-weight:600">Aa</span>
        </button>
        <button class="ibtn" aria-label="Outline of this chapter" (click)="open(outlineSheet)">
          <app-icon name="list" />
        </button>
      </header>
      @if (chapter(); as current) {
        <article
          class="rtext"
          [style.--hindi.px]="study.state().preferences.size"
          [style.--prakrit.px]="prakritSize()"
          (click)="tap($event)"
        >
          @for (section of current.sections; track section.number) {
            <header class="udk" [id]="'u' + section.number">
              <span class="eyebrow">Uddeshaka {{ section.number }}</span>
              <h2 lang="hi">{{ section.title }}</h2>
            </header>
            @for (sutra of section.sutras; track sutra.id) {
              <section class="sutra" [class.current]="sutra.id === currentId()" [attr.data-id]="sutra.id">
                <div class="sutra-head">
                  <h3 class="num"><span class="sr-only">Sutra </span>{{ sutra.reference }}</h3>
                  <button
                    class="ibtn"
                    [class.on]="isSaved(sutra.id)"
                    [attr.aria-pressed]="isSaved(sutra.id)"
                    [attr.aria-label]="(isSaved(sutra.id) ? 'Remove from Saved: sutra ' : 'Save sutra ') + sutra.reference"
                    (click)="toggle(sutra.id, sutra.reference)"
                  >
                    <app-icon name="bookmark" />
                  </button>
                </div>
                @if (sutra.prakrit) {
                  <p class="prk" lang="hi">{{ sutra.prakrit }}</p>
                }
                <p class="hin" lang="hi">{{ sutra.meaning }}</p>
              </section>
            }
            <p class="draft-note">
              Hindi meanings are drafts written for Jacobi’s 1884 English translation and have not
              yet been reviewed.
            </p>
          }
          <div class="chapter-end">
            @if (nextChapter(); as next) {
              <p class="small">Next chapter</p>
              <h2 lang="hi">{{ next.title }}</h2>
              <a class="btn" [routerLink]="['/read', next.sections[0].sutras[0].id]"
                >Continue<app-icon name="arrow"
              /></a>
            } @else {
              <h2>End of Book 1</h2>
              <a class="btn quiet" routerLink="/study">All chapters</a>
            }
          </div>
        </article>
        <div class="rprog" aria-hidden="true">
          <div class="segs">
            @for (fill of progress(); track $index) {
              <span class="seg"><i [style.width.%]="fill * 100"></i></span>
            }
          </div>
          <div class="lbl">
            <span>Uddeshaka {{ currentSection() }} of {{ current.sections.length }}</span
            ><span>Sutra {{ currentRef() }}</span>
          </div>
        </div>
      } @else if (content.catalog()) {
        <section class="empty">
          <h2>This saved place is unavailable</h2>
          <p>Your saved place is unchanged. Choose a chapter to continue.</p>
          <a class="btn" routerLink="/study">All chapters</a>
        </section>
      } @else {
        <p class="small" style="padding:24px" role="status">Loading…</p>
      }
    </div>

    <dialog #outlineSheet class="sheet" aria-labelledby="outline-title" (click)="backdrop($event, outlineSheet)">
      <div class="sheet-in">
        <div class="sheet-head">
          <h2 id="outline-title">This chapter</h2>
          <button class="ibtn" aria-label="Close" (click)="outlineSheet.close()"><app-icon name="close" /></button>
        </div>
        @for (section of chapter()?.sections ?? []; track section.number) {
          <button
            class="outline-item"
            [class.here]="section.number === currentSection()"
            (click)="jump(section.sutras[0].id, outlineSheet)"
          >
            <b lang="hi">{{ section.title }}</b><span>Uddeshaka {{ section.number }} · {{ section.sutras.length }} sutras</span>
          </button>
        }
        <p style="margin-top:14px"><a class="txt" routerLink="/study">All chapters</a></p>
      </div>
    </dialog>
    <dialog #textSheet class="sheet" aria-labelledby="text-title" (click)="backdrop($event, textSheet)">
      <div class="sheet-in">
        <div class="sheet-head">
          <h2 id="text-title">Text and colour</h2>
          <button class="ibtn" aria-label="Close" (click)="textSheet.close()"><app-icon name="close" /></button>
        </div>
        <app-preferences />
      </div>
    </dialog>
  `,
})
export class SutraReader implements AfterViewInit, OnDestroy {
  readonly content = inject(ContentService);
  readonly study = inject(StudyService);
  private readonly session = inject(SessionService);
  private readonly application = inject(ApplicationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly navigation = inject(StudyNavigationService);
  private readonly ui = inject(UiService);

  private readonly requested = signal(FIRST_SUTRA_ID);
  /** The requested sutra once the catalogue knows it; otherwise the first sutra. */
  readonly selectedId = computed(() => {
    const catalog = this.content.catalog();
    return !catalog || catalog.find(this.requested()) ? this.requested() : FIRST_SUTRA_ID;
  });
  readonly currentId = signal(FIRST_SUTRA_ID);
  readonly hidden = signal(false);
  readonly sutra = computed(() => this.content.catalog()?.find(this.selectedId()) ?? null);
  readonly chapter = computed<StudyChapter | null>(() => {
    const sutra = this.sutra();
    return sutra ? (this.content.catalog()?.chapters.find((item) => item.number === sutra.chapter) ?? null) : null;
  });
  readonly nextChapter = computed(() => {
    const current = this.chapter();
    return (
      this.content.catalog()?.chapters.find((item) => item.number > (current?.number ?? 0) && item.sections.length) ??
      null
    );
  });
  readonly current = computed(() => this.content.catalog()?.find(this.currentId()) ?? null);
  readonly currentSection = computed(() => this.current()?.section ?? 1);
  readonly currentRef = computed(() => this.current()?.reference ?? '');
  readonly prakritSize = computed(() => Math.max(14, Math.round(this.study.state().preferences.size * 0.73)));
  readonly progress = computed(() => {
    const chapter = this.chapter();
    const now = this.current();
    if (!chapter) return [];
    return chapter.sections.map((section) => {
      if (!now || now.chapter !== chapter.number) return 0;
      if (section.number < now.section) return 1;
      if (section.number > now.section) return 0;
      return now.number / section.sutras.length;
    });
  });

  private scrollTimer?: ReturnType<typeof setTimeout>;
  private restoring = true;
  private generation = 0;
  private lastSaved = '';
  private initialized = false;

  constructor() {
    document.documentElement.classList.add('reading-page');
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.requested.set(params.get('id') ?? this.study.state().reading.sutraId);
    });
    this.application.readingFlusher = () => this.capture(true);
    effect(() => {
      const sutra = this.sutra();
      if (!sutra) return;
      untracked(() => {
        this.currentId.set(sutra.id);
        this.navigation.remember(sutra);
        if (this.initialized) void this.restore();
      });
    });
  }

  ngAfterViewInit(): void {
    this.initialized = true;
    void this.restore();
  }

  private async restore(): Promise<void> {
    const generation = ++this.generation;
    this.restoring = true;
    delete document.documentElement.dataset['restored'];
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (generation !== this.generation) return;
      const target = this.element(this.selectedId());
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - TOP_LINE + 12;
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
      } else window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        if (generation !== this.generation) return;
        this.restoring = false;
        document.documentElement.dataset['restored'] = 'true'; // lets tests and tools know scrolling is now tracked
        void this.capture().catch((error) => this.ui.error(error));
      });
    });
  }

  private element(id: string): HTMLElement | null {
    return (
      Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-id]')).find(
        (item) => item.dataset['id'] === id,
      ) ?? null
    );
  }

  /** The first sutra whose end is below the reading bar is the one being read. */
  private visibleId(): string | null {
    const items = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-id]'));
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    if (atEnd && items.length) return items.at(-1)!.dataset['id']!;
    return (items.find((item) => item.getBoundingClientRect().bottom > TOP_LINE) ?? items.at(-1))?.dataset['id'] ?? null;
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.restoring) return;
    const id = this.visibleId();
    if (id && id !== this.currentId()) this.currentId.set(id);
    clearTimeout(this.scrollTimer);
    this.scrollTimer = setTimeout(() => void this.capture().catch((error) => this.ui.error(error)), 120);
  }

  async capture(internal = false): Promise<void> {
    clearTimeout(this.scrollTimer);
    if (this.restoring || !this.session.owned() || this.session.maintenance()) return;
    const id = this.visibleId();
    const catalog = this.content.catalog();
    if (!id || !catalog) return;
    this.currentId.set(id);
    const revision = catalog.document.revision;
    const key = `${id}|${revision}`;
    const saved = this.study.state().reading;
    if (key === this.lastSaved || (saved.sutraId === id && saved.revision === revision && saved.offset === 0)) {
      this.lastSaved = key;
      return;
    }
    this.lastSaved = key;
    await this.study.saveReading({ sutraId: id, blockId: 'meaning', offset: 0, revision }, internal);
  }

  tap(event: Event): void {
    if ((event.target as HTMLElement).closest('button, a')) return;
    this.hidden.update((value) => !value);
  }

  isSaved(id: string): boolean {
    return this.study.state().bookmarks.some((item) => item.sutraId === id);
  }

  async toggle(id: string, reference: string): Promise<void> {
    try {
      const was = this.isSaved(id);
      await this.study.toggleBookmark(id, `Sutra ${reference}`, this.content.catalog()!.document.revision);
      this.ui.notify(was ? 'Removed from Saved.' : 'Saved.');
    } catch (error) {
      this.ui.error(error);
    }
  }

  open(dialog: HTMLDialogElement): void {
    dialog.showModal();
  }

  backdrop(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target === dialog) dialog.close();
  }

  async jump(id: string, dialog: HTMLDialogElement): Promise<void> {
    dialog.close();
    if (id === this.selectedId()) {
      this.element(id)?.scrollIntoView({ block: 'start' });
      return;
    }
    await this.router.navigate(['/read', id]);
  }

  ngOnDestroy(): void {
    clearTimeout(this.scrollTimer);
    ++this.generation;
    document.documentElement.classList.remove('reading-page');
    delete document.documentElement.dataset['restored'];
    this.application.readingFlusher = async () => {};
    if (this.session.owned() && !this.session.maintenance()) {
      this.restoring = false;
      void this.capture().catch(() => {});
    }
  }
}
