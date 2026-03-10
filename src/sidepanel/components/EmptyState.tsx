import { BookOpen, Copy, Scissors, Search } from 'lucide-react';

interface EmptyStateProps {
  hasSearch: boolean;
}

export function EmptyState({ hasSearch }: EmptyStateProps) {
  if (hasSearch) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
          <Search className="w-6 h-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">没有找到匹配的记录</p>
        <p className="text-xs text-slate-400 mt-1">换个关键词试试</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-4">
        <BookOpen className="w-8 h-8 text-purple-500" />
      </div>
      <h2 className="text-base font-semibold text-slate-700 mb-1">
        还没有记录
      </h2>
      <p className="text-sm text-slate-400 text-center mb-6">
        浏览网页时发现有趣的内容，随手保存
      </p>

      <div className="space-y-3 w-full max-w-xs">
        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200">
          <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Copy className="w-4.5 h-4.5 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">复制文字</p>
            <p className="text-xs text-slate-400">
              复制网页文字时自动提示保存
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200">
          <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Scissors className="w-4.5 h-4.5 text-amber-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">截图保存</p>
            <p className="text-xs text-slate-400">
              按 Alt+Z 或右键菜单截图
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
