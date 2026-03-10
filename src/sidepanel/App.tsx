import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../storage/db';
import { Header } from './components/Header';
import { Timeline } from './components/Timeline';
import { EmptyState } from './components/EmptyState';
import { Settings } from './components/Settings';

export default function App() {
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [view, setView] = useState<'timeline' | 'settings'>('timeline');

  const notes = useLiveQuery(() => {
    const query = db.notes.orderBy('createdAt').reverse();
    if (search.trim()) {
      const term = search.toLowerCase();
      return query
        .filter(
          (note) =>
            note.content.toLowerCase().includes(term) ||
            note.title.toLowerCase().includes(term) ||
            note.url.toLowerCase().includes(term) ||
            (note.tags || []).some((t) => t.toLowerCase().includes(term))
        )
        .toArray();
    }
    return query.toArray();
  }, [search]);

  const allTags = useMemo(() => {
    if (!notes) return [];
    const tagSet = new Set<string>();
    notes.forEach((n) => n.tags?.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [notes]);

  const filteredNotes = useMemo(() => {
    if (!notes) return undefined;
    if (!activeTag) return notes;
    return notes.filter((n) => n.tags?.includes(activeTag));
  }, [notes, activeTag]);

  const handleDelete = async (id: number) => {
    await db.notes.delete(id);
  };

  if (view === 'settings') {
    return <Settings onBack={() => setView('timeline')} />;
  }

  if (filteredNotes === undefined) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        search={search}
        onSearchChange={setSearch}
        noteCount={filteredNotes.length}
        activeTag={activeTag}
        onTagFilter={setActiveTag}
        onOpenSettings={() => setView('settings')}
        allTags={allTags}
      />
      {filteredNotes.length === 0 ? (
        <EmptyState hasSearch={search.length > 0 || activeTag !== null} />
      ) : (
        <Timeline
          notes={filteredNotes}
          onDelete={handleDelete}
          onTagClick={setActiveTag}
          allTags={allTags}
        />
      )}
    </div>
  );
}
