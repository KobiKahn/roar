export const languageOptions = [
  { label: 'English', value: 'english' },
  { label: 'Hebrew', value: 'hebrew' },
  { label: 'Spanish', value: 'spanish' },
  { label: 'French', value: 'french' },
  { label: 'German', value: 'german' },
  { label: 'Russian', value: 'russian' },
  { label: 'Portuguese', value: 'portuguese' },
  { label: 'Italian', value: 'italian' },
  { label: 'Japanese', value: 'japanese' },
  { label: 'Korean', value: 'korean' },
  { label: 'Hindi', value: 'hindi' },
];

export const languageLabels = languageOptions.reduce((labels, language) => ({
  ...labels,
  [language.value]: language.label,
}), {});

export const translations = {
  english: {
    quoteLabel: 'Quote to read',
    exercisePromptPrefix: 'Voice Prompt',
    dailyTip: 'Daily tip',
    trainingLength: 'Training length',
    exercisesToday: 'Exercises today',
    xpAvailable: 'XP available',
  },
  hebrew: {
    quoteLabel: 'ציטוט לקריאה',
    exercisePromptPrefix: 'תרגול קול',
    dailyTip: 'טיפ יומי',
    trainingLength: 'משך אימון',
    exercisesToday: 'תרגילים היום',
    xpAvailable: 'XP זמין',
  },
  spanish: {
    quoteLabel: 'Frase para leer',
    exercisePromptPrefix: 'Práctica de voz',
    dailyTip: 'Consejo diario',
    trainingLength: 'Duración',
    exercisesToday: 'Ejercicios hoy',
    xpAvailable: 'XP disponible',
  },
  french: {
    quoteLabel: 'Citation à lire',
    exercisePromptPrefix: 'Exercice vocal',
    dailyTip: 'Conseil du jour',
    trainingLength: 'Durée',
    exercisesToday: 'Exercices du jour',
    xpAvailable: 'XP disponible',
  },
  german: {
    quoteLabel: 'Zitat zum Lesen',
    exercisePromptPrefix: 'Stimmübung',
    dailyTip: 'Täglicher Tipp',
    trainingLength: 'Trainingsdauer',
    exercisesToday: 'Übungen heute',
    xpAvailable: 'Verfügbare XP',
  },
  russian: {
    quoteLabel: 'Фраза для чтения',
    exercisePromptPrefix: 'Голосовая практика',
    dailyTip: 'Совет дня',
    trainingLength: 'Длительность',
    exercisesToday: 'Упражнения сегодня',
    xpAvailable: 'Доступный XP',
  },
  portuguese: {
    quoteLabel: 'Frase para ler',
    exercisePromptPrefix: 'Prática vocal',
    dailyTip: 'Dica diária',
    trainingLength: 'Duração',
    exercisesToday: 'Exercícios hoje',
    xpAvailable: 'XP disponível',
  },
  italian: {
    quoteLabel: 'Frase da leggere',
    exercisePromptPrefix: 'Pratica vocale',
    dailyTip: 'Consiglio del giorno',
    trainingLength: 'Durata',
    exercisesToday: 'Esercizi oggi',
    xpAvailable: 'XP disponibile',
  },
  japanese: {
    quoteLabel: '読むフレーズ',
    exercisePromptPrefix: '声の練習',
    dailyTip: '今日のヒント',
    trainingLength: 'トレーニング時間',
    exercisesToday: '今日の練習数',
    xpAvailable: '獲得XP',
  },
  korean: {
    quoteLabel: '읽을 문장',
    exercisePromptPrefix: '음성 연습',
    dailyTip: '오늘의 팁',
    trainingLength: '훈련 시간',
    exercisesToday: '오늘의 운동',
    xpAvailable: '획득 XP',
  },
  hindi: {
    quoteLabel: 'पढ़ने के लिए वाक्य',
    exercisePromptPrefix: 'आवाज़ अभ्यास',
    dailyTip: 'आज की सलाह',
    trainingLength: 'प्रशिक्षण समय',
    exercisesToday: 'आज के अभ्यास',
    xpAvailable: 'उपलब्ध XP',
  },
};

export function t(language, key) {
  return translations[language]?.[key] || translations.english[key] || key;
}

export function getLocalizedValue(value, language) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return value;
  }

  return value[language] || value.english || Object.values(value)[0];
}

const localizedDailyTips = {
  hebrew: 'נשום נמוך לפני שאתה מדבר כדי שהמילה הראשונה תישמע יציבה ועמוקה יותר.',
  spanish: 'Respira bajo antes de hablar para que la primera palabra suene más estable y profunda.',
  french: 'Respire bas avant de parler pour que le premier mot paraisse plus stable et plus profond.',
  german: 'Atme tief, bevor du sprichst, damit das erste Wort stabiler und tiefer klingt.',
  russian: 'Дыши низко перед речью, чтобы первое слово звучало глубже и устойчивее.',
  portuguese: 'Respire baixo antes de falar para que a primeira palavra soe mais estável e profunda.',
  italian: 'Respira in basso prima di parlare così la prima parola suona più stabile e profonda.',
  japanese: '話す前に低く呼吸すると、最初の言葉がより安定して深く聞こえます。',
  korean: '말하기 전에 낮게 호흡하면 첫 단어가 더 안정적이고 깊게 들립니다.',
  hindi: 'बोलने से पहले गहरी सांस लें ताकि पहला शब्द अधिक स्थिर और गहरा लगे।',
};

export function getLocalizedDailyTip(englishTip, language) {
  return language === 'english' ? englishTip : localizedDailyTips[language] || englishTip;
}
