import { useEffect, useState } from 'react';
import { Download, Globe, MonitorSmartphone, Moon, RotateCcw, Sun } from 'lucide-react';
import { ANDROID_PROJECT_FILES, downloadAndroidProjectZip } from './androidProject';
import { AndroidSimulatorView } from './components/AndroidSimulatorView';
import { ArchitectureView, BuildApkGuideView } from './components/ArchitectureAndBuildView';
import { CodeExplorerView } from './components/CodeExplorerView';
import { AppLocale, LOCALE_OPTIONS, TRANSLATIONS } from './i18n/translations';
import {
  DEFAULT_PRESET_RULES,
  INITIAL_DEMO_LOGS,
  INITIAL_DEMO_RULES,
  normalizePhoneNumber,
  RuleType,
  SimBlockedCallLog,
  SimBlockedRule,
  SimPreferences,
  ThemeMode,
} from './simulator/screeningEngine';

type WorkspaceTab = 'simulator' | 'code' | 'architecture' | 'build';

const STORAGE_KEY = 'escudo_chamadas_workbench_v2';
const LOCALE_STORAGE_KEY = 'escudo_chamadas_locale';
const THEME_STORAGE_KEY = 'escudo_chamadas_workbench_theme';

interface PersistedState {
  prefs: SimPreferences;
  rules: SimBlockedRule[];
  logs: SimBlockedCallLog[];
}

const DEFAULT_PREFS: SimPreferences = {
  isProtectionActive: true,
  hasNotificationPermission: true,
  blockHiddenNumbers: true,
  notifyOnBlock: true,
  keepInSystemCallLog: true,
  themeMode: 'SYSTEM',
};

function loadInitialLocale(): AppLocale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as AppLocale | null;
    if (saved && saved in TRANSLATIONS) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'pt';
}

function loadInitialWorkbenchTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'SYSTEM' || saved === 'LIGHT' || saved === 'DARK') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'SYSTEM';
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        prefs: DEFAULT_PREFS,
        rules: INITIAL_DEMO_RULES,
        logs: INITIAL_DEMO_LOGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      prefs: { ...DEFAULT_PREFS, ...(parsed.prefs ?? {}) },
      rules: Array.isArray(parsed.rules) ? parsed.rules : INITIAL_DEMO_RULES,
      logs: Array.isArray(parsed.logs) ? parsed.logs : INITIAL_DEMO_LOGS,
    };
  } catch {
    return {
      prefs: DEFAULT_PREFS,
      rules: INITIAL_DEMO_RULES,
      logs: INITIAL_DEMO_LOGS,
    };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('simulator');
  const [selectedFileId, setSelectedFileId] = useState<string>('app-build-gradle');
  const [workbenchTheme, setWorkbenchTheme] = useState<ThemeMode>(() => loadInitialWorkbenchTheme());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [locale, setLocale] = useState<AppLocale>(() => loadInitialLocale());
  const [downloadingZip, setDownloadingZip] = useState<boolean>(false);

  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  const t = TRANSLATIONS[locale];
  const resolvedDarkMode =
    workbenchTheme === 'SYSTEM' ? systemPrefersDark : workbenchTheme === 'DARK';

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedDarkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, workbenchTheme);
    } catch {
      // Ignore storage access errors
    }
  }, [workbenchTheme]);

  useEffect(() => {
    const bcp47 = LOCALE_OPTIONS.find((l) => l.code === locale)?.bcp47 ?? 'en-US';
    document.documentElement.lang = bcp47;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors
    }
  }, [locale]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadAndroidProjectZip();
    } finally {
      window.setTimeout(() => setDownloadingZip(false), 600);
    }
  };

  const handleUpdatePrefs = (patch: Partial<SimPreferences>) => {
    setState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, ...patch },
    }));
  };

  const handleAddRule = (rawValue: string, type: RuleType, rawLabel: string): string => {
    const normalized = normalizePhoneNumber(rawValue);
    const exists = state.rules.some(
      (r) => normalizePhoneNumber(r.value) === normalized && r.type === type
    );
    if (exists) {
      return t.phone.ruleExists;
    }

    const cleanLabel = rawLabel.trim() || (type === 'PREFIX' ? t.phone.typePrefix : t.phone.typeNumber);

    const newRule: SimBlockedRule = {
      id: Date.now(),
      value: normalized,
      type,
      label: cleanLabel,
      createdAt: Date.now(),
    };

    setState((prev) => ({
      ...prev,
      rules: [newRule, ...prev.rules],
    }));

    return t.phone.ruleAdded(normalized);
  };

  const handleDeleteRule = (id: number) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== id),
    }));
  };

  const handleImportPresets = (): number => {
    const now = Date.now();
    const existingKeys = new Set(
      state.rules.map((r) => `${r.type}:${normalizePhoneNumber(r.value)}`)
    );

    const newRules: SimBlockedRule[] = [];
    DEFAULT_PRESET_RULES.forEach((preset, idx) => {
      const key = `${preset.type}:${normalizePhoneNumber(preset.value)}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        newRules.push({
          id: now + idx + 1,
          value: preset.value,
          type: preset.type,
          label: preset.label,
          createdAt: now - idx,
        });
      }
    });

    if (newRules.length > 0) {
      setState((prev) => ({
        ...prev,
        rules: [...newRules, ...prev.rules],
      }));
    }

    return newRules.length;
  };

  const handleAddLog = (entry: Omit<SimBlockedCallLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      logs: [{ ...entry, id: Date.now() }, ...prev.logs],
    }));
  };

  const handleClearLogs = () => {
    setState((prev) => ({
      ...prev,
      logs: [],
    }));
  };

  const handleResetDemo = () => {
    setState({
      prefs: DEFAULT_PREFS,
      rules: INITIAL_DEMO_RULES,
      logs: INITIAL_DEMO_LOGS,
    });
  };

  const handleOpenCodeFile = (fileId: string) => {
    setSelectedFileId(fileId);
    setActiveTab('code');
  };

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'simulator', label: t.nav.simulator },
    { id: 'code', label: t.nav.code },
    { id: 'architecture', label: t.nav.architecture },
    { id: 'build', label: t.nav.build },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-teal-700 dark:text-teal-400 border-teal-700 dark:border-teal-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-70 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{downloadingZip ? t.generatingZip : t.downloadZip}</span>
          </button>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-4 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`text-xs font-medium whitespace-nowrap shrink-0 pb-1 border-b-2 ${
                  active
                    ? 'text-teal-700 dark:text-teal-400 border-teal-700 dark:border-teal-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Contextual Workspace Header & Unboxed Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {t.heroTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">pt.antifraude.chamadas</span>
              <span aria-hidden="true">·</span>
              <span>Kotlin 2.0 + Jetpack Compose Material 3 + Room KSP</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">minSdk 29 / targetSdk 35</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {ANDROID_PROJECT_FILES.length} {t.filesReady}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Multi-Language Switcher */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <Globe className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <label htmlFor="workbench-locale" className="sr-only">
                {t.languageLabel}
              </label>
              <select
                id="workbench-locale"
                value={locale}
                onChange={(e) => setLocale(e.target.value as AppLocale)}
                className="text-xs font-medium bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {activeTab === 'simulator' && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetDemo}</span>
              </button>
            )}

            <div
              role="radiogroup"
              aria-label="Theme mode"
              className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              {(
                [
                  {
                    mode: 'SYSTEM' as ThemeMode,
                    label: t.themeSystem,
                    icon: <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />,
                  },
                  {
                    mode: 'LIGHT' as ThemeMode,
                    label: t.themeLight,
                    icon: <Sun className="w-3.5 h-3.5 shrink-0" />,
                  },
                  {
                    mode: 'DARK' as ThemeMode,
                    label: t.themeDark,
                    icon: <Moon className="w-3.5 h-3.5 shrink-0" />,
                  },
                ] as const
              ).map((item) => {
                const active = workbenchTheme === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setWorkbenchTheme(item.mode)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'simulator' && (
          <AndroidSimulatorView
            prefs={state.prefs}
            rules={state.rules}
            logs={state.logs}
            locale={locale}
            t={t}
            onUpdatePrefs={handleUpdatePrefs}
            onAddRule={handleAddRule}
            onDeleteRule={handleDeleteRule}
            onImportPresets={handleImportPresets}
            onAddLog={handleAddLog}
            onClearLogs={handleClearLogs}
            onOpenCodeFile={handleOpenCodeFile}
          />
        )}

        {activeTab === 'code' && (
          <CodeExplorerView
            selectedFileId={selectedFileId}
            onSelectFile={setSelectedFileId}
            onDownloadZip={handleDownloadZip}
            t={t}
          />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView onOpenCodeFile={handleOpenCodeFile} t={t} />
        )}

        {activeTab === 'build' && (
          <BuildApkGuideView
            onDownloadZip={handleDownloadZip}
            onOpenCodeFile={handleOpenCodeFile}
            t={t}
          />
        )}
      </main>
    </div>
  );
}
