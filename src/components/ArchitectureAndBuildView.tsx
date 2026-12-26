import React from 'react';
import { Check, Code2, Database, Download, Globe, Lock, Terminal } from 'lucide-react';
import { UITranslations } from '../i18n/translations';

interface ArchitectureViewProps {
  onOpenCodeFile: (fileId: string) => void;
  t: UITranslations;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ onOpenCodeFile, t }) => {
  return (
    <div className="space-y-8">
      {/* Pipeline Overview */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.arch.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.arch.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <PipelineStep
            step="01"
            title="Telecom Interception"
            detail="CallScreeningService receives Call.Details before ringtone or vibration triggers."
            fileLabel="FraudCallScreeningService.kt"
            onOpen={() => onOpenCodeFile('fraud-call-screening-service')}
          />
          <PipelineStep
            step="02"
            title="Normalization & Query"
            detail="runBlocking(Dispatchers.IO) + withTimeoutOrNull(3500L) reads local Room rules safely."
            fileLabel="PhoneNumberUtils.kt"
            onOpen={() => onOpenCodeFile('phone-number-utils')}
          />
          <PipelineStep
            step="03"
            title="CallResponse Decision"
            detail="Matches hidden numbers, exact blacklist entries, or longest prefix and rejects silently."
            fileLabel="FraudDao.kt"
            onOpen={() => onOpenCodeFile('fraud-dao')}
          />
          <PipelineStep
            step="04"
            title="Local Log & Alert"
            detail="Persists BlockedCallLog in SQLite and dispatches a localized discreet notification."
            fileLabel="NotificationHelper.kt"
            onOpen={() => onOpenCodeFile('notification-helper')}
          />
        </div>
      </section>

      {/* Open-Source i18n Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.arch.i18nTitle}
            </h3>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.arch.i18nSubtitle}</p>
          <p className="text-xs font-mono text-teal-700 dark:text-teal-400 pt-1">
            {t.arch.i18nSupportedLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenCodeFile('locales-config-xml')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>{t.arch.viewLocalesBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenCodeFile('strings-xml-en')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <span>strings.xml (EN)</span>
          </button>
        </div>
      </section>

      {/* Room Database Schema + Privacy Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.arch.schemaTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenCodeFile('app-database')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              AppDatabase.kt
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono font-semibold text-slate-900 dark:text-slate-100">
                blocked_rules (UNIQUE value + type)
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono">
                <SchemaRow col="id" type="Long (PK, Auto)" desc="Primary key" />
                <SchemaRow col="value" type="String" desc="Normalized number or prefix (+44, 760)" />
                <SchemaRow col="type" type="String" desc='"NUMBER" | "PREFIX"' />
                <SchemaRow col="label" type="String" desc="User label / scam category" />
                <SchemaRow col="createdAt" type="Long" desc="Creation timestamp (epoch ms)" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 font-mono font-semibold text-slate-900 dark:text-slate-100">
                blocked_call_logs
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono">
                <SchemaRow col="id" type="Long (PK, Auto)" desc="Event ID" />
                <SchemaRow col="phoneNumber" type="String" desc="Blocked caller number or hidden label" />
                <SchemaRow col="reason" type="String" desc="Matched rule or hidden reason" />
                <SchemaRow col="timestamp" type="Long" desc="Block timestamp (powers weekday chart)" />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.arch.permissionsTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenCodeFile('android-manifest')}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              AndroidManifest.xml
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            <PermissionRow
              name="android.permission.INTERNET"
              status="NOT DECLARED"
              detail="OS-level guarantee that zero call data or rules ever leave the device."
            />
            <PermissionRow
              name="RoleManager.ROLE_CALL_SCREENING"
              status="Required (API 29+)"
              detail="Official Android call screening role replacing intrusive call-log/phone permissions."
            />
            <PermissionRow
              name="BIND_SCREENING_SERVICE"
              status="System Service"
              detail="Restricts binding of FraudCallScreeningService strictly to Android Telecom."
            />
            <PermissionRow
              name="POST_NOTIFICATIONS"
              status="Optional (Android 13+)"
              detail="Used only when discreet block notifications are toggled on."
            />
            <PermissionRow
              name="allowBackup=false + data_extraction_rules"
              status="Strict Local-First"
              detail="Prevents Room SQLite and preferences from uploading to cloud backups."
            />
          </div>
        </section>
      </div>
    </div>
  );
};

interface BuildApkGuideViewProps {
  onDownloadZip: () => void;
  onOpenCodeFile: (fileId: string) => void;
  t: UITranslations;
}

export const BuildApkGuideView: React.FC<BuildApkGuideViewProps> = ({
  onDownloadZip,
  onOpenCodeFile,
  t,
}) => {
  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.build.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.build.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{t.build.downloadBtn}</span>
        </button>
      </section>

      <div className="space-y-4">
        {t.build.steps.map((step) => (
          <GuideStep key={step.number} number={step.number} title={step.title} items={step.items} />
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
          <Terminal className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span>{t.build.footerNote}</span>
        </div>
        <button
          type="button"
          onClick={() => onOpenCodeFile('app-build-gradle')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{t.build.openGradleBtn}</span>
        </button>
      </div>
    </div>
  );
};

const PipelineStep: React.FC<{
  step: string;
  title: string;
  detail: string;
  fileLabel: string;
  onOpen: () => void;
}> = ({ step, title, detail, fileLabel, onOpen }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/60">
    <div className="space-y-1.5">
      <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400">
        {step}. {title}
      </span>
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{detail}</p>
    </div>
    <button
      type="button"
      onClick={onOpen}
      className="self-start text-xs font-mono text-slate-800 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-400 underline underline-offset-2"
    >
      {fileLabel}
    </button>
  </div>
);

const SchemaRow: React.FC<{ col: string; type: string; desc: string }> = ({ col, type, desc }) => (
  <div className="px-4 py-2.5 grid grid-cols-12 gap-2 items-center">
    <span className="col-span-3 font-semibold text-slate-900 dark:text-slate-100">{col}</span>
    <span className="col-span-4 text-teal-700 dark:text-teal-400">{type}</span>
    <span className="col-span-5 font-sans text-slate-600 dark:text-slate-400">{desc}</span>
  </div>
);

const PermissionRow: React.FC<{ name: string; status: string; detail: string }> = ({
  name,
  status,
  detail,
}) => (
  <div className="py-3 first:pt-0 last:pb-0 space-y-1">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <code className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
        {name}
      </code>
      <span className="text-xs font-medium text-teal-700 dark:text-teal-400">{status}</span>
    </div>
    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{detail}</p>
  </div>
);

const GuideStep: React.FC<{ number: string; title: string; items: readonly string[] }> = ({
  number,
  title,
  items,
}) => (
  <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
      <span className="font-mono text-teal-700 dark:text-teal-400 mr-2">{number}.</span>
      {title}
    </h3>
    <ul className="space-y-2">
      {items.map((item, idx) => (
        <li
          key={idx}
          className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed"
        >
          <Check className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-1" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </section>
);
