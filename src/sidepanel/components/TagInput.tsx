import { useState, useRef } from 'react';
import { X, Plus } from 'lucide-react';

const TAG_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-teal-100 text-teal-700',
  'bg-indigo-100 text-indigo-700',
  'bg-orange-100 text-orange-700',
];

export function getTagColor(tag: string) {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = (hash << 5) - hash + tag.charCodeAt(i);
    hash |= 0;
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

interface TagBadgeProps {
  tag: string;
  onRemove?: () => void;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function TagBadge({ tag, onRemove, onClick, size = 'sm' }: TagBadgeProps) {
  const color = getTagColor(tag);
  const sizeClass = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full font-medium ${color} ${sizeClass} ${onClick ? 'cursor-pointer hover:opacity-80' : ''}`}
      onClick={onClick}
    >
      {tag}
      {onRemove && (
        <button
          className="ml-0.5 hover:bg-black/10 rounded-full p-0.5"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
}

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
}

export function TagInput({ tags, onChange, suggestions = [] }: TagInputProps) {
  const [input, setInput] = useState('');
  const [showInput, setShowInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredSuggestions = suggestions.filter(
    (s) => !tags.includes(s) && s.toLowerCase().includes(input.toLowerCase())
  );

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput('');
  };

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === 'Backspace' && !input && tags.length) {
      removeTag(tags[tags.length - 1]);
    }
    if (e.key === 'Escape') {
      setShowInput(false);
      setInput('');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1 mt-1">
      {tags.map((tag) => (
        <TagBadge key={tag} tag={tag} onRemove={() => removeTag(tag)} />
      ))}
      {showInput ? (
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (input) addTag(input);
              setTimeout(() => setShowInput(false), 150);
            }}
            placeholder="输入标签..."
            className="w-20 text-[11px] px-1.5 py-0.5 border border-slate-300 rounded-full outline-none focus:border-purple-400"
            autoFocus
          />
          {input && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-md shadow-lg z-20 max-h-24 overflow-auto">
              {filteredSuggestions.slice(0, 5).map((s) => (
                <button
                  key={s}
                  className="block w-full text-left text-[11px] px-2 py-1 hover:bg-slate-50"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addTag(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <button
          className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 hover:text-purple-500 px-1.5 py-0.5 rounded-full border border-dashed border-slate-300 hover:border-purple-400 transition-colors"
          onClick={() => setShowInput(true)}
        >
          <Plus className="w-2.5 h-2.5" />
          标签
        </button>
      )}
    </div>
  );
}
