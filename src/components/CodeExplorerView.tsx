import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import {
  ANDROID_PROJECT_FILES,
  AndroidProjectFile,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
} from '../androidProject';
import { UITranslations } from '../i18n/translations';

interface CodeExplorerViewProps {
  selectedFileId: string;
  onSelectFile: (fileId: string) => void;
  onDownloadZip: () => void;
  t: UITranslations;
}

const KOTLIN_KEYWORDS = new Set([
  'package',
  'import',
  'class',
  'interface',
  'object',
  'data',
  'abstract',
  'private',
  'public',
  'internal',
  'override',
  'fun',
  'val',
  'var',
  'if',
  'else',
  'when',
  'return',
  'suspend',
  'companion',
  'const',
  'try',
  'catch',
  'true',
  'false',
  'null',
  'is',
  'as',
  'in',
  'this',
  'super',
  'by',
]);

function highlightLine(line: string, language: AndroidProjectFile['language']): React.ReactNode {
  if (language === 'properties' || language === 'proguard') {
    const trimmed = line.trim();
    if (trimmed.startsWith('#')) {
      return <span className="text-slate-500 italic">{line}</span>;
    }
    return line;
  }

  if (language === 'xml') {
    if (line.trim().startsWith('<!--') || line.trim().endsWith('-->')) {
      return <span className="text-slate-500 italic">{line}</span>;
    }
    const parts = line.split(/(<\/?[\w:.-]+|\/?>|"[^"]*")/g);
    return parts.map((part, idx) => {
      if (!part) return null;
      if (part.startsWith('<') || part === '>' || part === '/>') {
        return (
          <span key={idx} className="text-teal-700 dark:text-teal-400 font-medium">
            {part}
          </span>
        );
      }
      if (part.startsWith('"') && part.endsWith('"')) {
        return (
          <span key={idx} className="text-amber-700 dark:text-amber-300">
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  }

  // Kotlin / Gradle Kotlin DSL
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return <span className="text-slate-500 italic">{line}</span>;
  }

  const tokenRegex = /(@[A-Za-z_]\w*|"[^"\\]*(?:\\.[^"\\]*)*"|\b[A-Za-z_]\w*\b|\/\/.*$)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('//')) {
      nodes.push(
        <span key={match.index} className="text-slate-500 italic">
          {token}
        </span>
      );
    } else if (token.startsWith('@')) {
      nodes.push(
        <span key={match.index} className="text-amber-700 dark:text-amber-300">
          {token}
        </span>
      );
    } else if (token.startsWith('"')) {
      nodes.push(
        <span key={match.index} className="text-emerald-700 dark:text-emerald-400">
          {token}
        </span>
      );
    } else if (KOTLIN_KEYWORDS.has(token)) {
      nodes.push(
        <span key={match.index} className="text-sky-700 dark:text-sky-400 font-medium">
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes.length > 0 ? nodes : ' ';
}

export const CodeExplorerView: React.FC<CodeExplorerViewProps> = ({
  selectedFileId,
  onSelectFile,
  onDownloadZip,
  t,
}) => {
  const [filterText, setFilterText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const activeFile = useMemo(
    () =>
      ANDROID_PROJECT_FILES.find((f) => f.id === selectedFileId) ?? ANDROID_PROJECT_FILES[0],
    [selectedFileId]
  );

  const groupedFiles = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    return CATEGORY_ORDER.map((category) => {
      const files = ANDROID_PROJECT_FILES.filter((file) => {
        if (file.category !== category) return false;
        if (!query) return true;
        return (
          file.name.toLowerCase().includes(query) ||
          file.path.toLowerCase().includes(query) ||
          file.summary.toLowerCase().includes(query)
        );
      });
      return { category, files };
    }).filter((group) => group.files.length > 0);
  }, [filterText]);

  const lines = useMemo(() => activeFile.content.replace(/\n$/, '').split('\n'), [activeFile]);

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback silencioso se clipboard API estiver bloqueado
    }
  };

  const handleCopyAll = async () => {
    const bundle = ANDROID_PROJECT_FILES.map(
      (f) => `// =========================================================================\n// FICHEIRO: ${f.path}\n// =========================================================================\n\n${f.content}`
    ).join('\n');

    try {
      await navigator.clipboard.writeText(bundle);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2400);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: Project Tree */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <FolderOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                EscudoChamadas
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {t.code.filesCount(ANDROID_PROJECT_FILES.length)}
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t.code.filterPlaceholder}
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="max-h-[620px] overflow-y-auto p-3 space-y-4">
          {groupedFiles.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
              {t.code.noFilesFound}
            </p>
          ) : (
            groupedFiles.map(({ category, files }) => (
              <div key={category} className="space-y-1">
                <p className="px-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {CATEGORY_LABELS[category]}
                </p>
                {files.map((file) => {
                  const selected = file.id === activeFile.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => onSelectFile(file.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                        selected
                          ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <FileCode2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate font-mono">{file.name}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Right Main Panel: Active File Source Viewer */}
      <section className="lg:col-span-8 xl:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 truncate">
              {activeFile.path}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {activeFile.summary}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">{t.code.linesCount(lines.length)}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.code.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.code.copyFile}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t.code.copiedAll}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.code.copyAll}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownloadZip}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-400 text-xs font-semibold hover:bg-teal-50 dark:hover:bg-teal-950/60 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.code.zipBtn}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[620px] overflow-y-auto bg-slate-50/70 dark:bg-slate-950">
          <table className="w-full border-collapse font-mono text-[12.5px] leading-6">
            <tbody>
              {lines.map((line, index) => (
                <tr
                  key={index}
                  className="hover:bg-slate-200/40 dark:hover:bg-slate-900/80 transition-colors"
                >
                  <td className="select-none text-right pr-4 pl-4 text-slate-400 dark:text-slate-600 tabular-nums w-12 align-top border-r border-slate-200/80 dark:border-slate-800/80">
                    {index + 1}
                  </td>
                  <td className="pl-4 pr-6 whitespace-pre text-slate-800 dark:text-slate-200">
                    {highlightLine(line, activeFile.language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
