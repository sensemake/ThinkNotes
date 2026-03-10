import { Search, BookOpen, Settings, X } from 'lucide-react';
import { TagBadge } from './TagInput';

interface HeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  noteCount: number;
  activeTag: string | null;
  onTagFilter: (tag: string | null) => void;
  onOpenSettings: () => void;
  allTags: string[];
}

export function Header({
  search,
  onSearchChange,
  noteCount,
  activeTag,
  onTagFilter,
  onOpenSettings,
  allTags,
}: HeaderProps) {
  return (
    <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 z-10">
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-base font-bold text-slate-800">ThinkNotes</h1>
          <span className="ml-auto text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {noteCount} 条
          </span>
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            title="设置"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索记录内容、标题、网址..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-purple-500/20 focus:bg-white border border-slate-200 focus:border-purple-300 transition-all"
          />
        </div>

        {/* Active tag filter */}
        {activeTag && (
          <div className="flex items-center gap-1.5 mt-2">
            <span className="text-[11px] text-slate-400">筛选:</span>
            <TagBadge tag={activeTag} size="md" />
            <button
              onClick={() => onTagFilter(null)}
              className="p-0.5 rounded-full hover:bg-slate-100 text-slate-400"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Tag quick filters */}
        {!activeTag && allTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {allTags.slice(0, 10).map((tag) => (
              <TagBadge
                key={tag}
                tag={tag}
                size="sm"
                onClick={() => onTagFilter(tag)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
