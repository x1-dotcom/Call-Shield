import { AndroidProjectFile } from './types';

export const VIEWMODEL_AND_UI_FILES: AndroidProjectFile[] = [
  {
    id: 'main-viewmodel',
    name: 'MainViewModel.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/viewmodel/MainViewModel.kt',
    category: 'viewmodel',
    language: 'kotlin',
    summary: 'ViewModel MVVM multilingue (R.string.*) que liga Room Flows, estatísticas semanais, PreferencesManager e RoleManager.',
    content: `package pt.antifraude.chamadas.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.data.AppDatabase
import pt.antifraude.chamadas.data.PhoneNumberUtils
import pt.antifraude.chamadas.data.PreferencesManager
import pt.antifraude.chamadas.data.ThemeMode
import pt.antifraude.chamadas.data.model.BlockedCallLog
import pt.antifraude.chamadas.data.model.BlockedRule
import java.util.Calendar

data class WeekdaySpamStat(
    val dayIndex: Int,
    val count: Int,
    val isPeak: Boolean
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val appContext = application.applicationContext
    private val dao = AppDatabase.getInstance(application).fraudDao()
    private val prefs = PreferencesManager(application)

    private val _isProtectionActive = MutableStateFlow(false)
    val isProtectionActive: StateFlow<Boolean> = _isProtectionActive.asStateFlow()

    private val _hasNotificationPermission = MutableStateFlow(true)
    val hasNotificationPermission: StateFlow<Boolean> = _hasNotificationPermission.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _statusMessage = MutableStateFlow<String?>(null)
    val statusMessage: StateFlow<String?> = _statusMessage.asStateFlow()

    val blockHiddenNumbers: StateFlow<Boolean> = prefs.blockHiddenNumbers
    val notifyOnBlock: StateFlow<Boolean> = prefs.notifyOnBlock
    val keepInSystemCallLog: StateFlow<Boolean> = prefs.keepInSystemCallLog
    val themeMode: StateFlow<ThemeMode> = prefs.themeMode

    @OptIn(ExperimentalCoroutinesApi::class)
    val rules: StateFlow<List<BlockedRule>> = _searchQuery
        .flatMapLatest { query ->
            val trimmed = query.trim()
            if (trimmed.isEmpty()) {
                dao.observeAllRules()
            } else {
                dao.searchRules(trimmed)
            }
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = emptyList()
        )

    val callLogs: StateFlow<List<BlockedCallLog>> = dao.observeAllLogs()
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = emptyList()
        )

    val totalBlockedCount: StateFlow<Int> = dao.observeTotalBlockedCount()
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = 0
        )

    val todayBlockedCount: StateFlow<Int> = dao.observeBlockedCountSince(startOfTodayMillis())
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = 0
        )

    val weeklySpamStats: StateFlow<List<WeekdaySpamStat>> = callLogs
        .map { logs -> computeWeeklyStats(logs) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000L),
            initialValue = computeWeeklyStats(emptyList())
        )

    fun updateSystemStatus(
        isCallScreeningRoleHeld: Boolean,
        hasPostNotificationsPermission: Boolean
    ) {
        _isProtectionActive.value = isCallScreeningRoleHeld
        _hasNotificationPermission.value = hasPostNotificationsPermission
    }

    fun setBlockHiddenNumbers(enabled: Boolean) {
        prefs.setBlockHiddenNumbers(enabled)
    }

    fun setNotifyOnBlock(enabled: Boolean) {
        prefs.setNotifyOnBlock(enabled)
    }

    fun setKeepInSystemCallLog(enabled: Boolean) {
        prefs.setKeepInSystemCallLog(enabled)
    }

    fun setThemeMode(mode: ThemeMode) {
        prefs.setThemeMode(mode)
    }

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun clearStatusMessage() {
        _statusMessage.value = null
    }

    fun addRule(rawValue: String, type: String, rawLabel: String) {
        val normalized = PhoneNumberUtils.normalize(rawValue)
        if (normalized.length < 2) {
            _statusMessage.value = appContext.getString(R.string.msg_invalid_rule)
            return
        }

        val cleanLabel = rawLabel.trim().ifEmpty {
            if (type == BlockedRule.TYPE_PREFIX) {
                appContext.getString(R.string.default_label_prefix)
            } else {
                appContext.getString(R.string.default_label_number)
            }
        }

        viewModelScope.launch {
            val insertedId = dao.insertRule(
                BlockedRule(
                    value = normalized,
                    type = type,
                    label = cleanLabel,
                    createdAt = System.currentTimeMillis()
                )
            )
            _statusMessage.value = if (insertedId == -1L) {
                appContext.getString(R.string.msg_rule_exists)
            } else {
                appContext.getString(R.string.msg_rule_added, normalized)
            }
        }
    }

    fun deleteRule(rule: BlockedRule) {
        viewModelScope.launch {
            dao.deleteRule(rule)
            _statusMessage.value = appContext.getString(R.string.msg_rule_deleted, rule.value)
        }
    }

    fun importDefaultSuspectPrefixes() {
        viewModelScope.launch {
            val now = System.currentTimeMillis()
            val presets = listOf(
                BlockedRule(
                    value = "+44",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_uk_spam),
                    createdAt = now
                ),
                BlockedRule(
                    value = "+234",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_ng_wangiri),
                    createdAt = now - 1
                ),
                BlockedRule(
                    value = "+212",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_ma_suspect),
                    createdAt = now - 2
                ),
                BlockedRule(
                    value = "+225",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_ci_scam),
                    createdAt = now - 3
                ),
                BlockedRule(
                    value = "+373",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_md_robocall),
                    createdAt = now - 4
                ),
                BlockedRule(
                    value = "760",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_premium_rate),
                    createdAt = now - 5
                ),
                BlockedRule(
                    value = "761",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_premium_rate),
                    createdAt = now - 6
                ),
                BlockedRule(
                    value = "+35121099",
                    type = BlockedRule.TYPE_PREFIX,
                    label = appContext.getString(R.string.preset_telemarketing),
                    createdAt = now - 7
                )
            )

            val results = dao.insertRules(presets)
            val insertedCount = results.count { it != -1L }
            _statusMessage.value = if (insertedCount > 0) {
                appContext.getString(R.string.msg_presets_imported, insertedCount)
            } else {
                appContext.getString(R.string.msg_presets_already_present)
            }
        }
    }

    fun clearHistory() {
        viewModelScope.launch {
            dao.clearAllLogs()
            _statusMessage.value = appContext.getString(R.string.msg_history_cleared)
        }
    }

    private fun startOfTodayMillis(): Long {
        val calendar = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return calendar.timeInMillis
    }

    private fun computeWeeklyStats(logs: List<BlockedCallLog>): List<WeekdaySpamStat> {
        val counts = IntArray(7)
        val calendar = Calendar.getInstance()

        logs.forEach { entry ->
            calendar.timeInMillis = entry.timestamp
            val mondayFirstIndex = when (calendar.get(Calendar.DAY_OF_WEEK)) {
                Calendar.MONDAY -> 0
                Calendar.TUESDAY -> 1
                Calendar.WEDNESDAY -> 2
                Calendar.THURSDAY -> 3
                Calendar.FRIDAY -> 4
                Calendar.SATURDAY -> 5
                else -> 6
            }
            counts[mondayFirstIndex]++
        }

        val maxCount = counts.maxOrNull() ?: 0
        return (0..6).map { idx ->
            WeekdaySpamStat(
                dayIndex = idx,
                count = counts[idx],
                isPeak = maxCount > 0 && counts[idx] == maxCount
            )
        }
    }
}
`,
  },
  {
    id: 'theme-kt',
    name: 'Theme.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/ui/theme/Theme.kt',
    category: 'ui',
    language: 'kotlin',
    summary: 'Tema Material 3 com suporte completo a Dark Mode e Light Mode e cores semânticas de proteção.',
    content: `package pt.antifraude.chamadas.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat

val ShieldActiveGreen = Color(0xFF15803D)
val ShieldActiveContainerLight = Color(0xFFDCFCE7)
val ShieldActiveContainerDark = Color(0xFF052E16)

val ShieldInactiveRed = Color(0xFFB91C1C)
val ShieldInactiveContainerLight = Color(0xFFFEE2E2)
val ShieldInactiveContainerDark = Color(0xFF450A0A)

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFF0F766E),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFCCFBF1),
    onPrimaryContainer = Color(0xFF134E4A),
    secondary = Color(0xFF334155),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE2E8F0),
    onSecondaryContainer = Color(0xFF0F172A),
    background = Color(0xFFF8FAFC),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFCBD5E1),
    error = Color(0xFFDC2626),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF7F1D1D)
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF2DD4BF),
    onPrimary = Color(0xFF042F2E),
    primaryContainer = Color(0xFF115E59),
    onPrimaryContainer = Color(0xFFCCFBF1),
    secondary = Color(0xFF94A3B8),
    onSecondary = Color(0xFF0F172A),
    secondaryContainer = Color(0xFF1E293B),
    onSecondaryContainer = Color(0xFFE2E8F0),
    background = Color(0xFF020617),
    onBackground = Color(0xFFF8FAFC),
    surface = Color(0xFF0F172A),
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = Color(0xFF1E293B),
    onSurfaceVariant = Color(0xFF94A3B8),
    outline = Color(0xFF334155),
    error = Color(0xFFF87171),
    onError = Color(0xFF450A0A),
    errorContainer = Color(0xFF7F1D1D),
    onErrorContainer = Color(0xFFFEE2E2)
)

private val EscudoTypography = Typography(
    headlineSmall = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelMedium = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 12.sp,
        lineHeight = 16.sp
    )
)

@Composable
fun EscudoChamadasTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    val view = LocalView.current

    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window
            if (window != null) {
                window.statusBarColor = colorScheme.background.toArgb()
                WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = !darkTheme
            }
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = EscudoTypography,
        content = content
    )
}
`,
  },
  {
    id: 'main-screen',
    name: 'MainScreen.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/ui/MainScreen.kt',
    category: 'ui',
    language: 'kotlin',
    summary: 'Scaffold principal Material 3 localizado com barra de navegação inferior de 3 separadores.',
    content: `package pt.antifraude.chamadas.ui

import androidx.annotation.StringRes
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Block
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.rounded.Block
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.ui.screens.DashboardTab
import pt.antifraude.chamadas.ui.screens.HistoryTab
import pt.antifraude.chamadas.ui.screens.RulesTab
import pt.antifraude.chamadas.viewmodel.MainViewModel

private data class BottomNavTab(
    @StringRes val titleRes: Int,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen(
    viewModel: MainViewModel,
    onRequestCallScreeningRole: () -> Unit,
    onRequestNotificationPermission: () -> Unit
) {
    val isProtectionActive by viewModel.isProtectionActive.collectAsStateWithLifecycle()
    val hasNotificationPermission by viewModel.hasNotificationPermission.collectAsStateWithLifecycle()
    val todayBlockedCount by viewModel.todayBlockedCount.collectAsStateWithLifecycle()
    val totalBlockedCount by viewModel.totalBlockedCount.collectAsStateWithLifecycle()
    val blockHiddenNumbers by viewModel.blockHiddenNumbers.collectAsStateWithLifecycle()
    val notifyOnBlock by viewModel.notifyOnBlock.collectAsStateWithLifecycle()
    val keepInSystemCallLog by viewModel.keepInSystemCallLog.collectAsStateWithLifecycle()
    val themeMode by viewModel.themeMode.collectAsStateWithLifecycle()
    val searchQuery by viewModel.searchQuery.collectAsStateWithLifecycle()
    val rules by viewModel.rules.collectAsStateWithLifecycle()
    val callLogs by viewModel.callLogs.collectAsStateWithLifecycle()
    val weeklySpamStats by viewModel.weeklySpamStats.collectAsStateWithLifecycle()
    val statusMessage by viewModel.statusMessage.collectAsStateWithLifecycle()

    var selectedTabIndex by rememberSaveable { mutableIntStateOf(0) }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(statusMessage) {
        statusMessage?.let { message ->
            snackbarHostState.showSnackbar(message)
            viewModel.clearStatusMessage()
        }
    }

    val tabs = remember {
        listOf(
            BottomNavTab(R.string.nav_dashboard, Icons.Rounded.Shield, Icons.Outlined.Shield),
            BottomNavTab(R.string.nav_rules, Icons.Rounded.Block, Icons.Outlined.Block),
            BottomNavTab(R.string.nav_history, Icons.Rounded.History, Icons.Outlined.History)
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = stringResource(
                            id = when (selectedTabIndex) {
                                0 -> R.string.app_name
                                1 -> R.string.title_rules
                                else -> R.string.title_history
                            }
                        ),
                        fontWeight = FontWeight.Bold
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors()
            )
        },
        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
        bottomBar = {
            NavigationBar {
                tabs.forEachIndexed { index, tab ->
                    val selected = selectedTabIndex == index
                    val label = stringResource(id = tab.titleRes)
                    NavigationBarItem(
                        selected = selected,
                        onClick = { selectedTabIndex = index },
                        icon = {
                            Icon(
                                imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                contentDescription = label
                            )
                        },
                        label = { Text(label) }
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (selectedTabIndex) {
                0 -> DashboardTab(
                    isProtectionActive = isProtectionActive,
                    hasNotificationPermission = hasNotificationPermission,
                    todayBlockedCount = todayBlockedCount,
                    totalBlockedCount = totalBlockedCount,
                    blockHiddenNumbers = blockHiddenNumbers,
                    notifyOnBlock = notifyOnBlock,
                    keepInSystemCallLog = keepInSystemCallLog,
                    themeMode = themeMode,
                    onActivateProtection = onRequestCallScreeningRole,
                    onRequestNotificationPermission = onRequestNotificationPermission,
                    onToggleBlockHidden = viewModel::setBlockHiddenNumbers,
                    onToggleNotifyOnBlock = viewModel::setNotifyOnBlock,
                    onToggleKeepSystemCallLog = viewModel::setKeepInSystemCallLog,
                    onSelectThemeMode = viewModel::setThemeMode
                )

                1 -> RulesTab(
                    rules = rules,
                    searchQuery = searchQuery,
                    onSearchQueryChange = viewModel::updateSearchQuery,
                    onAddRule = viewModel::addRule,
                    onDeleteRule = viewModel::deleteRule,
                    onImportPresets = viewModel::importDefaultSuspectPrefixes
                )

                else -> HistoryTab(
                    logs = callLogs,
                    weeklyStats = weeklySpamStats,
                    onClearHistory = viewModel::clearHistory
                )
            }
        }
    }
}
`,
  },
  {
    id: 'dashboard-tab',
    name: 'DashboardTab.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/ui/screens/DashboardTab.kt',
    category: 'ui',
    language: 'kotlin',
    summary: 'Ecrã inicial multilingue com cartão de estado ATIVA/INATIVA, contadores e switches rápidos.',
    content: `package pt.antifraude.chamadas.ui.screens

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.GppBad
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.NotificationsActive
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.data.ThemeMode
import pt.antifraude.chamadas.ui.theme.ShieldActiveContainerDark
import pt.antifraude.chamadas.ui.theme.ShieldActiveContainerLight
import pt.antifraude.chamadas.ui.theme.ShieldActiveGreen
import pt.antifraude.chamadas.ui.theme.ShieldInactiveContainerDark
import pt.antifraude.chamadas.ui.theme.ShieldInactiveContainerLight
import pt.antifraude.chamadas.ui.theme.ShieldInactiveRed

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardTab(
    isProtectionActive: Boolean,
    hasNotificationPermission: Boolean,
    todayBlockedCount: Int,
    totalBlockedCount: Int,
    blockHiddenNumbers: Boolean,
    notifyOnBlock: Boolean,
    keepInSystemCallLog: Boolean,
    themeMode: ThemeMode,
    onActivateProtection: () -> Unit,
    onRequestNotificationPermission: () -> Unit,
    onToggleBlockHidden: (Boolean) -> Unit,
    onToggleNotifyOnBlock: (Boolean) -> Unit,
    onToggleKeepSystemCallLog: (Boolean) -> Unit,
    onSelectThemeMode: (ThemeMode) -> Unit
) {
    val darkTheme = when (themeMode) {
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }

    val statusContainerColor = when {
        isProtectionActive && darkTheme -> ShieldActiveContainerDark
        isProtectionActive -> ShieldActiveContainerLight
        darkTheme -> ShieldInactiveContainerDark
        else -> ShieldInactiveContainerLight
    }

    val statusAccentColor = if (isProtectionActive) {
        if (darkTheme) Color(0xFF4ADE80) else ShieldActiveGreen
    } else {
        if (darkTheme) Color(0xFFF87171) else ShieldInactiveRed
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = statusContainerColor)
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        imageVector = if (isProtectionActive) Icons.Rounded.CheckCircle else Icons.Rounded.GppBad,
                        contentDescription = null,
                        tint = statusAccentColor,
                        modifier = Modifier.size(34.dp)
                    )
                    Column {
                        Text(
                            text = stringResource(
                                id = if (isProtectionActive) R.string.status_active_title else R.string.status_inactive_title
                            ),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = statusAccentColor
                        )
                        Text(
                            text = stringResource(
                                id = if (isProtectionActive) R.string.status_active_desc else R.string.status_inactive_desc
                            ),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }
                }

                if (!isProtectionActive) {
                    Button(
                        onClick = onActivateProtection,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = ShieldInactiveRed,
                            contentColor = Color.White
                        )
                    ) {
                        Text(stringResource(id = R.string.action_activate_now))
                    }
                }
            }
        }

        if (!hasNotificationPermission && notifyOnBlock) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceVariant
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.NotificationsActive,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(
                            text = stringResource(id = R.string.notif_permission_prompt),
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    OutlinedButton(onClick = onRequestNotificationPermission) {
                        Text(stringResource(id = R.string.action_allow))
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricCard(
                title = stringResource(id = R.string.metric_blocked_today),
                value = todayBlockedCount.toString(),
                modifier = Modifier.weight(1f)
            )
            MetricCard(
                title = stringResource(id = R.string.metric_total_blocked),
                value = totalBlockedCount.toString(),
                modifier = Modifier.weight(1f)
            )
        }

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(modifier = Modifier.padding(vertical = 8.dp)) {
                SettingSwitchRow(
                    title = stringResource(id = R.string.switch_block_hidden_title),
                    subtitle = stringResource(id = R.string.switch_block_hidden_desc),
                    checked = blockHiddenNumbers,
                    onCheckedChange = onToggleBlockHidden
                )
                HorizontalDivider(modifier = Modifier.padding(horizontal = 16.dp))
                SettingSwitchRow(
                    title = stringResource(id = R.string.switch_notify_title),
                    subtitle = stringResource(id = R.string.switch_notify_desc),
                    checked = notifyOnBlock,
                    onCheckedChange = onToggleNotifyOnBlock
                )
                HorizontalDivider(modifier = Modifier.padding(horizontal = 16.dp))
                SettingSwitchRow(
                    title = stringResource(id = R.string.switch_keep_log_title),
                    subtitle = stringResource(id = R.string.switch_keep_log_desc),
                    checked = keepInSystemCallLog,
                    onCheckedChange = onToggleKeepSystemCallLog
                )
            }
        }

        // Sincronização do Tema (Sistema Android / Claro / Escuro)
        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = stringResource(id = R.string.theme_section_title),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = stringResource(id = R.string.theme_section_desc),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                val themeOptions = listOf(
                    ThemeMode.SYSTEM to R.string.theme_mode_system,
                    ThemeMode.LIGHT to R.string.theme_mode_light,
                    ThemeMode.DARK to R.string.theme_mode_dark
                )
                SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                    themeOptions.forEachIndexed { index, (mode, labelRes) ->
                        SegmentedButton(
                            shape = SegmentedButtonDefaults.itemShape(
                                index = index,
                                count = themeOptions.size
                            ),
                            onClick = { onSelectThemeMode(mode) },
                            selected = themeMode == mode
                        ) {
                            Text(text = stringResource(id = labelRes))
                        }
                    }
                }
            }
        }

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Lock,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = stringResource(id = R.string.privacy_offline_note),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun MetricCard(
    title: String,
    value: String,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}

@Composable
private fun SettingSwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .padding(end = 12.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange
        )
    }
}
`,
  },
  {
    id: 'rules-tab',
    name: 'RulesTab.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/ui/screens/RulesTab.kt',
    category: 'ui',
    language: 'kotlin',
    summary: 'Ecrã pesquisável de lista negra multilingue com FAB (+), eliminação e importação de prefixos suspeitos.',
    content: `package pt.antifraude.chamadas.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.data.model.BlockedRule

@Composable
fun RulesTab(
    rules: List<BlockedRule>,
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    onAddRule: (value: String, type: String, label: String) -> Unit,
    onDeleteRule: (BlockedRule) -> Unit,
    onImportPresets: () -> Unit
) {
    var showAddDialog by remember { mutableStateOf(false) }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = onSearchQueryChange,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 8.dp),
                placeholder = { Text(stringResource(id = R.string.search_rules_placeholder)) },
                leadingIcon = {
                    Icon(imageVector = Icons.Rounded.Search, contentDescription = null)
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp)
            )

            OutlinedButton(
                onClick = onImportPresets,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Download,
                    contentDescription = null,
                    modifier = Modifier.padding(end = 8.dp)
                )
                Text(stringResource(id = R.string.action_import_presets))
            }

            if (rules.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = if (searchQuery.isBlank()) {
                            stringResource(id = R.string.rules_empty_state)
                        } else {
                            stringResource(id = R.string.rules_search_empty, searchQuery)
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    contentPadding = PaddingValues(bottom = 88.dp)
                ) {
                    items(items = rules, key = { it.id }) { rule ->
                        RuleItemCard(
                            rule = rule,
                            onDelete = { onDeleteRule(rule) }
                        )
                    }
                }
            }
        }

        FloatingActionButton(
            onClick = { showAddDialog = true },
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(20.dp),
            containerColor = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary
        ) {
            Icon(
                imageVector = Icons.Rounded.Add,
                contentDescription = stringResource(id = R.string.cd_add_rule)
            )
        }
    }

    if (showAddDialog) {
        AddRuleDialog(
            onDismiss = { showAddDialog = false },
            onConfirm = { value, type, label ->
                onAddRule(value, type, label)
                showAddDialog = false
            }
        )
    }
}

@Composable
private fun RuleItemCard(
    rule: BlockedRule,
    onDelete: () -> Unit
) {
    val typeLabel = stringResource(
        id = if (rule.type == BlockedRule.TYPE_PREFIX) R.string.rule_type_prefix else R.string.rule_type_number
    )

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                Text(
                    text = rule.value,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "$typeLabel · \${rule.label}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            IconButton(onClick = onDelete) {
                Icon(
                    imageVector = Icons.Rounded.DeleteOutline,
                    contentDescription = stringResource(id = R.string.cd_delete_rule),
                    tint = MaterialTheme.colorScheme.error
                )
            }
        }
    }
}

@Composable
private fun AddRuleDialog(
    onDismiss: () -> Unit,
    onConfirm: (value: String, type: String, label: String) -> Unit
) {
    var value by remember { mutableStateOf("") }
    var label by remember { mutableStateOf("") }
    var selectedType by remember { mutableStateOf(BlockedRule.TYPE_NUMBER) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(stringResource(id = R.string.dialog_add_rule_title)) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = selectedType == BlockedRule.TYPE_NUMBER,
                        onClick = { selectedType = BlockedRule.TYPE_NUMBER },
                        label = { Text(stringResource(id = R.string.rule_type_number)) }
                    )
                    FilterChip(
                        selected = selectedType == BlockedRule.TYPE_PREFIX,
                        onClick = { selectedType = BlockedRule.TYPE_PREFIX },
                        label = { Text(stringResource(id = R.string.rule_type_prefix)) }
                    )
                }

                OutlinedTextField(
                    value = value,
                    onValueChange = { value = it },
                    label = {
                        Text(
                            stringResource(
                                id = if (selectedType == BlockedRule.TYPE_PREFIX) {
                                    R.string.hint_prefix_input
                                } else {
                                    R.string.hint_number_input
                                }
                            )
                        )
                    },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = label,
                    onValueChange = { label = it },
                    label = { Text(stringResource(id = R.string.hint_label_input)) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            TextButton(
                onClick = { onConfirm(value, selectedType, label) },
                enabled = value.trim().length >= 2
            ) {
                Text(stringResource(id = R.string.action_save))
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(id = R.string.action_cancel))
            }
        }
    )
}
`,
  },
  {
    id: 'history-tab',
    name: 'HistoryTab.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/ui/screens/HistoryTab.kt',
    category: 'ui',
    language: 'kotlin',
    summary: 'Gráfico estatístico multilingue de picos de spam por dia da semana e lista cronológica de chamadas bloqueadas.',
    content: `package pt.antifraude.chamadas.ui.screens

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.BarChart
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.PhoneDisabled
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.stringArrayResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.data.model.BlockedCallLog
import pt.antifraude.chamadas.viewmodel.WeekdaySpamStat
import java.text.DateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

@Composable
fun HistoryTab(
    logs: List<BlockedCallLog>,
    weeklyStats: List<WeekdaySpamStat>,
    onClearHistory: () -> Unit
) {
    var showConfirmClear by remember { mutableStateOf(false) }
    var selectedWeekdayIndex by remember { mutableStateOf<Int?>(null) }

    val shortWeekdays = stringArrayResource(id = R.array.weekdays_short)
    val fullWeekdays = stringArrayResource(id = R.array.weekdays_full)

    val dateFormatter = remember {
        DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT, Locale.getDefault())
    }

    val filteredLogs = remember(logs, selectedWeekdayIndex) {
        val targetDay = selectedWeekdayIndex ?: return@remember logs
        val calendar = Calendar.getInstance()
        logs.filter { entry ->
            calendar.timeInMillis = entry.timestamp
            val dayIdx = when (calendar.get(Calendar.DAY_OF_WEEK)) {
                Calendar.MONDAY -> 0
                Calendar.TUESDAY -> 1
                Calendar.WEDNESDAY -> 2
                Calendar.THURSDAY -> 3
                Calendar.FRIDAY -> 4
                Calendar.SATURDAY -> 5
                else -> 6
            }
            dayIdx == targetDay
        }
    }

    val selectedDayLabel = selectedWeekdayIndex?.let { idx -> fullWeekdays.getOrNull(idx) }

    if (logs.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = stringResource(id = R.string.history_empty_state),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    } else {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            contentPadding = PaddingValues(top = 8.dp, bottom = 24.dp)
        ) {
            item(key = "weekly-spam-chart") {
                WeeklySpamChartCard(
                    stats = weeklyStats,
                    shortWeekdays = shortWeekdays,
                    fullWeekdays = fullWeekdays,
                    totalCount = logs.size,
                    selectedDayIndex = selectedWeekdayIndex,
                    onSelectDay = { dayIdx ->
                        selectedWeekdayIndex = if (selectedWeekdayIndex == dayIdx) null else dayIdx
                    }
                )
            }

            item(key = "history-toolbar") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = if (selectedDayLabel != null) {
                                stringResource(
                                    id = R.string.history_count_filtered,
                                    selectedDayLabel,
                                    filteredLogs.size
                                )
                            } else {
                                stringResource(id = R.string.history_count_total, logs.size)
                            },
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (selectedDayLabel != null) {
                            Text(
                                text = stringResource(id = R.string.action_show_all_days),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.clickable { selectedWeekdayIndex = null }
                            )
                        }
                    }

                    OutlinedButton(
                        onClick = { showConfirmClear = true },
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DeleteSweep,
                            contentDescription = null,
                            modifier = Modifier.padding(end = 6.dp)
                        )
                        Text(stringResource(id = R.string.action_clear_history))
                    }
                }
            }

            if (filteredLogs.isEmpty()) {
                item(key = "empty-day-filter") {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceVariant
                        )
                    ) {
                        Text(
                            text = stringResource(id = R.string.history_day_empty),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            } else {
                items(items = filteredLogs, key = { it.id }) { entry ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surface
                        )
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.PhoneDisabled,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.error
                            )
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(3.dp)
                            ) {
                                Text(
                                    text = entry.phoneNumber,
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = entry.reason,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = dateFormatter.format(Date(entry.timestamp)),
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    if (showConfirmClear) {
        AlertDialog(
            onDismissRequest = { showConfirmClear = false },
            title = { Text(stringResource(id = R.string.dialog_clear_title)) },
            text = { Text(stringResource(id = R.string.dialog_clear_message)) },
            confirmButton = {
                TextButton(
                    onClick = {
                        selectedWeekdayIndex = null
                        onClearHistory()
                        showConfirmClear = false
                    }
                ) {
                    Text(stringResource(id = R.string.action_delete_all))
                }
            },
            dismissButton = {
                TextButton(onClick = { showConfirmClear = false }) {
                    Text(stringResource(id = R.string.action_cancel))
                }
            }
        )
    }
}

@Composable
private fun WeeklySpamChartCard(
    stats: List<WeekdaySpamStat>,
    shortWeekdays: Array<String>,
    fullWeekdays: Array<String>,
    totalCount: Int,
    selectedDayIndex: Int?,
    onSelectDay: (Int) -> Unit
) {
    val maxCount = (stats.maxOfOrNull { it.count } ?: 0).coerceAtLeast(1)
    val peakDay = stats.firstOrNull { it.isPeak }
    val avgFormatted = String.format(Locale.getDefault(), "%.1f", totalCount / 7.0)

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.BarChart,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Column {
                    Text(
                        text = stringResource(id = R.string.chart_weekly_title),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    val peakSummary = if (peakDay != null && peakDay.count > 0) {
                        val peakName = fullWeekdays.getOrElse(peakDay.dayIndex) { "" }
                        stringResource(
                            id = R.string.chart_peak_summary,
                            peakName,
                            peakDay.count,
                            avgFormatted
                        )
                    } else {
                        stringResource(id = R.string.chart_no_peaks)
                    }
                    Text(
                        text = peakSummary,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(148.dp)
                    .padding(top = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Bottom
            ) {
                stats.forEach { stat ->
                    val fraction = if (stat.count == 0) 0.04f else (stat.count.toFloat() / maxCount.toFloat())
                    val animatedFraction by animateFloatAsState(
                        targetValue = fraction.coerceIn(0.04f, 1f),
                        animationSpec = tween(durationMillis = 320),
                        label = "bar_\${stat.dayIndex}"
                    )
                    val isSelected = selectedDayIndex == stat.dayIndex
                    val barColor = when {
                        stat.count == 0 -> MaterialTheme.colorScheme.surfaceVariant
                        isSelected -> MaterialTheme.colorScheme.primary
                        stat.isPeak -> MaterialTheme.colorScheme.error
                        else -> MaterialTheme.colorScheme.primary.copy(alpha = 0.55f)
                    }

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .clickable { onSelectDay(stat.dayIndex) }
                            .padding(vertical = 4.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom
                    ) {
                        Text(
                            text = stat.count.toString(),
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = if (stat.isPeak || isSelected) FontWeight.Bold else FontWeight.Normal,
                            color = if (stat.isPeak) {
                                MaterialTheme.colorScheme.error
                            } else {
                                MaterialTheme.colorScheme.onSurfaceVariant
                            }
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Box(
                            modifier = Modifier
                                .height(86.dp)
                                .width(22.dp),
                            contentAlignment = Alignment.BottomCenter
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height((86f * animatedFraction).dp)
                                    .clip(RoundedCornerShape(topStart = 7.dp, topEnd = 7.dp))
                                    .background(barColor)
                            )
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = shortWeekdays.getOrElse(stat.dayIndex) { "" },
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = if (isSelected || stat.isPeak) FontWeight.Bold else FontWeight.Medium,
                            color = if (isSelected) {
                                MaterialTheme.colorScheme.primary
                            } else {
                                MaterialTheme.colorScheme.onSurfaceVariant
                            }
                        )
                    }
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.25f))

            Text(
                text = stringResource(id = R.string.chart_hint),
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
`,
  },
  {
    id: 'main-activity',
    name: 'MainActivity.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/MainActivity.kt',
    category: 'activity',
    language: 'kotlin',
    summary: 'Gere RoleManager.ROLE_CALL_SCREENING, POST_NOTIFICATIONS (Android 13+), ViewModel e a árvore Compose.',
    content: `package pt.antifraude.chamadas

import android.Manifest
import android.app.role.RoleManager
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import pt.antifraude.chamadas.data.ThemeMode
import pt.antifraude.chamadas.service.NotificationHelper
import pt.antifraude.chamadas.ui.MainScreen
import pt.antifraude.chamadas.ui.theme.EscudoChamadasTheme
import pt.antifraude.chamadas.viewmodel.MainViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: MainViewModel by viewModels()

    private val requestCallScreeningRoleLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) {
        refreshPermissionsAndRoleState()
    }

    private val requestNotificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) {
        refreshPermissionsAndRoleState()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        NotificationHelper.ensureChannelCreated(this)
        refreshPermissionsAndRoleState()

        if (!isHoldingCallScreeningRole()) {
            requestCallScreeningRole()
        }

        if (!hasNotificationPermission()) {
            requestNotificationPermission()
        }

        setContent {
            val themeMode by viewModel.themeMode.collectAsStateWithLifecycle()
            val useDarkTheme = when (themeMode) {
                ThemeMode.SYSTEM -> isSystemInDarkTheme()
                ThemeMode.LIGHT -> false
                ThemeMode.DARK -> true
            }

            EscudoChamadasTheme(darkTheme = useDarkTheme) {
                MainScreen(
                    viewModel = viewModel,
                    onRequestCallScreeningRole = ::requestCallScreeningRole,
                    onRequestNotificationPermission = ::requestNotificationPermission
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        refreshPermissionsAndRoleState()
    }

    private fun isHoldingCallScreeningRole(): Boolean {
        val roleManager = getSystemService(RoleManager::class.java) ?: return false
        return roleManager.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING) &&
            roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)
    }

    private fun hasNotificationPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    private fun requestCallScreeningRole() {
        val roleManager = getSystemService(RoleManager::class.java) ?: return
        if (roleManager.isRoleAvailable(RoleManager.ROLE_CALL_SCREENING) &&
            !roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)
        ) {
            val intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING)
            requestCallScreeningRoleLauncher.launch(intent)
        } else {
            refreshPermissionsAndRoleState()
        }
    }

    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotificationPermission()) {
            requestNotificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    private fun refreshPermissionsAndRoleState() {
        viewModel.updateSystemStatus(
            isCallScreeningRoleHeld = isHoldingCallScreeningRole(),
            hasPostNotificationsPermission = hasNotificationPermission()
        )
    }
}
`,
  },
];
