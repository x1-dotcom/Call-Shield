export type RuleType = 'NUMBER' | 'PREFIX';
export type ThemeMode = 'SYSTEM' | 'LIGHT' | 'DARK';

export interface SimBlockedRule {
  id: number;
  value: string;
  type: RuleType;
  label: string;
  createdAt: number;
}

export interface SimBlockedCallLog {
  id: number;
  phoneNumber: string;
  reason: string;
  timestamp: number;
}

export interface SimPreferences {
  isProtectionActive: boolean;
  hasNotificationPermission: boolean;
  blockHiddenNumbers: boolean;
  notifyOnBlock: boolean;
  keepInSystemCallLog: boolean;
  themeMode: ThemeMode;
}

export interface CallResponseResult {
  disallowCall: boolean;
  rejectCall: boolean;
  silenceCall: boolean;
  skipCallLog: boolean;
  skipNotification: boolean;
}

export interface ScreeningTrace {
  id: number;
  incomingNumber: string;
  isPrivate: boolean;
  timestamp: number;
  protectionWasActive: boolean;
  blocked: boolean;
  reason: string;
  matchedRule: SimBlockedRule | null;
  response: CallResponseResult;
  notificationSent: boolean;
  durationMs: number;
}

export const DEFAULT_PRESET_RULES: Omit<SimBlockedRule, 'id' | 'createdAt'>[] = [
  { value: '+44', type: 'PREFIX', label: 'Spam Internacional (Reino Unido)' },
  { value: '+234', type: 'PREFIX', label: 'Fraude Wangiri (Nigéria)' },
  { value: '+212', type: 'PREFIX', label: 'Chamadas Suspeitas (Marrocos)' },
  { value: '+225', type: 'PREFIX', label: 'Burla Internacional (Costa do Marfim)' },
  { value: '+373', type: 'PREFIX', label: 'Robocalls / Fraude (Moldávia)' },
  { value: '760', type: 'PREFIX', label: 'Valor Acrescentado (Portugal)' },
  { value: '761', type: 'PREFIX', label: 'Valor Acrescentado (Portugal)' },
  { value: '+35121099', type: 'PREFIX', label: 'Telemarketing / Call Center' },
];

export const INITIAL_DEMO_RULES: SimBlockedRule[] = [
  {
    id: 1,
    value: '+351912345678',
    type: 'NUMBER',
    label: 'Burla MB WAY',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
  },
  {
    id: 2,
    value: '+44',
    type: 'PREFIX',
    label: 'Spam Internacional (Reino Unido)',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
  {
    id: 3,
    value: '+234',
    type: 'PREFIX',
    label: 'Fraude Wangiri (Nigéria)',
    createdAt: Date.now() - 1000 * 60 * 60 * 14,
  },
  {
    id: 4,
    value: '760',
    type: 'PREFIX',
    label: 'Valor Acrescentado (Portugal)',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
];

export interface WeekdaySpamStat {
  dayIndex: number; // 0 = Seg ... 6 = Dom
  shortLabel: string;
  fullLabel: string;
  count: number;
  isPeak: boolean;
}

export const WEEKDAYS_PT: ReadonlyArray<{
  dayIndex: number;
  shortLabel: string;
  fullLabel: string;
}> = [
  { dayIndex: 0, shortLabel: 'Seg', fullLabel: 'Segunda-feira' },
  { dayIndex: 1, shortLabel: 'Ter', fullLabel: 'Terça-feira' },
  { dayIndex: 2, shortLabel: 'Qua', fullLabel: 'Quarta-feira' },
  { dayIndex: 3, shortLabel: 'Qui', fullLabel: 'Quinta-feira' },
  { dayIndex: 4, shortLabel: 'Sex', fullLabel: 'Sexta-feira' },
  { dayIndex: 5, shortLabel: 'Sáb', fullLabel: 'Sábado' },
  { dayIndex: 6, shortLabel: 'Dom', fullLabel: 'Domingo' },
];

export function getWeekdayIndexMondayFirst(timestamp: number): number {
  const jsDay = new Date(timestamp).getDay(); // 0 = Dom, 1 = Seg ... 6 = Sáb
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function timestampForRecentWeekday(targetDayIndex: number, hour: number, minute: number): number {
  const now = new Date();
  const currentIdx = getWeekdayIndexMondayFirst(now.getTime());
  let diff = currentIdx - targetDayIndex;
  if (diff < 0) diff += 7;
  const target = new Date(now);
  target.setDate(now.getDate() - diff);
  target.setHours(hour, minute, 0, 0);
  if (target.getTime() > now.getTime()) {
    target.setDate(target.getDate() - 7);
  }
  return target.getTime();
}

export function computeWeekdayStats(logs: SimBlockedCallLog[]): WeekdaySpamStat[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const entry of logs) {
    const idx = getWeekdayIndexMondayFirst(entry.timestamp);
    counts[idx] += 1;
  }

  const maxCount = Math.max(...counts);
  return WEEKDAYS_PT.map((day) => ({
    dayIndex: day.dayIndex,
    shortLabel: day.shortLabel,
    fullLabel: day.fullLabel,
    count: counts[day.dayIndex],
    isPeak: maxCount > 0 && counts[day.dayIndex] === maxCount,
  }));
}

export const INITIAL_DEMO_LOGS: SimBlockedCallLog[] = [
  {
    id: 101,
    phoneNumber: '+44 7700 900412',
    reason: 'Prefixo +44: Spam Internacional (Reino Unido)',
    timestamp: Date.now() - 1000 * 60 * 35,
  },
  {
    id: 102,
    phoneNumber: 'Número privado / oculto',
    reason: 'Número oculto ou restrito',
    timestamp: timestampForRecentWeekday(1, 11, 18), // Terça
  },
  {
    id: 103,
    phoneNumber: '+351 912 345 678',
    reason: 'Lista negra: Burla MB WAY',
    timestamp: timestampForRecentWeekday(1, 14, 42), // Terça
  },
  {
    id: 104,
    phoneNumber: '+234 809 112 233',
    reason: 'Prefixo +234: Fraude Wangiri (Nigéria)',
    timestamp: timestampForRecentWeekday(1, 17, 5), // Terça
  },
  {
    id: 105,
    phoneNumber: '760 200 110',
    reason: 'Prefixo 760: Valor Acrescentado (Portugal)',
    timestamp: timestampForRecentWeekday(1, 18, 29), // Terça (pico)
  },
  {
    id: 106,
    phoneNumber: '+44 7911 123456',
    reason: 'Prefixo +44: Spam Internacional (Reino Unido)',
    timestamp: timestampForRecentWeekday(3, 10, 12), // Quinta
  },
  {
    id: 107,
    phoneNumber: '+234 701 884 910',
    reason: 'Prefixo +234: Fraude Wangiri (Nigéria)',
    timestamp: timestampForRecentWeekday(3, 15, 51), // Quinta
  },
  {
    id: 108,
    phoneNumber: '+351 912 345 678',
    reason: 'Lista negra: Burla MB WAY',
    timestamp: timestampForRecentWeekday(0, 12, 40), // Segunda
  },
  {
    id: 109,
    phoneNumber: 'Número privado / oculto',
    reason: 'Número oculto ou restrito',
    timestamp: timestampForRecentWeekday(2, 16, 15), // Quarta
  },
  {
    id: 110,
    phoneNumber: '+44 7700 900988',
    reason: 'Prefixo +44: Spam Internacional (Reino Unido)',
    timestamp: timestampForRecentWeekday(4, 11, 22), // Sexta
  },
].sort((a, b) => b.timestamp - a.timestamp);

export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let cleaned = '';
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch >= '0' && ch <= '9') {
      cleaned += ch;
    } else if (ch === '+' && i === 0) {
      cleaned += ch;
    }
  }

  if (cleaned.startsWith('00') && cleaned.length > 2) {
    return `+${cleaned.slice(2)}`;
  }

  return cleaned;
}

export function matchesBlockedRule(incomingNormalized: string, rule: SimBlockedRule): boolean {
  const ruleNormalized = normalizePhoneNumber(rule.value);
  if (!incomingNormalized || !ruleNormalized) return false;

  const incomingDigits = incomingNormalized.replace(/^\+/, '');
  const ruleDigits = ruleNormalized.replace(/^\+/, '');

  if (rule.type === 'NUMBER') {
    return (
      incomingNormalized === ruleNormalized ||
      incomingDigits === ruleDigits ||
      (ruleDigits.length >= 9 && incomingDigits.endsWith(ruleDigits)) ||
      (incomingDigits.length >= 9 && ruleDigits.endsWith(incomingDigits))
    );
  }

  if (rule.type === 'PREFIX') {
    return incomingNormalized.startsWith(ruleNormalized) || incomingDigits.startsWith(ruleDigits);
  }

  return false;
}

export function runCallScreeningSimulation(params: {
  rawNumber: string;
  isPrivate: boolean;
  prefs: SimPreferences;
  rules: SimBlockedRule[];
}): ScreeningTrace {
  const started = performance.now();
  const { rawNumber, isPrivate, prefs, rules } = params;
  const trimmed = rawNumber.trim();
  const effectivePrivate = isPrivate || trimmed.length === 0;
  const displayNumber = effectivePrivate ? 'Número privado / oculto' : trimmed;

  const allowResponse: CallResponseResult = {
    disallowCall: false,
    rejectCall: false,
    silenceCall: false,
    skipCallLog: false,
    skipNotification: false,
  };

  if (!prefs.isProtectionActive) {
    return {
      id: Date.now(),
      incomingNumber: displayNumber,
      isPrivate: effectivePrivate,
      timestamp: Date.now(),
      protectionWasActive: false,
      blocked: false,
      reason: 'RoleManager.ROLE_CALL_SCREENING inativo — chamada encaminhada normalmente.',
      matchedRule: null,
      response: allowResponse,
      notificationSent: false,
      durationMs: Math.max(1, Math.round(performance.now() - started)),
    };
  }

  const blockResponse: CallResponseResult = {
    disallowCall: true,
    rejectCall: true,
    silenceCall: true,
    skipCallLog: !prefs.keepInSystemCallLog,
    skipNotification: true,
  };

  if (effectivePrivate) {
    if (prefs.blockHiddenNumbers) {
      return {
        id: Date.now(),
        incomingNumber: displayNumber,
        isPrivate: true,
        timestamp: Date.now(),
        protectionWasActive: true,
        blocked: true,
        reason: 'Número oculto ou restrito',
        matchedRule: null,
        response: blockResponse,
        notificationSent: prefs.notifyOnBlock && prefs.hasNotificationPermission,
        durationMs: Math.max(2, Math.round(performance.now() - started) + 3),
      };
    }

    return {
      id: Date.now(),
      incomingNumber: displayNumber,
      isPrivate: true,
      timestamp: Date.now(),
      protectionWasActive: true,
      blocked: false,
      reason: 'Bloqueio de números ocultos desativado — chamada permitida.',
      matchedRule: null,
      response: allowResponse,
      notificationSent: false,
      durationMs: Math.max(2, Math.round(performance.now() - started) + 2),
    };
  }

  const normalizedIncoming = normalizePhoneNumber(trimmed);

  const exactMatch = rules.find(
    (rule) => rule.type === 'NUMBER' && matchesBlockedRule(normalizedIncoming, rule)
  );
  if (exactMatch) {
    const detail = exactMatch.label.trim() || 'Número na lista negra';
    return {
      id: Date.now(),
      incomingNumber: displayNumber,
      isPrivate: false,
      timestamp: Date.now(),
      protectionWasActive: true,
      blocked: true,
      reason: `Lista negra: ${detail}`,
      matchedRule: exactMatch,
      response: blockResponse,
      notificationSent: prefs.notifyOnBlock && prefs.hasNotificationPermission,
      durationMs: Math.max(4, Math.round(performance.now() - started) + 6),
    };
  }

  const prefixMatch = [...rules]
    .filter((rule) => rule.type === 'PREFIX')
    .sort((a, b) => normalizePhoneNumber(b.value).length - normalizePhoneNumber(a.value).length)
    .find((rule) => matchesBlockedRule(normalizedIncoming, rule));

  if (prefixMatch) {
    const detail = prefixMatch.label.trim() || 'Prefixo suspeito';
    return {
      id: Date.now(),
      incomingNumber: displayNumber,
      isPrivate: false,
      timestamp: Date.now(),
      protectionWasActive: true,
      blocked: true,
      reason: `Prefixo ${prefixMatch.value}: ${detail}`,
      matchedRule: prefixMatch,
      response: blockResponse,
      notificationSent: prefs.notifyOnBlock && prefs.hasNotificationPermission,
      durationMs: Math.max(5, Math.round(performance.now() - started) + 7),
    };
  }

  return {
    id: Date.now(),
    incomingNumber: displayNumber,
    isPrivate: false,
    timestamp: Date.now(),
    protectionWasActive: true,
    blocked: false,
    reason: 'Nenhuma regra de bloqueio acionada — telemóvel toca normalmente.',
    matchedRule: null,
    response: allowResponse,
    notificationSent: false,
    durationMs: Math.max(3, Math.round(performance.now() - started) + 5),
  };
}

export function formatPortugueseDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} às ${hh}:${min}`;
}
