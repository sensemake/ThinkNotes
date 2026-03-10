import type { NoteRecord } from '../../storage/db';
import { NoteCard } from './NoteCard';

interface TimelineProps {
  notes: NoteRecord[];
  onDelete: (id: number) => void;
  onTagClick: (tag: string) => void;
  allTags: string[];
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateLabel(date: Date): string {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  if (isSameDay(date, now)) return '今天';
  if (isSameDay(date, yesterday)) return '昨天';

  const days = ['日', '一', '二', '三', '四', '五', '六'];
  const dayOfWeek = days[date.getDay()];

  if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 周${dayOfWeek}`;
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function groupByDate(notes: NoteRecord[]): [string, NoteRecord[]][] {
  const groups = new Map<string, NoteRecord[]>();

  for (const note of notes) {
    const label = formatDateLabel(new Date(note.createdAt));
    if (!groups.has(label)) {
      groups.set(label, []);
    }
    groups.get(label)!.push(note);
  }

  return Array.from(groups.entries());
}

export function Timeline({ notes, onDelete, onTagClick, allTags }: TimelineProps) {
  const groups = groupByDate(notes);

  return (
    <div className="px-4 py-3 space-y-5 pb-8">
      {groups.map(([date, dateNotes]) => (
        <div key={date}>
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" />
            <span className="text-xs font-semibold text-slate-500 tracking-wide">
              {date}
            </span>
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400">{dateNotes.length} 条</span>
          </div>
          <div className="space-y-2 ml-1 pl-3 border-l-2 border-slate-100">
            {dateNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={onDelete}
                onTagClick={onTagClick}
                allTags={allTags}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
