import JSZip from 'jszip';
import { DATA_AND_SERVICE_FILES } from './dataAndServiceFiles';
import { GRADLE_AND_MANIFEST_FILES } from './gradleAndManifestFiles';
import { ANDROID_LOCALIZATION_FILES } from './localizationFiles';
import { AndroidProjectFile } from './types';
import { VIEWMODEL_AND_UI_FILES } from './viewModelAndUiFiles';

export * from './types';

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  ...GRADLE_AND_MANIFEST_FILES,
  ...ANDROID_LOCALIZATION_FILES,
  ...DATA_AND_SERVICE_FILES,
  ...VIEWMODEL_AND_UI_FILES,
];

const README_CONTENT = `# Call Shield / Escudo Chamadas — Android (Kotlin)

Repository: https://github.com/x1-dotcom/CallShield

100% private, **Local-First / offline** Android call-blocking app built with **Kotlin**, **Jetpack Compose (Material 3)**, **Room (SQLite + KSP)**, and Android's official **\`CallScreeningService\`** API.

> Zero \`INTERNET\` permission declared. No tracking, no ads, no external servers — every rule and call log remains strictly on the user's device.

## Features
- **Background Call Screening (\`CallScreeningService\`)**: Silently rejects hidden/private numbers, exact blacklisted numbers, and suspicious international/telemarketing prefixes before the phone rings.
- **Local Room Database**: Reactive \`Flow\` queries with \`BlockedRule\` and \`BlockedCallLog\` entities.
- **Weekly Spam Peak Analytics**: Interactive Material 3 bar chart in the History screen showing spam call peaks by day of the week with tap-to-filter.
- **Automatic System Theme Sync**: Supports **System** (follows Android Dark/Light mode automatically), **Light**, and **Dark** themes.
- **Multi-Language Support (i18n)**: Built-in Android string resources for **English (default)**, **Portuguese (\`pt\`)**, **Spanish (\`es\`)**, **French (\`fr\`)**, and **German (\`de\`)**, plus Android 13+ per-app language support (\`locales_config.xml\`).

## Requirements
- Android Studio Ladybug (2024.2) or newer
- JDK 17 (bundled with Android Studio)
- Android SDK 35 (\`minSdk = 29\`, \`targetSdk = 35\`)

## Build & Run
1. Clone the repository (\`git clone https://github.com/x1-dotcom/CallShield.git\`) or unzip this archive and open the project folder in **Android Studio**.
2. Wait for **Gradle Sync** to download Compose BOM, Room, and KSP dependencies.
3. **Debug APK**: \`Build > Build Bundle(s) / APK(s) > Build APK(s)\` or run \`./gradlew assembleDebug\`.
   - Output: \`app/build/outputs/apk/debug/app-debug.apk\`
4. **Signed Release APK**: \`Build > Generate Signed App Bundle or APK > APK\`, create/select your \`.jks\` Keystore, and select the \`release\` build variant.

## Contributing Translations
To add a new language (for example, Italian \`it\`):
1. Copy \`app/src/main/res/values/strings.xml\` to \`app/src/main/res/values-it/strings.xml\`.
2. Translate all \`<string>\` and \`<string-array>\` entries.
3. Add \`<locale android:name="it" />\` to \`app/src/main/res/xml/locales_config.xml\`.
4. Open a Pull Request on https://github.com/x1-dotcom/CallShield!
`;

export async function downloadAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();
  const rootFolder = zip.folder('EscudoChamadas');
  if (!rootFolder) return;

  rootFolder.file('README.md', README_CONTENT);

  for (const file of ANDROID_PROJECT_FILES) {
    rootFolder.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'EscudoChamadas-Android-Kotlin.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
