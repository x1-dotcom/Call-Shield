export type AppLocale = 'pt' | 'en' | 'es' | 'fr' | 'de';

export const LOCALE_OPTIONS: ReadonlyArray<{ code: AppLocale; label: string; bcp47: string }> = [
  { code: 'pt', label: 'Português (PT)', bcp47: 'pt-PT' },
  { code: 'en', label: 'English (EN)', bcp47: 'en-US' },
  { code: 'es', label: 'Español (ES)', bcp47: 'es-ES' },
  { code: 'fr', label: 'Français (FR)', bcp47: 'fr-FR' },
  { code: 'de', label: 'Deutsch (DE)', bcp47: 'de-DE' },
];

export interface UITranslations {
  brandName: string;
  nav: {
    simulator: string;
    code: string;
    architecture: string;
    build: string;
  };
  downloadZip: string;
  generatingZip: string;
  heroTitle: string;
  filesReady: string;
  resetDemo: string;
  lightTheme: string;
  darkTheme: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  languageLabel: string;
  weekdaysShort: readonly [string, string, string, string, string, string, string];
  weekdaysFull: readonly [string, string, string, string, string, string, string];
  phone: {
    previewTitle: string;
    modeLight: string;
    modeDark: string;
    simOsLabel: string;
    themeSectionTitle: string;
    themeSectionDesc: string;
    themeModeSystem: string;
    themeModeLight: string;
    themeModeDark: string;
    themeSyncedNote: (osIsDark: boolean) => string;
    titleDashboard: string;
    titleRules: string;
    titleHistory: string;
    statusActive: string;
    statusInactive: string;
    statusActiveCardTitle: string;
    statusInactiveCardTitle: string;
    statusActiveCardDesc: string;
    statusInactiveCardDesc: string;
    activateNow: string;
    simulateRevokeRole: string;
    notifPrompt: string;
    allow: string;
    notifGrantedMsg: string;
    blockedToday: string;
    totalBlocked: string;
    switchHiddenTitle: string;
    switchHiddenDesc: string;
    switchNotifyTitle: string;
    switchNotifyDesc: string;
    switchKeepLogTitle: string;
    switchKeepLogDesc: string;
    offlinePrivacyNote: string;
    searchPlaceholder: string;
    importPresetsBtn: string;
    rulesEmpty: string;
    rulesSearchEmpty: (q: string) => string;
    typePrefix: string;
    typeNumber: string;
    ruleRemoved: (val: string) => string;
    ruleAdded: (val: string) => string;
    ruleExists: string;
    ruleInvalid: string;
    presetsImported: (count: number) => string;
    presetsAlreadyPresent: string;
    navDashboard: string;
    navRules: string;
    navHistory: string;
    addRuleTitle: string;
    hintPrefix: string;
    hintNumber: string;
    hintLabel: string;
    save: string;
    cancel: string;
    roleDialogTitle: string;
    roleDialogDesc: string;
    roleDialogConfirm: string;
    roleActivatedMsg: string;
    clearHistoryTitle: string;
    clearHistoryMsg: string;
    deleteAll: string;
    historyClearedMsg: string;
    chartTitle: string;
    chartPeakSummary: (day: string, count: number, avg: string) => string;
    chartNoPeaks: string;
    chartHint: string;
    historyCountTotal: (count: number) => string;
    historyCountFiltered: (day: string, count: number) => string;
    showAllDays: string;
    clearHistoryBtn: string;
    historyEmpty: string;
    historyDayEmpty: string;
    notifBannerTitle: string;
    privateNumberLabel: string;
    reasonHidden: string;
    reasonRoleInactive: string;
    reasonHiddenAllowed: string;
    reasonAllowed: string;
    reasonBlacklist: (detail: string) => string;
    reasonPrefix: (prefix: string, detail: string) => string;
  };
  tester: {
    title: string;
    subtitle: string;
    viewHistoryCode: string;
    viewServiceCode: string;
    quickScenariosTitle: string;
    incomingLabel: string;
    simulateBtn: string;
    simulatePrivateCheckbox: string;
    chartDayLabel: string;
    todayAuto: string;
    decisionTitle: string;
    screeningTime: (ms: number) => string;
    decisionEmpty: string;
    blockedHeadline: string;
    allowedHeadline: string;
    colBuilderProp: string;
    colValue: string;
    colEffect: string;
    effectDisallow: string;
    effectReject: string;
    effectSilence: string;
    effectSkipLogTrue: string;
    effectSkipLogFalse: string;
    effectSkipNotif: string;
  };
  code: {
    filesCount: (count: number) => string;
    filterPlaceholder: string;
    noFilesFound: string;
    linesCount: (count: number) => string;
    copyFile: string;
    copied: string;
    copyAll: string;
    copiedAll: string;
    zipBtn: string;
  };
  arch: {
    title: string;
    subtitle: string;
    schemaTitle: string;
    permissionsTitle: string;
    i18nTitle: string;
    i18nSubtitle: string;
    i18nSupportedLabel: string;
    viewLocalesBtn: string;
  };
  build: {
    title: string;
    subtitle: string;
    downloadBtn: string;
    footerNote: string;
    openGradleBtn: string;
    steps: ReadonlyArray<{ number: string; title: string; items: readonly string[] }>;
  };
}

export const TRANSLATIONS: Record<AppLocale, UITranslations> = {
  pt: {
    brandName: 'Escudo Chamadas',
    nav: {
      simulator: 'Simulador Android',
      code: 'Código Kotlin',
      architecture: 'Arquitetura',
      build: 'Compilar APK',
    },
    downloadZip: 'Transferir Projeto (.zip)',
    generatingZip: 'A gerar ZIP...',
    heroTitle: 'Projeto Android Local-First contra Fraudes e Spam Telefónico',
    filesReady: 'ficheiros prontos · 5 idiomas (EN, PT, ES, FR, DE)',
    resetDemo: 'Repor Dados',
    lightTheme: 'Tema Claro',
    darkTheme: 'Tema Escuro',
    themeSystem: 'Sistema',
    themeLight: 'Claro',
    themeDark: 'Escuro',
    languageLabel: 'Idioma',
    weekdaysShort: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    weekdaysFull: [
      'Segunda-feira',
      'Terça-feira',
      'Quarta-feira',
      'Quinta-feira',
      'Sexta-feira',
      'Sábado',
      'Domingo',
    ],
    phone: {
      previewTitle: 'Pré-visualização Jetpack Compose (Material 3)',
      modeLight: 'Claro',
      modeDark: 'Escuro',
      simOsLabel: 'SO Android',
      themeSectionTitle: 'Aparência e Tema',
      themeSectionDesc: 'Sincroniza automaticamente com o modo claro/escuro do Android.',
      themeModeSystem: 'Sistema',
      themeModeLight: 'Claro',
      themeModeDark: 'Escuro',
      themeSyncedNote: (osIsDark) =>
        `Sincronizado com o sistema Android (${osIsDark ? 'Escuro' : 'Claro'})`,
      titleDashboard: 'Escudo Chamadas',
      titleRules: 'Lista Negra e Prefixos',
      titleHistory: 'Histórico de Bloqueios',
      statusActive: 'ATIVA',
      statusInactive: 'INATIVA',
      statusActiveCardTitle: 'PROTEÇÃO ATIVA',
      statusInactiveCardTitle: 'PROTEÇÃO INATIVA',
      statusActiveCardDesc: 'O Escudo Chamadas está a filtrar chamadas recebidas localmente.',
      statusInactiveCardDesc: 'Define a app como filtro de chamadas predefinido para bloquear spam.',
      activateNow: 'Ativar Proteção Agora',
      simulateRevokeRole: 'Simular revogação do RoleManager',
      notifPrompt: 'Autoriza notificações (Android 13+) para alertas discretos.',
      allow: 'Permitir',
      notifGrantedMsg: 'Permissão POST_NOTIFICATIONS concedida.',
      blockedToday: 'Bloqueadas Hoje',
      totalBlocked: 'Total Bloqueadas',
      switchHiddenTitle: 'Bloquear números ocultos/privados',
      switchHiddenDesc: 'Rejeita chamadas sem identificação de número.',
      switchNotifyTitle: 'Notificar ao bloquear chamada',
      switchNotifyDesc: 'Aviso discreto quando uma chamada é travada.',
      switchKeepLogTitle: 'Manter no registo de chamadas',
      switchKeepLogDesc: 'Mantém entrada silenciada no histórico nativo.',
      offlinePrivacyNote:
        '100% Privado e Offline: sem permissão de Internet. Todas as regras e registos ficam exclusivamente no telemóvel.',
      searchPlaceholder: 'Pesquisar número, prefixo ou motivo...',
      importPresetsBtn: 'Carregar Prefixos Suspeitos',
      rulesEmpty: 'Ainda não tens regras na lista negra. Toca em + para adicionar.',
      rulesSearchEmpty: (q) => `Nenhuma regra encontrada para "${q}".`,
      typePrefix: 'Prefixo',
      typeNumber: 'Número exato',
      ruleRemoved: (val) => `Regra removida: ${val}`,
      ruleAdded: (val) => `Regra adicionada: ${val}`,
      ruleExists: 'Esta regra já existe na lista negra.',
      ruleInvalid: 'Introduz um número ou prefixo válido.',
      presetsImported: (count) => `${count} prefixos suspeitos importados.`,
      presetsAlreadyPresent: 'Todos os prefixos de exemplo já estavam presentes.',
      navDashboard: 'Painel',
      navRules: 'Regras',
      navHistory: 'Histórico',
      addRuleTitle: 'Nova Regra de Bloqueio',
      hintPrefix: 'Prefixo (ex.: +44, +234, 760)',
      hintNumber: 'Número (ex.: +351912345678)',
      hintLabel: 'Etiqueta / Motivo (ex.: Burla MB WAY)',
      save: 'Guardar',
      cancel: 'Cancelar',
      roleDialogTitle: 'App de filtro de spam e chamadas',
      roleDialogDesc:
        'Definir Escudo Chamadas como aplicação predefinida para ROLE_CALL_SCREENING? Permite bloquear chamadas suspeitas antes de tocar.',
      roleDialogConfirm: 'Definir como predefinida',
      roleActivatedMsg: 'Proteção ativada com sucesso.',
      clearHistoryTitle: 'Limpar Histórico',
      clearHistoryMsg: 'Queres apagar todos os registos de chamadas bloqueadas?',
      deleteAll: 'Apagar Tudo',
      historyClearedMsg: 'Histórico de chamadas bloqueadas limpo.',
      chartTitle: 'Picos de Spam por Dia da Semana',
      chartPeakSummary: (day, count, avg) => `Pico: ${day} (${count}) · Média: ${avg}/dia`,
      chartNoPeaks: 'Sem picos registados',
      chartHint: 'Toca numa barra para filtrar chamadas desse dia. Vermelho assinala o pico semanal.',
      historyCountTotal: (count) => `${count} chamadas bloqueadas`,
      historyCountFiltered: (day, count) => `${day} · ${count} bloqueios`,
      showAllDays: 'Mostrar todos os dias',
      clearHistoryBtn: 'Limpar Histórico',
      historyEmpty:
        'Ainda não foi bloqueada nenhuma chamada. Testa o simulador ao lado para ver estatísticas em tempo real.',
      historyDayEmpty: 'Sem chamadas bloqueadas neste dia da semana.',
      notifBannerTitle: 'Chamada suspeita bloqueada',
      privateNumberLabel: 'Número privado / oculto',
      reasonHidden: 'Número oculto ou restrito',
      reasonRoleInactive: 'RoleManager.ROLE_CALL_SCREENING inativo — chamada encaminhada normalmente.',
      reasonHiddenAllowed: 'Bloqueio de números ocultos desativado — chamada permitida.',
      reasonAllowed: 'Nenhuma regra de bloqueio acionada — telemóvel toca normalmente.',
      reasonBlacklist: (detail) => `Lista negra: ${detail}`,
      reasonPrefix: (prefix, detail) => `Prefixo ${prefix}: ${detail}`,
    },
    tester: {
      title: 'Simulador do Motor CallScreeningService',
      subtitle:
        'Injeta uma chamada recebida para validar FraudCallScreeningService.onScreenCall() contra as regras locais no Room e os switches do Painel.',
      viewHistoryCode: 'Ver HistoryTab.kt',
      viewServiceCode: 'Ver Service.kt',
      quickScenariosTitle: 'Cenários rápidos de teste',
      incomingLabel: 'Número da chamada recebida',
      simulateBtn: 'Simular Chamada',
      simulatePrivateCheckbox: 'Simular número oculto (PRESENTATION_RESTRICTED)',
      chartDayLabel: 'Dia no gráfico:',
      todayAuto: 'Hoje (automático)',
      decisionTitle: 'Decisão do CallResponse',
      screeningTime: (ms) => `Triagem em ${ms} ms · Limite Android: 5000 ms`,
      decisionEmpty:
        'Escolhe um cenário acima ou introduz um número para testar a decisão de bloqueio.',
      blockedHeadline: 'CHAMADA BLOQUEADA E SILENCIADA',
      allowedHeadline: 'CHAMADA PERMITIDA',
      colBuilderProp: 'Propriedade CallResponse.Builder',
      colValue: 'Valor',
      colEffect: 'Efeito no Android',
      effectDisallow: 'Impede que a chamada toque no ecrã',
      effectReject: 'Rejeita a chamada automaticamente em segundo plano',
      effectSilence: 'Silencia toque e vibração',
      effectSkipLogTrue: 'Oculta do registo nativo do telemóvel',
      effectSkipLogFalse: 'Mantém entrada no registo nativo de chamadas',
      effectSkipNotif: 'Suprime notificação nativa de chamada perdida',
    },
    code: {
      filesCount: (count) => `${count} ficheiros`,
      filterPlaceholder: 'Filtrar ficheiros...',
      noFilesFound: 'Nenhum ficheiro encontrado.',
      linesCount: (count) => `${count} linhas`,
      copyFile: 'Copiar Ficheiro',
      copied: 'Copiado',
      copyAll: 'Copiar Tudo',
      copiedAll: 'Tudo Copiado',
      zipBtn: 'ZIP Android Studio',
    },
    arch: {
      title: 'Arquitetura MVVM e Fluxo do CallScreeningService',
      subtitle:
        'Triagem determinística em segundo plano com garantia de execução abaixo do limite de 5 segundos imposto pelo Android Telecom Framework.',
      schemaTitle: 'Esquema SQLite Local (Room)',
      permissionsTitle: 'Modelo de Privacidade e Permissões',
      i18nTitle: 'Internacionalização Open-Source (i18n)',
      i18nSubtitle:
        'Pronto para publicar no GitHub: todas as strings da UI, notificações e serviço usam res/values*/strings.xml com suporte nativo a Android 13+ Per-App Language (locales_config.xml).',
      i18nSupportedLabel: 'Inglês (fallback padrão) · Português · Espanhol · Francês · Alemão',
      viewLocalesBtn: 'Ver locales_config.xml',
    },
    build: {
      title: 'Compilar o APK no Android Studio',
      subtitle:
        'O pacote ZIP inclui README.md pronto para GitHub, recursos de 5 idiomas, Gradle, Room + KSP e Compose.',
      downloadBtn: 'Transferir Projeto (.zip)',
      footerNote: 'Queres rever as versões exatas das dependências antes de sincronizar o Gradle?',
      openGradleBtn: 'Abrir app/build.gradle.kts',
      steps: [
        {
          number: '01',
          title: 'Abrir o projeto no Android Studio ou publicar no GitHub',
          items: [
            'Descompacta EscudoChamadas-Android-Kotlin.zip para a pasta do teu repositório Git local.',
            'Abre a pasta EscudoChamadas no Android Studio (Ladybug 2024.2+) e aguarda o Gradle Sync.',
            'O ficheiro README.md incluído já documenta o projeto e como outros contribuidores podem adicionar novos idiomas em res/values-<lang>/strings.xml.',
          ],
        },
        {
          number: '02',
          title: 'Gerar APK de Debug (teste rápido)',
          items: [
            'Menu superior: Build > Build Bundle(s) / APK(s) > Build APK(s) ou ./gradlew assembleDebug.',
            'O ficheiro pronto a instalar fica em app/build/outputs/apk/debug/app-debug.apk.',
          ],
        },
        {
          number: '03',
          title: 'Gerar APK de Release Assinado (com R8/ProGuard)',
          items: [
            'Seleciona Build > Generate Signed App Bundle or APK > APK.',
            'Cria ou escolhe a tua Keystore (.jks) e seleciona a variante release.',
            'O APK otimizado final é gerado em app/build/outputs/apk/release/app-release.apk.',
          ],
        },
        {
          number: '04',
          title: 'Ativar no telemóvel Android (Android 10 a 15)',
          items: [
            'Aceita o diálogo do sistema ROLE_CALL_SCREENING para definir a app como filtro predefinido.',
            'No Android 13+, o utilizador pode também mudar o idioma da app individualmente nas Definições do sistema graças ao locales_config.xml.',
          ],
        },
      ],
    },
  },
  en: {
    brandName: 'Call Shield',
    nav: {
      simulator: 'Android Simulator',
      code: 'Kotlin Code',
      architecture: 'Architecture',
      build: 'Build APK',
    },
    downloadZip: 'Download Project (.zip)',
    generatingZip: 'Generating ZIP...',
    heroTitle: 'Local-First Android Project Against Phone Scams & Spam',
    filesReady: 'ready files · 5 languages (EN, PT, ES, FR, DE)',
    resetDemo: 'Reset Data',
    lightTheme: 'Light Theme',
    darkTheme: 'Dark Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    languageLabel: 'Language',
    weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    weekdaysFull: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    phone: {
      previewTitle: 'Jetpack Compose Preview (Material 3)',
      modeLight: 'Light',
      modeDark: 'Dark',
      simOsLabel: 'Android OS',
      themeSectionTitle: 'Appearance & Theme',
      themeSectionDesc: 'Automatically sync with Android light/dark system settings.',
      themeModeSystem: 'System',
      themeModeLight: 'Light',
      themeModeDark: 'Dark',
      themeSyncedNote: (osIsDark) =>
        `Synced with Android system (${osIsDark ? 'Dark' : 'Light'})`,
      titleDashboard: 'Call Shield',
      titleRules: 'Blacklist & Prefixes',
      titleHistory: 'Block History',
      statusActive: 'ACTIVE',
      statusInactive: 'INACTIVE',
      statusActiveCardTitle: 'PROTECTION ACTIVE',
      statusInactiveCardTitle: 'PROTECTION INACTIVE',
      statusActiveCardDesc: 'Call Shield is filtering incoming calls locally on your device.',
      statusInactiveCardDesc: 'Set this app as your default call screening app to block spam.',
      activateNow: 'Activate Protection Now',
      simulateRevokeRole: 'Simulate RoleManager revocation',
      notifPrompt: 'Allow notifications (Android 13+) for discreet block alerts.',
      allow: 'Allow',
      notifGrantedMsg: 'POST_NOTIFICATIONS permission granted.',
      blockedToday: 'Blocked Today',
      totalBlocked: 'Total Blocked',
      switchHiddenTitle: 'Block hidden/private numbers',
      switchHiddenDesc: 'Automatically reject calls without caller ID.',
      switchNotifyTitle: 'Notify on blocked call',
      switchNotifyDesc: 'Show a discreet alert when a call is stopped.',
      switchKeepLogTitle: 'Keep in system call log',
      switchKeepLogDesc: 'Keep a silenced entry in the native call log.',
      offlinePrivacyNote:
        '100% Private & Offline: no Internet permission declared. All rules and logs stay strictly on your device.',
      searchPlaceholder: 'Search number, prefix or reason...',
      importPresetsBtn: 'Load Suspect Prefixes',
      rulesEmpty: 'No rules in your blacklist yet. Tap + to add one.',
      rulesSearchEmpty: (q) => `No rules found for "${q}".`,
      typePrefix: 'Prefix',
      typeNumber: 'Exact number',
      ruleRemoved: (val) => `Rule removed: ${val}`,
      ruleAdded: (val) => `Rule added: ${val}`,
      ruleExists: 'This rule already exists in the blacklist.',
      ruleInvalid: 'Enter a valid number or prefix.',
      presetsImported: (count) => `${count} suspect prefixes imported.`,
      presetsAlreadyPresent: 'All sample prefixes were already present.',
      navDashboard: 'Dashboard',
      navRules: 'Rules',
      navHistory: 'History',
      addRuleTitle: 'New Blocking Rule',
      hintPrefix: 'Prefix (e.g., +44, +234, 760)',
      hintNumber: 'Number (e.g., +351912345678)',
      hintLabel: 'Label / Reason (e.g., Bank Scam)',
      save: 'Save',
      cancel: 'Cancel',
      roleDialogTitle: 'Default caller ID & spam app',
      roleDialogDesc:
        'Set Call Shield as the default app for ROLE_CALL_SCREENING? Allows blocking suspicious calls silently before ringing.',
      roleDialogConfirm: 'Set as default',
      roleActivatedMsg: 'Protection activated successfully.',
      clearHistoryTitle: 'Clear History',
      clearHistoryMsg: 'Delete all blocked call records?',
      deleteAll: 'Delete All',
      historyClearedMsg: 'Blocked call history cleared.',
      chartTitle: 'Spam Peaks by Day of Week',
      chartPeakSummary: (day, count, avg) => `Peak: ${day} (${count}) · Avg: ${avg}/day`,
      chartNoPeaks: 'No peaks recorded yet',
      chartHint: 'Tap a bar to filter calls for that day. Red highlights the weekly peak.',
      historyCountTotal: (count) => `${count} blocked calls`,
      historyCountFiltered: (day, count) => `${day} · ${count} blocked`,
      showAllDays: 'Show all days',
      clearHistoryBtn: 'Clear History',
      historyEmpty:
        'No calls blocked yet. Use the call simulator on the right to see live stats and logs.',
      historyDayEmpty: 'No blocked calls recorded on this day of the week.',
      notifBannerTitle: 'Suspicious call blocked',
      privateNumberLabel: 'Private / hidden number',
      reasonHidden: 'Hidden or restricted number',
      reasonRoleInactive: 'RoleManager.ROLE_CALL_SCREENING inactive — call rings normally.',
      reasonHiddenAllowed: 'Hidden number blocking disabled — call allowed.',
      reasonAllowed: 'No blocking rule matched — phone rings normally.',
      reasonBlacklist: (detail) => `Blacklist: ${detail}`,
      reasonPrefix: (prefix, detail) => `Prefix ${prefix}: ${detail}`,
    },
    tester: {
      title: 'CallScreeningService Engine Simulator',
      subtitle:
        'Inject an incoming call to validate FraudCallScreeningService.onScreenCall() against your live Room rules and Dashboard toggles.',
      viewHistoryCode: 'View HistoryTab.kt',
      viewServiceCode: 'View Service.kt',
      quickScenariosTitle: 'Quick test scenarios',
      incomingLabel: 'Incoming phone number',
      simulateBtn: 'Simulate Call',
      simulatePrivateCheckbox: 'Simulate hidden number (PRESENTATION_RESTRICTED)',
      chartDayLabel: 'Chart weekday:',
      todayAuto: 'Today (auto)',
      decisionTitle: 'CallResponse Decision',
      screeningTime: (ms) => `Screened in ${ms} ms · Android limit: 5000 ms`,
      decisionEmpty: 'Pick a scenario above or enter a number to test the screening decision.',
      blockedHeadline: 'CALL BLOCKED & SILENCED',
      allowedHeadline: 'CALL ALLOWED',
      colBuilderProp: 'CallResponse.Builder Property',
      colValue: 'Value',
      colEffect: 'Android System Effect',
      effectDisallow: 'Prevents the call from reaching the screen',
      effectReject: 'Automatically rejects the call in the background',
      effectSilence: 'Silences ringtone and vibration',
      effectSkipLogTrue: 'Hides entry from native phone call log',
      effectSkipLogFalse: 'Keeps silenced entry in native phone call log',
      effectSkipNotif: 'Suppresses native missed-call notification',
    },
    code: {
      filesCount: (count) => `${count} files`,
      filterPlaceholder: 'Filter files...',
      noFilesFound: 'No matching files found.',
      linesCount: (count) => `${count} lines`,
      copyFile: 'Copy File',
      copied: 'Copied',
      copyAll: 'Copy All',
      copiedAll: 'All Copied',
      zipBtn: 'Android Studio ZIP',
    },
    arch: {
      title: 'MVVM Architecture & CallScreeningService Flow',
      subtitle:
        'Deterministic background call screening guaranteed to finish well below the 5-second Android Telecom Framework timeout.',
      schemaTitle: 'Local SQLite Schema (Room)',
      permissionsTitle: 'Privacy & Permissions Model',
      i18nTitle: 'Open-Source Internationalization (i18n)',
      i18nSubtitle:
        'GitHub-ready localization: all UI, notification, and screening strings live in res/values*/strings.xml with Android 13+ Per-App Language support (locales_config.xml).',
      i18nSupportedLabel: 'English (default fallback) · Portuguese · Spanish · French · German',
      viewLocalesBtn: 'View locales_config.xml',
    },
    build: {
      title: 'Build the APK in Android Studio',
      subtitle:
        'The ZIP archive includes a GitHub-ready README.md, 5 language packs, Gradle config, Room + KSP, and Jetpack Compose.',
      downloadBtn: 'Download Project (.zip)',
      footerNote: 'Want to review exact dependency versions before running Gradle Sync?',
      openGradleBtn: 'Open app/build.gradle.kts',
      steps: [
        {
          number: '01',
          title: 'Open in Android Studio or publish to GitHub',
          items: [
            'Unzip EscudoChamadas-Android-Kotlin.zip into your local Git repository folder.',
            'Open the EscudoChamadas folder in Android Studio (Ladybug 2024.2+) and wait for Gradle Sync.',
            'The bundled README.md explains how contributors can add new languages via res/values-<lang>/strings.xml.',
          ],
        },
        {
          number: '02',
          title: 'Build a Debug APK (quick test)',
          items: [
            'Top menu: Build > Build Bundle(s) / APK(s) > Build APK(s) or run ./gradlew assembleDebug.',
            'Output APK: app/build/outputs/apk/debug/app-debug.apk.',
          ],
        },
        {
          number: '03',
          title: 'Build a Signed Release APK (with R8/ProGuard)',
          items: [
            'Select Build > Generate Signed App Bundle or APK > APK.',
            'Create or choose your .jks Keystore and select the release build variant.',
            'Optimized APK output: app/build/outputs/apk/release/app-release.apk.',
          ],
        },
        {
          number: '04',
          title: 'Enable on Android (Android 10 to 15)',
          items: [
            'Accept the system ROLE_CALL_SCREENING prompt to set the app as default call screener.',
            'On Android 13+, users can also pick a per-app language in Android System Settings via locales_config.xml.',
          ],
        },
      ],
    },
  },
  es: {
    brandName: 'Escudo Llamadas',
    nav: {
      simulator: 'Simulador Android',
      code: 'Código Kotlin',
      architecture: 'Arquitectura',
      build: 'Compilar APK',
    },
    downloadZip: 'Descargar Proyecto (.zip)',
    generatingZip: 'Generando ZIP...',
    heroTitle: 'Proyecto Android Local-First contra Estafas y Spam Telefónico',
    filesReady: 'archivos listos · 5 idiomas (EN, PT, ES, FR, DE)',
    resetDemo: 'Restablecer',
    lightTheme: 'Tema Claro',
    darkTheme: 'Tema Oscuro',
    themeSystem: 'Sistema',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    languageLabel: 'Idioma',
    weekdaysShort: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    weekdaysFull: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    phone: {
      previewTitle: 'Vista previa Jetpack Compose (Material 3)',
      modeLight: 'Claro',
      modeDark: 'Oscuro',
      simOsLabel: 'SO Android',
      themeSectionTitle: 'Apariencia y Tema',
      themeSectionDesc: 'Sincroniza automáticamente con el modo claro/oscuro de Android.',
      themeModeSystem: 'Sistema',
      themeModeLight: 'Claro',
      themeModeDark: 'Oscuro',
      themeSyncedNote: (osIsDark) =>
        `Sincronizado con el sistema Android (${osIsDark ? 'Oscuro' : 'Claro'})`,
      titleDashboard: 'Escudo Llamadas',
      titleRules: 'Lista Negra y Prefijos',
      titleHistory: 'Historial de Bloqueos',
      statusActive: 'ACTIVA',
      statusInactive: 'INACTIVA',
      statusActiveCardTitle: 'PROTECCIÓN ACTIVA',
      statusInactiveCardTitle: 'PROTECCIÓN INACTIVA',
      statusActiveCardDesc: 'Escudo Llamadas filtra las llamadas entrantes localmente.',
      statusInactiveCardDesc: 'Configura esta app como filtro predeterminado para bloquear spam.',
      activateNow: 'Activar Protección Ahora',
      simulateRevokeRole: 'Simular revocación de RoleManager',
      notifPrompt: 'Permite notificaciones (Android 13+) para avisos discretos.',
      allow: 'Permitir',
      notifGrantedMsg: 'Permiso POST_NOTIFICATIONS concedido.',
      blockedToday: 'Bloqueadas Hoy',
      totalBlocked: 'Total Bloqueadas',
      switchHiddenTitle: 'Bloquear números ocultos/privados',
      switchHiddenDesc: 'Rechaza llamadas sin identificador de número.',
      switchNotifyTitle: 'Notificar al bloquear llamada',
      switchNotifyDesc: 'Aviso discreto cuando se detiene una llamada.',
      switchKeepLogTitle: 'Mantener en el registro de llamadas',
      switchKeepLogDesc: 'Conserva la entrada silenciada en el registro nativo.',
      offlinePrivacyNote:
        '100% Privado y Sin Conexión: sin permiso de Internet. Todas las reglas y registros quedan solo en tu dispositivo.',
      searchPlaceholder: 'Buscar número, prefijo o motivo...',
      importPresetsBtn: 'Cargar Prefijos Sospechosos',
      rulesEmpty: 'Todavía no hay reglas en la lista negra. Pulsa + para añadir.',
      rulesSearchEmpty: (q) => `No se encontraron reglas para "${q}".`,
      typePrefix: 'Prefijo',
      typeNumber: 'Número exacto',
      ruleRemoved: (val) => `Regla eliminada: ${val}`,
      ruleAdded: (val) => `Regla añadida: ${val}`,
      ruleExists: 'Esta regla ya existe en la lista negra.',
      ruleInvalid: 'Introduce un número o prefijo válido.',
      presetsImported: (count) => `${count} prefijos sospechosos importados.`,
      presetsAlreadyPresent: 'Todos los prefijos de ejemplo ya estaban presentes.',
      navDashboard: 'Panel',
      navRules: 'Reglas',
      navHistory: 'Historial',
      addRuleTitle: 'Nueva Regla de Bloqueo',
      hintPrefix: 'Prefijo (ej.: +44, +234, 760)',
      hintNumber: 'Número (ej.: +34612345678)',
      hintLabel: 'Etiqueta / Motivo (ej.: Estafa Bancaria)',
      save: 'Guardar',
      cancel: 'Cancelar',
      roleDialogTitle: 'App predeterminada de filtro de spam',
      roleDialogDesc:
        '¿Establecer Escudo Llamadas como app predeterminada para ROLE_CALL_SCREENING? Bloquea llamadas sospechosas antes de sonar.',
      roleDialogConfirm: 'Establecer predeterminada',
      roleActivatedMsg: 'Protección activada correctamente.',
      clearHistoryTitle: 'Borrar Historial',
      clearHistoryMsg: '¿Quieres borrar todos los registros de llamadas bloqueadas?',
      deleteAll: 'Borrar Todo',
      historyClearedMsg: 'Historial de llamadas bloqueadas borrado.',
      chartTitle: 'Picos de Spam por Día de la Semana',
      chartPeakSummary: (day, count, avg) => `Pico: ${day} (${count}) · Media: ${avg}/día`,
      chartNoPeaks: 'Sin picos registrados',
      chartHint: 'Toca una barra para filtrar ese día. El rojo marca el pico semanal.',
      historyCountTotal: (count) => `${count} llamadas bloqueadas`,
      historyCountFiltered: (day, count) => `${day} · ${count} bloqueos`,
      showAllDays: 'Mostrar todos los días',
      clearHistoryBtn: 'Borrar Historial',
      historyEmpty:
        'Aún no se ha bloqueado ninguna llamada. Usa el simulador para ver estadísticas en tiempo real.',
      historyDayEmpty: 'Sin llamadas bloqueadas en este día de la semana.',
      notifBannerTitle: 'Llamada sospechosa bloqueada',
      privateNumberLabel: 'Número privado / oculto',
      reasonHidden: 'Número oculto o restringido',
      reasonRoleInactive: 'RoleManager.ROLE_CALL_SCREENING inactivo — la llamada suena normal.',
      reasonHiddenAllowed: 'Bloqueo de números ocultos desactivado — llamada permitida.',
      reasonAllowed: 'Ninguna regla coincidió — el teléfono suena normalmente.',
      reasonBlacklist: (detail) => `Lista negra: ${detail}`,
      reasonPrefix: (prefix, detail) => `Prefijo ${prefix}: ${detail}`,
    },
    tester: {
      title: 'Simulador del Motor CallScreeningService',
      subtitle:
        'Inyecta una llamada entrante para probar FraudCallScreeningService.onScreenCall() con las reglas locales y los ajustes del Panel.',
      viewHistoryCode: 'Ver HistoryTab.kt',
      viewServiceCode: 'Ver Service.kt',
      quickScenariosTitle: 'Escenarios rápidos de prueba',
      incomingLabel: 'Número de llamada entrante',
      simulateBtn: 'Simular Llamada',
      simulatePrivateCheckbox: 'Simular número oculto (PRESENTATION_RESTRICTED)',
      chartDayLabel: 'Día en el gráfico:',
      todayAuto: 'Hoy (automático)',
      decisionTitle: 'Decisión de CallResponse',
      screeningTime: (ms) => `Evaluado en ${ms} ms · Límite Android: 5000 ms`,
      decisionEmpty: 'Elige un escenario o introduce un número para probar la decisión de bloqueo.',
      blockedHeadline: 'LLAMADA BLOQUEADA Y SILENCIADA',
      allowedHeadline: 'LLAMADA PERMITIDA',
      colBuilderProp: 'Propiedad CallResponse.Builder',
      colValue: 'Valor',
      colEffect: 'Efecto en Android',
      effectDisallow: 'Impide que la llamada suene en pantalla',
      effectReject: 'Rechaza automáticamente la llamada en segundo plano',
      effectSilence: 'Silencia timbre y vibración',
      effectSkipLogTrue: 'Oculta del registro nativo del teléfono',
      effectSkipLogFalse: 'Conserva entrada silenciada en el registro nativo',
      effectSkipNotif: 'Suprime la notificación nativa de llamada perdida',
    },
    code: {
      filesCount: (count) => `${count} archivos`,
      filterPlaceholder: 'Filtrar archivos...',
      noFilesFound: 'No se encontraron archivos.',
      linesCount: (count) => `${count} líneas`,
      copyFile: 'Copiar Archivo',
      copied: 'Copiado',
      copyAll: 'Copiar Todo',
      copiedAll: 'Todo Copiado',
      zipBtn: 'ZIP Android Studio',
    },
    arch: {
      title: 'Arquitectura MVVM y Flujo de CallScreeningService',
      subtitle:
        'Filtrado determinista en segundo plano garantizado por debajo del límite de 5 segundos de Android Telecom.',
      schemaTitle: 'Esquema SQLite Local (Room)',
      permissionsTitle: 'Modelo de Privacidad y Permisos',
      i18nTitle: 'Internacionalización Open-Source (i18n)',
      i18nSubtitle:
        'Listo para GitHub: todos los textos viven en res/values*/strings.xml con soporte nativo Android 13+ por aplicación (locales_config.xml).',
      i18nSupportedLabel: 'Inglés (por defecto) · Portugués · Español · Francés · Alemán',
      viewLocalesBtn: 'Ver locales_config.xml',
    },
    build: {
      title: 'Compilar el APK en Android Studio',
      subtitle:
        'El archivo ZIP incluye README.md para GitHub, 5 idiomas, Gradle, Room + KSP y Compose.',
      downloadBtn: 'Descargar Proyecto (.zip)',
      footerNote: '¿Quieres revisar las versiones exactas de dependencias antes de sincronizar Gradle?',
      openGradleBtn: 'Abrir app/build.gradle.kts',
      steps: [
        {
          number: '01',
          title: 'Abrir en Android Studio o subir a GitHub',
          items: [
            'Descomprime EscudoChamadas-Android-Kotlin.zip en la carpeta de tu repositorio Git.',
            'Abre EscudoChamadas en Android Studio (Ladybug 2024.2+) y espera a Gradle Sync.',
            'El README.md incluido explica cómo añadir más idiomas en res/values-<lang>/strings.xml.',
          ],
        },
        {
          number: '02',
          title: 'Generar APK de Debug',
          items: [
            'Menú superior: Build > Build Bundle(s) / APK(s) > Build APK(s) o ./gradlew assembleDebug.',
            'Salida: app/build/outputs/apk/debug/app-debug.apk.',
          ],
        },
        {
          number: '03',
          title: 'Generar APK de Release Firmado',
          items: [
            'Selecciona Build > Generate Signed App Bundle or APK > APK.',
            'Crea o elige tu Keystore (.jks) y selecciona la variante release.',
            'Salida final: app/build/outputs/apk/release/app-release.apk.',
          ],
        },
        {
          number: '04',
          title: 'Activar en Android (Android 10 a 15)',
          items: [
            'Acepta el diálogo ROLE_CALL_SCREENING para establecer la app como filtro predeterminado.',
            'En Android 13+, el usuario puede elegir el idioma por app desde Ajustes del sistema.',
          ],
        },
      ],
    },
  },
  fr: {
    brandName: 'Bouclier Appels',
    nav: {
      simulator: 'Simulateur Android',
      code: 'Code Kotlin',
      architecture: 'Architecture',
      build: 'Compiler APK',
    },
    downloadZip: 'Télécharger Projet (.zip)',
    generatingZip: 'Génération ZIP...',
    heroTitle: 'Projet Android Local-First contre les Arnaques et le Spam',
    filesReady: 'fichiers prêts · 5 langues (EN, PT, ES, FR, DE)',
    resetDemo: 'Réinitialiser',
    lightTheme: 'Thème Clair',
    darkTheme: 'Thème Sombre',
    themeSystem: 'Système',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    languageLabel: 'Langue',
    weekdaysShort: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    weekdaysFull: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
    phone: {
      previewTitle: 'Aperçu Jetpack Compose (Material 3)',
      modeLight: 'Clair',
      modeDark: 'Sombre',
      simOsLabel: 'OS Android',
      themeSectionTitle: 'Apparence et Thème',
      themeSectionDesc: "Synchroniser automatiquement avec le thème clair/sombre d'Android.",
      themeModeSystem: 'Système',
      themeModeLight: 'Clair',
      themeModeDark: 'Sombre',
      themeSyncedNote: (osIsDark) =>
        `Synchronisé avec le système Android (${osIsDark ? 'Sombre' : 'Clair'})`,
      titleDashboard: 'Bouclier Appels',
      titleRules: 'Liste Noire et Préfixes',
      titleHistory: 'Historique des Blocages',
      statusActive: 'ACTIVE',
      statusInactive: 'INACTIVE',
      statusActiveCardTitle: 'PROTECTION ACTIVE',
      statusInactiveCardTitle: 'PROTECTION INACTIVE',
      statusActiveCardDesc: 'Bouclier Appels filtre les appels entrants localement.',
      statusInactiveCardDesc: 'Définissez cette app comme filtre par défaut pour bloquer les spams.',
      activateNow: 'Activer la Protection',
      simulateRevokeRole: 'Simuler la révocation du RoleManager',
      notifPrompt: 'Autorisez les notifications (Android 13+) pour des alertes discrètes.',
      allow: 'Autoriser',
      notifGrantedMsg: 'Permission POST_NOTIFICATIONS accordée.',
      blockedToday: "Bloqués Aujourd'hui",
      totalBlocked: 'Total Bloqués',
      switchHiddenTitle: 'Bloquer les numéros masqués/privés',
      switchHiddenDesc: 'Rejette les appels sans identifiant.',
      switchNotifyTitle: "Notifier lors d'un blocage",
      switchNotifyDesc: "Alerte discrète lorsqu'un appel est arrêté.",
      switchKeepLogTitle: 'Conserver dans le journal système',
      switchKeepLogDesc: 'Conserve une entrée silencieuse dans le journal natif.',
      offlinePrivacyNote:
        '100% Privé et Hors Ligne : aucune permission Internet. Toutes les règles et journaux restent sur votre appareil.',
      searchPlaceholder: 'Rechercher numéro, préfixe ou motif...',
      importPresetsBtn: 'Charger les Préfixes Suspects',
      rulesEmpty: 'Aucune règle dans la liste noire. Appuyez sur + pour en ajouter.',
      rulesSearchEmpty: (q) => `Aucune règle trouvée pour "${q}".`,
      typePrefix: 'Préfixe',
      typeNumber: 'Numéro exact',
      ruleRemoved: (val) => `Règle supprimée : ${val}`,
      ruleAdded: (val) => `Règle ajoutée : ${val}`,
      ruleExists: 'Cette règle existe déjà dans la liste noire.',
      ruleInvalid: 'Saisissez un numéro ou un préfixe valide.',
      presetsImported: (count) => `${count} préfixes suspects importés.`,
      presetsAlreadyPresent: "Tous les préfixes d'exemple étaient déjà présents.",
      navDashboard: 'Tableau',
      navRules: 'Règles',
      navHistory: 'Historique',
      addRuleTitle: 'Nouvelle Règle de Blocage',
      hintPrefix: 'Préfixe (ex. : +44, +234, 760)',
      hintNumber: 'Numéro (ex. : +33612345678)',
      hintLabel: 'Libellé / Motif (ex. : Arnaque Bancaire)',
      save: 'Enregistrer',
      cancel: 'Annuler',
      roleDialogTitle: 'Application de filtrage des spams',
      roleDialogDesc:
        'Définir Bouclier Appels comme application par défaut pour ROLE_CALL_SCREENING ? Bloque les appels suspects avant la sonnerie.',
      roleDialogConfirm: 'Définir par défaut',
      roleActivatedMsg: 'Protection activée avec succès.',
      clearHistoryTitle: "Effacer l'Historique",
      clearHistoryMsg: "Supprimer tous les enregistrements d'appels bloqués ?",
      deleteAll: 'Tout Supprimer',
      historyClearedMsg: 'Historique des appels bloqués effacé.',
      chartTitle: 'Pics de Spam par Jour de la Semaine',
      chartPeakSummary: (day, count, avg) => `Pic : ${day} (${count}) · Moy. : ${avg}/jour`,
      chartNoPeaks: 'Aucun pic enregistré',
      chartHint: 'Touchez une barre pour filtrer ce jour. Le rouge indique le pic hebdomadaire.',
      historyCountTotal: (count) => `${count} appels bloqués`,
      historyCountFiltered: (day, count) => `${day} · ${count} bloqués`,
      showAllDays: 'Afficher tous les jours',
      clearHistoryBtn: "Effacer l'Historique",
      historyEmpty:
        'Aucun appel bloqué pour le moment. Utilisez le simulateur pour voir les statistiques en direct.',
      historyDayEmpty: 'Aucun appel bloqué ce jour de la semaine.',
      notifBannerTitle: 'Appel suspect bloqué',
      privateNumberLabel: 'Numéro privé / masqué',
      reasonHidden: 'Numéro masqué ou restreint',
      reasonRoleInactive: 'RoleManager.ROLE_CALL_SCREENING inactif — appel acheminé normalement.',
      reasonHiddenAllowed: 'Blocage des numéros masqués désactivé — appel autorisé.',
      reasonAllowed: 'Aucune règle déclenchée — le téléphone sonne normalement.',
      reasonBlacklist: (detail) => `Liste noire : ${detail}`,
      reasonPrefix: (prefix, detail) => `Préfixe ${prefix} : ${detail}`,
    },
    tester: {
      title: 'Simulateur du Moteur CallScreeningService',
      subtitle:
        'Injectez un appel entrant pour tester FraudCallScreeningService.onScreenCall() avec vos règles locales et vos options.',
      viewHistoryCode: 'Voir HistoryTab.kt',
      viewServiceCode: 'Voir Service.kt',
      quickScenariosTitle: 'Scénarios rapides',
      incomingLabel: "Numéro de l'appel entrant",
      simulateBtn: 'Simuler Appel',
      simulatePrivateCheckbox: 'Simuler un numéro masqué (PRESENTATION_RESTRICTED)',
      chartDayLabel: 'Jour du graphique :',
      todayAuto: "Aujourd'hui (auto)",
      decisionTitle: 'Décision CallResponse',
      screeningTime: (ms) => `Filtré en ${ms} ms · Limite Android : 5000 ms`,
      decisionEmpty: 'Choisissez un scénario ou saisissez un numéro pour tester le blocage.',
      blockedHeadline: 'APPEL BLOQUÉ ET SILENCIEUX',
      allowedHeadline: 'APPEL AUTORISÉ',
      colBuilderProp: 'Propriété CallResponse.Builder',
      colValue: 'Valeur',
      colEffect: 'Effet sur Android',
      effectDisallow: "Empêche l'appel de s'afficher",
      effectReject: "Rejette automatiquement l'appel en arrière-plan",
      effectSilence: 'Coupe la sonnerie et la vibration',
      effectSkipLogTrue: 'Masque dans le journal natif du téléphone',
      effectSkipLogFalse: 'Conserve une entrée silencieuse dans le journal natif',
      effectSkipNotif: "Supprime la notification native d'appel manqué",
    },
    code: {
      filesCount: (count) => `${count} fichiers`,
      filterPlaceholder: 'Filtrer les fichiers...',
      noFilesFound: 'Aucun fichier trouvé.',
      linesCount: (count) => `${count} lignes`,
      copyFile: 'Copier le Fichier',
      copied: 'Copié',
      copyAll: 'Tout Copier',
      copiedAll: 'Tout Copié',
      zipBtn: 'ZIP Android Studio',
    },
    arch: {
      title: 'Architecture MVVM et Flux CallScreeningService',
      subtitle:
        'Filtrage déterministe en arrière-plan garanti sous la limite des 5 secondes imposée par Android Telecom.',
      schemaTitle: 'Schéma SQLite Local (Room)',
      permissionsTitle: 'Modèle de Confidentialité et Permissions',
      i18nTitle: 'Internationalisation Open-Source (i18n)',
      i18nSubtitle:
        'Prêt pour GitHub : toutes les chaînes utilisent res/values*/strings.xml avec la sélection de langue par app Android 13+ (locales_config.xml).',
      i18nSupportedLabel: 'Anglais (par défaut) · Portugais · Espagnol · Français · Allemand',
      viewLocalesBtn: 'Voir locales_config.xml',
    },
    build: {
      title: "Compiler l'APK dans Android Studio",
      subtitle:
        "L'archive ZIP inclut un README.md pour GitHub, 5 langues, Gradle, Room + KSP et Compose.",
      downloadBtn: 'Télécharger Projet (.zip)',
      footerNote: 'Voulez-vous vérifier les versions des dépendances avant Gradle Sync ?',
      openGradleBtn: 'Ouvrir app/build.gradle.kts',
      steps: [
        {
          number: '01',
          title: 'Ouvrir dans Android Studio ou publier sur GitHub',
          items: [
            'Décompressez EscudoChamadas-Android-Kotlin.zip dans votre dépôt Git local.',
            'Ouvrez le dossier EscudoChamadas dans Android Studio (Ladybug 2024.2+) et attendez Gradle Sync.',
            'Le README.md explique comment ajouter de nouvelles langues dans res/values-<lang>/strings.xml.',
          ],
        },
        {
          number: '02',
          title: 'Générer un APK Debug',
          items: [
            'Menu : Build > Build Bundle(s) / APK(s) > Build APK(s) ou ./gradlew assembleDebug.',
            'Sortie : app/build/outputs/apk/debug/app-debug.apk.',
          ],
        },
        {
          number: '03',
          title: 'Générer un APK Release signé',
          items: [
            'Sélectionnez Build > Generate Signed App Bundle or APK > APK.',
            'Créez ou choisissez votre Keystore (.jks) et sélectionnez la variante release.',
            'APK final : app/build/outputs/apk/release/app-release.apk.',
          ],
        },
        {
          number: '04',
          title: 'Activer sur Android (Android 10 à 15)',
          items: [
            'Acceptez la boîte système ROLE_CALL_SCREENING pour définir le filtre par défaut.',
            'Sur Android 13+, la langue peut être changée par application dans les Paramètres système.',
          ],
        },
      ],
    },
  },
  de: {
    brandName: 'Anruf-Schutz',
    nav: {
      simulator: 'Android-Simulator',
      code: 'Kotlin-Code',
      architecture: 'Architektur',
      build: 'APK erstellen',
    },
    downloadZip: 'Projekt laden (.zip)',
    generatingZip: 'ZIP wird erstellt...',
    heroTitle: 'Local-First Android-Projekt gegen Telefonbetrug & Spam',
    filesReady: 'Dateien bereit · 5 Sprachen (EN, PT, ES, FR, DE)',
    resetDemo: 'Zurücksetzen',
    lightTheme: 'Helles Design',
    darkTheme: 'Dunkles Design',
    themeSystem: 'System',
    themeLight: 'Hell',
    themeDark: 'Dunkel',
    languageLabel: 'Sprache',
    weekdaysShort: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    weekdaysFull: [
      'Montag',
      'Dienstag',
      'Mittwoch',
      'Donnerstag',
      'Freitag',
      'Samstag',
      'Sonntag',
    ],
    phone: {
      previewTitle: 'Jetpack Compose Vorschau (Material 3)',
      modeLight: 'Hell',
      modeDark: 'Dunkel',
      simOsLabel: 'Android-OS',
      themeSectionTitle: 'Erscheinungsbild & Design',
      themeSectionDesc: 'Automatisch mit dem hellen/dunklen Android-Systemdesign synchronisieren.',
      themeModeSystem: 'System',
      themeModeLight: 'Hell',
      themeModeDark: 'Dunkel',
      themeSyncedNote: (osIsDark) =>
        `Synchronisiert mit Android-System (${osIsDark ? 'Dunkel' : 'Hell'})`,
      titleDashboard: 'Anruf-Schutz',
      titleRules: 'Sperrliste & Vorwahlen',
      titleHistory: 'Blockierungsverlauf',
      statusActive: 'AKTIV',
      statusInactive: 'INAKTIV',
      statusActiveCardTitle: 'SCHUTZ AKTIV',
      statusInactiveCardTitle: 'SCHUTZ INAKTIV',
      statusActiveCardDesc: 'Anruf-Schutz filtert eingehende Anrufe lokal auf deinem Gerät.',
      statusInactiveCardDesc: 'Lege diese App als Standard-Anruffilter fest, um Spam zu blockieren.',
      activateNow: 'Schutz Jetzt Aktivieren',
      simulateRevokeRole: 'RoleManager-Entzug simulieren',
      notifPrompt: 'Erlaube Benachrichtigungen (Android 13+) für diskrete Hinweise.',
      allow: 'Erlauben',
      notifGrantedMsg: 'Berechtigung POST_NOTIFICATIONS erteilt.',
      blockedToday: 'Heute Blockiert',
      totalBlocked: 'Gesamt Blockiert',
      switchHiddenTitle: 'Unterdrückte/private Nummern blockieren',
      switchHiddenDesc: 'Lehnt Anrufe ohne Rufnummernanzeige ab.',
      switchNotifyTitle: 'Bei Blockierung benachrichtigen',
      switchNotifyDesc: 'Diskreter Hinweis bei jedem gestoppten Anruf.',
      switchKeepLogTitle: 'Im System-Anrufprotokoll behalten',
      switchKeepLogDesc: 'Behält einen stummen Eintrag in der nativen Anrufliste.',
      offlinePrivacyNote:
        '100% Privat & Offline: keine Internet-Berechtigung. Alle Regeln und Protokolle bleiben lokal auf dem Gerät.',
      searchPlaceholder: 'Nummer, Vorwahl oder Grund suchen...',
      importPresetsBtn: 'Verdächtige Vorwahlen laden',
      rulesEmpty: 'Noch keine Regeln in der Sperrliste. Tippe auf + zum Hinzufügen.',
      rulesSearchEmpty: (q) => `Keine Regeln gefunden für "${q}".`,
      typePrefix: 'Vorwahl',
      typeNumber: 'Exakte Nummer',
      ruleRemoved: (val) => `Regel entfernt: ${val}`,
      ruleAdded: (val) => `Regel hinzugefügt: ${val}`,
      ruleExists: 'Diese Regel existiert bereits in der Sperrliste.',
      ruleInvalid: 'Gib eine gültige Nummer oder Vorwahl ein.',
      presetsImported: (count) => `${count} verdächtige Vorwahlen importiert.`,
      presetsAlreadyPresent: 'Alle Beispiel-Vorwahlen waren bereits vorhanden.',
      navDashboard: 'Übersicht',
      navRules: 'Regeln',
      navHistory: 'Verlauf',
      addRuleTitle: 'Neue Sperrregel',
      hintPrefix: 'Vorwahl (z. B. +44, +234, 760)',
      hintNumber: 'Nummer (z. B. +491701234567)',
      hintLabel: 'Bezeichnung / Grund (z. B. Bankbetrug)',
      save: 'Speichern',
      cancel: 'Abbrechen',
      roleDialogTitle: 'Standard-Anruffilter-App',
      roleDialogDesc:
        'Anruf-Schutz als Standard-App für ROLE_CALL_SCREENING festlegen? Blockiert verdächtige Anrufe lautlos vor dem Klingeln.',
      roleDialogConfirm: 'Als Standard festlegen',
      roleActivatedMsg: 'Schutz erfolgreich aktiviert.',
      clearHistoryTitle: 'Verlauf Leeren',
      clearHistoryMsg: 'Alle Einträge blockierter Anrufe löschen?',
      deleteAll: 'Alle Löschen',
      historyClearedMsg: 'Verlauf blockierter Anrufe geleert.',
      chartTitle: 'Spam-Spitzen nach Wochentag',
      chartPeakSummary: (day, count, avg) => `Spitze: ${day} (${count}) · Ø ${avg}/Tag`,
      chartNoPeaks: 'Noch keine Spitzen erfasst',
      chartHint: 'Tippe auf einen Balken zum Filtern. Rot markiert den Wochentag mit den meisten Spams.',
      historyCountTotal: (count) => `${count} blockierte Anrufe`,
      historyCountFiltered: (day, count) => `${day} · ${count} blockiert`,
      showAllDays: 'Alle Tage anzeigen',
      clearHistoryBtn: 'Verlauf Leeren',
      historyEmpty:
        'Noch keine Anrufe blockiert. Nutze den Simulator rechts, um Live-Statistiken zu sehen.',
      historyDayEmpty: 'Keine blockierten Anrufe an diesem Wochentag.',
      notifBannerTitle: 'Verdächtiger Anruf blockiert',
      privateNumberLabel: 'Private / unterdrückte Nummer',
      reasonHidden: 'Unterdrückte oder eingeschränkte Nummer',
      reasonRoleInactive: 'RoleManager.ROLE_CALL_SCREENING inaktiv — Anruf klingelt normal.',
      reasonHiddenAllowed: 'Blockierung unterdrückter Nummern deaktiviert — Anruf erlaubt.',
      reasonAllowed: 'Keine Regel getroffen — das Telefon klingelt normal.',
      reasonBlacklist: (detail) => `Sperrliste: ${detail}`,
      reasonPrefix: (prefix, detail) => `Vorwahl ${prefix}: ${detail}`,
    },
    tester: {
      title: 'CallScreeningService-Simulator',
      subtitle:
        'Simuliere einen eingehenden Anruf, um FraudCallScreeningService.onScreenCall() gegen deine lokalen Room-Regeln zu prüfen.',
      viewHistoryCode: 'HistoryTab.kt ansehen',
      viewServiceCode: 'Service.kt ansehen',
      quickScenariosTitle: 'Schnelle Testszenarien',
      incomingLabel: 'Eingehende Rufnummer',
      simulateBtn: 'Anruf simulieren',
      simulatePrivateCheckbox: 'Unterdrückte Nummer simulieren (PRESENTATION_RESTRICTED)',
      chartDayLabel: 'Tag im Diagramm:',
      todayAuto: 'Heute (auto)',
      decisionTitle: 'CallResponse-Entscheidung',
      screeningTime: (ms) => `Geprüft in ${ms} ms · Android-Limit: 5000 ms`,
      decisionEmpty: 'Wähle ein Szenario oder gib eine Nummer ein, um die Sperrentscheidung zu testen.',
      blockedHeadline: 'ANRUF BLOCKIERT & STUMMGESCHALTET',
      allowedHeadline: 'ANRUF ERLAUBT',
      colBuilderProp: 'CallResponse.Builder-Eigenschaft',
      colValue: 'Wert',
      colEffect: 'Wirkung unter Android',
      effectDisallow: 'Verhindert das Klingeln auf dem Bildschirm',
      effectReject: 'Lehnt den Anruf automatisch im Hintergrund ab',
      effectSilence: 'Schaltet Klingelton und Vibration stumm',
      effectSkipLogTrue: 'Blendet den Eintrag im nativen Anrufprotokoll aus',
      effectSkipLogFalse: 'Behält stummen Eintrag im nativen Anrufprotokoll',
      effectSkipNotif: 'Unterdrückt native Benachrichtigung über verpassten Anruf',
    },
    code: {
      filesCount: (count) => `${count} Dateien`,
      filterPlaceholder: 'Dateien filtern...',
      noFilesFound: 'Keine Dateien gefunden.',
      linesCount: (count) => `${count} Zeilen`,
      copyFile: 'Datei kopieren',
      copied: 'Kopiert',
      copyAll: 'Alle kopieren',
      copiedAll: 'Alle kopiert',
      zipBtn: 'Android Studio ZIP',
    },
    arch: {
      title: 'MVVM-Architektur & CallScreeningService-Ablauf',
      subtitle:
        'Deterministische Hintergrundprüfung garantiert unter dem 5-Sekunden-Limit des Android Telecom Frameworks.',
      schemaTitle: 'Lokales SQLite-Schema (Room)',
      permissionsTitle: 'Datenschutz- & Berechtigungsmodell',
      i18nTitle: 'Open-Source-Internationalisierung (i18n)',
      i18nSubtitle:
        'Bereit für GitHub: Alle Texte liegen in res/values*/strings.xml mit Android 13+ Per-App-Sprachauswahl (locales_config.xml).',
      i18nSupportedLabel: 'Englisch (Standard) · Portugiesisch · Spanisch · Französisch · Deutsch',
      viewLocalesBtn: 'locales_config.xml ansehen',
    },
    build: {
      title: 'APK in Android Studio erstellen',
      subtitle:
        'Das ZIP-Paket enthält ein GitHub-fertiges README.md, 5 Sprachpakete, Gradle, Room + KSP und Compose.',
      downloadBtn: 'Projekt laden (.zip)',
      footerNote: 'Möchtest du die genauen Abhängigkeitsversionen vor Gradle Sync prüfen?',
      openGradleBtn: 'app/build.gradle.kts öffnen',
      steps: [
        {
          number: '01',
          title: 'In Android Studio öffnen oder auf GitHub teilen',
          items: [
            'Entpacke EscudoChamadas-Android-Kotlin.zip in dein lokales Git-Repository.',
            'Öffne EscudoChamadas in Android Studio (Ladybug 2024.2+) und warte auf Gradle Sync.',
            'Das enthaltene README.md beschreibt, wie Mitwirkende neue Sprachen über res/values-<lang>/strings.xml ergänzen.',
          ],
        },
        {
          number: '02',
          title: 'Debug-APK erstellen',
          items: [
            'Menü: Build > Build Bundle(s) / APK(s) > Build APK(s) oder ./gradlew assembleDebug.',
            'Ausgabe: app/build/outputs/apk/debug/app-debug.apk.',
          ],
        },
        {
          number: '03',
          title: 'Signierte Release-APK erstellen',
          items: [
            'Wähle Build > Generate Signed App Bundle or APK > APK.',
            'Erstelle oder wähle deinen Keystore (.jks) und die Build-Variante release.',
            'Finale APK: app/build/outputs/apk/release/app-release.apk.',
          ],
        },
        {
          number: '04',
          title: 'Auf Android aktivieren (Android 10 bis 15)',
          items: [
            'Bestätige den Systemdialog ROLE_CALL_SCREENING als Standard-Anruffilter.',
            'Ab Android 13 lässt sich die App-Sprache auch einzeln in den Systemeinstellungen umschalten.',
          ],
        },
      ],
    },
  },
};

export function formatLocalizedDateTime(timestamp: number, locale: AppLocale): string {
  const bcp47 = LOCALE_OPTIONS.find((l) => l.code === locale)?.bcp47 ?? 'en-US';
  return new Intl.DateTimeFormat(bcp47, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}
