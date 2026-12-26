import { AndroidProjectFile } from './types';

export const ANDROID_LOCALIZATION_FILES: AndroidProjectFile[] = [
  {
    id: 'locales-config-xml',
    name: 'res/xml/locales_config.xml',
    path: 'app/src/main/res/xml/locales_config.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Declaração oficial Android 13+ dos idiomas suportados (EN, PT, ES, FR, DE) para seleção por aplicação nas Definições.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<locale-config xmlns:android="http://schemas.android.com/apk/res/android">
    <locale android:name="en" />
    <locale android:name="pt" />
    <locale android:name="es" />
    <locale android:name="fr" />
    <locale android:name="de" />
</locale-config>
`,
  },
  {
    id: 'strings-xml-en',
    name: 'res/values/strings.xml (Default / EN)',
    path: 'app/src/main/res/values/strings.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Recursos base em Inglês (fallback internacional padrão para qualquer idioma no Android).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Call Shield</string>
    <string name="notification_channel_name">Blocked Calls</string>
    <string name="notification_channel_desc">Discreet alerts when a suspicious call is automatically blocked.</string>

    <!-- Navigation & Top Bar -->
    <string name="nav_dashboard">Dashboard</string>
    <string name="nav_rules">Rules</string>
    <string name="nav_history">History</string>
    <string name="title_rules">Blacklist &amp; Prefixes</string>
    <string name="title_history">Block History</string>

    <!-- Protection Status -->
    <string name="status_active_title">PROTECTION ACTIVE</string>
    <string name="status_inactive_title">PROTECTION INACTIVE</string>
    <string name="status_active_desc">Call Shield is filtering incoming calls locally on your device.</string>
    <string name="status_inactive_desc">Set this app as your default call screening app to block spam automatically.</string>
    <string name="action_activate_now">Activate Protection Now</string>
    <string name="notif_permission_prompt">Allow notifications to receive discreet alerts when a call is blocked.</string>
    <string name="action_allow">Allow</string>

    <!-- Metrics & Switches -->
    <string name="metric_blocked_today">Blocked Today</string>
    <string name="metric_total_blocked">Total Blocked</string>
    <string name="switch_block_hidden_title">Block hidden/private numbers</string>
    <string name="switch_block_hidden_desc">Automatically reject calls without caller ID.</string>
    <string name="switch_notify_title">Notify on blocked call</string>
    <string name="switch_notify_desc">Show a discreet alert whenever a call is stopped.</string>
    <string name="switch_keep_log_title">Keep in system call log</string>
    <string name="switch_keep_log_desc">Keep a silenced entry in the phone default call history.</string>
    <string name="theme_section_title">Appearance &amp; Theme</string>
    <string name="theme_section_desc">Automatically follow Android system dark/light settings or pick a fixed mode.</string>
    <string name="theme_mode_system">System</string>
    <string name="theme_mode_light">Light</string>
    <string name="theme_mode_dark">Dark</string>
    <string name="privacy_offline_note">100% Private &amp; Offline: this app declares no Internet permission. All rules and logs stay strictly on your device.</string>

    <!-- Rules Screen -->
    <string name="search_rules_placeholder">Search number, prefix or reason...</string>
    <string name="action_import_presets">Load Sample Suspect Prefixes</string>
    <string name="rules_empty_state">No rules in your blacklist yet.\\nTap + or load the sample suspect prefixes.</string>
    <string name="rules_search_empty">No rules found for "%1$s".</string>
    <string name="rule_type_prefix">Prefix</string>
    <string name="rule_type_number">Exact number</string>
    <string name="dialog_add_rule_title">New Blocking Rule</string>
    <string name="hint_prefix_input">Prefix (e.g., +44, +234, 760)</string>
    <string name="hint_number_input">Number (e.g., +351912345678)</string>
    <string name="hint_label_input">Label / Reason (e.g., Bank Scam)</string>
    <string name="action_save">Save</string>
    <string name="action_cancel">Cancel</string>
    <string name="cd_add_rule">Add rule</string>
    <string name="cd_delete_rule">Delete rule</string>

    <!-- History & Weekly Chart -->
    <string name="chart_weekly_title">Spam Peaks by Day of Week</string>
    <string name="chart_peak_summary">Peak: %1$s (%2$d) · Avg: %3$s/day</string>
    <string name="chart_no_peaks">No peaks recorded yet</string>
    <string name="chart_hint">Tap a bar to filter calls for that day. Red highlights the weekly peak.</string>
    <string name="history_count_total">%1$d blocked calls</string>
    <string name="history_count_filtered">%1$s · %2$d blocked</string>
    <string name="action_show_all_days">Show all days</string>
    <string name="action_clear_history">Clear History</string>
    <string name="history_empty_state">No calls blocked yet.\\nOnce Call Shield stops spam, stats and logs will appear here.</string>
    <string name="history_day_empty">No blocked calls recorded on this day of the week.</string>
    <string name="dialog_clear_title">Clear History</string>
    <string name="dialog_clear_message">Delete all blocked call records?</string>
    <string name="action_delete_all">Delete All</string>

    <!-- Screening & Notifications -->
    <string name="private_number_display">Private / hidden number</string>
    <string name="reason_hidden_number">Hidden or restricted number</string>
    <string name="reason_blacklist_format">Blacklist: %1$s</string>
    <string name="reason_prefix_format">Prefix %1$s: %2$s</string>
    <string name="default_label_number">Blacklisted number</string>
    <string name="default_label_prefix">Suspect prefix</string>
    <string name="notif_blocked_title">Suspicious call blocked</string>
    <string name="notif_blocked_big_text">Number: %1$s\\nReason: %2$s</string>

    <!-- Snackbar Feedback & Presets -->
    <string name="msg_invalid_rule">Enter a valid phone number or prefix.</string>
    <string name="msg_rule_exists">This rule already exists in the blacklist.</string>
    <string name="msg_rule_added">Rule added: %1$s</string>
    <string name="msg_rule_deleted">Rule removed: %1$s</string>
    <string name="msg_presets_imported">%1$d suspect prefixes imported.</string>
    <string name="msg_presets_already_present">All sample prefixes were already present.</string>
    <string name="msg_history_cleared">Blocked call history cleared.</string>
    <string name="preset_uk_spam">International Spam (UK)</string>
    <string name="preset_ng_wangiri">Wangiri Fraud (Nigeria)</string>
    <string name="preset_ma_suspect">Suspicious Calls (Morocco)</string>
    <string name="preset_ci_scam">International Scam (Ivory Coast)</string>
    <string name="preset_md_robocall">Robocalls / Fraud (Moldova)</string>
    <string name="preset_premium_rate">Premium-Rate Call</string>
    <string name="preset_telemarketing">Telemarketing / Call Center</string>

    <string-array name="weekdays_short">
        <item>Mon</item>
        <item>Tue</item>
        <item>Wed</item>
        <item>Thu</item>
        <item>Fri</item>
        <item>Sat</item>
        <item>Sun</item>
    </string-array>
    <string-array name="weekdays_full">
        <item>Monday</item>
        <item>Tuesday</item>
        <item>Wednesday</item>
        <item>Thursday</item>
        <item>Friday</item>
        <item>Saturday</item>
        <item>Sunday</item>
    </string-array>
</resources>
`,
  },
  {
    id: 'strings-xml-pt',
    name: 'res/values-pt/strings.xml (PT)',
    path: 'app/src/main/res/values-pt/strings.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Tradução completa em Português.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Escudo Chamadas</string>
    <string name="notification_channel_name">Chamadas Bloqueadas</string>
    <string name="notification_channel_desc">Alertas discretos quando uma chamada suspeita é bloqueada automaticamente.</string>

    <string name="nav_dashboard">Painel</string>
    <string name="nav_rules">Regras</string>
    <string name="nav_history">Histórico</string>
    <string name="title_rules">Lista Negra e Prefixos</string>
    <string name="title_history">Histórico de Bloqueios</string>

    <string name="status_active_title">PROTEÇÃO ATIVA</string>
    <string name="status_inactive_title">PROTEÇÃO INATIVA</string>
    <string name="status_active_desc">O Escudo Chamadas está a filtrar chamadas recebidas localmente.</string>
    <string name="status_inactive_desc">Define a app como filtro de chamadas predefinido para bloquear spam.</string>
    <string name="action_activate_now">Ativar Proteção Agora</string>
    <string name="notif_permission_prompt">Autoriza notificações para receber alertas discretos de bloqueio.</string>
    <string name="action_allow">Permitir</string>

    <string name="metric_blocked_today">Bloqueadas Hoje</string>
    <string name="metric_total_blocked">Total Bloqueadas</string>
    <string name="switch_block_hidden_title">Bloquear números ocultos/privados</string>
    <string name="switch_block_hidden_desc">Rejeita automaticamente chamadas sem identificação de número.</string>
    <string name="switch_notify_title">Notificar ao bloquear chamada</string>
    <string name="switch_notify_desc">Apresenta um aviso discreto quando uma chamada é travada.</string>
    <string name="switch_keep_log_title">Manter no registo de chamadas</string>
    <string name="switch_keep_log_desc">Mantém a entrada silenciada no histórico nativo do telemóvel.</string>
    <string name="theme_section_title">Aparência e Tema</string>
    <string name="theme_section_desc">Sincroniza automaticamente com o modo claro/escuro do Android ou escolhe manualmente.</string>
    <string name="theme_mode_system">Sistema</string>
    <string name="theme_mode_light">Claro</string>
    <string name="theme_mode_dark">Escuro</string>
    <string name="privacy_offline_note">100% Privado e Offline: esta aplicação não possui permissão de Internet. Todas as regras e registos ficam exclusivamente no teu telemóvel.</string>

    <string name="search_rules_placeholder">Pesquisar número, prefixo ou motivo...</string>
    <string name="action_import_presets">Carregar Prefixos Suspeitos de Exemplo</string>
    <string name="rules_empty_state">Ainda não tens regras na lista negra.\\nToca em + ou carrega os prefixos suspeitos.</string>
    <string name="rules_search_empty">Nenhuma regra encontrada para "%1$s".</string>
    <string name="rule_type_prefix">Prefixo</string>
    <string name="rule_type_number">Número exato</string>
    <string name="dialog_add_rule_title">Nova Regra de Bloqueio</string>
    <string name="hint_prefix_input">Prefixo (ex.: +44, +234, 760)</string>
    <string name="hint_number_input">Número (ex.: +351912345678)</string>
    <string name="hint_label_input">Etiqueta / Motivo (ex.: Burla MB WAY)</string>
    <string name="action_save">Guardar</string>
    <string name="action_cancel">Cancelar</string>
    <string name="cd_add_rule">Adicionar regra</string>
    <string name="cd_delete_rule">Apagar regra</string>

    <string name="chart_weekly_title">Picos de Spam por Dia da Semana</string>
    <string name="chart_peak_summary">Pico: %1$s (%2$d) · Média: %3$s/dia</string>
    <string name="chart_no_peaks">Sem picos registados</string>
    <string name="chart_hint">Toca numa barra para filtrar chamadas desse dia. Vermelho assinala o pico semanal.</string>
    <string name="history_count_total">%1$d chamadas bloqueadas</string>
    <string name="history_count_filtered">%1$s · %2$d bloqueios</string>
    <string name="action_show_all_days">Mostrar todos os dias</string>
    <string name="action_clear_history">Limpar Histórico</string>
    <string name="history_empty_state">Ainda não foi bloqueada nenhuma chamada.\\nQuando o Escudo travar spam, as estatísticas e o registo aparecem aqui.</string>
    <string name="history_day_empty">Sem chamadas bloqueadas neste dia da semana.</string>
    <string name="dialog_clear_title">Limpar Histórico</string>
    <string name="dialog_clear_message">Queres apagar todos os registos de chamadas bloqueadas?</string>
    <string name="action_delete_all">Apagar Tudo</string>

    <string name="private_number_display">Número privado / oculto</string>
    <string name="reason_hidden_number">Número oculto ou restrito</string>
    <string name="reason_blacklist_format">Lista negra: %1$s</string>
    <string name="reason_prefix_format">Prefixo %1$s: %2$s</string>
    <string name="default_label_number">Número bloqueado</string>
    <string name="default_label_prefix">Prefixo suspeito</string>
    <string name="notif_blocked_title">Chamada suspeita bloqueada</string>
    <string name="notif_blocked_big_text">Número: %1$s\\nMotivo: %2$s</string>

    <string name="msg_invalid_rule">Introduz um número ou prefixo válido.</string>
    <string name="msg_rule_exists">Esta regra já existe na lista negra.</string>
    <string name="msg_rule_added">Regra adicionada: %1$s</string>
    <string name="msg_rule_deleted">Regra removida: %1$s</string>
    <string name="msg_presets_imported">%1$d prefixos suspeitos importados.</string>
    <string name="msg_presets_already_present">Todos os prefixos de exemplo já estavam presentes.</string>
    <string name="msg_history_cleared">Histórico de chamadas bloqueadas limpo.</string>
    <string name="preset_uk_spam">Spam Internacional (Reino Unido)</string>
    <string name="preset_ng_wangiri">Fraude Wangiri (Nigéria)</string>
    <string name="preset_ma_suspect">Chamadas Suspeitas (Marrocos)</string>
    <string name="preset_ci_scam">Burla Internacional (Costa do Marfim)</string>
    <string name="preset_md_robocall">Robocalls / Fraude (Moldávia)</string>
    <string name="preset_premium_rate">Valor Acrescentado</string>
    <string name="preset_telemarketing">Telemarketing / Call Center</string>

    <string-array name="weekdays_short">
        <item>Seg</item>
        <item>Ter</item>
        <item>Qua</item>
        <item>Qui</item>
        <item>Sex</item>
        <item>Sáb</item>
        <item>Dom</item>
    </string-array>
    <string-array name="weekdays_full">
        <item>Segunda-feira</item>
        <item>Terça-feira</item>
        <item>Quarta-feira</item>
        <item>Quinta-feira</item>
        <item>Sexta-feira</item>
        <item>Sábado</item>
        <item>Domingo</item>
    </string-array>
</resources>
`,
  },
  {
    id: 'strings-xml-es',
    name: 'res/values-es/strings.xml (ES)',
    path: 'app/src/main/res/values-es/strings.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Tradução completa em Espanhol.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Escudo Llamadas</string>
    <string name="notification_channel_name">Llamadas Bloqueadas</string>
    <string name="notification_channel_desc">Avisos discretos cuando se bloquea automáticamente una llamada sospechosa.</string>

    <string name="nav_dashboard">Panel</string>
    <string name="nav_rules">Reglas</string>
    <string name="nav_history">Historial</string>
    <string name="title_rules">Lista Negra y Prefijos</string>
    <string name="title_history">Historial de Bloqueos</string>

    <string name="status_active_title">PROTECCIÓN ACTIVA</string>
    <string name="status_inactive_title">PROTECCIÓN INACTIVA</string>
    <string name="status_active_desc">Escudo Llamadas está filtrando llamadas entrantes localmente.</string>
    <string name="status_inactive_desc">Establece esta app como filtro predeterminado para bloquear spam.</string>
    <string name="action_activate_now">Activar Protección Ahora</string>
    <string name="notif_permission_prompt">Permite notificaciones para recibir avisos discretos de bloqueo.</string>
    <string name="action_allow">Permitir</string>

    <string name="metric_blocked_today">Bloqueadas Hoy</string>
    <string name="metric_total_blocked">Total Bloqueadas</string>
    <string name="switch_block_hidden_title">Bloquear números ocultos/privados</string>
    <string name="switch_block_hidden_desc">Rechaza automáticamente llamadas sin identificador.</string>
    <string name="switch_notify_title">Notificar al bloquear llamada</string>
    <string name="switch_notify_desc">Muestra un aviso discreto cuando se detiene una llamada.</string>
    <string name="switch_keep_log_title">Mantener en el registro de llamadas</string>
    <string name="switch_keep_log_desc">Conserva la entrada silenciada en el historial nativo del teléfono.</string>
    <string name="theme_section_title">Apariencia y Tema</string>
    <string name="theme_section_desc">Sincroniza automáticamente con los ajustes de Android o elige un modo fijo.</string>
    <string name="theme_mode_system">Sistema</string>
    <string name="theme_mode_light">Claro</string>
    <string name="theme_mode_dark">Oscuro</string>
    <string name="privacy_offline_note">100% Privado y Sin Conexión: esta app no tiene permiso de Internet. Todas las reglas y registros permanecen solo en tu dispositivo.</string>

    <string name="search_rules_placeholder">Buscar número, prefijo o motivo...</string>
    <string name="action_import_presets">Cargar Prefijos Sospechosos de Ejemplo</string>
    <string name="rules_empty_state">Todavía no hay reglas en la lista negra.\\nPulsa + o carga los prefijos sospechosos.</string>
    <string name="rules_search_empty">No se encontraron reglas para "%1$s".</string>
    <string name="rule_type_prefix">Prefijo</string>
    <string name="rule_type_number">Número exacto</string>
    <string name="dialog_add_rule_title">Nueva Regla de Bloqueo</string>
    <string name="hint_prefix_input">Prefijo (ej.: +44, +234, 760)</string>
    <string name="hint_number_input">Número (ej.: +34612345678)</string>
    <string name="hint_label_input">Etiqueta / Motivo (ej.: Estafa Bancaria)</string>
    <string name="action_save">Guardar</string>
    <string name="action_cancel">Cancelar</string>
    <string name="cd_add_rule">Añadir regla</string>
    <string name="cd_delete_rule">Eliminar regla</string>

    <string name="chart_weekly_title">Picos de Spam por Día de la Semana</string>
    <string name="chart_peak_summary">Pico: %1$s (%2$d) · Media: %3$s/día</string>
    <string name="chart_no_peaks">Sin picos registrados</string>
    <string name="chart_hint">Toca una barra para filtrar llamadas de ese día. El rojo marca el pico semanal.</string>
    <string name="history_count_total">%1$d llamadas bloqueadas</string>
    <string name="history_count_filtered">%1$s · %2$d bloqueos</string>
    <string name="action_show_all_days">Mostrar todos los días</string>
    <string name="action_clear_history">Borrar Historial</string>
    <string name="history_empty_state">Aún no se ha bloqueado ninguna llamada.\\nCuando se bloquee spam, las estadísticas aparecerán aquí.</string>
    <string name="history_day_empty">Sin llamadas bloqueadas en este día de la semana.</string>
    <string name="dialog_clear_title">Borrar Historial</string>
    <string name="dialog_clear_message">¿Quieres borrar todos los registros de llamadas bloqueadas?</string>
    <string name="action_delete_all">Borrar Todo</string>

    <string name="private_number_display">Número privado / oculto</string>
    <string name="reason_hidden_number">Número oculto o restringido</string>
    <string name="reason_blacklist_format">Lista negra: %1$s</string>
    <string name="reason_prefix_format">Prefijo %1$s: %2$s</string>
    <string name="default_label_number">Número bloqueado</string>
    <string name="default_label_prefix">Prefijo sospechoso</string>
    <string name="notif_blocked_title">Llamada sospechosa bloqueada</string>
    <string name="notif_blocked_big_text">Número: %1$s\\nMotivo: %2$s</string>

    <string name="msg_invalid_rule">Introduce un número o prefijo válido.</string>
    <string name="msg_rule_exists">Esta regla ya existe en la lista negra.</string>
    <string name="msg_rule_added">Regla añadida: %1$s</string>
    <string name="msg_rule_deleted">Regla eliminada: %1$s</string>
    <string name="msg_presets_imported">%1$d prefijos sospechosos importados.</string>
    <string name="msg_presets_already_present">Todos los prefijos de ejemplo ya estaban presentes.</string>
    <string name="msg_history_cleared">Historial de llamadas bloqueadas borrado.</string>
    <string name="preset_uk_spam">Spam Internacional (Reino Unido)</string>
    <string name="preset_ng_wangiri">Fraude Wangiri (Nigeria)</string>
    <string name="preset_ma_suspect">Llamadas Sospechosas (Marruecos)</string>
    <string name="preset_ci_scam">Estafa Internacional (Costa de Marfil)</string>
    <string name="preset_md_robocall">Robocalls / Fraude (Moldavia)</string>
    <string name="preset_premium_rate">Tarificación Adicional</string>
    <string name="preset_telemarketing">Telemarketing / Call Center</string>

    <string-array name="weekdays_short">
        <item>Lun</item>
        <item>Mar</item>
        <item>Mié</item>
        <item>Jue</item>
        <item>Vie</item>
        <item>Sáb</item>
        <item>Dom</item>
    </string-array>
    <string-array name="weekdays_full">
        <item>Lunes</item>
        <item>Martes</item>
        <item>Miércoles</item>
        <item>Jueves</item>
        <item>Viernes</item>
        <item>Sábado</item>
        <item>Domingo</item>
    </string-array>
</resources>
`,
  },
  {
    id: 'strings-xml-fr',
    name: 'res/values-fr/strings.xml (FR)',
    path: 'app/src/main/res/values-fr/strings.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Tradução completa em Francês.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Bouclier Appels</string>
    <string name="notification_channel_name">Appels Bloqués</string>
    <string name="notification_channel_desc">Alertes discrètes lorsqu\\'un appel suspect est bloqué automatiquement.</string>

    <string name="nav_dashboard">Tableau</string>
    <string name="nav_rules">Règles</string>
    <string name="nav_history">Historique</string>
    <string name="title_rules">Liste Noire et Préfixes</string>
    <string name="title_history">Historique des Blocages</string>

    <string name="status_active_title">PROTECTION ACTIVE</string>
    <string name="status_inactive_title">PROTECTION INACTIVE</string>
    <string name="status_active_desc">Bouclier Appels filtre les appels entrants localement.</string>
    <string name="status_inactive_desc">Définissez cette app comme filtre par défaut pour bloquer les spams.</string>
    <string name="action_activate_now">Activer la Protection</string>
    <string name="notif_permission_prompt">Autorisez les notifications pour recevoir des alertes discrètes.</string>
    <string name="action_allow">Autoriser</string>

    <string name="metric_blocked_today">Bloqués Aujourd\\'hui</string>
    <string name="metric_total_blocked">Total Bloqués</string>
    <string name="switch_block_hidden_title">Bloquer les numéros masqués/privés</string>
    <string name="switch_block_hidden_desc">Rejette automatiquement les appels sans identifiant.</string>
    <string name="switch_notify_title">Notifier lors d\\'un blocage</string>
    <string name="switch_notify_desc">Affiche une alerte discrète lorsqu\\'un appel est arrêté.</string>
    <string name="switch_keep_log_title">Conserver dans le journal système</string>
    <string name="switch_keep_log_desc">Conserve une entrée silencieuse dans le journal natif du téléphone.</string>
    <string name="theme_section_title">Apparence et Thème</string>
    <string name="theme_section_desc">Suit automatiquement le thème système Android ou force un mode fixe.</string>
    <string name="theme_mode_system">Système</string>
    <string name="theme_mode_light">Clair</string>
    <string name="theme_mode_dark">Sombre</string>
    <string name="privacy_offline_note">100% Privé et Hors Ligne : aucune permission Internet. Toutes les règles et journaux restent sur votre appareil.</string>

    <string name="search_rules_placeholder">Rechercher numéro, préfixe ou motif...</string>
    <string name="action_import_presets">Charger les Préfixes Suspects</string>
    <string name="rules_empty_state">Aucune règle dans la liste noire.\\nAppuyez sur + ou chargez les préfixes suspects.</string>
    <string name="rules_search_empty">Aucune règle trouvée pour "%1$s".</string>
    <string name="rule_type_prefix">Préfixe</string>
    <string name="rule_type_number">Numéro exact</string>
    <string name="dialog_add_rule_title">Nouvelle Règle de Blocage</string>
    <string name="hint_prefix_input">Préfixe (ex. : +44, +234, 760)</string>
    <string name="hint_number_input">Numéro (ex. : +33612345678)</string>
    <string name="hint_label_input">Libellé / Motif (ex. : Arnaque Bancaire)</string>
    <string name="action_save">Enregistrer</string>
    <string name="action_cancel">Annuler</string>
    <string name="cd_add_rule">Ajouter une règle</string>
    <string name="cd_delete_rule">Supprimer la règle</string>

    <string name="chart_weekly_title">Pics de Spam par Jour de la Semaine</string>
    <string name="chart_peak_summary">Pic : %1$s (%2$d) · Moy. : %3$s/jour</string>
    <string name="chart_no_peaks">Aucun pic enregistré</string>
    <string name="chart_hint">Touchez une barre pour filtrer ce jour. Le rouge indique le pic hebdomadaire.</string>
    <string name="history_count_total">%1$d appels bloqués</string>
    <string name="history_count_filtered">%1$s · %2$d bloqués</string>
    <string name="action_show_all_days">Afficher tous les jours</string>
    <string name="action_clear_history">Effacer l\\'Historique</string>
    <string name="history_empty_state">Aucun appel bloqué pour le moment.\\nLes statistiques apparaîtront ici dès qu\\'un spam sera bloqué.</string>
    <string name="history_day_empty">Aucun appel bloqué ce jour de la semaine.</string>
    <string name="dialog_clear_title">Effacer l\\'Historique</string>
    <string name="dialog_clear_message">Supprimer tous les enregistrements d\\'appels bloqués ?</string>
    <string name="action_delete_all">Tout Supprimer</string>

    <string name="private_number_display">Numéro privé / masqué</string>
    <string name="reason_hidden_number">Numéro masqué ou restreint</string>
    <string name="reason_blacklist_format">Liste noire : %1$s</string>
    <string name="reason_prefix_format">Préfixe %1$s : %2$s</string>
    <string name="default_label_number">Numéro bloqué</string>
    <string name="default_label_prefix">Préfixe suspect</string>
    <string name="notif_blocked_title">Appel suspect bloqué</string>
    <string name="notif_blocked_big_text">Numéro : %1$s\\nMotif : %2$s</string>

    <string name="msg_invalid_rule">Saisissez un numéro ou un préfixe valide.</string>
    <string name="msg_rule_exists">Cette règle existe déjà dans la liste noire.</string>
    <string name="msg_rule_added">Règle ajoutée : %1$s</string>
    <string name="msg_rule_deleted">Règle supprimée : %1$s</string>
    <string name="msg_presets_imported">%1$d préfixes suspects importés.</string>
    <string name="msg_presets_already_present">Tous les préfixes d\\'exemple étaient déjà présents.</string>
    <string name="msg_history_cleared">Historique des appels bloqués effacé.</string>
    <string name="preset_uk_spam">Spam International (Royaume-Uni)</string>
    <string name="preset_ng_wangiri">Fraude Wangiri (Nigeria)</string>
    <string name="preset_ma_suspect">Appels Suspects (Maroc)</string>
    <string name="preset_ci_scam">Arnaque Internationale (Côte d\\'Ivoire)</string>
    <string name="preset_md_robocall">Robocalls / Fraude (Moldavie)</string>
    <string name="preset_premium_rate">Numéro Surtaxé</string>
    <string name="preset_telemarketing">Télémarketing / Centre d\\'appels</string>

    <string-array name="weekdays_short">
        <item>Lun</item>
        <item>Mar</item>
        <item>Mer</item>
        <item>Jeu</item>
        <item>Ven</item>
        <item>Sam</item>
        <item>Dim</item>
    </string-array>
    <string-array name="weekdays_full">
        <item>Lundi</item>
        <item>Mardi</item>
        <item>Mercredi</item>
        <item>Jeudi</item>
        <item>Vendredi</item>
        <item>Samedi</item>
        <item>Dimanche</item>
    </string-array>
</resources>
`,
  },
  {
    id: 'strings-xml-de',
    name: 'res/values-de/strings.xml (DE)',
    path: 'app/src/main/res/values-de/strings.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Tradução completa em Alemão.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Anruf-Schutz</string>
    <string name="notification_channel_name">Blockierte Anrufe</string>
    <string name="notification_channel_desc">Diskrete Hinweise, wenn ein verdächtiger Anruf automatisch blockiert wird.</string>

    <string name="nav_dashboard">Übersicht</string>
    <string name="nav_rules">Regeln</string>
    <string name="nav_history">Verlauf</string>
    <string name="title_rules">Sperrliste &amp; Vorwahlen</string>
    <string name="title_history">Blockierungsverlauf</string>

    <string name="status_active_title">SCHUTZ AKTIV</string>
    <string name="status_inactive_title">SCHUTZ INAKTIV</string>
    <string name="status_active_desc">Anruf-Schutz filtert eingehende Anrufe lokal auf deinem Gerät.</string>
    <string name="status_inactive_desc">Lege diese App als Standard-Anruffilter fest, um Spam zu blockieren.</string>
    <string name="action_activate_now">Schutz Jetzt Aktivieren</string>
    <string name="notif_permission_prompt">Erlaube Benachrichtigungen für diskrete Blockierungshinweise.</string>
    <string name="action_allow">Erlauben</string>

    <string name="metric_blocked_today">Heute Blockiert</string>
    <string name="metric_total_blocked">Gesamt Blockiert</string>
    <string name="switch_block_hidden_title">Unterdrückte/private Nummern blockieren</string>
    <string name="switch_block_hidden_desc">Lehnt Anrufe ohne Rufnummernanzeige automatisch ab.</string>
    <string name="switch_notify_title">Bei Blockierung benachrichtigen</string>
    <string name="switch_notify_desc">Zeigt einen diskreten Hinweis bei jedem gestoppten Anruf.</string>
    <string name="switch_keep_log_title">Im System-Anrufprotokoll behalten</string>
    <string name="switch_keep_log_desc">Behält einen stummen Eintrag in der nativen Anrufliste.</string>
    <string name="theme_section_title">Design &amp; Thema</string>
    <string name="theme_section_desc">Synchronisiert automatisch mit den Android-Systemeinstellungen oder nutzt einen festen Modus.</string>
    <string name="theme_mode_system">System</string>
    <string name="theme_mode_light">Hell</string>
    <string name="theme_mode_dark">Dunkel</string>
    <string name="privacy_offline_note">100% Privat &amp; Offline: Diese App besitzt keine Internet-Berechtigung. Alle Regeln und Protokolle bleiben lokal.</string>

    <string name="search_rules_placeholder">Nummer, Vorwahl oder Grund suchen...</string>
    <string name="action_import_presets">Verdächtige Beispiel-Vorwahlen laden</string>
    <string name="rules_empty_state">Noch keine Regeln in der Sperrliste.\\nTippe auf + oder lade Beispiel-Vorwahlen.</string>
    <string name="rules_search_empty">Keine Regeln gefunden für "%1$s".</string>
    <string name="rule_type_prefix">Vorwahl</string>
    <string name="rule_type_number">Exakte Nummer</string>
    <string name="dialog_add_rule_title">Neue Sperrregel</string>
    <string name="hint_prefix_input">Vorwahl (z. B. +44, +234, 760)</string>
    <string name="hint_number_input">Nummer (z. B. +491701234567)</string>
    <string name="hint_label_input">Bezeichnung / Grund (z. B. Bankbetrug)</string>
    <string name="action_save">Speichern</string>
    <string name="action_cancel">Abbrechen</string>
    <string name="cd_add_rule">Regel hinzufügen</string>
    <string name="cd_delete_rule">Regel löschen</string>

    <string name="chart_weekly_title">Spam-Spitzen nach Wochentag</string>
    <string name="chart_peak_summary">Spitze: %1$s (%2$d) · Ø %3$s/Tag</string>
    <string name="chart_no_peaks">Noch keine Spitzen erfasst</string>
    <string name="chart_hint">Tippe auf einen Balken zum Filtern. Rot markiert den Wochentag mit den meisten Anrufen.</string>
    <string name="history_count_total">%1$d blockierte Anrufe</string>
    <string name="history_count_filtered">%1$s · %2$d blockiert</string>
    <string name="action_show_all_days">Alle Tage anzeigen</string>
    <string name="action_clear_history">Verlauf Leeren</string>
    <string name="history_empty_state">Noch keine Anrufe blockiert.\\nSobald Spam gestoppt wird, erscheinen Statistiken und Verlauf hier.</string>
    <string name="history_day_empty">Keine blockierten Anrufe an diesem Wochentag.</string>
    <string name="dialog_clear_title">Verlauf Leeren</string>
    <string name="dialog_clear_message">Alle Einträge blockierter Anrufe löschen?</string>
    <string name="action_delete_all">Alle Löschen</string>

    <string name="private_number_display">Private / unterdrückte Nummer</string>
    <string name="reason_hidden_number">Unterdrückte oder eingeschränkte Nummer</string>
    <string name="reason_blacklist_format">Sperrliste: %1$s</string>
    <string name="reason_prefix_format">Vorwahl %1$s: %2$s</string>
    <string name="default_label_number">Blockierte Nummer</string>
    <string name="default_label_prefix">Verdächtige Vorwahl</string>
    <string name="notif_blocked_title">Verdächtiger Anruf blockiert</string>
    <string name="notif_blocked_big_text">Nummer: %1$s\\nGrund: %2$s</string>

    <string name="msg_invalid_rule">Gib eine gültige Nummer oder Vorwahl ein.</string>
    <string name="msg_rule_exists">Diese Regel existiert bereits in der Sperrliste.</string>
    <string name="msg_rule_added">Regel hinzugefügt: %1$s</string>
    <string name="msg_rule_deleted">Regel entfernt: %1$s</string>
    <string name="msg_presets_imported">%1$d verdächtige Vorwahlen importiert.</string>
    <string name="msg_presets_already_present">Alle Beispiel-Vorwahlen waren bereits vorhanden.</string>
    <string name="msg_history_cleared">Verlauf blockierter Anrufe geleert.</string>
    <string name="preset_uk_spam">Internationaler Spam (UK)</string>
    <string name="preset_ng_wangiri">Wangiri-Betrug (Nigeria)</string>
    <string name="preset_ma_suspect">Verdächtige Anrufe (Marokko)</string>
    <string name="preset_ci_scam">Internationaler Betrug (Elfenbeinküste)</string>
    <string name="preset_md_robocall">Robocalls / Betrug (Moldau)</string>
    <string name="preset_premium_rate">Sonderrufnummer</string>
    <string name="preset_telemarketing">Telemarketing / Callcenter</string>

    <string-array name="weekdays_short">
        <item>Mo</item>
        <item>Di</item>
        <item>Mi</item>
        <item>Do</item>
        <item>Fr</item>
        <item>Sa</item>
        <item>So</item>
    </string-array>
    <string-array name="weekdays_full">
        <item>Montag</item>
        <item>Dienstag</item>
        <item>Mittwoch</item>
        <item>Donnerstag</item>
        <item>Freitag</item>
        <item>Samstag</item>
        <item>Sonntag</item>
    </string-array>
</resources>
`,
  },
];
