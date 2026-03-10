import { useState, useEffect } from 'react';
import {
  ExternalLink,
  Trash2,
  Type,
  Camera,
  Clock,
  ScanText,
  Loader2,
} from 'lucide-react';
import type { NoteRecord } from '../../storage/db';
import { db } from '../../storage/db';
import { TagBadge, TagInput } from './TagInput';
import { recognizeText } from '../utils/ocr';

interface NoteCardProps {
  note: NoteRecord;
  onDelete: (id: number) => void;
  onTagClick: (tag: string) => void;
  allTags: string[];
}

export function NoteCard({ note, onDelete, onTagClick, allTags }: NoteCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState('');

  useEffect(() => {
    if (note.type === 'screenshot' && note.imageBlob) {
      const url = URL.createObjectURL(note.imageBlob);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [note.type, note.imageBlob]);

  const time = new Date(note.createdAt).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const hostname = (() => {
    try {
      return new URL(note.url).hostname;
    } catch {
      return note.url;
    }
  })();

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete(note.id!);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleOCR = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!note.imageBlob || ocrLoading) return;

    setOcrLoading(true);
    setOcrError('');
    try {
      const settings = await chrome.storage.local.get('settings');
      const lang = settings.settings?.ocrLanguage || 'eng+chi_sim';
      const text = await recognizeText(note.imageBlob, lang);
      await db.notes.update(note.id!, { content: text });
    } catch (err) {
      console.error('OCR failed:', err);
      setOcrError('识别失败，请重试');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleTagsChange = async (newTags: string[]) => {
    await db.notes.update(note.id!, { tags: newTags });
  };

  return (
    <div
      className="bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer overflow-hidden group"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-3">
        <div className="flex items-start gap-2.5">
          <div
            className={`mt-0.5 p-1.5 rounded-md flex-shrink-0 ${
              note.type === 'text'
                ? 'bg-blue-50 text-blue-500'
                : 'bg-amber-50 text-amber-500'
            }`}
          >
            {note.type === 'text' ? (
              <Type className="w-3.5 h-3.5" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {note.type === 'text' && (
              <p
                className={`text-[13px] text-slate-700 leading-relaxed ${
                  expanded ? '' : 'line-clamp-3'
                }`}
              >
                {note.content}
              </p>
            )}
            {note.type === 'screenshot' && imageUrl && (
              <img
                src={imageUrl}
                alt="截图"
                className={`rounded-md border border-slate-100 w-full ${
                  expanded ? '' : 'max-h-36 object-cover'
                }`}
              />
            )}
            {note.type === 'screenshot' && note.content && (
              <p
                className={`mt-1.5 text-xs text-slate-600 bg-slate-50 rounded p-2 ${
                  expanded ? '' : 'line-clamp-2'
                }`}
              >
                {note.content}
              </p>
            )}

            {/* OCR button for screenshots without text */}
            {note.type === 'screenshot' && !note.content && expanded && (
              <button
                onClick={handleOCR}
                disabled={ocrLoading}
                className="mt-2 flex items-center gap-1.5 text-xs text-purple-500 hover:text-purple-700 disabled:text-slate-400 transition-colors"
              >
                {ocrLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ScanText className="w-3.5 h-3.5" />
                )}
                {ocrLoading ? '正在识别...' : '识别文字 (OCR)'}
              </button>
            )}
            {ocrError && (
              <p className="mt-1 text-[11px] text-red-400">{ocrError}</p>
            )}

            {/* Tags */}
            {note.tags?.length > 0 && !expanded && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {note.tags.map((tag) => (
                  <TagBadge
                    key={tag}
                    tag={tag}
                    onClick={() => onTagClick(tag)}
                  />
                ))}
              </div>
            )}
            {expanded && (
              <div onClick={(e) => e.stopPropagation()}>
                <TagInput
                  tags={note.tags || []}
                  onChange={handleTagsChange}
                  suggestions={allTags}
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{time}</span>
          </div>

          <a
            href={note.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-purple-500 hover:text-purple-700 transition-colors truncate max-w-[180px]"
            onClick={(e) => e.stopPropagation()}
            title={note.url}
          >
            {note.favicon && (
              <img
                src={note.favicon}
                alt=""
                className="w-3 h-3 flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
            <span className="truncate">{note.title || hostname}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>

          <button
            className={`ml-auto p-1 rounded transition-colors opacity-0 group-hover:opacity-100 ${
              confirmDelete
                ? 'text-red-500 bg-red-50 opacity-100'
                : 'text-slate-300 hover:text-red-400 hover:bg-red-50'
            }`}
            onClick={handleDeleteClick}
            title={confirmDelete ? '再次点击确认删除' : '删除'}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
