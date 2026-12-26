export type AndroidFileCategory =
  | 'gradle'
  | 'manifest'
  | 'data'
  | 'service'
  | 'viewmodel'
  | 'ui'
  | 'activity';

export type CodeLanguage = 'kotlin' | 'xml' | 'properties' | 'proguard';

export interface AndroidProjectFile {
  id: string;
  name: string;
  path: string;
  category: AndroidFileCategory;
  language: CodeLanguage;
  summary: string;
  content: string;
}

export const CATEGORY_LABELS: Record<AndroidFileCategory, string> = {
  gradle: '1. Gradle e Configuração',
  manifest: '2. Manifest e Recursos',
  data: '3. Camada de Dados (Room)',
  service: '4. Serviço de Triagem',
  viewmodel: '5. ViewModel (MVVM)',
  ui: '6. UI Jetpack Compose',
  activity: '7. MainActivity',
};

export const CATEGORY_ORDER: AndroidFileCategory[] = [
  'gradle',
  'manifest',
  'data',
  'service',
  'viewmodel',
  'ui',
  'activity',
];
