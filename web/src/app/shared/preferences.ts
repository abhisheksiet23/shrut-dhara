import { Component, inject } from '@angular/core';
import { Preferences as ReadingPreferences } from '../core/models';
import { StudyService } from '../core/study.service';
import { SessionService } from '../core/session.service';
import { UiService } from '../core/ui.service';

/** Text size, typeface and colour theme. Shared by the reader sheet and the More page. */
@Component({
  selector: 'app-preferences',
  template: `
    <p class="sample" lang="hi" [style.--hindi.px]="study.state().preferences.size">ज्ञान की एक शांत यात्रा। पढ़ें, समझें और चिंतन करें।</p>
    <div class="setting-label" id="size-label">Text size</div>
    <div class="seg-ctl" role="group" aria-labelledby="size-label">
      @for (size of sizes; track size.value) {
        <button
          [attr.aria-pressed]="study.state().preferences.size === size.value"
          [disabled]="locked()"
          (click)="change({ size: size.value })"
        >
          {{ size.label }}
        </button>
      }
    </div>
    <div class="setting-label" id="font-label">Typeface</div>
    <div class="seg-ctl" role="group" aria-labelledby="font-label">
      @for (font of fonts; track font.id) {
        <button
          [attr.aria-pressed]="study.state().preferences.font === font.id"
          [disabled]="locked()"
          (click)="change({ font: font.id })"
        >
          {{ font.label }}
        </button>
      }
    </div>
    <div class="setting-label" id="theme-label">Colour</div>
    <div class="seg-ctl" role="group" aria-labelledby="theme-label">
      @for (theme of themes; track theme.id) {
        <button
          [attr.aria-pressed]="study.state().preferences.theme === theme.id"
          [disabled]="locked()"
          (click)="change({ theme: theme.id })"
        >
          {{ theme.label }}
        </button>
      }
    </div>
  `,
})
export class Preferences {
  readonly study = inject(StudyService);
  readonly session = inject(SessionService);
  private ui = inject(UiService);
  readonly sizes = [
    { value: 19, label: 'Small' },
    { value: 22, label: 'Medium' },
    { value: 25, label: 'Large' },
    { value: 28, label: 'Larger' },
  ];
  readonly fonts: { id: ReadingPreferences['font']; label: string }[] = [
    { id: 'noto', label: 'Serif' },
    { id: 'mukta', label: 'Mukta' },
    { id: 'hind', label: 'Hind' },
  ];
  readonly themes: { id: ReadingPreferences['theme']; label: string }[] = [
    { id: 'paper', label: 'Kesar' },
    { id: 'white', label: 'Shwet' },
    { id: 'night', label: 'Ratri' },
  ];

  locked(): boolean {
    return !this.session.owned() || this.session.maintenance();
  }

  async change(patch: Partial<ReadingPreferences>): Promise<void> {
    try {
      await this.study.setPreferences(patch);
    } catch (error) {
      this.ui.error(error);
    }
  }
}
