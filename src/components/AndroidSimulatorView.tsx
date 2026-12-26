import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  BarChart3,
  Bell,
  CheckCircle2,
  Code2,
  Download,
  History,
  Lock,
  MonitorSmartphone,
  Moon,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { AppLocale, formatLocalizedDateTime, UITranslations } from '../i18n/translations';
import {
  computeWeekdayStats,
  DEFAULT_PRESET_RULES,
  getWeekdayIndexMondayFirst,
  normalizePhoneNumber,
  RuleType,
  runCallScreeningSimulation,
  ScreeningTrace,
  SimBlockedCallLog,
  SimBlockedRule,
  SimPreferences,
  ThemeMode,
  timestampForRecentWeekday,
} from '../simulator/screeningEngine';

interface AndroidSimulatorViewProps {
  prefs: SimPreferences;
  rules: SimBlockedRule[];
  logs: SimBlockedCallLog[];
  locale: AppLocale;
  t: UITranslations;
  onUpdatePrefs: (patch: Partial<SimPreferences>) => void;
  onAddRule: (value: string, type: RuleType, label: string) => string;
  onDeleteRule: (id: number) => void;
  onImportPresets: () => number;
  onAddLog: (log: Omit<SimBlockedCallLog, 'id'>) => void;
  onClearLogs: () => void;
  onOpenCodeFile: (fileId: string) => void;
}

type PhoneTab = 'dashboard' | 'rules' | 'history';

const QUICK_SCENARIOS = [
  {
    label: 'Bank / MB WAY Scam',
    number: '+351 912 345 678',
    isPrivate: false,
    note: 'Exact blacklist match',
  },
  {
    label: 'Hidden / Private',
    number: '',
    isPrivate: true,
    note: 'PRESENTATION_RESTRICTED',
  },
  {
    label: 'UK International Spam',
    number: '+44 7700 900123',
    isPrivate: false,
    note: 'Prefix +44',
  },
  {
    label: 'Nigeria Wangiri',
    number: '+234 809 112 233',
    isPrivate: false,
    note: 'Prefix +234',
  },
  {
    label: 'Premium Rate',
    number: '760 200 110',
    isPrivate: false,
    note: 'Prefix 760',
  },
  {
    label: 'Trusted Contact',
    number: '+351 918 442 109',
    isPrivate: false,
    note: 'No rule match',
  },
];

export const AndroidSimulatorView: React.FC<AndroidSimulatorViewProps> = ({
  prefs,
  rules,
  logs,
  locale,
  t,
  onUpdatePrefs,
  onAddRule,
  onDeleteRule,
  onImportPresets,
  onAddLog,
  onClearLogs,
  onOpenCodeFile,
}) => {
  const [phoneTab, setPhoneTab] = useState<PhoneTab>('dashboard');
  const [simulatedOsDark, setSimulatedOsDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSimulatedOsDark(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const phoneDark =
    prefs.themeMode === 'SYSTEM' ? simulatedOsDark : prefs.themeMode === 'DARK';
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Add Rule form inside Android UI
  const [newRuleType, setNewRuleType] = useState<RuleType>('NUMBER');
  const [newRuleValue, setNewRuleValue] = useState('');
  const [newRuleLabel, setNewRuleLabel] = useState('');

  // Snackbar & Notification banner inside phone
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const [notificationBanner, setNotificationBanner] = useState<{
    number: string;
    reason: string;
  } | null>(null);

  // Incoming call tester controls
  const [testNumber, setTestNumber] = useState('+44 7700 900123');
  const [testPrivate, setTestPrivate] = useState(false);
  const [testWeekday, setTestWeekday] = useState<'today' | number>('today');
  const [lastTrace, setLastTrace] = useState<ScreeningTrace | null>(null);

  // History weekday chart filter
  const [selectedHistoryWeekday, setSelectedHistoryWeekday] = useState<number | null>(null);

  useEffect(() => {
    if (!snackbar) return;
    const timer = window.setTimeout(() => setSnackbar(null), 2800);
    return () => window.clearTimeout(timer);
  }, [snackbar]);

  useEffect(() => {
    if (!notificationBanner) return;
    const timer = window.setTimeout(() => setNotificationBanner(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notificationBanner]);

  const todayCount = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return logs.filter((entry) => entry.timestamp >= startOfToday.getTime()).length;
  }, [logs]);

  const weeklyStats = useMemo(() => computeWeekdayStats(logs), [logs]);

  const weeklyPeak = useMemo(
    () => weeklyStats.find((s) => s.isPeak && s.count > 0) ?? null,
    [weeklyStats]
  );

  const weeklyMaxCount = useMemo(
    () => Math.max(1, ...weeklyStats.map((s) => s.count)),
    [weeklyStats]
  );

  const filteredLogs = useMemo(() => {
    if (selectedHistoryWeekday === null) return logs;
    return logs.filter(
      (entry) => getWeekdayIndexMondayFirst(entry.timestamp) === selectedHistoryWeekday
    );
  }, [logs, selectedHistoryWeekday]);

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rules;
    return rules.filter(
      (r) => r.value.toLowerCase().includes(q) || r.label.toLowerCase().includes(q)
    );
  }, [rules, searchQuery]);

  const triggerSimulatedCall = (rawNum: string, isPriv: boolean) => {
    const rawTrace = runCallScreeningSimulation({
      rawNumber: rawNum,
      isPrivate: isPriv,
      prefs,
      rules,
    });

    // Localize screening reason & private number display for the active UI language
    let localizedNumber = rawTrace.isPrivate ? t.phone.privateNumberLabel : rawTrace.incomingNumber;
    let localizedReason = rawTrace.reason;

    if (!rawTrace.protectionWasActive) {
      localizedReason = t.phone.reasonRoleInactive;
    } else if (rawTrace.isPrivate) {
      localizedReason = rawTrace.blocked ? t.phone.reasonHidden : t.phone.reasonHiddenAllowed;
    } else if (rawTrace.blocked && rawTrace.matchedRule) {
      const detail = rawTrace.matchedRule.label.trim();
      localizedReason =
        rawTrace.matchedRule.type === 'NUMBER'
          ? t.phone.reasonBlacklist(detail || t.phone.typeNumber)
          : t.phone.reasonPrefix(rawTrace.matchedRule.value, detail || t.phone.typePrefix);
    } else if (!rawTrace.blocked) {
      localizedReason = t.phone.reasonAllowed;
    }

    const now = new Date();
    const effectiveTimestamp =
      testWeekday === 'today'
        ? rawTrace.timestamp
        : timestampForRecentWeekday(testWeekday, now.getHours(), now.getMinutes());

    const localizedTrace: ScreeningTrace = {
      ...rawTrace,
      incomingNumber: localizedNumber,
      reason: localizedReason,
      timestamp: effectiveTimestamp,
    };

    setLastTrace(localizedTrace);

    if (localizedTrace.blocked) {
      onAddLog({
        phoneNumber: localizedTrace.incomingNumber,
        reason: localizedTrace.reason,
        timestamp: effectiveTimestamp,
      });

      if (localizedTrace.notificationSent) {
        setNotificationBanner({
          number: localizedTrace.incomingNumber,
          reason: localizedTrace.reason,
        });
      }
    }
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizePhoneNumber(newRuleValue);
    if (normalized.length < 2) {
      setSnackbar(t.phone.ruleInvalid);
      return;
    }
    const msg = onAddRule(newRuleValue, newRuleType, newRuleLabel);
    setSnackbar(msg);
    setNewRuleValue('');
    setNewRuleLabel('');
    setShowAddRuleModal(false);
  };

  const handleImportPresets = () => {
    const added = onImportPresets();
    setSnackbar(added > 0 ? t.phone.presetsImported(added) : t.phone.presetsAlreadyPresent);
  };

  const avgFormatted = useMemo(() => {
    const raw = (logs.length / 7).toFixed(1);
    return locale === 'en' ? raw : raw.replace('.', ',');
  }, [logs.length, locale]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Material 3 Android Device Preview */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full max-w-[388px]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.phone.previewTitle}
            </span>
            <button
              type="button"
              onClick={() => setSimulatedOsDark((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              aria-label="Toggle simulated Android OS theme"
            >
              {simulatedOsDark ? (
                <Moon className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>
                {t.phone.simOsLabel}: {simulatedOsDark ? t.phone.modeDark : t.phone.modeLight}
              </span>
            </button>
          </div>

          {/* Android Phone Frame */}
          <div
            className={`relative rounded-[34px] border-[6px] border-slate-900 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col h-[700px] transition-colors ${
              phoneDark ? 'bg-[#020617] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
            }`}
          >
            {/* Android System Status Bar */}
            <div
              className={`px-6 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-medium tabular-nums select-none ${
                phoneDark ? 'bg-[#020617] text-slate-300' : 'bg-[#F8FAFC] text-slate-600'
              }`}
            >
              <span>10:04</span>
              <div className="w-16 h-3.5 rounded-full bg-slate-900/90 dark:bg-black" />
              <span>5G · 94%</span>
            </div>

            {/* Simulated Android Notification Banner */}
            {notificationBanner && (
              <div className="absolute top-9 inset-x-3 z-30">
                <div
                  className={`rounded-2xl p-3.5 shadow-lg border flex items-start gap-3 ${
                    phoneDark
                      ? 'bg-slate-900/95 border-slate-700 text-slate-100'
                      : 'bg-white/95 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-teal-600/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">
                        {t.phone.notifBannerTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotificationBanner(null)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        aria-label="Close notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs font-mono mt-0.5 truncate">{notificationBanner.number}</p>
                    <p className="text-[11px] opacity-75 truncate">{notificationBanner.reason}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Material 3 TopAppBar */}
            <div
              className={`px-5 py-3.5 flex items-center justify-between border-b ${
                phoneDark ? 'border-slate-800/80' : 'border-slate-200/80'
              }`}
            >
              <h2 className="text-base font-bold tracking-tight truncate">
                {phoneTab === 'dashboard' && t.phone.titleDashboard}
                {phoneTab === 'rules' && t.phone.titleRules}
                {phoneTab === 'history' && t.phone.titleHistory}
              </h2>
              <span
                className={`text-[11px] font-semibold ${
                  prefs.isProtectionActive
                    ? phoneDark
                      ? 'text-emerald-400'
                      : 'text-emerald-700'
                    : phoneDark
                      ? 'text-red-400'
                      : 'text-red-700'
                }`}
              >
                {prefs.isProtectionActive ? t.phone.statusActive : t.phone.statusInactive}
              </span>
            </div>

            {/* Screen Body */}
            <div className="relative flex-1 overflow-y-auto px-4 py-4">
              {/* TAB 1: DASHBOARD */}
              {phoneTab === 'dashboard' && (
                <div className="space-y-3.5">
                  {/* Protection Status Card */}
                  <div
                    className={`rounded-2xl p-4 space-y-3 border ${
                      prefs.isProtectionActive
                        ? phoneDark
                          ? 'bg-[#052E16] border-emerald-900/70'
                          : 'bg-[#DCFCE7] border-emerald-200'
                        : phoneDark
                          ? 'bg-[#450A0A] border-red-900/70'
                          : 'bg-[#FEE2E2] border-red-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {prefs.isProtectionActive ? (
                        <CheckCircle2
                          className={`w-7 h-7 shrink-0 mt-0.5 ${
                            phoneDark ? 'text-emerald-400' : 'text-emerald-700'
                          }`}
                        />
                      ) : (
                        <ShieldAlert
                          className={`w-7 h-7 shrink-0 mt-0.5 ${
                            phoneDark ? 'text-red-400' : 'text-red-700'
                          }`}
                        />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold ${
                            prefs.isProtectionActive
                              ? phoneDark
                                ? 'text-emerald-300'
                                : 'text-emerald-800'
                              : phoneDark
                                ? 'text-red-300'
                                : 'text-red-800'
                          }`}
                        >
                          {prefs.isProtectionActive
                            ? t.phone.statusActiveCardTitle
                            : t.phone.statusInactiveCardTitle}
                        </p>
                        <p
                          className={`text-xs mt-0.5 leading-relaxed ${
                            phoneDark ? 'text-slate-200' : 'text-slate-800'
                          }`}
                        >
                          {prefs.isProtectionActive
                            ? t.phone.statusActiveCardDesc
                            : t.phone.statusInactiveCardDesc}
                        </p>
                      </div>
                    </div>

                    {!prefs.isProtectionActive ? (
                      <button
                        type="button"
                        onClick={() => setShowRoleDialog(true)}
                        className="w-full py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold transition-colors"
                      >
                        {t.phone.activateNow}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUpdatePrefs({ isProtectionActive: false })}
                        className={`text-xs font-medium underline underline-offset-2 ${
                          phoneDark
                            ? 'text-emerald-300/90 hover:text-emerald-200'
                            : 'text-emerald-800/90 hover:text-emerald-950'
                        }`}
                      >
                        {t.phone.simulateRevokeRole}
                      </button>
                    )}
                  </div>

                  {/* Android 13+ Notification Permission Notice */}
                  {!prefs.hasNotificationPermission && prefs.notifyOnBlock && (
                    <div
                      className={`rounded-2xl p-3.5 flex items-center justify-between gap-2 border ${
                        phoneDark
                          ? 'bg-slate-900 border-slate-800'
                          : 'bg-slate-100 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Bell className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                        <span className="text-xs leading-snug">{t.phone.notifPrompt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdatePrefs({ hasNotificationPermission: true });
                          setSnackbar(t.phone.notifGrantedMsg);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-teal-600 text-teal-700 dark:text-teal-300 text-xs font-semibold shrink-0"
                      >
                        {t.phone.allow}
                      </button>
                    </div>
                  )}

                  {/* Counters */}
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className={`rounded-2xl p-3.5 border ${
                        phoneDark
                          ? 'bg-[#0F172A] border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <p className="text-[11px] font-medium opacity-70">{t.phone.blockedToday}</p>
                      <p
                        className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                          phoneDark ? 'text-teal-400' : 'text-teal-700'
                        }`}
                      >
                        {todayCount}
                      </p>
                    </div>
                    <div
                      className={`rounded-2xl p-3.5 border ${
                        phoneDark
                          ? 'bg-[#0F172A] border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <p className="text-[11px] font-medium opacity-70">{t.phone.totalBlocked}</p>
                      <p
                        className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                          phoneDark ? 'text-teal-400' : 'text-teal-700'
                        }`}
                      >
                        {logs.length}
                      </p>
                    </div>
                  </div>

                  {/* Quick Switches */}
                  <div
                    className={`rounded-2xl border divide-y ${
                      phoneDark
                        ? 'bg-[#0F172A] border-slate-800 divide-slate-800'
                        : 'bg-white border-slate-200 divide-slate-100'
                    }`}
                  >
                    <PhoneSwitchRow
                      title={t.phone.switchHiddenTitle}
                      subtitle={t.phone.switchHiddenDesc}
                      checked={prefs.blockHiddenNumbers}
                      onChange={(val) => onUpdatePrefs({ blockHiddenNumbers: val })}
                    />
                    <PhoneSwitchRow
                      title={t.phone.switchNotifyTitle}
                      subtitle={t.phone.switchNotifyDesc}
                      checked={prefs.notifyOnBlock}
                      onChange={(val) => onUpdatePrefs({ notifyOnBlock: val })}
                    />
                    <PhoneSwitchRow
                      title={t.phone.switchKeepLogTitle}
                      subtitle={t.phone.switchKeepLogDesc}
                      checked={prefs.keepInSystemCallLog}
                      onChange={(val) => onUpdatePrefs({ keepInSystemCallLog: val })}
                    />
                  </div>

                  {/* Appearance & System Theme Sync Card (Material 3 SegmentedButton) */}
                  <div
                    className={`rounded-2xl p-3.5 border space-y-2.5 ${
                      phoneDark
                        ? 'bg-[#0F172A] border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold leading-snug">
                        {t.phone.themeSectionTitle}
                      </p>
                      <p className="text-[11px] opacity-65 leading-snug mt-0.5">
                        {t.phone.themeSectionDesc}
                      </p>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={t.phone.themeSectionTitle}
                      className={`grid grid-cols-3 rounded-xl border overflow-hidden divide-x ${
                        phoneDark
                          ? 'border-slate-700 divide-slate-700'
                          : 'border-slate-300 divide-slate-300'
                      }`}
                    >
                      {(
                        [
                          {
                            mode: 'SYSTEM' as ThemeMode,
                            label: t.phone.themeModeSystem,
                            icon: <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />,
                          },
                          {
                            mode: 'LIGHT' as ThemeMode,
                            label: t.phone.themeModeLight,
                            icon: <Sun className="w-3.5 h-3.5 shrink-0" />,
                          },
                          {
                            mode: 'DARK' as ThemeMode,
                            label: t.phone.themeModeDark,
                            icon: <Moon className="w-3.5 h-3.5 shrink-0" />,
                          },
                        ] as const
                      ).map((opt) => {
                        const selected = prefs.themeMode === opt.mode;
                        return (
                          <button
                            key={opt.mode}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => onUpdatePrefs({ themeMode: opt.mode })}
                            className={`py-2 px-1.5 text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                              selected
                                ? phoneDark
                                  ? 'bg-teal-900/80 text-teal-200'
                                  : 'bg-teal-100 text-teal-900'
                                : phoneDark
                                  ? 'bg-transparent text-slate-300 hover:bg-slate-800/70'
                                  : 'bg-transparent text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {opt.icon}
                            <span className="truncate">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {prefs.themeMode === 'SYSTEM' && (
                      <p
                        className={`text-[10px] font-medium ${
                          phoneDark ? 'text-teal-400' : 'text-teal-700'
                        }`}
                      >
                        {t.phone.themeSyncedNote(simulatedOsDark)}
                      </p>
                    )}
                  </div>

                  {/* Offline Privacy Note */}
                  <div
                    className={`rounded-2xl p-3.5 flex items-start gap-2.5 text-xs leading-relaxed ${
                      phoneDark
                        ? 'bg-slate-900/90 text-slate-400'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Lock className="w-4 h-4 shrink-0 mt-0.5 text-teal-600 dark:text-teal-400" />
                    <span>{t.phone.offlinePrivacyNote}</span>
                  </div>
                </div>
              )}

              {/* TAB 2: RULES */}
              {phoneTab === 'rules' && (
                <div className="space-y-3 pb-16">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.phone.searchPlaceholder}
                      className={`w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                        phoneDark
                          ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                          : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleImportPresets}
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                      phoneDark
                        ? 'border-slate-700 text-teal-400 hover:bg-slate-900'
                        : 'border-slate-300 text-teal-700 hover:bg-slate-100'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {t.phone.importPresetsBtn} ({DEFAULT_PRESET_RULES.length})
                    </span>
                  </button>

                  {filteredRules.length === 0 ? (
                    <div className="py-12 text-center text-xs opacity-70">
                      {searchQuery ? t.phone.rulesSearchEmpty(searchQuery) : t.phone.rulesEmpty}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredRules.map((rule) => (
                        <div
                          key={rule.id}
                          className={`rounded-xl px-3.5 py-3 border flex items-center justify-between gap-2 ${
                            phoneDark
                              ? 'bg-[#0F172A] border-slate-800'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold font-mono truncate">{rule.value}</p>
                            <p className="text-xs opacity-70 truncate">
                              {rule.type === 'PREFIX' ? t.phone.typePrefix : t.phone.typeNumber} ·{' '}
                              {rule.label}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteRule(rule.id);
                              setSnackbar(t.phone.ruleRemoved(rule.value));
                            }}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors shrink-0"
                            aria-label={rule.value}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: HISTORY */}
              {phoneTab === 'history' && (
                <div className="space-y-3">
                  {logs.length === 0 ? (
                    <div className="py-16 text-center text-xs opacity-70 leading-relaxed">
                      {t.phone.historyEmpty}
                    </div>
                  ) : (
                    <>
                      {/* Material 3 Weekly Spam Peaks Bar Chart Card */}
                      <div
                        className={`rounded-2xl p-3.5 border space-y-3 ${
                          phoneDark
                            ? 'bg-[#0F172A] border-slate-800'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <BarChart3
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              phoneDark ? 'text-teal-400' : 'text-teal-700'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold leading-snug">{t.phone.chartTitle}</p>
                            <p className="text-[11px] opacity-70 tabular-nums mt-0.5">
                              {weeklyPeak
                                ? t.phone.chartPeakSummary(
                                    t.weekdaysFull[weeklyPeak.dayIndex],
                                    weeklyPeak.count,
                                    avgFormatted
                                  )
                                : t.phone.chartNoPeaks}
                            </p>
                          </div>
                        </div>

                        {/* 7-Day Interactive Bar Columns */}
                        <div className="grid grid-cols-7 gap-1 pt-1 items-end h-[126px]">
                          {weeklyStats.map((stat) => {
                            const heightPct =
                              stat.count === 0
                                ? 6
                                : Math.max(14, Math.round((stat.count / weeklyMaxCount) * 100));
                            const isSelected = selectedHistoryWeekday === stat.dayIndex;
                            const dayFull = t.weekdaysFull[stat.dayIndex];
                            const dayShort = t.weekdaysShort[stat.dayIndex];

                            const barClass =
                              stat.count === 0
                                ? phoneDark
                                  ? 'bg-slate-800'
                                  : 'bg-slate-200'
                                : isSelected
                                  ? phoneDark
                                    ? 'bg-teal-400'
                                    : 'bg-teal-700'
                                  : stat.isPeak
                                    ? phoneDark
                                      ? 'bg-red-400'
                                      : 'bg-red-600'
                                    : phoneDark
                                      ? 'bg-teal-500/55'
                                      : 'bg-teal-600/55';

                            return (
                              <button
                                key={stat.dayIndex}
                                type="button"
                                onClick={() =>
                                  setSelectedHistoryWeekday((prev) =>
                                    prev === stat.dayIndex ? null : stat.dayIndex
                                  )
                                }
                                title={`${dayFull}: ${stat.count}`}
                                className={`flex flex-col items-center justify-end h-full rounded-lg py-1 transition-colors ${
                                  isSelected
                                    ? phoneDark
                                      ? 'bg-teal-950/70'
                                      : 'bg-teal-50'
                                    : phoneDark
                                      ? 'hover:bg-slate-800/70'
                                      : 'hover:bg-slate-100/80'
                                }`}
                              >
                                <span
                                  className={`text-[10px] font-mono tabular-nums mb-1 ${
                                    stat.isPeak
                                      ? phoneDark
                                        ? 'text-red-400 font-bold'
                                        : 'text-red-600 font-bold'
                                      : isSelected
                                        ? phoneDark
                                          ? 'text-teal-300 font-bold'
                                          : 'text-teal-700 font-bold'
                                        : 'opacity-65'
                                  }`}
                                >
                                  {stat.count}
                                </span>
                                <div className="w-5 h-[74px] flex items-end justify-center">
                                  <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full rounded-t-md transition-all duration-200 ${barClass}`}
                                  />
                                </div>
                                <span
                                  className={`text-[10px] mt-1.5 ${
                                    isSelected
                                      ? phoneDark
                                        ? 'text-teal-300 font-bold'
                                        : 'text-teal-700 font-bold'
                                      : stat.isPeak
                                        ? 'font-semibold'
                                        : 'opacity-65'
                                  }`}
                                >
                                  {dayShort}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <p
                          className={`text-[10px] pt-2 border-t leading-snug ${
                            phoneDark
                              ? 'border-slate-800 text-slate-400'
                              : 'border-slate-100 text-slate-500'
                          }`}
                        >
                          {t.phone.chartHint}
                        </p>
                      </div>

                      {/* History Count & Filter Toolbar */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs opacity-75 tabular-nums truncate">
                            {selectedHistoryWeekday !== null
                              ? t.phone.historyCountFiltered(
                                  t.weekdaysFull[selectedHistoryWeekday],
                                  filteredLogs.length
                                )
                              : t.phone.historyCountTotal(logs.length)}
                          </p>
                          {selectedHistoryWeekday !== null && (
                            <button
                              type="button"
                              onClick={() => setSelectedHistoryWeekday(null)}
                              className={`text-[11px] font-semibold mt-0.5 ${
                                phoneDark ? 'text-teal-400' : 'text-teal-700'
                              }`}
                            >
                              {t.phone.showAllDays}
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowClearConfirm(true)}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors shrink-0 ${
                            phoneDark
                              ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                              : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {t.phone.clearHistoryBtn}
                        </button>
                      </div>

                      {filteredLogs.length === 0 ? (
                        <div
                          className={`rounded-xl p-4 text-center text-xs ${
                            phoneDark
                              ? 'bg-slate-900 text-slate-400'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {t.phone.historyDayEmpty}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {filteredLogs.map((entry) => (
                            <div
                              key={entry.id}
                              className={`rounded-xl p-3.5 border flex items-start gap-3 ${
                                phoneDark
                                  ? 'bg-[#0F172A] border-slate-800'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <PhoneOff className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold font-mono truncate">
                                  {entry.phoneNumber}
                                </p>
                                <p className="text-xs opacity-75 mt-0.5">{entry.reason}</p>
                                <p className="text-[11px] opacity-55 mt-1 tabular-nums">
                                  {formatLocalizedDateTime(entry.timestamp, locale)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* FAB (+) on Rules tab */}
              {phoneTab === 'rules' && (
                <button
                  type="button"
                  onClick={() => setShowAddRuleModal(true)}
                  className="sticky bottom-2 float-right w-12 h-12 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white shadow-lg flex items-center justify-center transition-transform active:scale-95"
                  aria-label={t.phone.addRuleTitle}
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Snackbar inside Phone */}
            {snackbar && (
              <div className="absolute bottom-[72px] inset-x-4 z-20">
                <div className="rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3.5 py-2.5 text-xs font-medium shadow-lg">
                  {snackbar}
                </div>
              </div>
            )}

            {/* Material 3 Bottom NavigationBar */}
            <div
              className={`grid grid-cols-3 border-t py-2 px-2 ${
                phoneDark
                  ? 'bg-[#0F172A] border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <PhoneNavItem
                label={t.phone.navDashboard}
                active={phoneTab === 'dashboard'}
                icon={<Shield className="w-5 h-5" />}
                dark={phoneDark}
                onClick={() => setPhoneTab('dashboard')}
              />
              <PhoneNavItem
                label={t.phone.navRules}
                active={phoneTab === 'rules'}
                icon={<Ban className="w-5 h-5" />}
                dark={phoneDark}
                onClick={() => setPhoneTab('rules')}
              />
              <PhoneNavItem
                label={t.phone.navHistory}
                active={phoneTab === 'history'}
                icon={<History className="w-5 h-5" />}
                dark={phoneDark}
                onClick={() => setPhoneTab('history')}
              />
            </div>

            {/* Modal: Add Rule Dialog */}
            {showAddRuleModal && (
              <div className="absolute inset-0 z-40 bg-black/55 flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveRule}
                  className={`w-full rounded-2xl p-5 space-y-4 shadow-2xl ${
                    phoneDark ? 'bg-[#0F172A] text-slate-100' : 'bg-white text-slate-900'
                  }`}
                >
                  <h3 className="text-base font-bold">{t.phone.addRuleTitle}</h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNewRuleType('NUMBER')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        newRuleType === 'NUMBER'
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : phoneDark
                            ? 'border-slate-700 text-slate-300'
                            : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      {t.phone.typeNumber}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewRuleType('PREFIX')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        newRuleType === 'PREFIX'
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : phoneDark
                            ? 'border-slate-700 text-slate-300'
                            : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      {t.phone.typePrefix}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={newRuleValue}
                      onChange={(e) => setNewRuleValue(e.target.value)}
                      placeholder={newRuleType === 'PREFIX' ? t.phone.hintPrefix : t.phone.hintNumber}
                      className={`w-full px-3 py-2 text-xs rounded-xl border font-mono ${
                        phoneDark
                          ? 'bg-slate-950 border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                      required
                    />
                    <input
                      type="text"
                      value={newRuleLabel}
                      onChange={(e) => setNewRuleLabel(e.target.value)}
                      placeholder={t.phone.hintLabel}
                      className={`w-full px-3 py-2 text-xs rounded-xl border ${
                        phoneDark
                          ? 'bg-slate-950 border-slate-700 text-slate-100'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddRuleModal(false)}
                      className="px-3 py-1.5 text-xs font-medium opacity-75 hover:opacity-100"
                    >
                      {t.phone.cancel}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                    >
                      {t.phone.save}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Modal: Simulated Android RoleManager.ROLE_CALL_SCREENING */}
            {showRoleDialog && (
              <div className="absolute inset-0 z-40 bg-black/55 flex items-center justify-center p-4">
                <div
                  className={`w-full rounded-2xl p-5 space-y-4 shadow-2xl ${
                    phoneDark ? 'bg-[#0F172A] text-slate-100' : 'bg-white text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    <h3 className="text-sm font-bold">{t.phone.roleDialogTitle}</h3>
                  </div>
                  <p className="text-xs opacity-80 leading-relaxed">{t.phone.roleDialogDesc}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRoleDialog(false)}
                      className="px-3 py-1.5 text-xs font-medium opacity-75 hover:opacity-100"
                    >
                      {t.phone.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdatePrefs({ isProtectionActive: true });
                        setShowRoleDialog(false);
                        setSnackbar(t.phone.roleActivatedMsg);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                    >
                      {t.phone.roleDialogConfirm}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Confirm Clear History */}
            {showClearConfirm && (
              <div className="absolute inset-0 z-40 bg-black/55 flex items-center justify-center p-4">
                <div
                  className={`w-full rounded-2xl p-5 space-y-4 shadow-2xl ${
                    phoneDark ? 'bg-[#0F172A] text-slate-100' : 'bg-white text-slate-900'
                  }`}
                >
                  <h3 className="text-base font-bold">{t.phone.clearHistoryTitle}</h3>
                  <p className="text-xs opacity-80">{t.phone.clearHistoryMsg}</p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowClearConfirm(false)}
                      className="px-3 py-1.5 text-xs font-medium opacity-75"
                    >
                      {t.phone.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedHistoryWeekday(null);
                        onClearLogs();
                        setShowClearConfirm(false);
                        setSnackbar(t.phone.historyClearedMsg);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      {t.phone.deleteAll}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: CallScreeningService Simulator & Trace Console */}
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.tester.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.tester.subtitle}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenCodeFile('history-tab')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>{t.tester.viewHistoryCode}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCodeFile('fraud-call-screening-service')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/80 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors whitespace-nowrap shrink-0"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>{t.tester.viewServiceCode}</span>
              </button>
            </div>
          </div>

          {/* Quick Scenario Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.tester.quickScenariosTitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {QUICK_SCENARIOS.map((scenario) => (
                <button
                  key={scenario.label}
                  type="button"
                  onClick={() => {
                    setTestNumber(scenario.number);
                    setTestPrivate(scenario.isPrivate);
                    triggerSimulatedCall(scenario.number, scenario.isPrivate);
                  }}
                  className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 bg-slate-50/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-900 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {scenario.label}
                    </span>
                    <PhoneIncoming className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </div>
                  <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mt-1 truncate">
                    {scenario.isPrivate ? t.phone.privateNumberLabel : scenario.number}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {scenario.note}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Incoming Call Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerSimulatedCall(testNumber, testPrivate);
            }}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label
                  htmlFor="sim-phone-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  {t.tester.incomingLabel}
                </label>
                <input
                  id="sim-phone-input"
                  type="text"
                  disabled={testPrivate}
                  value={testPrivate ? '' : testNumber}
                  onChange={(e) => setTestNumber(e.target.value)}
                  placeholder={
                    testPrivate ? 'PRESENTATION_RESTRICTED' : '+351 912 345 678'
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{t.tester.simulateBtn}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={testPrivate}
                  onChange={(e) => setTestPrivate(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>{t.tester.simulatePrivateCheckbox}</span>
              </label>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sim-weekday-select"
                  className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
                >
                  {t.tester.chartDayLabel}
                </label>
                <select
                  id="sim-weekday-select"
                  value={testWeekday}
                  onChange={(e) =>
                    setTestWeekday(e.target.value === 'today' ? 'today' : Number(e.target.value))
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="today">{t.tester.todayAuto}</option>
                  {t.weekdaysFull.map((dayName, idx) => (
                    <option key={idx} value={idx}>
                      {dayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </section>

        {/* Screening Evaluation Output */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.tester.decisionTitle}
            </h3>
            {lastTrace && (
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {t.tester.screeningTime(lastTrace.durationMs)}
              </span>
            )}
          </div>

          {!lastTrace ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              {t.tester.decisionEmpty}
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-4 border flex items-start gap-3 ${
                  lastTrace.blocked
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/70'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/70'
                }`}
              >
                {lastTrace.blocked ? (
                  <PhoneOff className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <PhoneCall className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                    <span
                      className={
                        lastTrace.blocked
                          ? 'text-red-800 dark:text-red-300'
                          : 'text-emerald-800 dark:text-emerald-300'
                      }
                    >
                      {lastTrace.blocked ? t.tester.blockedHeadline : t.tester.allowedHeadline}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-slate-900 dark:text-slate-100">
                      {lastTrace.incomingNumber}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                    {lastTrace.reason}
                  </p>
                </div>
              </div>

              {/* Exact CallResponse Flags Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-4 font-semibold">{t.tester.colBuilderProp}</th>
                      <th className="py-2 pr-4 font-semibold">{t.tester.colValue}</th>
                      <th className="py-2 font-semibold">{t.tester.colEffect}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono">
                    <ResponseFlagRow
                      flag="setDisallowCall"
                      value={lastTrace.response.disallowCall}
                      effect={t.tester.effectDisallow}
                    />
                    <ResponseFlagRow
                      flag="setRejectCall"
                      value={lastTrace.response.rejectCall}
                      effect={t.tester.effectReject}
                    />
                    <ResponseFlagRow
                      flag="setSilenceCall"
                      value={lastTrace.response.silenceCall}
                      effect={t.tester.effectSilence}
                    />
                    <ResponseFlagRow
                      flag="setSkipCallLog"
                      value={lastTrace.response.skipCallLog}
                      effect={
                        lastTrace.response.skipCallLog
                          ? t.tester.effectSkipLogTrue
                          : t.tester.effectSkipLogFalse
                      }
                    />
                    <ResponseFlagRow
                      flag="setSkipNotification"
                      value={lastTrace.response.skipNotification}
                      effect={t.tester.effectSkipNotif}
                    />
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

interface PhoneSwitchRowProps {
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

const PhoneSwitchRow: React.FC<PhoneSwitchRowProps> = ({ title, subtitle, checked, onChange }) => (
  <div className="px-4 py-3 flex items-center justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs font-semibold leading-snug">{title}</p>
      <p className="text-[11px] opacity-65 leading-snug mt-0.5">{subtitle}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? 'bg-teal-600' : 'bg-slate-400/50'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${
          checked ? 'translate-x-5.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  </div>
);

interface PhoneNavItemProps {
  label: string;
  active: boolean;
  icon: React.ReactNode;
  dark: boolean;
  onClick: () => void;
}

const PhoneNavItem: React.FC<PhoneNavItemProps> = ({ label, active, icon, dark, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-center justify-center py-1 gap-1 transition-colors"
  >
    <span
      className={`px-4 py-1 rounded-full transition-colors ${
        active
          ? dark
            ? 'bg-teal-900/80 text-teal-300'
            : 'bg-teal-100 text-teal-800'
          : 'opacity-65'
      }`}
    >
      {icon}
    </span>
    <span
      className={`text-[11px] font-medium ${
        active
          ? dark
            ? 'text-teal-300 font-semibold'
            : 'text-teal-800 font-semibold'
          : 'opacity-65'
      }`}
    >
      {label}
    </span>
  </button>
);

const ResponseFlagRow: React.FC<{ flag: string; value: boolean; effect: string }> = ({
  flag,
  value,
  effect,
}) => (
  <tr>
    <td className="py-2 pr-4 text-slate-900 dark:text-slate-100">{flag}</td>
    <td
      className={`py-2 pr-4 font-semibold ${
        value ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500 dark:text-slate-400'
      }`}
    >
      {String(value)}
    </td>
    <td className="py-2 font-sans text-slate-600 dark:text-slate-400">{effect}</td>
  </tr>
);
