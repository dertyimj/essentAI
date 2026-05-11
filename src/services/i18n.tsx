import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'ru';

interface Translations {
  [key: string]: {
    en: string;
    ru: string;
  };
}

export const translations: Translations = {
  // Layout
  start: { en: 'Start', ru: 'Старт' },
  shop: { en: 'Shop', ru: 'Магазин' },
  profile: { en: 'Profile', ru: 'Профиль' },
  essentai: { en: 'ESSENTAI', ru: 'ESSENTAI' },
  
  // Start Screen
  uploadTitle: { en: 'Upload.', ru: 'Загружай.' },
  transformTitle: { en: 'Transform everything.', ru: 'Трансформируй всё.' },
  heroDesc: { en: 'Drop your raw intelligence here. We’ll refine the noise into signal.', ru: 'Загрузи свои данные сюда. Мы превратим шум в чистый сигнал.' },
  centralIntake: { en: 'Central Intake', ru: 'Центральный прием' },
  projectCanvas: { en: 'Project Canvas', ru: 'Холст проекта' },
  dropFiles: { en: 'Drop files or click to browse', ru: 'Перетащите файлы или нажмите для выбора' },
  maxSize: { en: 'Max 500MB • PDF, TXT, MD', ru: 'Макс 500МБ • PDF, TXT, MD' },
  systemReady: { en: 'System Ready: Waiting for input', ru: 'Система готова: Ожидание ввода' },
  automations: { en: 'Automations', ru: 'Автоматизация' },
  activeWorkflows: { en: '3 active workflows ready to process your next upload.', ru: '3 активных процесса готовы к обработке.' },
  viewRules: { en: 'View Rules', ru: 'Правила' },
  storage: { en: 'Storage', ru: 'Хранилище' },
  of: { en: 'of', ru: 'из' },
  recentRefinements: { en: 'Recent Refinements', ru: 'Недавние обработки' },
  refined: { en: 'Refined', ru: 'Обработано' },
  ago: { en: 'ago', ru: 'назад' },
  justNow: { en: 'Just now', ru: 'Только что' },
  
  // Shop Screen
  membership: { en: 'Membership', ru: 'Подписка' },
  elevateTitle: { en: 'Elevate your digital intelligence.', ru: 'Повысь свой цифровой интеллект.' },
  
  freemium: { en: 'Freemium', ru: 'Freemium' },
  freemiumDesc: { en: 'Basic access', ru: 'Базовый доступ' },
  freemiumPrice: { en: '0 ₽', ru: '0 ₽' },
  freemiumPriceSub: { en: 'Free', ru: 'Бесплатно' },
  freemiumF1: { en: '3-5 processes per month', ru: '3-5 обработок в месяц' },
  freemiumF2: { en: 'Basic maps and cards', ru: 'Базовые карты и карточки' },
  freemiumF3: { en: 'Storage up to 50 files', ru: 'Хранилище до 50 файлов' },

  premium: { en: 'Subscription', ru: 'Подписка' },
  premiumDesc: { en: 'Premium', ru: 'Premium' },
  premiumPrice: { en: '299-399 ₽', ru: '299-399 ₽' },
  premiumPriceSub: { en: '/mo', ru: '/мес' },
  premiumF1: { en: 'Unlimited processing', ru: 'Безлимит обработок' },
  premiumF2: { en: 'Audio formats for listening', ru: 'Аудио-форматы для прослушивания' },
  premiumF3: { en: 'Extended storage (unlimited)', ru: 'Расширенное хранилище неограниченно' },
  premiumF4: { en: 'Priority support 24/7', ru: 'Приоритетная поддержка 24/7' },

  b2b: { en: 'B2B', ru: 'B2B' },
  b2bDesc: { en: 'Corporate', ru: 'Корпоративный' },
  b2bPrice: { en: 'Custom', ru: 'Индивид.' },
  b2bPriceSub: { en: 'Price on request', ru: 'Цена по запросу' },
  b2bF1: { en: 'Online schools (API integration)', ru: 'Онлайн-школы интеграция API' },
  b2bF2: { en: 'Tutors (group licenses)', ru: 'Репетиторы групповые лицензии' },
  b2bF3: { en: 'Universities (campus solutions)', ru: 'Университеты campus-решения' },

  popular: { en: 'Main', ru: 'Основной' },
  select: { en: 'Select', ru: 'Выбрать' },
  current: { en: 'Current', ru: 'Текущая' },
  
  // Profile Screen
  seniorArchitect: { en: 'Senior Cognitive Architect', ru: 'Старший когнитивный архитектор' },
  expertiseTier: { en: 'Expertise Tier', ru: 'Уровень экспертизы' },
  globalRank: { en: 'Global Rank', ru: 'Мировой рейтинг' },
  knowledgeRetained: { en: 'Knowledge Retained', ru: 'Усвоенные знания' },
  cardsStudied: { en: 'Cards Studied', ru: 'Изучено карточек' },
  monthlyGoal: { en: 'Monthly Goal', ru: 'Цель на месяц' },
  neuralConnections: { en: 'Neural Connections', ru: 'Нейронные связи' },
  mindMapsCreated: { en: 'Mind Maps Created', ru: 'Создано интеллект-карт' },
  cognitiveLoad: { en: 'Cognitive Load', ru: 'Когнитивная нагрузка' },
  activityPulse: { en: 'Activity Pulse', ru: 'Пульс активности' },
  last30Days: { en: 'Last 30 Days', ru: 'Последние 30 дней' },
  deepWork: { en: 'Deep Work', ru: 'Глубокая работа' },
  avgDay: { en: 'Avg/Day', ru: 'В день' },
  milestonesReached: { en: 'Milestones reached', ru: 'Достигнутые вехи' },
  
  // Upload Modal
  uploadIntelligence: { en: 'Upload Intelligence', ru: 'Загрузить интеллект' },
  dragDrop: { en: 'Drag & drop your document here', ru: 'Перетащите документ сюда' },
  dropHere: { en: 'Drop the file here', ru: 'Бросьте файл здесь' },
  selectFromDevice: { en: 'Select from device', ru: 'Выбрать с устройства' },
  localStorage: { en: 'Local storage', ru: 'Локальное хранилище' },
  
  // Flashcards Screen
  backToCanvas: { en: 'Back to Canvas', ru: 'Назад к холсту' },
  backToMenu: { en: 'Back to Menu', ru: 'В меню' },
  intelligenceRefined: { en: 'Intelligence Refined', ru: 'Интеллект обработан' },
  exportFlashcards: { en: 'Export Cards', ru: 'Экспорт карточек' },
  deepAnalysis: { en: 'Deep Analysis', ru: 'Глубокий анализ' },
  refiningIntelligence: { en: 'Refining Intelligence', ru: 'Обработка интеллекта' },
  processing: { en: 'Processing', ru: 'Обработка' },
  flashcards: { en: 'Flashcards', ru: 'Флэш-карточки' },
  cardOf: { en: 'Card', ru: 'Карточка' },
  clickToFlip: { en: 'Click to flip', ru: 'Нажмите, чтобы перевернуть' },
  
  // Choice Screen
  chooseOutput: { en: 'Choose Output', ru: 'Выберите формат' },
  refinementPath: { en: 'Select your refinement path', ru: 'Выберите путь обработки' },
  flashcardsOption: { en: 'Flashcards', ru: 'Флэш-карточки' },
  flashcardsDesc: { en: 'Interactive cards for active recall and memorization.', ru: 'Интерактивные карточки для активного запоминания.' },
  mindMapOption: { en: 'Mind Map', ru: 'Интеллект-карта' },
  mindMapDesc: { en: 'Visual structure of core themes and nodes.', ru: 'Визуальная структура основных тем.' },
  generate: { en: 'Generate', ru: 'Сгенерировать' },

  // Chat Screen
  chatWithMrmaks: { en: 'Chat with mrmaks', ru: 'Чат с mrmaks' },
  mrmaksGreeting: { en: 'Hello! I am mrmaks. How can I help you with this intelligence?', ru: 'Привет! Я mrmaks. Чем я могу помочь вам с этим материалом?' },
  typeMessage: { en: 'Type your message...', ru: 'Введите сообщение...' },
  send: { en: 'Send', ru: 'Отправить' },
  chatTitle: { en: 'Cognitive Assistant', ru: 'Когнитивный ассистент' },
  agentName: { en: 'mrmaks', ru: 'mrmaks' },

  // Mind Map
  visualIntelligence: { en: 'Visual Intelligence', ru: 'Визуальный интеллект' },
  coreConcept: { en: 'Core Concept', ru: 'Центральная идея' },
  nodes: { en: 'Nodes', ru: 'Узлы' },
  exportMap: { en: 'Export Map', ru: 'Экспорт карты' },
  
  // Settings
  settings: { en: 'Settings', ru: 'Настройки' },
  language: { en: 'Language', ru: 'Язык' },
  appVersion: { en: 'App Version', ru: 'Версия приложения' },
  close: { en: 'Close', ru: 'Закрыть' },
  english: { en: 'English', ru: 'English' },
  russian: { en: 'Russian', ru: 'Русский' },

  // Auth and Onboarding
  loginToAccess: { en: 'Access Restricted', ru: 'Доступ ограничен' },
  loginDesc: { en: 'Please log in to your account to unlock essentAI functionality.', ru: 'Пожалуйста, войдите в свой аккаунт, чтобы получить доступ к функциям essentAI.' },
  loginGoogle: { en: 'Log In with Google', ru: 'Войти через Google' },
  welcomeOnboard: { en: 'Welcome to essentAI', ru: 'Добро пожаловать в essentAI' },
  setupProfileDesc: { en: 'Let\'s set up your profile to personalize your experience.', ru: 'Давайте настроим ваш профиль, чтобы персонализировать ваш опыт.' },
  editProfile: { en: 'Edit Profile', ru: 'Управление профилем' },
  editProfileDesc: { en: 'Update your personal intelligence profile.', ru: 'Обновите свой личный когнитивный профиль.' },
  nicknameLabel: { en: 'Nickname', ru: 'Никнейм' },
  nicknamePlaceholder: { en: 'e.g. mrmaks', ru: 'например: mrmaks' },
  educationLabel: { en: 'Class / University Year', ru: 'Курс / Класс' },
  educationPlaceholder: { en: 'e.g. 11 Grade, 2nd Year CS', ru: 'например: 11 класс, 2 курс ВШЭ' },
  saveProfile: { en: 'Complete Setup', ru: 'Завершить настройку' },
  updateProfile: { en: 'Save Changes', ru: 'Сохранить изменения' },
  changePhoto: { en: 'Change', ru: 'Изменить фотку' },
  authNeededProfile: { en: 'Log in to view your metrics', ru: 'Войдите, чтобы увидеть статистику' },
  loginButton: { en: 'Log In', ru: 'Войти' },
  logout: { en: 'Log Out', ru: 'Выйти' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('essentai-lang');
      return (saved === 'en' || saved === 'ru') ? (saved as Language) : 'ru';
    } catch (e) {
      return 'ru';
    }
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem('essentai-lang', lang);
    } catch (e) {
      console.warn("Failed to save language to localStorage");
    }
  };

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
