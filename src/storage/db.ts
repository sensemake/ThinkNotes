import Dexie, { type Table } from 'dexie';

export interface NoteRecord {
  id?: number;
  type: 'text' | 'screenshot';
  content: string;
  imageBlob?: Blob;
  url: string;
  title: string;
  favicon: string;
  tags: string[];
  createdAt: Date;
}

class ThinkNotesDB extends Dexie {
  notes!: Table<NoteRecord>;

  constructor() {
    super('thinknotes');
    this.version(1).stores({
      notes: '++id, type, createdAt',
    });
    this.version(2)
      .stores({
        notes: '++id, type, createdAt, *tags',
      })
      .upgrade((tx) => {
        return tx
          .table('notes')
          .toCollection()
          .modify((note) => {
            if (!note.tags) note.tags = [];
          });
      });
  }
}

export const db = new ThinkNotesDB();
