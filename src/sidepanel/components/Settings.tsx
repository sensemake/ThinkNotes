import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Keyboard,
  Eye,
  Languages,
  Trash2,
  Info,
} from 'lucide-react';
import { db } from '../../storage/db';

export interface AppSettings {
  copyDetection: boolean;
  ocrLanguage: 'eng' | 'chi_sim' | 'eng+chi_sim';
}

const DEFAULT_SETTINGS: AppSettings = {
  copyDetection: true,
  ocrLanguage: 'eng+chi_sim',
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    chrome.storage.local.get('settings', (result) => {
      if (result.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...result.settings });
      }
    });
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    chrome.storage.local.set({ settings: next });
  };

  return { settings, updateSettings };
}

interface SettingsProps {
  onBack: () => void;
}

export function Settings({ onBack }: SettingsProps) {
  const { settings, updateSettings } = useSettings();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearAll = async () => {
    if (confirmClear) {
      await db.notes.clear();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 z-10">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1 -ml-1 rounded-md hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <h1 className="text-base font-bold text-slate-800">设置</h1>
        </div>
      </div>

      <div className="px-4 py-4 space-y-5">
        <section className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Eye className="w-4 h-4 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700">复制时自动提示保存</p>
              <p className="text-xs text-slate-400">复制文字时弹出保存提示</p>
            </div>
            <button
              className={`relative w-11 h-6 rounded-full transition-colors ${settings.copyDetection ? 'bg-purple-500' : 'bg-slate-300'}`}
              onClick={() => updateSettings({ copyDetection: !settings.copyDetection })}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.copyDetection ? 'left-[22px]' : 'left-0.5'}`}
              />
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <Languages className="w-4 h-4 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">OCR 识别语言</p>
              <p className="text-xs text-slate-400">首次识别时会下载语言包</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([
              { value: 'eng', label: 'English' },
              { value: 'chi_sim', label: '简体中文' },
              { value: 'eng+chi_sim', label: '中英混合' },
            ] as const).map((opt) => (
              <button
                key={opt.value}
                className={`py-1.5 px-2 text-xs rounded-lg border transition-colors ${
                  settings.ocrLanguage === opt.value
                    ? 'border-purple-400 bg-purple-50 text-purple-700 font-medium'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
                onClick={() => updateSettings({ ocrLanguage: opt.value })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <Keyboard className="w-4 h-4 text-purple-500" />
            </div>
            <p className="text-sm font-medium text-slate-700">快捷键</p>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center py-1.5 px-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600">截图保存</span>
              <kbd className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-slate-500 font-mono">
                Alt+Z
              </kbd>
            </div>
            <p className="text-[11px] text-slate-400 px-1">
              可在 chrome://extensions/shortcuts 中自定义快捷键
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-red-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-red-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-700">清除所有数据</p>
              <p className="text-xs text-slate-400">此操作不可恢复</p>
            </div>
            <button
              onClick={handleClearAll}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                confirmClear
                  ? 'bg-red-500 text-white'
                  : 'bg-red-50 text-red-500 hover:bg-red-100'
              }`}
            >
              {confirmClear ? '确认清除' : '清除'}
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
              <Info className="w-4 h-4 text-slate-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">ThinkNotes v1.0.0</p>
              <p className="text-xs text-slate-400">随时记录浏览中的灵感</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
