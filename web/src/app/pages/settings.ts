import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApplicationService } from '../core/application.service';
import { StudyService } from '../core/study.service';
import { SessionService } from '../core/session.service';
import { OfflineService } from '../core/offline.service';
import { ContentService } from '../core/content.service';
import { UiService } from '../core/ui.service';
import { Backup, MAX_BACKUP_BYTES, parseBackup } from '../core/models';
import { Preferences } from '../shared/preferences';
import { Icon } from '../shared/icon';

@Component({
  imports: [Preferences, Icon, RouterLink],
  template: `
    <header class="page-head">
      <h1>More</h1>
      <p>Text and colour, your saved data, and about this content.</p>
    </header>
    <section class="group" aria-labelledby="g-text">
      <h2 id="g-text">Text and colour</h2>
      <app-preferences />
    </section>
    <section class="group" aria-labelledby="g-progress">
      <h2 id="g-progress">Your progress stays with you</h2>
      <p>
        Your reading place and saved sutras are kept in this browser only. Firefox and Chrome keep
        separate progress, so make a backup to move between them. If you clear site data or lose
        this device, progress can’t be recovered without a backup.
      </p>
      <div class="actions">
        <button class="btn" (click)="exportBackup()" [disabled]="!session.owned() || busy()">
          <app-icon name="down" />Save a backup
        </button>
        <button class="btn quiet" (click)="fileInput.click()" [disabled]="!session.owned() || busy()">
          Restore from backup
        </button>
      </div>
      <label class="sr-only"
        >Backup file<input #fileInput type="file" accept=".json,application/json" (change)="selectBackup($event)"
      /></label>
      <p class="small">Use a backup file made by ShrutDhara (up to 5 MB). You’ll see a preview before anything changes.</p>
      @if (importError()) {
        <p class="field-error" role="alert">{{ importError() }}</p>
      }
    </section>
    @if (offline.updateWaiting()) {
      <section class="group" aria-labelledby="g-update">
        <h2 id="g-update">App update</h2>
        <p>A new version is ready. Your current reading can continue until you update.</p>
        <button class="btn quiet" (click)="prepareUpdate()" [disabled]="!session.owned() || busy()">
          Get ready to update
        </button>
        <p class="small">Once it’s ready, close every ShrutDhara tab and window and open the app again.</p>
      </section>
    }
    <section class="group" aria-labelledby="g-about">
      <h2 id="g-about">About this content</h2>
      <p>
        Book 1 of the Ācārāṅga Sūtra, with a Hindi meaning for each numbered unit of Jacobi’s 1884
        English translation. Hindi meanings are drafts and have not yet been reviewed.
      </p>
      <dl class="src">
        <div>
          <dt>Original text and references</dt>
          <dd>Jacobi 1884 numbered units; Prakrit from the Āgamodaya Samiti 1916 edition where given.</dd>
        </div>
        <div>
          <dt>Hindi meaning</dt>
          <dd>Written for each unit of Jacobi’s English translation.</dd>
        </div>
        <div>
          <dt>Listening</dt>
          <dd>Audio for the Hindi meanings is being prepared.</dd>
        </div>
        <div>
          <dt>Fonts</dt>
          <dd>Mukta, Hind and Noto Serif Devanagari, under the SIL Open Font License.</dd>
        </div>
        <div>
          <dt>Colours</dt>
          <dd>Designed for ShrutDhara. Warm-paper reading themes follow principles seen in GitaVani (MIT, Nikhil Singhal); no values are copied.</dd>
        </div>
      </dl>
      <p><a class="txt" routerLink="/acharanga">Chapter introductions with audio</a></p>
      <p class="small">Private · No ads · No tracking.</p>
    </section>

    <dialog #preview class="modal" aria-labelledby="restore-title">
      <h2 id="restore-title">Replace your progress?</h2>
      @if (pending(); as incoming) {
        <p>
          This backup will replace the reading place, saved sutras and text settings in this browser.
        </p>
        <dl class="src">
          <div>
            <dt>Reading place</dt>
            <dd>{{ place(study.state().reading.sutraId) }} → {{ place(incoming.data.reading.sutraId) }}</dd>
          </div>
          <div>
            <dt>Saved sutras</dt>
            <dd>{{ study.state().bookmarks.length }} → {{ incoming.data.bookmarks.length }}</dd>
          </div>
          <div>
            <dt>Places not in this version</dt>
            <dd>{{ unresolved() }} · kept in your backup, but not shown</dd>
          </div>
        </dl>
        <div class="actions">
          <button class="btn" (click)="confirmRestore()" [disabled]="busy()">
            {{ busy() ? 'Restoring…' : 'Replace and restore' }}
          </button>
          <button class="btn quiet" (click)="cancelRestore()" [disabled]="busy()">Cancel</button>
        </div>
      }
    </dialog>
  `,
})
export class Settings {
  readonly app = inject(ApplicationService);
  readonly study = inject(StudyService);
  readonly session = inject(SessionService);
  readonly offline = inject(OfflineService);
  private content = inject(ContentService);
  private ui = inject(UiService);
  readonly pending = signal<Backup | null>(null);
  readonly importError = signal('');
  readonly busy = signal(false);
  @ViewChild('preview') private preview?: ElementRef<HTMLDialogElement>;

  async exportBackup(): Promise<void> {
    try {
      await this.app.readingFlusher();
      await this.app.playback.checkpoint();
      const snapshot = await this.study.snapshot();
      const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'shrutdhara-progress-v1.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.ui.notify('Backup saved. Keep it somewhere safe.');
    } catch (error) {
      this.ui.error(error);
    }
  }

  async selectBackup(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.importError.set('');
    try {
      this.session.assertOwner();
      if (file.size > MAX_BACKUP_BYTES)
        throw new Error('This file is larger than 5 MB, so it can’t be a ShrutDhara backup.');
      this.pending.set(parseBackup(await file.text()));
      this.preview?.nativeElement.showModal();
    } catch (error) {
      this.importError.set(
        `${error instanceof Error ? error.message : 'Couldn’t read that file.'} Nothing was changed.`,
      );
    } finally {
      input.value = '';
    }
  }

  place(id: string): string {
    return this.content.catalog()?.find(id)?.reference ?? 'not in this version';
  }

  unresolved(): number {
    const incoming = this.pending();
    if (!incoming) return 0;
    const catalog = this.content.catalog();
    return [incoming.data.reading.sutraId, ...incoming.data.bookmarks.map((item) => item.sutraId)].filter(
      (id) => !catalog?.find(id),
    ).length;
  }

  cancelRestore(): void {
    if (this.busy()) return;
    this.pending.set(null);
    this.preview?.nativeElement.close();
  }

  async confirmRestore(): Promise<void> {
    const backup = this.pending();
    if (!backup || this.busy()) return;
    this.busy.set(true);
    try {
      await this.app.restore(backup);
      this.pending.set(null);
      this.preview?.nativeElement.close();
      this.ui.notify('Backup restored.');
    } catch (error) {
      this.ui.error(error);
    } finally {
      this.busy.set(false);
    }
  }

  async prepareUpdate(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.app.prepareUpdate();
    } catch (error) {
      this.ui.error(error);
    } finally {
      this.busy.set(false);
    }
  }
}
