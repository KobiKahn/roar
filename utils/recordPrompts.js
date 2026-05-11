import quotes from '../data/quotes.json';

const localizedRecordingPrompts = {
  hebrew: [
    'קול רגוע מתחיל בנשימה יציבה. דבר לאט, שמור על לסת רפויה, ותן לכל משפט להסתיים בביטחון.',
    'נוכחות נבנית דרך שליטה. קח נשימה נמוכה, השאר את הכתפיים רגועות, ודבר כאילו יש לך זמן.',
    'קול עמוק לא נוצר מכוח, אלא מרוגע. האט את הקצב ותן למילים לנחות בצורה ברורה.',
  ],
  spanish: [
    'Una voz calmada empieza con una respiración estable. Habla despacio, relaja la mandíbula y deja que cada frase termine con seguridad.',
    'La presencia se construye con control. Respira bajo, mantén los hombros relajados y habla como si tuvieras tiempo.',
    'Una voz profunda no nace de la fuerza, sino de la calma. Reduce el ritmo y deja que las palabras lleguen con claridad.',
  ],
  french: [
    'Une voix calme commence par une respiration stable. Parle lentement, détends la mâchoire et termine chaque phrase avec assurance.',
    'La présence se construit par le contrôle. Respire bas, garde les épaules détendues et parle comme si tu avais le temps.',
    'Une voix profonde ne vient pas de la force, mais du calme. Ralentis le rythme et laisse les mots arriver clairement.',
  ],
  german: [
    'Eine ruhige Stimme beginnt mit stabiler Atmung. Sprich langsam, entspanne den Kiefer und beende jeden Satz mit Sicherheit.',
    'Präsenz entsteht durch Kontrolle. Atme tief, halte die Schultern locker und sprich, als hättest du Zeit.',
    'Eine tiefe Stimme entsteht nicht durch Kraft, sondern durch Ruhe. Verlangsame dein Tempo und lass die Worte klar landen.',
  ],
  russian: [
    'Спокойный голос начинается с ровного дыхания. Говори медленно, расслабь челюсть и заканчивай каждую фразу уверенно.',
    'Присутствие строится через контроль. Дыши низко, держи плечи расслабленными и говори так, будто у тебя есть время.',
    'Глубокий голос рождается не из силы, а из спокойствия. Замедли темп и дай словам прозвучать ясно.',
  ],
  portuguese: [
    'Uma voz calma começa com respiração estável. Fale devagar, relaxe a mandíbula e termine cada frase com segurança.',
    'Presença é construída com controle. Respire baixo, mantenha os ombros relaxados e fale como se tivesse tempo.',
    'Uma voz profunda não nasce da força, mas da calma. Diminua o ritmo e deixe as palavras chegarem com clareza.',
  ],
  italian: [
    'Una voce calma inizia da un respiro stabile. Parla lentamente, rilassa la mandibola e termina ogni frase con sicurezza.',
    'La presenza si costruisce con il controllo. Respira in basso, tieni le spalle rilassate e parla come se avessi tempo.',
    'Una voce profonda non nasce dalla forza, ma dalla calma. Rallenta il ritmo e lascia arrivare le parole con chiarezza.',
  ],
  japanese: [
    '落ち着いた声は安定した呼吸から始まります。ゆっくり話し、あごをゆるめ、すべての文を自信を持って終えてください。',
    '存在感はコントロールで作られます。低く呼吸し、肩の力を抜き、時間があるように話してください。',
    '深い声は力ではなく落ち着きから生まれます。ペースを落とし、言葉をはっきり届けてください。',
  ],
  korean: [
    '차분한 목소리는 안정된 호흡에서 시작됩니다. 천천히 말하고 턱을 이완하며 각 문장을 자신 있게 끝내세요.',
    '존재감은 통제에서 만들어집니다. 낮게 호흡하고 어깨를 편안히 두며 시간이 있는 사람처럼 말하세요.',
    '깊은 목소리는 힘이 아니라 침착함에서 나옵니다. 속도를 낮추고 단어가 명확하게 전달되게 하세요.',
  ],
  hindi: [
    'शांत आवाज़ स्थिर सांस से शुरू होती है। धीरे बोलें, जबड़े को आराम दें, और हर वाक्य को आत्मविश्वास से समाप्त करें।',
    'उपस्थिति नियंत्रण से बनती है। गहरी सांस लें, कंधों को आराम दें, और ऐसे बोलें जैसे आपके पास समय है।',
    'गहरी आवाज़ ताकत से नहीं, शांति से आती है। गति धीमी करें और शब्दों को साफ़ उतरने दें।',
  ],
};

function getStableIndex(value = '', length = 1) {
  const seed = value.split('').reduce((total, character) => total + character.charCodeAt(0), 0);

  return seed % length;
}

export function getRandomBaseQuote() {
  if (!Array.isArray(quotes) || quotes.length === 0) {
    return 'Speak slowly and with control.';
  }

  return quotes[Math.floor(Math.random() * quotes.length)] || quotes[0];
}

export function getLocalizedRecordingQuote(baseQuote, language = 'english') {
  if (language === 'english') {
    return baseQuote;
  }

  const prompts = localizedRecordingPrompts[language];

  if (!prompts?.length) {
    return baseQuote;
  }

  return `${prompts[getStableIndex(baseQuote, prompts.length)]}\n- Roar`;
}

export function splitQuoteAndAuthor(quote) {
  const [quoteText, ...authorLines] = quote.split('\n');

  return {
    quoteText,
    author: authorLines.join('\n'),
  };
}
