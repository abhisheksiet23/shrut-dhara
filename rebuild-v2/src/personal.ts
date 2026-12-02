import { Injectable, signal } from '@angular/core';
import { keyOf, type UnitRef } from './content';

export interface ListeningPlace {
  unit: UnitRef;
  recordingId: string;
  recordingRevision: string;
  seconds: number;
}

export type TextSize = 'standard' | 'large' | 'extra-large';

export interface PersonalState {
  format: 'shrut-dhara-study';
  version: 1;
  reading: UnitRef | null;
  listening: ListeningPlace | null;
  bookmarks: UnitRef[];
  preferences: { textSize: TextSize };
}

type Snapshot = { state: PersonalState; raw: string | null };
type CommitResult = 'saved' | 'changed' | 'unavailable';

const storageKey = 'shrut-dhara-study-v1';
const maxBytes = 1024 * 1024;
const textSizes: TextSize[] = ['standard', 'large', 'extra-large'];

function empty(): PersonalState {
  return {
    format: 'shrut-dhara-study',
    version: 1,
    reading: null,
    listening: null,
    bookmarks: [],
    preferences: { textSize: 'standard' },
  };
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected an object.');
  }
  return value as Record<string, unknown>;
}

function identifier(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,199}$/.test(value)) {
    throw new Error('Invalid source or recording identifier.');
  }
  return value;
}

function positiveInteger(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error('Invalid unit number.');
  }
  return value;
}

function unitRef(value: unknown): UnitRef {
  const ref = record(value);
  return {
    edition: identifier(ref['edition']),
    chapter: positiveInteger(ref['chapter']),
    section: positiveInteger(ref['section']),
    sutra: positiveInteger(ref['sutra']),
  };
}

function listeningPlace(value: unknown): ListeningPlace {
  const place = record(value);
  const seconds = place['seconds'];
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
    throw new Error('Invalid recording position.');
  }

  return {
    unit: unitRef(place['unit']),
    recordingId: identifier(place['recordingId']),
    recordingRevision: identifier(place['recordingRevision']),
    seconds,
  };
}

export function parseBackup(raw: string): PersonalState {
  const document = record(JSON.parse(raw));
  if (document['format'] !== 'shrut-dhara-study' || document['version'] !== 1) {
    throw new Error('Unsupported backup version.');
  }

  const bookmarks = document['bookmarks'];
  if (!Array.isArray(bookmarks)) {
    throw new Error('Missing bookmark list.');
  }
  const uniqueBookmarks = new Map<string, UnitRef>();
  for (const value of bookmarks) {
    const bookmark = unitRef(value);
    uniqueBookmarks.set(keyOf(bookmark), bookmark);
  }

  const preferences = record(document['preferences']);
  const textSize = preferences['textSize'];
  if (!textSizes.includes(textSize as TextSize)) {
    throw new Error('Invalid text size.');
  }

  return {
    format: 'shrut-dhara-study',
    version: 1,
    reading: document['reading'] === null ? null : unitRef(document['reading']),
    listening: document['listening'] === null ? null : listeningPlace(document['listening']),
    bookmarks: [...uniqueBookmarks.values()],
    preferences: { textSize: textSize as TextSize },
  };
}

export async function readBackup(file: File): Promise<PersonalState> {
  if (file.size > maxBytes) {
    throw new Error('Backup files must be 1 MB or smaller.');
  }

  try {
    return parseBackup(await file.text());
  } catch {
    throw new Error('Choose a valid Shrut Dhara version 1 JSON backup.');
  }
}

@Injectable({ providedIn: 'root' })
export class PersonalStore {
  readonly state = signal(empty());
  readonly problem = signal('');

  constructor() {
    this.refresh();
    window.addEventListener('storage', event => {
      if (event.key === storageKey || event.key === null) {
        this.refresh();
      }
    });
  }

  snapshot(): Snapshot {
    const raw = localStorage.getItem(storageKey);
    return { raw, state: raw === null ? empty() : parseBackup(raw) };
  }

  refresh(): void {
    try {
      this.state.set(this.snapshot().state);
      this.problem.set('');
    } catch {
      this.problem.set('Saved study history could not be read. Keep the original data and restore from a backup if available.');
    }
  }

  private commit(
    change: (current: PersonalState) => PersonalState,
    expected?: { raw: string | null },
  ): Promise<CommitResult> {
    const write = (): CommitResult => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (expected && expected.raw !== raw) {
          this.refresh();
          return 'changed';
        }

        // An explicit backup replacement can recover an unreadable stored document.
        const current = expected ? this.state() : this.snapshot().state;
        const next = change(current);
        localStorage.setItem(storageKey, JSON.stringify(next));
        this.state.set(next);
        this.problem.set('');
        return 'saved';
      } catch {
        this.problem.set('The browser could not save study history. You can keep reading on this screen.');
        return 'unavailable';
      }
    };

    if (!navigator.locks) {
      return Promise.resolve(write());
    }
    return navigator.locks.request(storageKey, write).catch(() => {
      this.problem.set('The browser could not open study history for writing. Try again.');
      return 'unavailable';
    });
  }

  update(change: (current: PersonalState) => PersonalState): Promise<CommitResult> {
    return this.commit(change);
  }

  replace(state: PersonalState, raw: string | null): Promise<CommitResult> {
    return this.commit(() => state, { raw });
  }

  revision(): string | null {
    return localStorage.getItem(storageKey);
  }
}
