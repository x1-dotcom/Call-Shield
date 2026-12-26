import { AndroidProjectFile } from './types';

export const GRADLE_AND_MANIFEST_FILES: AndroidProjectFile[] = [
  {
    id: 'settings-gradle',
    name: 'settings.gradle.kts',
    path: 'settings.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Repositórios Gradle e declaração do módulo :app.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "EscudoChamadas"
include(":app")
`,
  },
  {
    id: 'gradle-properties',
    name: 'gradle.properties',
    path: 'gradle.properties',
    category: 'gradle',
    language: 'properties',
    summary: 'Flags de compilação AndroidX, JVM e estilo oficial Kotlin.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    id: 'root-build-gradle',
    name: 'build.gradle.kts (Project)',
    path: 'build.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Plugins de topo: Android Gradle Plugin, Kotlin 2.0, Compose Compiler e KSP.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.28" apply false
}
`,
  },
  {
    id: 'app-build-gradle',
    name: 'app/build.gradle.kts (Module :app)',
    path: 'app/build.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    summary: 'Dependências Compose Material 3, Room + KSP, Navigation, ViewModel e Coroutines (minSdk 29, targetSdk 35).',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "pt.antifraude.chamadas"
    compileSdk = 35

    defaultConfig {
        applicationId = "pt.antifraude.chamadas"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // Core Android & Lifecycle
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")

    // Jetpack Compose BOM + Material 3
    val composeBom = platform("androidx.compose:compose-bom:2024.11.00")
    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Navigation Compose
    implementation("androidx.navigation:navigation-compose:2.8.4")

    // Room (SQLite Local) + KSP
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // Kotlin Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // Ferramentas de Preview em Debug
    debugImplementation("androidx.compose.ui:ui-tooling")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
`,
  },
  {
    id: 'proguard-rules',
    name: 'app/proguard-rules.pro',
    path: 'app/proguard-rules.pro',
    category: 'gradle',
    language: 'proguard',
    summary: 'Regras R8/ProGuard para preservar entidades Room e o CallScreeningService em builds de Release.',
    content: `# Preservar entidades Room e classes geradas
-keep class pt.antifraude.chamadas.data.model.** { *; }
-keep class pt.antifraude.chamadas.data.AppDatabase_Impl { *; }

# Preservar serviço de triagem de chamadas registado no AndroidManifest
-keep class pt.antifraude.chamadas.service.FraudCallScreeningService { *; }
`,
  },
  {
    id: 'android-manifest',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Permissões mínimas (sem INTERNET), registo da MainActivity e do serviço FraudCallScreeningService.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!--
        Privacidade 100% Local-First:
        A aplicação NÃO declara android.permission.INTERNET.
        Nenhum número, regra ou registo sai do dispositivo.
    -->

    <!-- Necessária no Android 13+ (API 33+) para alertas discretos de chamadas bloqueadas -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="false"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="false"
        android:icon="@android:drawable/ic_lock_lock"
        android:label="@string/app_name"
        android:localeConfig="@xml/locales_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.EscudoChamadas"
        tools:targetApi="35">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.EscudoChamadas">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Motor oficial Android de triagem de chamadas em segundo plano -->
        <service
            android:name=".service.FraudCallScreeningService"
            android:exported="true"
            android:permission="android.permission.BIND_SCREENING_SERVICE">
            <intent-filter>
                <action android:name="android.telecom.CallScreeningService" />
            </intent-filter>
        </service>

    </application>

</manifest>
`,
  },
  {
    id: 'themes-xml',
    name: 'res/values/themes.xml',
    path: 'app/src/main/res/values/themes.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Tema base da janela Android compatível com Jetpack Compose Edge-to-Edge.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.EscudoChamadas" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
  },
  {
    id: 'data-extraction-rules',
    name: 'res/xml/data_extraction_rules.xml',
    path: 'app/src/main/res/xml/data_extraction_rules.xml',
    category: 'manifest',
    language: 'xml',
    summary: 'Regras de privacidade Android 12+ que impedem backup na cloud da base de dados local.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="database" path="." />
        <exclude domain="sharedpref" path="." />
    </cloud-backup>
    <device-transfer>
        <exclude domain="database" path="." />
        <exclude domain="sharedpref" path="." />
    </device-transfer>
</data-extraction-rules>
`,
  },
];
