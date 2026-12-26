import { AndroidProjectFile } from './types';

export const DATA_AND_SERVICE_FILES: AndroidProjectFile[] = [
  {
    id: 'blocked-rule',
    name: 'BlockedRule.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/model/BlockedRule.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'Entidade Room para números exatos (NUMBER) e prefixos suspeitos (PREFIX) com índice único.',
    content: `package pt.antifraude.chamadas.data.model

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "blocked_rules",
    indices = [Index(value = ["value", "type"], unique = true)]
)
data class BlockedRule(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val value: String,
    val type: String,
    val label: String,
    val createdAt: Long = System.currentTimeMillis()
) {
    companion object {
        const val TYPE_NUMBER = "NUMBER"
        const val TYPE_PREFIX = "PREFIX"
    }
}
`,
  },
  {
    id: 'blocked-call-log',
    name: 'BlockedCallLog.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/model/BlockedCallLog.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'Entidade Room que regista o histórico cronológico das chamadas bloqueadas.',
    content: `package pt.antifraude.chamadas.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "blocked_call_logs")
data class BlockedCallLog(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val phoneNumber: String,
    val reason: String,
    val timestamp: Long = System.currentTimeMillis()
)
`,
  },
  {
    id: 'fraud-dao',
    name: 'FraudDao.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/dao/FraudDao.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'DAO Room com CRUD completo, contadores reativos via Flow e leitura rápida para o CallScreeningService.',
    content: `package pt.antifraude.chamadas.data.dao

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow
import pt.antifraude.chamadas.data.model.BlockedCallLog
import pt.antifraude.chamadas.data.model.BlockedRule

@Dao
interface FraudDao {

    // --- Regras (Lista Negra) ---

    @Query("SELECT * FROM blocked_rules ORDER BY createdAt DESC")
    fun observeAllRules(): Flow<List<BlockedRule>>

    @Query(
        """
        SELECT * FROM blocked_rules
        WHERE value LIKE '%' || :query || '%'
           OR label LIKE '%' || :query || '%'
        ORDER BY createdAt DESC
        """
    )
    fun searchRules(query: String): Flow<List<BlockedRule>>

    @Query("SELECT * FROM blocked_rules")
    suspend fun getAllRulesSync(): List<BlockedRule>

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertRule(rule: BlockedRule): Long

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertRules(rules: List<BlockedRule>): List<Long>

    @Delete
    suspend fun deleteRule(rule: BlockedRule)

    @Query("DELETE FROM blocked_rules WHERE id = :ruleId")
    suspend fun deleteRuleById(ruleId: Long)

    // --- Histórico de Chamadas Bloqueadas ---

    @Query("SELECT * FROM blocked_call_logs ORDER BY timestamp DESC")
    fun observeAllLogs(): Flow<List<BlockedCallLog>>

    @Query("SELECT COUNT(*) FROM blocked_call_logs")
    fun observeTotalBlockedCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM blocked_call_logs WHERE timestamp >= :startOfDayMillis")
    fun observeBlockedCountSince(startOfDayMillis: Long): Flow<Int>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertLog(log: BlockedCallLog): Long

    @Query("DELETE FROM blocked_call_logs")
    suspend fun clearAllLogs()
}
`,
  },
  {
    id: 'app-database',
    name: 'AppDatabase.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/AppDatabase.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'Singleton thread-safe da base de dados SQLite local com Room.',
    content: `package pt.antifraude.chamadas.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import pt.antifraude.chamadas.data.dao.FraudDao
import pt.antifraude.chamadas.data.model.BlockedCallLog
import pt.antifraude.chamadas.data.model.BlockedRule

@Database(
    entities = [BlockedRule::class, BlockedCallLog::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {

    abstract fun fraudDao(): FraudDao

    companion object {
        private const val DATABASE_NAME = "escudo_chamadas.db"

        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    DATABASE_NAME
                )
                    .fallbackToDestructiveMigration()
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
`,
  },
  {
    id: 'preferences-manager',
    name: 'PreferencesManager.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/PreferencesManager.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'Gestor local de preferências com leitura síncrona instantânea para o serviço e StateFlow reativo para a UI.',
    content: `package pt.antifraude.chamadas.data

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

enum class ThemeMode {
    SYSTEM,
    LIGHT,
    DARK
}

class PreferencesManager(context: Context) {

    private val prefs: SharedPreferences = context.applicationContext.getSharedPreferences(
        PREFS_NAME,
        Context.MODE_PRIVATE
    )

    private val _blockHiddenNumbers = MutableStateFlow(isBlockHiddenNumbersEnabled())
    val blockHiddenNumbers: StateFlow<Boolean> = _blockHiddenNumbers.asStateFlow()

    private val _notifyOnBlock = MutableStateFlow(isNotifyOnBlockEnabled())
    val notifyOnBlock: StateFlow<Boolean> = _notifyOnBlock.asStateFlow()

    private val _keepInSystemCallLog = MutableStateFlow(isKeepInSystemCallLogEnabled())
    val keepInSystemCallLog: StateFlow<Boolean> = _keepInSystemCallLog.asStateFlow()

    private val _themeMode = MutableStateFlow(getThemeMode())
    val themeMode: StateFlow<ThemeMode> = _themeMode.asStateFlow()

    fun isBlockHiddenNumbersEnabled(): Boolean =
        prefs.getBoolean(KEY_BLOCK_HIDDEN, true)

    fun setBlockHiddenNumbers(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_BLOCK_HIDDEN, enabled).apply()
        _blockHiddenNumbers.value = enabled
    }

    fun isNotifyOnBlockEnabled(): Boolean =
        prefs.getBoolean(KEY_NOTIFY_ON_BLOCK, true)

    fun setNotifyOnBlock(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_NOTIFY_ON_BLOCK, enabled).apply()
        _notifyOnBlock.value = enabled
    }

    fun isKeepInSystemCallLogEnabled(): Boolean =
        prefs.getBoolean(KEY_KEEP_SYSTEM_CALL_LOG, true)

    fun setKeepInSystemCallLog(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_KEEP_SYSTEM_CALL_LOG, enabled).apply()
        _keepInSystemCallLog.value = enabled
    }

    fun getThemeMode(): ThemeMode {
        val raw = prefs.getString(KEY_THEME_MODE, ThemeMode.SYSTEM.name)
        return runCatching { ThemeMode.valueOf(raw ?: ThemeMode.SYSTEM.name) }
            .getOrDefault(ThemeMode.SYSTEM)
    }

    fun setThemeMode(mode: ThemeMode) {
        prefs.edit().putString(KEY_THEME_MODE, mode.name).apply()
        _themeMode.value = mode
    }

    companion object {
        private const val PREFS_NAME = "escudo_chamadas_prefs"
        private const val KEY_BLOCK_HIDDEN = "block_hidden_numbers"
        private const val KEY_NOTIFY_ON_BLOCK = "notify_on_block"
        private const val KEY_KEEP_SYSTEM_CALL_LOG = "keep_in_system_call_log"
        private const val KEY_THEME_MODE = "theme_mode"
    }
}
`,
  },
  {
    id: 'phone-number-utils',
    name: 'PhoneNumberUtils.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/data/PhoneNumberUtils.kt',
    category: 'data',
    language: 'kotlin',
    summary: 'Normalização de números e correspondência exata ou por prefixo (E.164, 00xx e formato nacional).',
    content: `package pt.antifraude.chamadas.data

import pt.antifraude.chamadas.data.model.BlockedRule

object PhoneNumberUtils {

    /**
     * Remove espaços, hífens e parênteses, convertendo prefixo "00" internacional em "+".
     */
    fun normalize(raw: String): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return ""

        val cleaned = buildString(trimmed.length) {
            trimmed.forEachIndexed { index, ch ->
                when {
                    ch.isDigit() -> append(ch)
                    ch == '+' && index == 0 -> append(ch)
                }
            }
        }

        return if (cleaned.startsWith("00") && cleaned.length > 2) {
            "+" + cleaned.substring(2)
        } else {
            cleaned
        }
    }

    /**
     * Avalia se um número normalizado corresponde a uma regra NUMBER ou PREFIX.
     */
    fun matchesRule(incomingNormalized: String, rule: BlockedRule): Boolean {
        val ruleNormalized = normalize(rule.value)
        if (incomingNormalized.isEmpty() || ruleNormalized.isEmpty()) return false

        val incomingDigits = incomingNormalized.removePrefix("+")
        val ruleDigits = ruleNormalized.removePrefix("+")

        return when (rule.type) {
            BlockedRule.TYPE_NUMBER -> {
                incomingNormalized == ruleNormalized ||
                    incomingDigits == ruleDigits ||
                    (ruleDigits.length >= 9 && incomingDigits.endsWith(ruleDigits)) ||
                    (incomingDigits.length >= 9 && ruleDigits.endsWith(incomingDigits))
            }

            BlockedRule.TYPE_PREFIX -> {
                incomingNormalized.startsWith(ruleNormalized) ||
                    incomingDigits.startsWith(ruleDigits)
            }

            else -> false
        }
    }
}
`,
  },
  {
    id: 'fraud-call-screening-service',
    name: 'FraudCallScreeningService.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/service/FraudCallScreeningService.kt',
    category: 'service',
    language: 'kotlin',
    summary: 'Motor principal CallScreeningService que intercepta, valida regras no Room em < 5s, bloqueia silenciosamente e regista no histórico.',
    content: `package pt.antifraude.chamadas.service

import android.telecom.Call
import android.telecom.CallScreeningService
import android.telecom.TelecomManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull
import pt.antifraude.chamadas.R
import pt.antifraude.chamadas.data.AppDatabase
import pt.antifraude.chamadas.data.PhoneNumberUtils
import pt.antifraude.chamadas.data.PreferencesManager
import pt.antifraude.chamadas.data.model.BlockedCallLog
import pt.antifraude.chamadas.data.model.BlockedRule

class FraudCallScreeningService : CallScreeningService() {

    private data class ScreeningDecision(
        val shouldBlock: Boolean,
        val displayNumber: String,
        val reason: String
    )

    override fun onScreenCall(callDetails: Call.Details) {
        // Apenas filtramos chamadas recebidas (incoming)
        if (callDetails.callDirection != Call.Details.DIRECTION_INCOMING) {
            respondToCall(callDetails, CallResponse.Builder().build())
            return
        }

        val prefs = PreferencesManager(applicationContext)
        val rawNumber = callDetails.handle?.schemeSpecificPart?.trim().orEmpty()
        val presentation = callDetails.callerNumberPresentation

        val isPrivateOrHidden = rawNumber.isEmpty() ||
            presentation == TelecomManager.PRESENTATION_RESTRICTED ||
            presentation == TelecomManager.PRESENTATION_UNKNOWN ||
            presentation == TelecomManager.PRESENTATION_PAYPHONE

        val decision = runBlocking(Dispatchers.IO) {
            // Limite estrito de 3,5 segundos para respeitar o teto oficial de 5s do Android
            withTimeoutOrNull(SCREENING_TIMEOUT_MS) {
                evaluateCall(
                    rawNumber = rawNumber,
                    isPrivateOrHidden = isPrivateOrHidden,
                    blockHiddenNumbers = prefs.isBlockHiddenNumbersEnabled()
                )
            } ?: ScreeningDecision(
                shouldBlock = false,
                displayNumber = rawNumber.ifEmpty { applicationContext.getString(R.string.private_number_display) },
                reason = ""
            )
        }

        if (decision.shouldBlock) {
            val skipCallLog = !prefs.isKeepInSystemCallLogEnabled()
            val response = CallResponse.Builder()
                .setDisallowCall(true)
                .setRejectCall(true)
                .setSilenceCall(true)
                .setSkipCallLog(skipCallLog)
                .setSkipNotification(true)
                .build()

            respondToCall(callDetails, response)

            // Regista o bloqueio no Room e notifica se configurado
            runBlocking(Dispatchers.IO) {
                withTimeoutOrNull(1_000L) {
                    AppDatabase.getInstance(applicationContext)
                        .fraudDao()
                        .insertLog(
                            BlockedCallLog(
                                phoneNumber = decision.displayNumber,
                                reason = decision.reason,
                                timestamp = System.currentTimeMillis()
                            )
                        )
                }
            }

            if (prefs.isNotifyOnBlockEnabled()) {
                NotificationHelper.showBlockedCallNotification(
                    context = applicationContext,
                    phoneNumber = decision.displayNumber,
                    reason = decision.reason
                )
            }
        } else {
            respondToCall(callDetails, CallResponse.Builder().build())
        }
    }

    private suspend fun evaluateCall(
        rawNumber: String,
        isPrivateOrHidden: Boolean,
        blockHiddenNumbers: Boolean
    ): ScreeningDecision {
        // 1. Verificar número privado / oculto
        if (isPrivateOrHidden) {
            val privateLabel = applicationContext.getString(R.string.private_number_display)
            return if (blockHiddenNumbers) {
                ScreeningDecision(
                    shouldBlock = true,
                    displayNumber = privateLabel,
                    reason = applicationContext.getString(R.string.reason_hidden_number)
                )
            } else {
                ScreeningDecision(
                    shouldBlock = false,
                    displayNumber = privateLabel,
                    reason = ""
                )
            }
        }

        val normalizedIncoming = PhoneNumberUtils.normalize(rawNumber)
        val rules = AppDatabase.getInstance(applicationContext)
            .fraudDao()
            .getAllRulesSync()

        // 2. Prioridade para correspondência exata de número
        val exactMatch = rules.firstOrNull { rule ->
            rule.type == BlockedRule.TYPE_NUMBER &&
                PhoneNumberUtils.matchesRule(normalizedIncoming, rule)
        }
        if (exactMatch != null) {
            val detail = exactMatch.label.ifBlank {
                applicationContext.getString(R.string.default_label_number)
            }
            return ScreeningDecision(
                shouldBlock = true,
                displayNumber = rawNumber,
                reason = applicationContext.getString(R.string.reason_blacklist_format, detail)
            )
        }

        // 3. Correspondência por prefixo (prefixos mais longos primeiro para maior precisão)
        val prefixMatch = rules
            .asSequence()
            .filter { it.type == BlockedRule.TYPE_PREFIX }
            .sortedByDescending { PhoneNumberUtils.normalize(it.value).length }
            .firstOrNull { rule -> PhoneNumberUtils.matchesRule(normalizedIncoming, rule) }

        if (prefixMatch != null) {
            val detail = prefixMatch.label.ifBlank {
                applicationContext.getString(R.string.default_label_prefix)
            }
            return ScreeningDecision(
                shouldBlock = true,
                displayNumber = rawNumber,
                reason = applicationContext.getString(
                    R.string.reason_prefix_format,
                    prefixMatch.value,
                    detail
                )
            )
        }

        return ScreeningDecision(
            shouldBlock = false,
            displayNumber = rawNumber,
            reason = ""
        )
    }

    companion object {
        private const val SCREENING_TIMEOUT_MS = 3_500L
    }
}
`,
  },
  {
    id: 'notification-helper',
    name: 'NotificationHelper.kt',
    path: 'app/src/main/java/pt/antifraude/chamadas/service/NotificationHelper.kt',
    category: 'service',
    language: 'kotlin',
    summary: 'Cria o canal de notificações e apresenta alertas discretos respeitando POST_NOTIFICATIONS no Android 13+.',
    content: `package pt.antifraude.chamadas.service

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import pt.antifraude.chamadas.MainActivity
import pt.antifraude.chamadas.R

object NotificationHelper {

    private const val CHANNEL_ID = "escudo_chamadas_blocked_channel"

    fun ensureChannelCreated(context: Context) {
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return

        val channel = NotificationChannel(
            CHANNEL_ID,
            context.getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = context.getString(R.string.notification_channel_desc)
            enableVibration(false)
            setShowBadge(true)
        }
        manager.createNotificationChannel(channel)
    }

    fun showBlockedCallNotification(
        context: Context,
        phoneNumber: String,
        reason: String
    ) {
        ensureChannelCreated(context)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return
        }

        val openAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_lock)
            .setContentTitle(context.getString(R.string.notif_blocked_title))
            .setContentText("$phoneNumber · $reason")
            .setStyle(
                NotificationCompat.BigTextStyle()
                    .bigText(context.getString(R.string.notif_blocked_big_text, phoneNumber, reason))
            )
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STATUS)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        val notificationId = (System.currentTimeMillis() and 0x7FFFFFFF).toInt()
        try {
            NotificationManagerCompat.from(context).notify(notificationId, notification)
        } catch (_: SecurityException) {
            // Ignora de forma segura caso o utilizador revogue a permissão em tempo de execução
        }
    }
}
`,
  },
];
