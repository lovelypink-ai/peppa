export interface ConversationQuestion {
  id: string;
  indexLabel: string;
  type: 'name' | 'routine';
  phrase: string;
  answerVerb: string;
  prompt: string;
  zhPrompt: string;
  period: 'Greeting' | 'Morning' | 'Afternoon' | 'Evening';
  sampleTime: string;
  sampleAnswer: string;
  acceptedVerbs: string[];
}

export const CONVERSATION_QUESTIONS: ConversationQuestion[] = [
  {
    id: 'name',
    indexLabel: '01',
    type: 'name',
    phrase: 'Your Name',
    answerVerb: 'My name is',
    prompt: "What's your name?",
    zhPrompt: '你叫什麼名字？',
    period: 'Greeting',
    sampleTime: 'Amy',
    sampleAnswer: 'My name is Amy.',
    acceptedVerbs: [],
  },
  {
    id: 'get-up',
    indexLabel: '02',
    type: 'routine',
    phrase: 'get up',
    answerVerb: 'get up',
    prompt: 'What time do you get up?',
    zhPrompt: '你幾點起床？',
    period: 'Morning',
    sampleTime: '7 o\'clock',
    sampleAnswer: 'I get up at 7 o\'clock.',
    acceptedVerbs: ['get up', 'gets up', 'got up', 'getup', 'wake up', 'wakes up', 'woke up'],
  },
  {
    id: 'go-to-school',
    indexLabel: '03',
    type: 'routine',
    phrase: 'go to school',
    answerVerb: 'go to school',
    prompt: 'What time do you go to school?',
    zhPrompt: '你幾點去上學？',
    period: 'Morning',
    sampleTime: '7:30',
    sampleAnswer: 'I go to school at 7:30.',
    acceptedVerbs: ['go to school', 'goes to school', 'went to school', 'go to the school', 'go school'],
  },
  {
    id: 'have-lunch',
    indexLabel: '04',
    type: 'routine',
    phrase: 'have lunch',
    answerVerb: 'have lunch',
    prompt: 'What time do you have lunch?',
    zhPrompt: '你幾點吃午餐？',
    period: 'Afternoon',
    sampleTime: '12 o\'clock',
    sampleAnswer: 'I have lunch at 12 o\'clock.',
    acceptedVerbs: ['have lunch', 'has lunch', 'had lunch', 'eat lunch', 'eats lunch', 'ate lunch'],
  },
  {
    id: 'go-home',
    indexLabel: '05',
    type: 'routine',
    phrase: 'go home',
    answerVerb: 'go home',
    prompt: 'What time do you go home?',
    zhPrompt: '你幾點回家？',
    period: 'Afternoon',
    sampleTime: '4 o\'clock',
    sampleAnswer: 'I go home at 4 o\'clock.',
    acceptedVerbs: ['go home', 'goes home', 'went home', 'get home', 'come home', 'back home'],
  },
  {
    id: 'do-your-homework',
    indexLabel: '06',
    type: 'routine',
    phrase: 'do your homework',
    answerVerb: 'do my homework',
    prompt: 'What time do you do your homework?',
    zhPrompt: '你幾點寫功課？',
    period: 'Evening',
    sampleTime: '5:30',
    sampleAnswer: 'I do my homework at 5:30.',
    acceptedVerbs: [
      'do my homework',
      'do homework',
      'do your homework',
      'does homework',
      'did my homework',
      'my homework',
      'homework',
    ],
  },
  {
    id: 'take-a-shower',
    indexLabel: '07',
    type: 'routine',
    phrase: 'take a shower',
    answerVerb: 'take a shower',
    prompt: 'What time do you take a shower?',
    zhPrompt: '你幾點洗澡？',
    period: 'Evening',
    sampleTime: '8 o\'clock',
    sampleAnswer: 'I take a shower at 8 o\'clock.',
    acceptedVerbs: [
      'take a shower',
      'takes a shower',
      'took a shower',
      'take shower',
      'have a shower',
      'take a bath',
      'shower',
    ],
  },
  {
    id: 'go-to-bed',
    indexLabel: '08',
    type: 'routine',
    phrase: 'go to bed',
    answerVerb: 'go to bed',
    prompt: 'What time do you go to bed?',
    zhPrompt: '你幾點上床睡覺？',
    period: 'Evening',
    sampleTime: '9:30',
    sampleAnswer: 'I go to bed at 9:30.',
    acceptedVerbs: ['go to bed', 'goes to bed', 'went to bed', 'go to sleep', 'to bed', 'sleep'],
  },
];

export interface ValidationResult {
  isCorrect: boolean;
  extractedName?: string;
  feedbackEn: string;
  feedbackZh: string;
}

const NUMBER_WORDS_REGEX =
  /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|noon|midnight)\b/i;

const DIGIT_TIME_REGEX = /\b([01]?\d|2[0-3])(:[0-5]\d|\.[0-5]\d|[0-5]\d)?\b/;

const TIME_MARKER_REGEX =
  /\b(o'clock|oclock|o clock|a\.m\.|p\.m\.|am|pm|half past|quarter past|quarter to|in the morning|in the afternoon|in the evening|at night)\b/i;

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?'"’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasTimeExpression(rawInput: string): boolean {
  const cleaned = rawInput.trim();
  if (!cleaned) return false;
  if (DIGIT_TIME_REGEX.test(cleaned)) return true;
  if (NUMBER_WORDS_REGEX.test(cleaned)) return true;
  if (TIME_MARKER_REGEX.test(cleaned)) return true;
  return false;
}

function matchesQuestionVerb(normalized: string, q: ConversationQuestion): boolean {
  return q.acceptedVerbs.some((verb) => normalized.includes(verb.toLowerCase()));
}

function extractStudentName(raw: string): string | null {
  const trimmed = raw.trim().replace(/[.!?]+$/, '').trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower.includes('what is your name') ||
    lower.includes("what's your name") ||
    lower === 'yes' ||
    lower === 'no' ||
    lower === 'hello' ||
    lower === 'hi'
  ) {
    return null;
  }

  const patterns = [
    /^(?:hi|hello|hey)?[\s,]*(?:my name is|my name's|i am|i'm|im|this is|call me)\s+(.+)$/i,
    /^(?:name is)\s+(.+)$/i,
  ];

  let candidate = trimmed;
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      candidate = match[1].trim();
      break;
    }
  }

  candidate = candidate.replace(/^[^a-zA-Z0-9\u4e00-\u9fff]+|[^a-zA-Z0-9\u4e00-\u9fff]+$/g, '');
  if (!candidate || candidate.length > 40) return null;

  return candidate
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function validateStudentAnswer(
  question: ConversationQuestion,
  rawAnswer: string,
  requireFullSentence: boolean
): ValidationResult {
  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      feedbackEn: 'Please speak into the microphone or type your answer first!',
      feedbackZh: '請先用麥克風說出答案，或直接輸入英文句子！',
    };
  }

  if (question.type === 'name') {
    const extracted = extractStudentName(trimmed);
    if (!extracted) {
      return {
        isCorrect: false,
        feedbackEn: 'Tell me your name! Try saying: "My name is Amy."',
        feedbackZh: '請告訴佩佩豬你的名字，例如："My name is Amy."',
      };
    }

    return {
      isCorrect: true,
      extractedName: extracted,
      feedbackEn: `Nice to meet you, ${extracted}! Let's talk about your day.`,
      feedbackZh: `很高興認識你，${extracted}！我們來聊聊你每天的作息吧！`,
    };
  }

  const normalized = normalizeText(trimmed);

  // Check if student repeated Peppa's question
  if (normalized.startsWith('what time do you') || normalized.includes('what time do you')) {
    return {
      isCorrect: false,
      feedbackEn: `That is my question! Answer with: "${question.sampleAnswer}"`,
      feedbackZh: `這是佩佩豬的問題喔！請回答：${question.sampleAnswer}`,
    };
  }

  const matchedCurrentVerb = matchesQuestionVerb(normalized, question);

  // Check if student used a DIFFERENT routine action
  const conflictingQuestion = CONVERSATION_QUESTIONS.find(
    (other) =>
      other.type === 'routine' &&
      other.id !== question.id &&
      matchesQuestionVerb(normalized, other)
  );

  if (conflictingQuestion && !matchedCurrentVerb) {
    return {
      isCorrect: false,
      feedbackEn: `Oops! I asked about "${question.phrase}", not "${conflictingQuestion.phrase}". Try: "${question.sampleAnswer}"`,
      feedbackZh: `哎呀！佩佩豬問的是「${question.zhPrompt.replace('你幾點', '').replace('？', '')} (${question.phrase})」喔！試試看說："${question.sampleAnswer}"`,
    };
  }

  const hasTime = hasTimeExpression(trimmed);

  if (!hasTime && matchedCurrentVerb) {
    return {
      isCorrect: false,
      feedbackEn: `Great start! Don't forget to say what time, like: "${question.sampleAnswer}"`,
      feedbackZh: `開頭很棒！別忘了加上時間，例如："${question.sampleAnswer}"`,
    };
  }

  if (!hasTime) {
    return {
      isCorrect: false,
      feedbackEn: `Please include the time! Try saying: "${question.sampleAnswer}"`,
      feedbackZh: `請說出時間喔！試著回答："${question.sampleAnswer}"`,
    };
  }

  if (requireFullSentence && !matchedCurrentVerb) {
    return {
      isCorrect: false,
      feedbackEn: `Almost there! Try the full sentence: "I ${question.answerVerb} at ..."`,
      feedbackZh: `快對了！試著說完整句型："I ${question.answerVerb} at ..."`,
    };
  }

  return {
    isCorrect: true,
    feedbackEn: `Awesome! You said: "${trimmed}"`,
    feedbackZh: `太棒了！回答完全正確！`,
  };
}
