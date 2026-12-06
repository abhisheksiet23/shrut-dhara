import { Component, computed, inject, signal } from '@angular/core';
import { PersonalStore, readBackup, type PersonalState, type TextSize } from './personal';
import { keyOf, numberOf, passages, statusOf, type Book, type UnitRef } from './content';
import { OfflineReader } from './offline';

const modes = ['read', 'browse', 'listen', 'bookmarks', 'settings'] as const;
type Mode = typeof modes[number];
type RestoreState =
  | { kind: 'idle' }
  | { kind: 'reading' }
  | { kind: 'preview'; state: PersonalState; raw: string | null; error?: string }
  | { kind: 'saving'; state: PersonalState; raw: string | null }
  | { kind: 'error'; message: string }
  | { kind: 'success'; unresolved: number };

const sizeOrder: TextSize[] = ['standard', 'large', 'extra-large'];
const sizeCss: Record<TextSize, string | null> = {
  standard: null,
  large: '1.95rem',
  'extra-large': '2.3rem',
};

@Component({
  selector: 'shrut-study',
  templateUrl: './study.html',
})
export class StudyComponent {
  readonly personal = inject(PersonalStore);
  readonly offline = inject(OfflineReader);
  readonly book = signal<Book | null>(null);
  readonly bookError = signal(false);
  readonly mode = signal<Mode>(this.currentMode());
  readonly restore = signal<RestoreState>({ kind: 'idle' });
  readonly transientReading = signal<UnitRef | null>(null);
  readonly modes = modes;
  readonly numberOf = numberOf;
  readonly keyOf = keyOf;
  readonly statusOf = statusOf;

  private restoreAttempt = 0;

  readonly volumes = computed(() => {
    const book = this.book();
    return book ? [book, ...(book.companion ? [book.companion] : [])] : [];
  });
  readonly ordered = computed(() => this.volumes().flatMap(passages));

  readonly byReference = computed(() =>
    new Map(this.ordered().map(passage => [keyOf(passage.ref), passage])),
  );

  readonly current = computed(() => {
    const reference = this.transientReading() ?? this.personal.state().reading;
    return this.resolve(reference) ?? this.ordered()[0];
  });

  readonly currentIndex = computed(() => this.ordered().indexOf(this.current()));

  readonly unresolvedReading = computed(() => {
    const reference = this.personal.state().reading;
    return reference && !this.resolve(reference) ? reference : null;
  });

  readonly bookmarkKeys = computed(() =>
    new Set(this.personal.state().bookmarks.map(keyOf)),
  );

  readonly textSize = computed(() => this.personal.state().preferences.textSize);

  readonly readingStyle = computed(() => sizeCss[this.textSize()]);

  constructor() {
    window.addEventListener('hashchange', () => {
      if (location.hash !== '#main') {
        this.syncMode();
      }
    });
    void this.loadBook();
  }

  async loadBook(): Promise<void> {
    this.bookError.set(false);
    try {
      const response = await fetch('/content/book.json');
      if (!response.ok) {
        throw new Error('Source request failed.');
      }

      const book: Book = await response.json();
      if (!book.id || !Array.isArray(book.chapters) || passages(book).length === 0) {
        throw new Error('Source content is incomplete.');
      }
      this.book.set(book);
    } catch {
      this.bookError.set(true);
    }
  }

  resolve(reference: UnitRef | null) {
    return reference ? this.byReference().get(keyOf(reference)) : undefined;
  }

  reference(book: Book, chapter: number, section: number, sutra: number): UnitRef {
    return { edition: book.id, chapter, section, sutra };
  }

  private currentMode(): Mode {
    const hash = location.hash.slice(1);
    return modes.find(mode => mode === hash) ?? 'read';
  }

  private syncMode(): void {
    const next = this.currentMode();
    if (next !== this.mode()) {
      if (this.restore().kind !== 'saving') {
        this.restoreAttempt += 1;
        this.restore.set({ kind: 'idle' });
      }
      this.mode.set(next);
      this.focusMain();
    }
  }

  skip(event: Event): void {
    event.preventDefault();
    this.focusMain();
  }

  private focusMain(): void {
    window.requestAnimationFrame(() => {
      document.getElementById('main')?.focus();
      window.scrollTo(0, 0);
    });
  }

  async openReading(reference: UnitRef): Promise<void> {
    if (!this.resolve(reference)) {
      return;
    }

    this.transientReading.set(reference);
    if (this.mode() !== 'read') {
      location.hash = 'read';
    } else {
      this.focusMain();
    }

    const result = await this.personal.update(state => ({ ...state, reading: reference }));
    if (result === 'saved' && this.transientReading() === reference) {
      this.transientReading.set(null);
    }
  }

  moveReading(delta: number): void {
    const destination = this.ordered()[this.currentIndex() + delta];
    if (destination) {
      void this.openReading(destination.ref);
    }
  }

  toggleBookmark(reference: UnitRef): void {
    const makeBookmark = !this.bookmarkKeys().has(keyOf(reference));
    this.writeBookmark(reference, makeBookmark);
  }

  removeBookmark(reference: UnitRef): void {
    this.writeBookmark(reference, false);
    this.focusMain();
  }

  private writeBookmark(reference: UnitRef, keep: boolean): void {
    const key = keyOf(reference);
    void this.personal.update(state => {
      const bookmarks = state.bookmarks.filter(bookmark => keyOf(bookmark) !== key);
      if (keep) {
        bookmarks.push(reference);
      }
      return { ...state, bookmarks };
    });
  }

  changeSize(): void {
    const currentIndex = sizeOrder.indexOf(this.textSize());
    const textSize = sizeOrder[(currentIndex + 1) % sizeOrder.length];
    void this.personal.update(state => ({ ...state, preferences: { textSize } }));
  }

  exportBackup(): void {
    let data: PersonalState;
    try {
      data = this.personal.snapshot().state;
    } catch {
      this.restore.set({
        kind: 'error',
        message: 'Saved study history could not be read for export.',
      });
      return;
    }

    const file = new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shrut-dhara-study.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async chooseBackup(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this.restore().kind === 'saving') {
      return;
    }

    const attempt = ++this.restoreAttempt;
    this.restore.set({ kind: 'reading' });

    try {
      const raw = this.personal.revision();
      const state = await readBackup(file);
      if (attempt === this.restoreAttempt) {
        this.restore.set({ kind: 'preview', state, raw });
        window.requestAnimationFrame(() => document.getElementById('backup-review')?.focus());
      }
    } catch (error) {
      if (attempt === this.restoreAttempt) {
        input.value = '';
        const message = error instanceof Error && error.name !== 'SecurityError'
          ? error.message
          : 'The browser could not open study history. Try again.';
        this.restore.set({ kind: 'error', message });
      }
    }
  }

  cancelBackup(): void {
    this.restoreAttempt += 1;
    this.restore.set({ kind: 'idle' });
    this.focusBackupInput();
  }

  async replaceBackup(): Promise<void> {
    const preview = this.restore();
    if (preview.kind !== 'preview') {
      return;
    }

    const { state, raw } = preview;
    this.restore.set({ kind: 'saving', state, raw });
    const result = await this.personal.replace(state, raw);

    if (result === 'saved') {
      this.transientReading.set(null);
      this.restore.set({ kind: 'success', unresolved: this.unresolvedCount(state) });
      this.focusBackupInput();
      return;
    }

    if (result === 'changed') {
      this.restore.set({
        kind: 'error',
        message: 'Study history changed while this backup was open. Choose the file again to review it against the latest history.',
      });
      this.focusBackupInput();
      return;
    }

    this.restore.set({
      kind: 'preview',
      state,
      raw,
      error: 'The browser could not replace study history. Try again or cancel.',
    });
  }

  unresolvedCount(state: PersonalState): number {
    const unknownReading = state.reading && !this.resolve(state.reading) ? 1 : 0;
    const unknownBookmarks = state.bookmarks.filter(bookmark => !this.resolve(bookmark)).length;
    const unavailableRecording = state.listening ? 1 : 0;
    return unknownReading + unknownBookmarks + unavailableRecording;
  }

  reload(): void {
    location.reload();
  }

  private focusBackupInput(): void {
    window.requestAnimationFrame(() => {
      const input = document.getElementById('backup-file') as HTMLInputElement | null;
      if (input) {
        input.value = '';
        input.focus();
      }
    });
  }
}
