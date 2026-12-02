export interface SourceUnit {
  n: number;
  meaning: string;
  status: 'draft' | 'compared' | 'reviewed' | 'approved';
  prakrit?: string;
  prakritSource?: {
    label: string;
    note: string;
    locator: string;
    pages: { number: number; url: string }[];
  };
  explanation?: string;
}

export interface SourceSection {
  number: number;
  title: string;
  units: SourceUnit[];
}

export interface SourceChapter {
  number: number;
  title: string;
  note?: string;
  sections: SourceSection[];
}

export interface Book {
  id: string;
  title: string;
  revision: string;
  source: { label: string; url: string; note: string };
  chapters: SourceChapter[];
  companion?: Book;
  facsimile?: { firstPage: number; lastPage: number; url: string };
}

export interface UnitRef {
  edition: string;
  chapter: number;
  section: number;
  sutra: number;
}

export interface Passage {
  ref: UnitRef;
  book: Book;
  chapter: SourceChapter;
  section: SourceSection;
  unit: SourceUnit;
}

export function passages(book: Book): Passage[] {
  return book.chapters.flatMap(chapter =>
    chapter.sections.flatMap(section =>
      section.units.map(unit => ({
        ref: {
          edition: book.id,
          chapter: chapter.number,
          section: section.number,
          sutra: unit.n,
        },
        book,
        chapter,
        section,
        unit,
      })),
    ),
  );
}

export function numberOf(reference: UnitRef): string {
  return [reference.chapter, reference.section, reference.sutra].join('.');
}

export function keyOf(reference: UnitRef): string {
  return reference.edition + '/' + numberOf(reference);
}

export function statusOf(status: SourceUnit['status']): string {
  const labels = {
    draft: 'Draft · Review pending',
    compared: 'Compared · Review pending',
    reviewed: 'Reviewed',
    approved: 'Approved',
  };
  return labels[status];
}
